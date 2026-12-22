// Shared setup for every page: language, header/footer, Supabase client, helpers.
window.CLINIC = {
  SUPABASE_URL: 'https://hxwnooejcqjfzsujsaqo.supabase.co',
  SUPABASE_KEY: 'sb_publishable_8MOxj_DGt_E3PYQuzjvH2A_GWqB5ivF',
  DOCTOR_USERNAME: 'ahmed.alaa',
  TZ: 'Africa/Cairo',
  MAP_URL: 'https://share.google/qh08XxS5DCz34DIfu',
  // Fill these in when ready; empty values are hidden on the site.
  PHONE: '',
  WHATSAPP: '', // international format without +, e.g. 2010xxxxxxxx
};

// A reload always opens at the top of the page
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
(function () {
  const nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  if (nav && nav.type === 'reload') {
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    window.scrollTo(0, 0);
    window.addEventListener('load', () => window.scrollTo(0, 0));
  }
})();

(function () {
  const saved = localStorage.getItem('clinic-lang');
  const lang = saved === 'en' || saved === 'ar' ? saved : 'ar';
  setLang(lang);

  function setLang(l) {
    document.documentElement.lang = l;
    document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem('clinic-lang', l);
    document.dispatchEvent(new CustomEvent('langchange', { detail: l }));
  }
  window.setLang = setLang;
  window.isAr = () => document.documentElement.lang === 'ar';
  window.t = (ar, en) => (isAr() ? ar : en);

  const page = document.body.dataset.page || '';
  const link = (href, key, ar, en, extra = '') =>
    `<a href="${href}" class="${page === key ? 'active' : ''} ${extra}"><span lang="ar">${ar}</span><span lang="en">${en}</span></a>`;

  const header = document.createElement('header');
  header.className = 'site-header';
  header.innerHTML = `
    <div class="wrap">
      <a class="logo" href="index.html">
        <img src="assets/ac-mark.png" alt="Alaa Clinic" />
        <span class="logo-en" lang="">Alaa Clinic</span>
        <svg class="logo-ecg" viewBox="0 0 160 16" preserveAspectRatio="none" aria-hidden="true"><path d="M0 9H52l4-3 4 3h8l3 3 5-11 5 14 3-6h10l5-3 5 3H160"/></svg>
        <span class="logo-sub" lang="">for Cardiology &amp; Endocrinology</span>
      </a>
      <button class="menu-btn" type="button" aria-label="Menu"><span class="ico">☰</span> <span lang="ar">القائمة</span><span lang="en">Menu</span></button>
      <nav class="nav">
        ${link('index.html', 'home', 'الرئيسية', 'Home')}
        ${link('index.html#services', 'services', 'الخدمات', 'Services')}
        ${link('echo.html', 'echo', 'إيكو (متاح ٢٤ ساعة طول أيام الأسبوع)', 'Echo (available 24/7)', 'nav-echo')}
        ${link('tips.html', 'tips', 'نصائح', 'Tips')}
        ${link('followup.html', 'followup', 'مواعيدي', 'My visits')}
        ${link('book.html', 'book', 'احجز', 'Book', 'cta')}
        <button class="lang-toggle" type="button"><span lang="ar">English</span><span lang="en">عربي</span></button>
      </nav>
    </div>`;
  document.body.prepend(header);
  header.querySelector('.menu-btn').onclick = () => header.querySelector('.nav').classList.toggle('open');
  header.querySelector('.lang-toggle').onclick = () => setLang(isAr() ? 'en' : 'ar');

  const c = window.CLINIC;
  const footer = document.createElement('footer');
  footer.className = 'site-footer';
  footer.innerHTML = `
    <div class="wrap">
      <div>
        <strong><span lang="ar">عيادة علاء</span><span lang="en">Alaa Clinic</span></strong><br />
        <span lang="ar">125 شارع بورسعيد، الإبراهيمية، الإسكندرية — فوق مراتب يانسن</span>
        <span lang="en">125 Port Said St., Ibrahimia, Alexandria — above Janssen Mattresses</span>
      </div>
      <div>
        <a href="${c.MAP_URL}" target="_blank" rel="noopener">📍 <span lang="ar">الخريطة</span><span lang="en">Map</span></a>
        ${c.PHONE ? `<br /><a href="tel:${c.PHONE}">📞 ${c.PHONE}</a>` : ''}
        ${c.WHATSAPP ? `<br /><a href="https://wa.me/${c.WHATSAPP}" target="_blank" rel="noopener">💬 WhatsApp</a>` : ''}
      </div>
      <div>© ${new Date().getFullYear()} <span lang="ar">عيادة علاء</span><span lang="en">Alaa Clinic</span></div>
    </div>`;
  document.body.append(footer);
})();

function clinicClient() {
  return window.supabase.createClient(CLINIC.SUPABASE_URL, CLINIC.SUPABASE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

function fmtDay(d) {
  return new Date(d + (String(d).length === 10 ? 'T12:00:00Z' : '')).toLocaleDateString(
    isAr() ? 'ar-EG' : 'en-GB',
    { timeZone: CLINIC.TZ, weekday: 'long', day: 'numeric', month: 'long' }
  );
}
function fmtTime(ts) {
  return new Date(ts).toLocaleTimeString(isAr() ? 'ar-EG' : 'en-GB', {
    timeZone: CLINIC.TZ, hour: 'numeric', minute: '2-digit', hour12: true,
  });
}
function fmtDateTime(ts) {
  return new Date(ts).toLocaleString(isAr() ? 'ar-EG' : 'en-GB', {
    timeZone: CLINIC.TZ, weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
    hour: 'numeric', minute: '2-digit', hour12: true,
  });
}
function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}
// Convert Arabic-Indic digits to Latin so phone numbers/years parse.
function latinDigits(s) {
  return String(s || '').replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
}

function friendlyError(message) {
  const m = String(message || '').toLowerCase();
  if (m.includes('slot is full') || m.includes('no longer available'))
    return t('عذراً، هذا الموعد امتلأ الآن. اختر موعداً آخر.', 'Sorry, this time just filled up. Please pick another.');
  if (m.includes('already submitted')) return t('يبدو أن هذا الحجز تم إرساله بالفعل.', 'This booking seems to be submitted already.');
  if (m.includes('year of birth')) return t('من فضلك أدخل سنة ميلاد صحيحة.', 'Please enter a valid birth year.');
  if (m.includes('phone_already_registered') || m.includes('phone already registered'))
    return t('هذا الرقم مسجل بالفعل في العيادة. اختر "زرت العيادة من قبل".', 'This number is already registered. Choose "I have visited before".');
  if (m.includes('too many attempts')) return t('محاولات كثيرة. حاول مرة أخرى بعد ساعة.', 'Too many attempts. Please try again in an hour.');
  if (m.includes('whatsapp') || m.includes('mobile') || m.includes('egypt'))
    return t('اكتب رقم موبايل مصري صحيح (11 رقم يبدأ بـ 01).', 'Enter a valid Egyptian mobile number (11 digits starting with 01).');
  if (m.includes('invalid phone')) return t('رقم الموبايل غير صحيح.', 'The mobile number is not valid.');
  if (m.includes('token') || m.includes('expired'))
    return t('انتهت صلاحية الجلسة. ابحث برقمك مرة أخرى.', 'Your session expired. Please look up your number again.');
  if (m.includes('could not find the function') || m.includes('schema cache'))
    return t('هذه الخدمة غير متاحة حالياً. حاول لاحقاً.', 'This service is not available yet. Please try later.');
  return t('حدث خطأ. حاول مرة أخرى.', 'Something went wrong. Please try again.');
}
