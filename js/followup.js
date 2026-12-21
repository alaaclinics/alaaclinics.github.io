(function () {
  const sb = clinicClient();
  const $ = (id) => document.getElementById(id);
  let data = null;

  const STATUS = {
    booked: ['محجوز', 'Booked'],
    confirmed: ['مؤكد', 'Confirmed'],
    arrived: ['تم الحضور', 'Arrived'],
    waiting: ['في الانتظار', 'Waiting'],
    with_doctor: ['مع الطبيب', 'With doctor'],
    completed: ['تمت الزيارة', 'Completed'],
    no_show: ['لم يحضر', 'Missed'],
  };
  const TYPE = { new: ['كشف', 'Consultation'], follow_up: ['متابعة', 'Follow-up'] };
  const label = (map, k) => (map[k] ? t(map[k][0], map[k][1]) : k);

  function showError(msg) {
    $('err').textContent = msg;
    $('err').classList.toggle('hidden', !msg);
  }

  function row(v) {
    const grey = v.status === 'no_show' || v.status === 'booked';
    return `<li>
      <span><strong>${escapeHtml(fmtDateTime(v.start))}</strong><br />
      <small style="color:var(--muted)">${escapeHtml(label(TYPE, v.type))}</small></span>
      <span class="badge ${grey ? 'grey' : ''}">${escapeHtml(label(STATUS, v.status))}</span>
    </li>`;
  }

  function render() {
    if (!data) return;
    $('hello').textContent = `${t('أهلاً', 'Hello')} ${data.first_name || ''} 👋`;
    $('mrn').textContent = data.mrn ? `${t('رقم الملف', 'File number')}: ${data.mrn}` : '';
    $('upcoming').innerHTML = data.upcoming.length
      ? data.upcoming.map(row).join('')
      : `<li><span>${t('لا توجد مواعيد قادمة.', 'No upcoming appointments.')}</span></li>`;
    $('past').innerHTML = data.past.length
      ? data.past.map(row).join('')
      : `<li><span>${t('لا توجد زيارات سابقة مسجلة.', 'No past visits recorded.')}</span></li>`;
  }
  document.addEventListener('langchange', render);

  $('lookup').addEventListener('submit', async (e) => {
    e.preventDefault();
    showError('');
    const phone = latinDigits($('phone').value).trim();
    const year = Number(latinDigits($('year').value).trim());
    if (phone.replace(/\D/g, '').length < 10) return showError(t('اكتب رقم الموبايل صحيح.', 'Enter a valid mobile number.'));
    if (!(year > 1900 && year <= new Date().getFullYear())) return showError(t('اكتب سنة ميلاد صحيحة.', 'Enter a valid birth year.'));

    $('go').disabled = true;
    const res = await sb.rpc('public_patient_portal', { p_phone: phone, p_birth_year: year });
    $('go').disabled = false;
    if (res.error) return showError(friendlyError(res.error.message));
    if (!res.data || !res.data.found) {
      return showError(t('لم نجد ملفاً بهذه البيانات. تأكد من الرقم وسنة الميلاد، أو احجز كأول زيارة.',
        'No file matches these details. Check the number and birth year, or book as a first visit.'));
    }
    data = { ...res.data, at: Date.now() };
    $('lookup').classList.add('hidden');
    $('result').classList.remove('hidden');
    render();
  });

  $('bookFollow').addEventListener('click', () => {
    if (!data || Date.now() - data.at > 14 * 60 * 1000) {
      showError(t('انتهت الجلسة، ابحث مرة أخرى.', 'Session expired, please look up again.'));
      return $('signOut').click();
    }
    sessionStorage.setItem('clinic-followup', JSON.stringify({ token: data.booking_token, name: data.first_name, at: data.at }));
    location.href = 'book.html';
  });

  $('signOut').addEventListener('click', () => {
    data = null;
    $('phone').value = '';
    $('year').value = '';
    $('result').classList.add('hidden');
    $('lookup').classList.remove('hidden');
  });
})();
