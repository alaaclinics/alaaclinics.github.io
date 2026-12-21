(function () {
  // Rotating medical hints
  const HINTS = [
    ['تعب وزيادة وزن وبرد دايماً؟', 'Always tired, gaining weight, feeling cold?',
     'ممكن يكون كسل في الغدة الدرقية. تحليل دم بسيط (TSH) بيكشفه، وعلاجه سهل ومنتظم.',
     'It could be an underactive thyroid. A simple blood test (TSH) can detect it, and treatment is easy and steady.'],
    ['ما قبل السكر غالباً من غير أعراض', 'Prediabetes usually has no symptoms',
     'لو عندك وزن زائد أو تاريخ عائلي للسكر، اعمل تحليل سكر تراكمي مرة كل سنة. الاكتشاف بدري بيأخر السكر سنين.',
     'If you are overweight or diabetes runs in your family, check HbA1c once a year. Catching it early can delay diabetes for years.'],
    ['السكر والقلب مرتبطين', 'Diabetes and the heart are linked',
     'مريض السكر عنده خطورة أعلى لأمراض القلب، وأحياناً الذبحة بتيجي من غير ألم واضح. عشان كده بنتابع القلب مع السكر.',
     'People with diabetes have a higher heart risk, and a heart attack may come without typical pain. That is why we check the heart with diabetes.'],
    ['رسم القلب الطبيعي مش كل حاجة', 'A normal ECG is not the whole story',
     'رسم القلب بيقيس الكهربا، لكن الإيكو بيوضح العضلة والصمامات وقوة الضخ. الاتنين بيكملوا بعض.',
     'An ECG shows the heart’s electricity; an echo shows the muscle, valves and pumping strength. They complement each other.'],
    ['نهجان وانت نايم على ضهرك؟', 'Breathless when lying flat?',
     'النهجان مع النوم، أو تورم القدمين، أو زيادة الوزن السريعة ممكن تكون علامات ضعف في عضلة القلب — اعمل إيكو.',
     'Breathlessness lying down, swollen ankles or fast weight gain can be signs of a weak heart muscle — get an echo.'],
    ['قيس الضغط صح', 'Measure blood pressure the right way',
     'اقعد ٥ دقايق، ضهرك مسنود ورجلك على الأرض، والدراع على مستوى القلب. أول مرة قيس الدراعين.',
     'Sit for 5 minutes, back supported, feet flat, arm at heart level. The first time, measure both arms.'],
  ];
  let i = Math.floor(Math.random() * HINTS.length);
  const show = () => {
    const h = HINTS[i];
    document.getElementById('hintTitle').textContent = t(h[0], h[1]);
    document.getElementById('hintText').textContent = t(h[2], h[3]);
  };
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
      nextEl.textContent = t('شوف المواعيد المتاحة', 'See available times');
      subEl.textContent = '';
    } else if (next) {
      nextEl.textContent = `${fmtDay(next.day)} — ${fmtTime(next.slot.slot_start)}`;
      subEl.textContent = `${next.slot.remaining_capacity} ${t('أماكن متبقية في هذه الساعة', 'places left at this time')}`;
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
