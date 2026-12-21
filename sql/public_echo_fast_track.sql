-- 24/7 Echo fast-track request from the public website.
-- Creates a diagnostic_bookings row (echo = true, optional ECG) so it shows in the
-- staff app's ECG / ECHO calendar, tagged "⚡ Fast-track online request".
-- p_when null = "as soon as possible" (now). Otherwise any time within 14 days, any hour.
-- Finds the patient by phone (+ birth year) or creates them, like the public booking does.
-- Limit: 3 open online fast-track requests per phone per 24 h.

create or replace function public.submit_public_echo_request(
  p_name text,
  p_phone text,
  p_birth_year integer,
  p_gender text,
  p_area text,
  p_when timestamptz default null,
  p_with_ecg boolean default false,
  p_note text default null
)
returns jsonb
language plpgsql
security definer
set search_path to ''
as $$
declare
  v_phone text;
  v_when timestamptz;
  v_doctor uuid;
  v_patient public.patients%rowtype;
  v_recent integer;
  v_id uuid;
  v_year integer := extract(year from (now() at time zone 'Africa/Cairo'))::integer;
begin
  if nullif(trim(p_name), '') is null then raise exception 'Name is required'; end if;
  if p_birth_year is null or p_birth_year < 1900 or p_birth_year > v_year then
    raise exception 'Invalid year of birth';
  end if;
  if p_gender not in ('male', 'female') then raise exception 'Invalid gender'; end if;

  v_phone := private.assert_valid_egypt_mobile(p_phone);

  v_when := coalesce(p_when, now());
  if v_when < now() - interval '15 minutes' or v_when > now() + interval '14 days' then
    raise exception 'Invalid appointment time';
  end if;

  select count(*) into v_recent
    from public.diagnostic_bookings d
    join public.patients p on p.id = d.patient_id
   where private.normalize_clinic_phone(p.mobile) = v_phone
     and d.status = 'booked'
     and d.notes like '⚡%'
     and d.created_at > now() - interval '1 day';
  if v_recent >= 3 then
    raise exception 'This booking was already submitted';
  end if;

  select p.id into v_doctor
    from public.profiles p
   where p.username = 'ahmed.alaa' and p.is_active
   limit 1;
  if v_doctor is null then raise exception 'Doctor is unavailable'; end if;

  select p.* into v_patient
    from public.patients p
   where private.normalize_clinic_phone(p.mobile) = v_phone
     and p.birth_year = p_birth_year
     and p.merged_into is null
   order by p.is_active desc, p.updated_at desc nulls last
   limit 1;

  if v_patient.id is null then
    select * into v_patient from public.patients
     where id = private.find_patient_match(p_name, null, v_phone);
  end if;

  if v_patient.id is null then
    insert into public.patients (
      arabic_name, birth_year, gender, mobile, residency_area, address,
      is_active, registration_source, created_by, updated_by
    ) values (
      trim(p_name), p_birth_year, p_gender, v_phone,
      nullif(trim(p_area), ''), nullif(trim(p_area), ''),
      true, 'public', v_doctor, v_doctor
    )
    returning * into v_patient;
  end if;

  insert into public.diagnostic_bookings (patient_id, scheduled_start, ecg, echo, status, notes, created_by)
  values (
    v_patient.id,
    v_when,
    coalesce(p_with_ecg, false),
    true,
    'booked',
    concat_ws(E'\n',
      '⚡ Fast-track online request (24/7)' || case when p_when is null then ' — ASAP / في أسرع وقت' else '' end,
      'WhatsApp: ' || v_phone,
      nullif('ملاحظة المريض: ' || left(trim(coalesce(p_note, '')), 500), 'ملاحظة المريض: ')
    ),
    v_doctor
  )
  returning id into v_id;

  return jsonb_build_object('success', true, 'id', v_id, 'scheduled_start', v_when,
                            'patient_mrn', v_patient.medical_record_number);
end;
$$;

revoke all on function public.submit_public_echo_request(text, text, integer, text, text, timestamptz, boolean, text) from public;
grant execute on function public.submit_public_echo_request(text, text, integer, text, text, timestamptz, boolean, text) to anon, authenticated;
