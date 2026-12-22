(function () {
  // Rotating medical hints
  const HINTS = [
    ['تعب وزيادة وزن وإحساس بالبرد؟ اعمل تحليل غدة (TSH).', 'Tired, gaining weight, always cold? Check your thyroid (TSH).'],
    ['عندك تاريخ عائلي للسكر؟ اعمل تحليل تراكمي كل سنة.', 'Diabetes in the family? Check HbA1c once a year.'],
    ['مريض السكر لازم يكشف على القلب بانتظام.', 'People with diabetes need regular heart checks.'],
    ['رسم القلب الطبيعي لا يغني عن الإيكو.', 'A normal ECG does not replace an echo.'],
    ['نهجان مع النوم أو تورم القدمين؟ اعمل إيكو.', 'Breathless lying down or swollen ankles? Get an echo.'],
    ['حباية الغدة على الريق، وبعدها بنص ساعة فطار.', 'Take your thyroid pill on an empty stomach, breakfast 30 minutes later.'],
  ];
  let i = Math.floor(Math.random() * HINTS.length);
  const show = () => { document.getElementById('hintText').textContent = t(HINTS[i][0], HINTS[i][1]); };
  document.getElementById('hintNext').onclick = () => { i = (i + 1) % HINTS.length; show(); };
  document.getElementById('hintPrev').onclick = () => { i = (i - 1 + HINTS.length) % HINTS.length; show(); };
  document.addEventListener('langchange', show);
  show();

  // Next available consultation, live from the clinic schedule
  let next = null;
  const nextEl = document.getElementById('nextSlot');
  const subEl = document.getElementById('nextSub');
  const renderNext = () => {
    if (next === false) {
      nextEl.textContent = t('المواعيد المتاحة', 'Available times');
      subEl.textContent = '';
    } else if (next) {
      nextEl.textContent = `${fmtDay(next.day)} — ${fmtTime(next.slot.slot_start)}`;
      subEl.textContent = '';
    }
  };
  document.addEventListener('langchange', renderNext);

  (async () => {
    try {
      if (!window.supabase) throw new Error('no client');
      const sb = clinicClient();
      const docs = await sb.rpc('public_booking_doctors');
      const doc = (docs.data || []).find((d) => d.username === CLINIC.DOCTOR_USERNAME) || (docs.data || [])[0];
      const days = await sb.rpc('public_booking_days', { p_doctor: doc.id });
      for (const d of (days.data || []).filter((x) => x.available_places > 0).slice(0, 3)) {
        const slots = await sb.rpc('public_booking_slots', { p_doctor: doc.id, p_day: d.clinic_date });
        const s = (slots.data || []).find((x) => x.remaining_capacity > 0);
        if (s) { next = { day: d.clinic_date, slot: s }; break; }
      }
      if (!next) next = false;
    } catch (_) {
      next = false;
    }
    renderNext();
  })();
})();

// Keep the headline on one line: shrink the font until it fits its column
(function () {
  const h = document.querySelector('.home-hero h1.fit');
  if (!h) return;
  const fit = () => {
    h.style.fontSize = '';
    let size = parseFloat(getComputedStyle(h).fontSize);
    while (h.scrollWidth > h.clientWidth + 1 && size > 16) { size -= 1; h.style.fontSize = size + 'px'; }
  };
  window.addEventListener('resize', fit);
  document.addEventListener('langchange', fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  fit();
})();
