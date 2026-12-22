(function () {
  // Daily quiz: one endocrine, one diabetes, one heart question, the same for everyone on a given Cairo day.
  // Each item: [question], [[option], ...] with the correct one FIRST, [why]. Options are shuffled per day.
  const BANK = {
    endo: [
      [['أي غدة بتتحكم في سرعة حرق الجسم للطاقة؟', 'Which gland controls how fast your body burns energy?'],
        [['الغدة الدرقية', 'The thyroid'], ['البنكرياس', 'The pancreas'], ['الغدة اللعابية', 'The salivary gland']],
        ['الغدة الدرقية في الرقبة، وهرموناتها بتحدد سرعة التمثيل الغذائي.', 'The thyroid in your neck sets your metabolic rate.']],
      [['خمول وزيادة وزن وإحساس بالبرد وإمساك ممكن يكونوا علامة على إيه؟', 'Tiredness, weight gain, feeling cold and constipation can be a sign of…'],
        [['كسل الغدة الدرقية', 'An underactive thyroid'], ['نشاط زائد في الغدة الدرقية', 'An overactive thyroid'], ['نقص فيتامين C', 'Vitamin C deficiency']],
        ['تحليل TSH بسيط ويكشف كسل الغدة.', 'A simple TSH blood test picks it up.']],
      [['أنسب وقت لحباية الغدة الدرقية (الثيروكسين)؟', 'Best time to take a thyroid (thyroxine) pill?'],
        [['على الريق، قبل الفطار بنص ساعة', 'Empty stomach, 30 minutes before breakfast'], ['مع الأكل', 'With food'], ['مع كوباية لبن', 'With a glass of milk']],
        ['الأكل واللبن والكالسيوم والحديد بيقللوا امتصاصها.', 'Food, milk, calcium and iron reduce its absorption.']],
      [['خفقان ونقص وزن ورعشة في الإيد ممكن يكونوا من…', 'Palpitations, weight loss and shaky hands can come from…'],
        [['نشاط زائد في الغدة الدرقية', 'An overactive thyroid'], ['كسل الغدة الدرقية', 'An underactive thyroid'], ['نقص الكالسيوم', 'Low calcium']],
        ['زيادة هرمون الغدة بتسرّع كل حاجة في الجسم.', 'Too much thyroid hormone speeds everything up.']],
      [['اليود اللي في ملح الطعام مهم لإيه؟', 'Iodine in table salt is important for…'],
        [['الغدة الدرقية', 'The thyroid'], ['العظام', 'Bones'], ['الكبد', 'The liver']],
        ['الغدة الدرقية بتستخدم اليود علشان تصنع هرموناتها.', 'The thyroid uses iodine to make its hormones.']],
      [['الكورتيزون الطبيعي في الجسم بتفرزه أي غدة؟', 'Which gland makes the body\'s natural cortisone (cortisol)?'],
        [['الغدة الكظرية (فوق الكلى)', 'The adrenal gland (above the kidney)'], ['الغدة الدرقية', 'The thyroid'], ['البنكرياس', 'The pancreas']],
        ['الغدة الكظرية صغيرة وقاعدة فوق كل كلية.', 'A small adrenal gland sits on top of each kidney.']],
      [['بتاخد كورتيزون أقراص من شهور. ينفع توقفه فجأة؟', 'On cortisone tablets for months. Can you stop suddenly?'],
        [['لأ، يتقلل تدريجي مع الطبيب', 'No, taper it down with your doctor'], ['أيوه، مفيش مشكلة', 'Yes, no problem'], ['أيوه، لو حسيت إنك كويس', 'Yes, once you feel well']],
        ['الوقف المفاجئ ممكن يعمل هبوط خطير، لأن الغدة الكظرية بتكون كسلت.', 'Stopping suddenly can cause a dangerous crash: the adrenal gland has gone lazy.']],
      [['تكيس المبايض غالبًا بيظهر في صورة…', 'Polycystic ovaries (PCOS) usually shows up as…'],
        [['عدم انتظام الدورة وزيادة الشعر', 'Irregular periods and extra hair growth'], ['قصر نظر', 'Short-sightedness'], ['خشونة في الركبة', 'Knee arthritis']],
        ['وبيتحسن كتير مع نزول الوزن والعلاج المناسب.', 'It improves a lot with weight loss and the right treatment.']],
      [['فيتامين د مهم أساسًا لإيه؟', 'Vitamin D matters mainly for…'],
        [['امتصاص الكالسيوم وصحة العظام', 'Calcium absorption and bone health'], ['تقوية النظر', 'Eyesight'], ['تخفيض السكر', 'Lowering sugar']],
        ['الشمس أهم مصدر، ونقصه منتشر جدًا عندنا.', 'Sunlight is the main source, and deficiency is very common.']],
      [['لاحظت ورم صغير في رقبتك بيتحرك مع البلع. تعمل إيه؟', 'You notice a small lump in your neck that moves when you swallow. What next?'],
        [['تكشف وتعمل سونار على الغدة', 'See a doctor and get a thyroid ultrasound'], ['تستنى لما يكبر', 'Wait until it grows'], ['تاخد مضاد حيوي', 'Take an antibiotic']],
        ['أغلب عقد الغدة حميدة، بس لازم تتقيّم.', 'Most thyroid nodules are benign, but they need checking.']],
    ],
    dm: [
      [['أنهي تحليل بيعكس متوسط السكر في آخر ٣ شهور؟', 'Which test reflects your average sugar over the last 3 months?'],
        [['التراكمي (HbA1c)', 'HbA1c'], ['السكر الصائم', 'Fasting sugar'], ['السكر الفاطر', 'Sugar after a meal']],
        ['علشان كده بيتعمل كل ٣ شهور لمريض السكر.', 'That\'s why people with diabetes check it every 3 months.']],
      [['عرق ورعشة وجوع مفاجئ وزغللة عند مريض السكر يعني غالبًا…', 'Sweating, shaking, sudden hunger and blurred vision in someone with diabetes usually mean…'],
        [['هبوط في السكر', 'Low sugar'], ['ارتفاع في السكر', 'High sugar'], ['برد عادي', 'A common cold']],
        ['قيس السكر فورًا لو تقدر.', 'Check your sugar right away if you can.']],
      [['قست السكر لقيته أقل من 70 وحاسس بهبوط. تعمل إيه؟', 'Your sugar is under 70 and you feel low. What do you do?'],
        [['تشرب نص كوباية عصير أو معلقة سكر في مية', 'Drink half a glass of juice or a spoon of sugar in water'], ['تنام وترتاح', 'Lie down and sleep'], ['تاخد جرعة أنسولين', 'Take an insulin dose']],
        ['وتقيس تاني بعد ربع ساعة.', 'Then re-check after 15 minutes.']],
      [['مريض السكر المفروض يبص على رجليه قد إيه؟', 'How often should someone with diabetes check their feet?'],
        [['كل يوم', 'Every day'], ['مرة في السنة', 'Once a year'], ['لما يحس بألم بس', 'Only when they hurt']],
        ['السكر ممكن يضعف الإحساس، فالجرح يكبر من غير ما يتحس.', 'Diabetes can dull sensation, so a wound can grow unnoticed.']],
      [['مريض السكر محتاج كشف قاع عين…', 'Someone with diabetes needs an eye (retina) check…'],
        [['مرة على الأقل كل سنة', 'At least once a year'], ['لما النظر يضعف بس', 'Only when vision gets worse'], ['مش محتاج', 'Never']],
        ['تأثير السكر على الشبكية بيبدأ من غير أعراض.', 'Diabetic eye damage starts without symptoms.']],
      [['عطش شديد وكثرة تبول ونزول وزن من غير سبب ممكن يكونوا علامة…', 'Strong thirst, passing lots of urine and unexplained weight loss can be a sign of…'],
        [['ارتفاع السكر', 'High blood sugar'], ['هبوط السكر', 'Low blood sugar'], ['نقص الكالسيوم', 'Low calcium']],
        ['اعمل تحليل سكر في أقرب وقت.', 'Get a sugar test soon.']],
      [['أكتر حاجة بتقلل فرصة الإصابة بالسكر من النوع التاني؟', 'What lowers your chance of type 2 diabetes the most?'],
        [['نزول الوزن والمشي بانتظام', 'Losing weight and walking regularly'], ['منع الفاكهة تمامًا', 'Cutting out all fruit'], ['العسل بدل السكر', 'Honey instead of sugar']],
        ['نزول ٥–٧٪ من الوزن بيفرق جدًا.', 'Losing 5–7% of body weight makes a big difference.']],
      [['العسل الأبيض لمريض السكر…', 'For someone with diabetes, honey…'],
        [['بيرفع السكر زي السكر العادي تقريبًا', 'Raises sugar about as much as sugar does'], ['مش بيرفع السكر', 'Doesn\'t raise sugar'], ['بيعالج السكر', 'Treats diabetes']],
        ['العسل سكر طبيعي، فبيتحسب زيه.', 'Honey is natural sugar and counts the same.']],
      [['سكر الحمل…', 'Diabetes in pregnancy…'],
        [['لازم يتابع ويتعالج علشان الأم والجنين', 'Must be monitored and treated for mother and baby'], ['بيروح لوحده ومش مهم', 'Goes away by itself, no matter'], ['بيتعالج بالعسل', 'Is treated with honey']],
        ['وبعد الولادة يتعاد التحليل، لأن فرصة السكر بعدين بتكون أعلى.', 'Re-test after delivery: the risk of diabetes later is higher.']],
      [['التراكمي الطبيعي لشخص مش عنده سكر…', 'A normal HbA1c for someone without diabetes is…'],
        [['أقل من ٥٫٧٪', 'Below 5.7%'], ['أقل من ١٠٪', 'Below 10%'], ['أكتر من ٧٪', 'Above 7%']],
        ['من ٥٫٧ لـ ٦٫٤ يعتبر مرحلة ما قبل السكر.', '5.7–6.4% counts as prediabetes.']],
    ],
    heart: [
      [['الضغط العالي غالبًا…', 'High blood pressure usually…'],
        [['مالوش أعراض', 'Has no symptoms'], ['بيعمل صداع دايمًا', 'Always causes headaches'], ['بيبان في لون الوش', 'Shows in your face colour']],
        ['علشان كده لازم تقيسه بانتظام، حتى لو حاسس إنك كويس.', 'So measure it regularly, even when you feel fine.']],
      [['ألم في نص الصدر بيمتد للدراع الشمال أو الفك مع عرق. تعمل إيه؟', 'Central chest pain spreading to the left arm or jaw, with sweating. What do you do?'],
        [['تتصل بالإسعاف ١٢٣ فورًا', 'Call an ambulance (123) now'], ['تستنى للصبح', 'Wait until morning'], ['تاخد مسكن وتنام', 'Take a painkiller and sleep']],
        ['دي ممكن تكون جلطة في القلب، وكل دقيقة بتفرق.', 'This may be a heart attack: every minute counts.']],
      [['أكتر عادة بتضر القلب والشرايين؟', 'Which habit harms the heart and arteries most?'],
        [['التدخين (سجاير أو شيشة)', 'Smoking (cigarettes or shisha)'], ['شرب المية', 'Drinking water'], ['المشي', 'Walking']],
        ['بعد سنة من البطلان خطر القلب بيقل للنص تقريبًا.', 'A year after quitting, heart risk roughly halves.']],
      [['قبل ما تقيس الضغط في البيت…', 'Before measuring your blood pressure at home…'],
        [['اقعد مرتاح ٥ دقايق وضهرك مسنود', 'Sit quietly for 5 minutes with your back supported'], ['اطلع السلم واقيس على طول', 'Climb the stairs and measure straight away'], ['اشرب قهوة الأول', 'Have a coffee first']],
        ['ورجلك على الأرض ودراعك على مستوى القلب.', 'Feet flat, arm at heart level.']],
      [['قد إيه مشي في الأسبوع مفيد للقلب؟', 'How much walking a week is good for the heart?'],
        [['حوالي ١٥٠ دقيقة (نص ساعة ٥ أيام)', 'About 150 minutes (30 min, 5 days)'], ['١٠ دقايق في الأسبوع', '10 minutes a week'], ['مرة في الشهر', 'Once a month']],
        ['مشي سريع لدرجة إنك تتكلم بس متغنيش.', 'Brisk enough that you can talk but not sing.']],
      [['الإيكو على القلب هو…', 'An echocardiogram is…'],
        [['موجات صوتية بتصور القلب وصماماته', 'Sound waves that image the heart and its valves'], ['أشعة إكس', 'An X-ray'], ['تحليل دم', 'A blood test']],
        ['آمن تمامًا ومن غير إشعاع.', 'Completely safe, no radiation.']],
      [['نهجان لما تنام على ضهرك وتورم في الرجلين ممكن يكونوا علامة…', 'Breathlessness lying flat and swollen ankles can be a sign of…'],
        [['ضعف عضلة القلب', 'A weak heart muscle'], ['نقص فيتامينات', 'Vitamin deficiency'], ['إرهاق عادي', 'Ordinary tiredness']],
        ['الإيكو بيوضح قوة عضلة القلب.', 'An echo shows how strong the heart muscle is.']],
      [['الملح الكتير في الأكل بيرفع…', 'Too much salt in food raises…'],
        [['الضغط', 'Blood pressure'], ['السكر', 'Blood sugar'], ['الكالسيوم', 'Calcium']],
        ['خلي بالك من المخللات والجبن المالح والشيبسي.', 'Watch pickles, salty cheese and crisps.']],
      [['رسم القلب (ECG) بيقيس إيه؟', 'What does an ECG measure?'],
        [['كهرباء القلب ونظام ضرباته', 'The heart\'s electrical activity and rhythm'], ['الكوليسترول', 'Cholesterol'], ['حجم الصمامات بدقة', 'Exact valve size']],
        ['سريع وبيطلع نتيجته في نفس الكشف.', 'Quick, with the result in the same visit.']],
      [['الكوليسترول "الضار" اللي بيترسب في الشرايين هو…', 'The "bad" cholesterol that builds up in arteries is…'],
        [['LDL', 'LDL'], ['HDL', 'HDL'], ['الهيموجلوبين', 'Haemoglobin']],
        ['وHDL هو الكوليسترول المفيد.', 'HDL is the "good" one.']],
    ],
  };
  const CATS = [
    ['endo', 'endo', ['الغدد الصماء', 'Endocrinology']],
    ['dm', 'endo', ['السكر', 'Diabetes']],
    ['heart', 'heart', ['القلب', 'Heart']],
  ];

  // Today's date in Cairo, as a day number
  const ymd = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(new Date());
  const day = Math.floor(Date.parse(ymd + 'T00:00:00Z') / 86400000);
  const KEY = 'clinic-quiz-' + ymd;

  // Small seeded random for a stable daily option order
  let seed = day * 9301 + 49297;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);

  const today = CATS.map(([cat, color, label], n) => {
    const list = BANK[cat];
    const [q, opts, why] = list[(day + n * 3) % list.length];
    const order = opts.map((_, i) => i).sort(() => rnd() - 0.5);
    return { color, label, q, why, opts: order.map((i) => opts[i]), correct: order.indexOf(0) };
  });

  let answers = [];
  try { answers = JSON.parse(localStorage.getItem(KEY)) || []; } catch (_) {}

  const box = document.getElementById('quiz');
  const L = (pair) => t(pair[0], pair[1]);

  function render() {
    const done = today.every((_, i) => answers[i] != null);
    const score = today.filter((x, i) => answers[i] === x.correct).length;
    box.innerHTML = today.map((x, i) => {
      const a = answers[i];
      const opts = x.opts.map((o, j) => {
        let cls = 'qopt';
        if (a != null) cls += j === x.correct ? ' right' : j === a ? ' wrong' : ' dim';
        return `<button type="button" class="${cls}" data-q="${i}" data-o="${j}" ${a != null ? 'disabled' : ''}>${escapeHtml(L(o))}</button>`;
      }).join('');
      const why = a != null
        ? `<p class="qwhy ${a === x.correct ? 'ok' : 'no'}"><b>${a === x.correct ? t('صح ✓', 'Correct ✓') : t('الإجابة الصح متعلّمة بالأخضر', 'The right answer is in green')}</b> ${escapeHtml(L(x.why))}</p>`
        : '';
      return `<div class="qcard ${x.color}"><div class="qtag">${i + 1} / 3 · ${escapeHtml(L(x.label))}</div><h3>${escapeHtml(L(x.q))}</h3><div class="qopts">${opts}</div>${why}</div>`;
    }).join('') + (done ? `<div class="qscore"><div class="big">${score} / 3</div><div>${escapeHtml(
      score === 3 ? t('ممتاز! معلوماتك الطبية قوية.', 'Excellent! You know your health.')
        : score === 2 ? t('كويس جدًا. فاضل حاجة بسيطة.', 'Very good, nearly there.')
        : score === 1 ? t('بداية كويسة. اقرا الإجابات فوق.', 'A good start. Read the answers above.')
        : t('ولا يهمك، اقرا الإجابات فوق وجرب بكرة.', 'No worries. Read the answers above and try again tomorrow.')
    )}</div><small>${escapeHtml(t('أسئلة جديدة بكرة', 'New questions tomorrow'))}</small></div>` : '');
  }

  box.addEventListener('click', (e) => {
    const b = e.target.closest('.qopt');
    if (!b || b.disabled) return;
    answers[+b.dataset.q] = +b.dataset.o;
    try { localStorage.setItem(KEY, JSON.stringify(answers)); } catch (_) {}
    render();
  });
  document.addEventListener('langchange', render);
  render();
})();
