-- Patient "My follow-up" lookup for the public website.
-- Patient enters registered mobile + birth year; returns first name, file number,
-- upcoming appointments and recent past visits (dates/status only, no clinical data),
-- plus a 15-minute booking token so they can book a follow-up directly.
-- Rate limited: 5 failed lookups per phone per hour.

create schema if not exists private;

create table if not exists private.portal_lookup_attempts (
  id bigserial primary key,
  phone text not null,
  succeeded boolean not null,
  at timestamptz not null default now()
);
create index if not exists portal_lookup_attempts_phone_at on private.portal_lookup_attempts(phone, at);

create or replace function public.public_patient_portal(p_phone text, p_birth_year integer)
returns jsonb
language plpgsql
security definer
set search_path to ''
as $$
declare
  v_phone text;
  v_fails integer;
  v_patient public.patients%rowtype;
  v_token uuid;
  v_upcoming jsonb;
  v_past jsonb;
begin
  v_phone := private.normalize_clinic_phone(p_phone);
  if v_phone is null or length(v_phone) < 8 or p_birth_year is null then
    raise exception 'Invalid phone number';
  end if;

  delete from private.portal_lookup_attempts where at < now() - interval '1 day';

  select count(*) into v_fails from private.portal_lookup_attempts
   where phone = v_phone and not succeeded and at > now() - interval '1 hour';
  if v_fails >= 5 then
    raise exception 'Too many attempts. Please try again in one hour.';
  end if;

  select p.* into v_patient
    from public.patients p
   where private.normalize_clinic_phone(p.mobile) = v_phone
     and p.birth_year = p_birth_year
     and p.merged_into is null
   order by p.is_active desc, p.updated_at desc nulls last, p.created_at desc
   limit 1;

  insert into private.portal_lookup_attempts(phone, succeeded) values (v_phone, v_patient.id is not null);

  if v_patient.id is null then
    return jsonb_build_object('found', false);
  end if;

  delete from public.public_booking_patient_tokens where expires_at < now() - interval '1 day';
  insert into public.public_booking_patient_tokens(patient_id, expires_at)
  values (v_patient.id, now() + interval '15 minutes')
  returning token into v_token;

  select coalesce(jsonb_agg(jsonb_build_object(
           'start', a.scheduled_start, 'type', a.appointment_type, 'status', a.status)
           order by a.scheduled_start), '[]'::jsonb)
    into v_upcoming
    from public.appointments a
   where a.patient_id = v_patient.id
     and a.scheduled_start >= date_trunc('day', now())
     and a.status in ('booked','confirmed','arrived','waiting','with_doctor');

  select coalesce(jsonb_agg(x order by (x->>'start') desc), '[]'::jsonb) into v_past
    from (
      select jsonb_build_object('start', a.scheduled_start, 'type', a.appointment_type, 'status', a.status) x
        from public.appointments a
       where a.patient_id = v_patient.id
         and a.scheduled_start < date_trunc('day', now())
         and a.status in ('completed','no_show','arrived','waiting','with_doctor')
       order by a.scheduled_start desc
       limit 12
    ) s;

  return jsonb_build_object(
    'found', true,
    'first_name', split_part(coalesce(nullif(trim(v_patient.arabic_name),''), nullif(trim(v_patient.english_name),''), ''), ' ', 1),
    'mrn', v_patient.medical_record_number,
    'booking_token', v_token,
    'upcoming', v_upcoming,
    'past', v_past
  );
end;
$$;

revoke all on function public.public_patient_portal(text, integer) from public;
grant execute on function public.public_patient_portal(text, integer) to anon, authenticated;
