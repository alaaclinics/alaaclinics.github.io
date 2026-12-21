(function () {
  const sb = clinicClient();
  const $ = (id) => document.getElementById(id);
  const form = $('echoForm');

  if (CLINIC.PHONE || CLINIC.WHATSAPP) {
    $('callRow').classList.remove('hidden');
    $('callRow').innerHTML =
      (CLINIC.PHONE ? `<a class="btn btn-light" href="tel:${CLINIC.PHONE}"><span lang="ar">اتصل الآن</span><span lang="en">Call now</span> ${CLINIC.PHONE}</a>` : '') +
      (CLINIC.WHATSAPP ? `<a class="btn btn-echo" href="https://wa.me/${CLINIC.WHATSAPP}" target="_blank" rel="noopener">WhatsApp</a>` : '');
  }

  // Cairo wall-clock (YYYY-MM-DD, hour) -> real instant, DST-safe.
  function cairoOffsetMinutes(date) {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: CLINIC.TZ, timeZoneName: 'shortOffset' }).formatToParts(date);
    const m = (parts.find((p) => p.type === 'timeZoneName')?.value || 'GMT+2').match(/GMT([+-]\d+)(?::(\d+))?/);
    return m ? Number(m[1]) * 60 + Math.sign(Number(m[1])) * Number(m[2] || 0) : 120;
  }
  function cairoToDate(day, hour) {
    const guess = new Date(`${day}T${String(hour).padStart(2, '0')}:00:00Z`);
    return new Date(guess.getTime() - cairoOffsetMinutes(guess) * 60000);
  }
  function cairoDayKey(d) {
    return new Intl.DateTimeFormat('en-CA', { timeZone: CLINIC.TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
  }

  function fillDays() {
    const keep = $('eDay').value;
    const now = new Date();
    const opts = [];
    for (let i = 0; i < 14; i++) {
      const key = cairoDayKey(new Date(now.getTime() + i * 86400000));
      // Skip today once its last hour has started.
      if (i === 0 && cairoToDate(key, 23).getTime() < now.getTime()) continue;
      const label = i === 0 ? t('النهارده', 'Today') : i === 1 ? t('بكرة', 'Tomorrow') : fmtDay(key);
      opts.push(`<option value="${key}">${escapeHtml(label)}</option>`);
    }
    $('eDay').innerHTML = opts.join('');
    if (keep) $('eDay').value = keep;
    fillHours();
  }
  function fillHours() {
    const keep = $('eHour').value;
    const day = $('eDay').value;
    const now = Date.now();
    const opts = [];
    for (let h = 0; h < 24; h++) {
      const at = cairoToDate(day, h);
      if (at.getTime() < now) continue;
      opts.push(`<option value="${h}">${escapeHtml(fmtTime(at))}</option>`);
    }
    $('eHour').innerHTML = opts.join('');
    if (keep && [...$('eHour').options].some((o) => o.value === keep)) $('eHour').value = keep;
  }
  $('eDay').addEventListener('change', fillHours);
  document.addEventListener('langchange', fillDays);
  fillDays();

  form.querySelectorAll('input[name="when"]').forEach((r) =>
    r.addEventListener('change', () => $('pickBox').classList.toggle('hidden', r.value !== 'pick' || !r.checked))
  );

  function showError(msg) {
    $('formError').textContent = msg;
    $('formError').classList.toggle('hidden', !msg);
    if (msg) $('formError').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    showError('');
    const name = $('eName').value.trim();
    const phone = latinDigits($('ePhone').value).trim();
    const year = Number(latinDigits($('eYear').value).trim());
    const gender = form.querySelector('input[name="gender"]:checked')?.value;
    const asap = form.querySelector('input[name="when"]:checked').value === 'asap';
    const nowYear = new Date().getFullYear();

    if (name.split(/\s+/).length < 2) return showError(t('اكتب الاسم ثنائي على الأقل.', 'Please enter at least first and last name.'));
    if (phone.replace(/\D/g, '').length < 10) return showError(t('اكتب رقم واتساب صحيح.', 'Enter a valid WhatsApp number.'));
    if (!(year > nowYear - 110 && year <= nowYear)) return showError(t('اكتب سنة ميلاد صحيحة.', 'Enter a valid birth year.'));
    if (!gender) return showError(t('اختار النوع.', 'Please choose gender.'));

    let when = null;
    if (!asap) {
      if ($('eHour').value === '') return showError(t('اختار الساعة.', 'Please choose a time.'));
      when = cairoToDate($('eDay').value, Number($('eHour').value));
    }

    $('submitBtn').disabled = true;
    const { error } = await sb.rpc('submit_public_echo_request', {
      p_name: name, p_phone: phone, p_birth_year: year, p_gender: gender,
      p_area: $('eArea').value.trim(), p_when: when ? when.toISOString() : null,
      p_with_ecg: $('eEcg').checked, p_note: $('eNote').value.trim() || null,
    });
    $('submitBtn').disabled = false;
    if (error) {
      console.error('Echo request failed:', error);
      return showError(friendlyError(error.message));
    }
    $('successText').innerHTML = `<strong>${
      asap ? t('في أسرع وقت', 'As soon as possible') : escapeHtml(fmtDateTime(when))
    }</strong> — ${t('إيكو', 'Echo')}${$('eEcg').checked ? ' + ECG' : ''}`;
    $('echoSteps').classList.add('hidden');
    $('successBox').classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();
