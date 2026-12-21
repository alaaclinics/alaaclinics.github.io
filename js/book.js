(function () {
  const sb = clinicClient();
  const $ = (id) => document.getElementById(id);
  const form = $('bookingForm');
  const state = { doctor: null, day: null, slot: null, mode: 'new', token: null, days: [], slots: [] };

  // Coming from "My follow-up": reuse the token issued there.
  const handoff = sessionStorage.getItem('clinic-followup');
  if (handoff) {
    try {
      const h = JSON.parse(handoff);
      if (h.token && Date.now() - h.at < 14 * 60 * 1000) {
        state.mode = 'returning';
        state.token = h.token;
        form.querySelector('input[name="mode"][value="returning"]').checked = true;
        showReturningFound(h.name);
      }
    } catch (_) { /* ignore */ }
    sessionStorage.removeItem('clinic-followup');
  }
  applyMode();

  // Doctor choice: Dr. Ahmed books normally; Dr. Mohamed = leave name + number.
  const pick = $('doctorsPick');
  pick.addEventListener('click', (e) => {
    const b = e.target.closest('[data-doc]');
    if (!b) return;
    pick.querySelectorAll('[data-doc]').forEach((x) => x.classList.toggle('selected', x === b));
    const callback = b.dataset.doc === 'mohamed';
    $('callbackBox').classList.toggle('hidden', !callback);
    $('bookingSteps').classList.toggle('hidden', callback);
    showError('');
  });

  $('callbackBtn').addEventListener('click', async () => {
    showError('');
    const name = $('cName').value.trim();
    const phone = latinDigits($('cPhone').value).trim();
    if (name.length < 3) return showError(t('اكتب الاسم.', 'Please enter your name.'));
    if (phone.replace(/\D/g, '').length < 10) return showError(t('اكتب رقم الموبايل صحيح.', 'Enter a valid mobile number.'));
    $('callbackBtn').disabled = true;
    const { error } = await sb.rpc('submit_public_callback', { p_name: name, p_phone: phone, p_doctor: 'mohamed.alaa' });
    $('callbackBtn').disabled = false;
    if (error) return showError(friendlyError(error.message));
    $('callbackForm').classList.add('hidden');
    $('callbackDone').classList.remove('hidden');
  });

  function showError(msg) {
    $('formError').textContent = msg;
    $('formError').classList.toggle('hidden', !msg);
    if (msg) $('formError').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function applyMode() {
    state.mode = form.querySelector('input[name="mode"]:checked').value;
    $('returningBox').classList.toggle('hidden', state.mode !== 'returning');
    $('newBox').classList.toggle('hidden', state.mode !== 'new');
    showError('');
  }
  form.querySelectorAll('input[name="mode"]').forEach((r) => r.addEventListener('change', applyMode));

  function showReturningFound(name) {
    $('returningResult').innerHTML = `<div class="notice ok">✅ ${t('أهلاً', 'Welcome')} <strong>${escapeHtml(name || '')}</strong></div>`;
  }

  $('findBtn').addEventListener('click', async () => {
    showError('');
    const phone = latinDigits($('rPhone').value).trim();
    const yearText = latinDigits($('rYear').value).trim();
    if (phone.replace(/\D/g, '').length < 10) return showError(t('اكتب رقم الموبايل صحيح.', 'Enter a valid mobile number.'));
    $('findBtn').disabled = true;
    const { data, error } = await sb.rpc('public_find_returning_patient_by_phone', {
      p_phone: phone, p_birth_year: yearText ? Number(yearText) : null,
    });
    $('findBtn').disabled = false;
    if (error) return showError(friendlyError(error.message));
    if (data && data.found) {
      state.token = data.booking_token;
      showReturningFound(data.registered_name);
    } else if (data && data.needs_birth_year) {
      state.token = null;
      $('returningResult').innerHTML = `<div class="notice info">${t('اكتب سنة الميلاد.', 'Enter your birth year.')}</div>`;
      $('rYear').focus();
    } else {
      state.token = null;
      $('returningResult').innerHTML = `<div class="notice err">${t('الرقم غير مسجل.', 'Number not found.')}</div>`;
    }
  });

  async function loadDoctor() {
    const { data, error } = await sb.rpc('public_booking_doctors');
    if (error) throw error;
    const doc = (data || []).find((d) => d.username === CLINIC.DOCTOR_USERNAME) || (data || [])[0];
    if (!doc) throw new Error('no doctor');
    state.doctor = doc.id;
  }

  function renderDays() {
    const box = $('days');
    if (!state.days.length) {
      box.innerHTML = '';
      $('availability').textContent = t('لا توجد أيام متاحة حالياً.', 'No days are available right now.');
      return;
    }
    box.innerHTML = state.days.map((d) => `
      <button type="button" data-day="${d.clinic_date}" class="${state.day === d.clinic_date ? 'selected' : ''}">
        ${escapeHtml(fmtDay(d.clinic_date))}
        <small>${d.available_places}</small>
      </button>`).join('');
  }

  function renderSlots() {
    const box = $('slots');
    if (!state.day) { box.innerHTML = ''; $('availability').textContent = ''; return; }
    if (!state.slots.length) { box.innerHTML = ''; $('availability').textContent = t('لا توجد ساعات متاحة في هذا اليوم.', 'No times left on this day.'); return; }
    box.innerHTML = state.slots.map((s, i) => `
      <button type="button" data-i="${i}" class="${state.slot === s ? 'selected' : ''}">
        ${escapeHtml(fmtTime(s.slot_start))}
        <small>${s.remaining_capacity}</small>
      </button>`).join('');
    $('availability').textContent = state.slot
      ? `${t('موعدك', 'Your time')}: ${fmtDay(state.day)} — ${fmtTime(state.slot.slot_start)}`
      : '';
  }

  async function loadDays() {
    $('availability').textContent = t('جاري تحميل المواعيد...', 'Loading available days...');
    const { data, error } = await sb.rpc('public_booking_days', { p_doctor: state.doctor });
    if (error) throw error;
    state.days = (data || []).filter((d) => d.available_places > 0);
    renderDays();
    if (state.days.length) $('availability').textContent = '';
  }

  async function loadSlots() {
    state.slot = null;
    $('slots').innerHTML = '';
    $('availability').textContent = t('جاري تحميل الساعات...', 'Loading times...');
    const { data, error } = await sb.rpc('public_booking_slots', { p_doctor: state.doctor, p_day: state.day });
    if (error) { showError(friendlyError(error.message)); return; }
    state.slots = (data || []).filter((s) => s.remaining_capacity > 0);
    renderSlots();
  }

  $('days').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-day]');
    if (!b) return;
    state.day = b.dataset.day;
    renderDays();
    loadSlots();
  });
  $('slots').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-i]');
    if (!b) return;
    state.slot = state.slots[Number(b.dataset.i)];
    renderSlots();
  });
  document.addEventListener('langchange', () => { renderDays(); renderSlots(); });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    showError('');
    if (!state.slot) return showError(t('اختار اليوم والساعة.', 'Please choose a day and time.'));

    let call;
    if (state.mode === 'returning') {
      if (!state.token) return showError(t('ابحث عن ملفك برقم الموبايل أولاً.', 'Find your file with your mobile number first.'));
      call = sb.rpc('submit_public_returning_booking', {
        p_booking_token: state.token, p_doctor: state.doctor,
        p_start: state.slot.slot_start, p_end: state.slot.slot_end,
      });
    } else {
      const name = $('nName').value.trim();
      const year = Number(latinDigits($('nYear').value).trim());
      const phone = latinDigits($('nPhone').value).trim();
      const gender = form.querySelector('input[name="gender"]:checked')?.value;
      const area = $('nArea').value.trim();
      const nowYear = new Date().getFullYear();
      if (name.split(/\s+/).length < 2) return showError(t('اكتب الاسم ثنائي على الأقل.', 'Please enter at least first and last name.'));
      if (!(year > nowYear - 110 && year <= nowYear)) return showError(t('اكتب سنة ميلاد صحيحة.', 'Enter a valid birth year.'));
      if (phone.replace(/\D/g, '').length < 10) return showError(t('اكتب رقم واتساب صحيح.', 'Enter a valid WhatsApp number.'));
      if (!gender) return showError(t('اختار النوع.', 'Please choose gender.'));
      if (!area) return showError(t('اكتب منطقة السكن.', 'Please enter your area.'));
      call = sb.rpc('submit_public_new_patient_booking_v2', {
        p_doctor: state.doctor, p_start: state.slot.slot_start, p_end: state.slot.slot_end,
        p_arabic_name: name, p_birth_year: year, p_gender: gender, p_residency_area: area,
        p_whatsapp: phone, p_complaint: $('nComplaint').value.trim() || null,
      });
    }

    $('submitBtn').disabled = true;
    const { error } = await call;
    $('submitBtn').disabled = false;
    if (error) {
      console.error('Booking failed:', error);
      showError(friendlyError(error.message));
      if (/full|no longer available/i.test(error.message || '')) loadSlots();
      return;
    }
    $('successText').innerHTML = `<strong>${escapeHtml(fmtDay(state.day))} — ${escapeHtml(fmtTime(state.slot.slot_start))}</strong>`;
    $('bookingSteps').classList.add('hidden');
    $('successBox').classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  (async () => {
    try {
      await loadDoctor();
      await loadDays();
      renderSlots();
    } catch (err) {
      console.error(err);
      $('availability').textContent = t('تعذر تحميل المواعيد حالياً.', 'Could not load available times right now.');
    }
  })();
})();
