/* ============================================================
   Zuu Online Shop — app.js (အစစ် build)
   Customer flow (၃ ဆင့်) + Admin + Supabase
   Guest checkout အဓိက; အကောင့် optional (Supabase Auth OTP)
   ============================================================ */

/* ---------- စည်းကမ်း ၄ ချက် (အစစ် စာသား) ----------
   မထည့်ဘူး: 'ငွေလက်ခံရရှိပါပြီရှင့်။ Order confirmed ✅'
   (ပြေစာ မှန်/မမှန် အရင် စစ်ရမယ်) */
const TERMS = [
  'လာပို့တဲ့ခါ ၁၀မိနစ်တွင်း ဖုန်းကိုင်ပေးပါရှင့်။ ၂ရက်တွင်း ဆက်သွယ် မရတာ / ရက်ချိန်းတာ ဖြစ်ခဲ့ရင် စရံ အဆုံးပါနော်။ ပို့တဲ့ရက်မှာ ဆက်သွယ်မရတာ/ရက်ချိန်းတာရှိလို့ အသီးတွေ မကောင်းတော့ရင် တာဝန်မယူပါဘူးနော်။',
  '‼️ပစ္စည်းလေး ရောက်တဲ့အခါ deli ရှေ့ ဖြစ်စေ / ကားဂိတ်မှာ ဖြစ်စေ ဖောက်စစ်ပေးပါနော်။ deli ရှေ့ (သို့) ဂိတ်တွင် ဖောက်မစစ်ဘဲ ပစ္စည်းကျန်တာ/မှားတာ ဖြစ်လျှင် တာဝန်ယူလို့မရလို့ပါနော်။',
  '‼️ဖောက်မစစ်နိုင်ပါက စပြီး ဖောက်တဲ့ vd ရိုက်ပို့ပေးပါရှင့်',
  '❌ ပစ္စည်းမစစ်ဘဲ ကျန်ပါက တာဝန်မယူပါ',
  '‼️ Delivery ပို့ချိန်ကို အတိအကျ သတ်မှတ်ပေးလို့ မရပါဘူးနော်။ လမ်းကြောင်းအလိုက် အစဉ်လိုက် ပို့တာမို့ အချိန်အတိအကျ ချိန်းထားရင်တောင် နောက်ကျနိုင်ပါတယ်ရှင့်။'
];

/* ---------- မှတ်ချက် ရွေးစရာများ (ဆိုင်က သတ်မှတ်ထားတာ၊ free text မရှိ) ---------- */
const NOTE_OPTIONS = [
  'ရုံးချိန်အတွင်း ပို့ရန်',
  'Delivery မအပ်ခင် ဖုန်းကြိုဆက်ရန်',
  'လာပို့ခါနီး ၁ နာရီ ကြိုဆက်ရန်',
  'ညနေ ၅ နာရီနောက်ပိုင်း ပို့ရန်',
  'အိမ်ရှေ့မှာ ထားခဲ့ပါ',
  'လုံခြုံရေးဂိတ်မှာ ထားခဲ့ပါ',
  'အောက်ဆင်းယူပါမယ်'
];

/* ---------- ကိုယ်ရေးကိုယ်တာ မူဝါဒ (Privacy Policy) ---------- */
const PRIVACY = [
  'ဘယ် အချက်အလက် ယူလဲ — နာမည်, ဖုန်းနံပါတ်, လိပ်စာ, မှာယူတဲ့ ပစ္စည်း နဲ့ ငွေလွှဲ ပြေစာပုံ ကို ယူပါတယ်။',
  'ဘာလို့ ယူလဲ — အော်ဒါ အတည်ပြုဖို့ နဲ့ ပစ္စည်း ပို့ဖို့ ပဲ သုံးပါတယ်။ တခြား ကိစ္စ အတွက် မသုံးပါဘူး။',
  'ဘယ်သူ မြင်လဲ — ဆိုင်ရှင် (Admin) ပဲ မြင်နိုင်ပါတယ်။ တခြားသူကို မပေး၊ မရောင်းပါဘူး။',
  'ဘယ်လောက် သိမ်းလဲ — အော်ဒါ မှတ်တမ်း အဖြစ် သိမ်းထားပါတယ်။ ဖျက်ချင်ရင် ဆိုင်ကို ဆက်သွယ်ပါ။',
  'ဆက်သွယ်ရန် — ဖုန်း 09 690951338 • Telegram @Zuuzuushopsupport_bot'
];

/* ဆက်သွယ်ရန် အပိုဒ် — နှိပ်လို့ရတဲ့ link တွေ (ဖုန်း → dialer, Telegram → support bot) */
const PRIVACY_CONTACT_HTML = 'ဆက်သွယ်ရန် — ဖုန်း <a href="tel:+959690951338">09 690951338</a> • Telegram <a href="https://t.me/Zuuzuushopsupport_bot" target="_blank" rel="noopener">@Zuuzuushopsupport_bot</a>';

const CAT_LABELS = { food: 'စားသောက်ကုန်', beauty: 'အလှကုန်', nails: 'အလှကုန်', lashes: 'အလှကုန်' };
const STATUS_LABELS = {
  pending: 'စောင့်နေသည်', confirmed: 'အတည်ပြု', preparing: 'ပြင်ဆင်နေသည်',
  delivered: 'ပို့ပြီး', cancelled: 'ပယ်ဖျက်', payment_failed: 'ငွေမဝင်'
};
const STATUS_ORDER = ['pending', 'confirmed', 'preparing', 'delivered'];
/* ငွေရှင်းနည်းတွေ — စရံ/ကားဂိတ်ခ ပမာဏက Admin settings က ဖတ်တယ် (နံပါတ် ၇၊ 2026-12-31)။
   Admin မှာ စရံ 10,000 ပြောင်းရင် ဝယ်သူဘက်မှာလည်း 10,000 လိုက်ပြောင်းတယ်။ */
function payMethods() {
  return [
    { id: 'deposit', label: 'စရံ ' + fmt(depositAmount()) + ' ပေးသွင်းရန်',
      hint: 'စရံ ' + fmt(depositAmount()) + ' ကျပ် ပဲ အရင် လွှဲပြီး ကျန်ငွေ ပစ္စည်းရောက်မှ ပေးပါ' },
    { id: 'full_product', label: 'ပစ္စည်းဖိုးရှင်းရန်', hint: 'ပစ္စည်းဖိုး အပြည့် လွှဲ — ပို့ခ ကျန်ငွေ အဖြစ် ရောက်မှ ပေး' },
    { id: 'full_all', label: 'ပစ္စည်း+deliခ တစ်ခါတည်းရှင်းရန်', hint: 'ပစ္စည်းဖိုး + ပို့ခ အကုန် တစ်ခါတည်း လွှဲ' },
    { id: 'bus_gate', label: 'နယ်ဝေး ကားဂိတ်တင်ရန်', hint: 'ပစ္စည်းဖိုး + ကားဂိတ်ခ ' + fmt(gateFee()) + ' ကျပ်' }
  ];
}
function payMethodLabel(id) {
  const m = payMethods().find(x => x.id === id);
  return m ? m.label : id;
}

/* ---------- State ---------- */
let PRODUCTS = [], TOWNSHIPS = [], SETTINGS = {};
let DATA_ERROR = '';
let cart = {};            // productId -> qty
let category = 'food';
let step = 1;             // 1 products, 2 cart, 3 checkout, 4 success/voucher
let coStep = 1;           // checkout အတွင်း အဆင့် ၁/၂/၃
let searchQ = '';         // ပစ္စည်း ရှာရန်
let lastOrder = null;     // တင်ပြီးတဲ့ အော်ဒါ (voucher ပြရန်)
let lastOrderItems = [];
let route = 'customer';   // 'customer' | 'admin'
let adminUser = null;
let adminTab = 'orders';
let reportSub = 'prep';   // စာရင်း tab: 'prep' ပြင်ဆင်ရန် | 'sales' အရောင်း | 'dayclose' နေ့ပိတ်
let salesPeriod = 'today';
let prepDone = {};        // ပြင်ဆင်ရန် ✓ မှတ်ထားတာ (product_name -> bool)
let dayCloseDate = '';    // နေ့ပိတ်စာရင်း ရက်စွဲ (YYYY-MM-DD, ရန်ကုန်ရက်) — '' ဆို ဒီနေ့
let dayCloseDone = {};    // နေ့ပိတ် ✓ မှတ်ထားတာ (date|product_name -> bool)
let orderTab = 'new';   // Admin အော်ဒါ: 'new' အသစ် | 'confirmed' အတည်ပြု | 'payfail' ငွေမဝင်
let adminOrders = [];
let auditLogs = [];        // Admin မှတ်တမ်း [{order_no, action, actor_email, detail, created_at}]
let auditLoadError = false;
let adminPollTimer = null;
let blockedPhones = [];      // ပိတ်ထားတဲ့ ဖုန်းနံပါတ်တွေ [{phone, created_at}]
let blockedLoadError = false; // SQL မ� run ရသေးရင် true
let adminProducts = [];
let adminDataLoaded = false;  // Admin data ဖတ်ပြီးပြီလား (session နဲ့ ဝင်ရင် အလွတ် မပြအောင်)
let adminLoading = false;
let adminChecked = false;   // session စစ်ပြီးပြီလား
let adminLoadError = '';
let checkoutSettingsBusy = false; // checkout data အသစ်ဖတ်နေဆဲ ထပ်မဖတ်အောင်
let lastCheckoutRefresh = 0;      // checkout data နောက်ဆုံးဖတ်ချိန်
let placeBusy = false;            // Order submit lock (၂ ခါ နှိပ်မိရင် တစ်ခုတည်း)
/* Validation အနီစာ: မြို့နယ်ရွေး/ဖြည့်နေတုန်း မပြ — နောက်တစ်ဆင့်/Order
   နှိပ်လို့ မပြည့်မှ လိုတဲ့နေရာမှာပဲ ပြမယ် (Htoo 2027-01-02) */
let coInfoErrorsShown = false;    // အဆင့် ၁ ဆက်နှိပ်ပြီး မပြည့်ခဲ့ရင် true
let coGateErrorShown = false;     // အဆင့် ၂ ဆက်နှိပ်ပြီး ဂိတ် မဖြည့်ခဲ့ရင် true
let trackResult = null;
let trackError = '';
let detailsOpen = {};     // productId -> bool

const co = {
  name: '', phone: '', township: '', address: '', note: '', noteOpts: [], noteOpen: false,
  method: null, terms: false, busGate: '',
  transferType: null, receiptFile: null, receiptPreview: '', receiptCheck: null
};

try { cart = JSON.parse(localStorage.getItem('zuu_cart') || '{}') || {}; } catch (e) { cart = {}; }
function saveCart() { try { localStorage.setItem('zuu_cart', JSON.stringify(cart)); } catch (e) {} }

/* ---------- Helpers ---------- */
const $ = s => document.querySelector(s);
const app = () => $('#app');
function fmt(n) { return Number(n || 0).toLocaleString('en-US'); }
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function fmtDate(iso) {
  const d = new Date(iso || Date.now());
  const p = n => String(n).padStart(2, '0');
  return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear() +
    ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
}
let toastTimer = null;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}
function copyText(txt, msg) {
  const done = () => toast(msg || 'ကူးယူပြီးပါပြီ');
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).then(done).catch(() => fallbackCopy(txt, done));
  } else fallbackCopy(txt, done);
}
function fallbackCopy(txt, done) {
  const ta = document.createElement('textarea');
  ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
  document.body.appendChild(ta); ta.select();
  try { document.execCommand('copy'); done(); } catch (e) {}
  document.body.removeChild(ta);
}

/* ---------- Settings helpers ---------- */
const S = k => SETTINGS[k] !== undefined && SETTINGS[k] !== '' ? SETTINGS[k] : null;
const depositAmount = () => parseInt(S('deposit_amount') || '5000', 10);
const gateFee = () => parseInt(S('bus_gate_fee') || '4000', 10);
const DEFAULT_PAY_NUMBER = '09796060769';
const kpayNumber = () => S('kpay_number') || DEFAULT_PAY_NUMBER;
const waveNumber = () => S('wave_number') || DEFAULT_PAY_NUMBER;
/* QR ပုံ: settings မှာ kpay_qr_url / wave_qr_url ထည့်ထားရင် အဲဒါသုံး။
   နံပါတ် ပြောင်းထားပြီး QR အသစ် မထည့်ရသေးရင် QR ဟောင်း (နံပါတ်ဟောင်း)
   မပြဘူး — ဝယ်သူ နံပါတ်ဟောင်းကို လွှဲမိတာ ကာကွယ်ဖို့။ */
function payQrSrc(isK) {
  const url = S(isK ? 'kpay_qr_url' : 'wave_qr_url');
  if (url) return url;
  const num = isK ? kpayNumber() : waveNumber();
  if (num !== DEFAULT_PAY_NUMBER) return '';
  return 'photos/' + (isK ? 'kpay-qr.png' : 'wavepay-qr.png');
}
const accountName = () => S('account_name') || 'Linn Htoo Naing';
const shopName = () => S('shop_name') || 'Zuu Online Shop';

/* ---------- Stock အရေအတွက် (2026-12-31) ----------
   stock_qty မသတ်မှတ်ထား (null) = အကန့်အသတ်မရှိ (∞) — ကြိုက်သလောက် အော်ဒါ ဝင်နိုင်။
   သတ်မှတ်ထားရင် အဲဒီအရေအတွက်ပဲ: နည်းရင် ကျန်တာပြ၊ 0 ဆို ကုန်သွားပြီ။
   အတည်ပြုရင် server က လျော့၊ ပယ်ဖျက်/ငွေမဝင်ရင် ပြန်တိုး (SQL trigger)။ */
function stockQty(p) {
  return (p && p.stock_qty !== null && p.stock_qty !== undefined && p.stock_qty !== '')
    ? Math.max(0, parseInt(p.stock_qty, 10) || 0) : null;
}
function isSoldOut(p) { return !p || p.in_stock === false || stockQty(p) === 0; }
function stockCap(p) { const q = stockQty(p); return q === null ? 50 : Math.min(50, q); }
function lowStockHTML(p) {
  const q = stockQty(p);
  if (q === null || q === 0 || q > 5 || p.in_stock === false) return '';
  return '<div class="p-stock-low">⚠️ ' + q + ' ခုပဲ ကျန်တယ်</div>';
}

/* ---------- Cart ---------- */
function cartEntries() {
  return Object.keys(cart).map(id => {
    const p = PRODUCTS.find(x => x.id === id);
    // ကုန်သွားတဲ့ ပစ္စည်း cart ထဲမှာ ရှိနေရင် ရေတွက်မယ် မဟုတ်ဘူး။
    // Stock ကျန်တာထက် cart မှာ ပိုနေရင် ကျန်သလောက်ပဲ ရေတွက်မယ်။
    if (!p || isSoldOut(p) || !(cart[id] > 0)) return null;
    return { p, qty: Math.min(cart[id], stockCap(p)) };
  }).filter(Boolean);
}
function cartCount() { return cartEntries().reduce((a, e) => a + e.qty, 0); }
/* ---------- နှစ်ကုန် အထူးလျှော့ဈေး 3% (Banner မှာ 3%–5% OFF ပြ) (2026-12-29 ~ 2027-01-01 00:00 Yangon) ----------
   အချိန်ကုန်ရင် banner ပျောက် + ဈေးပုံမှန် အလိုအလျောက် ပြန်။
   Server (create_order) မှာလည်း အချိန်တူ စည်းကမ်း ပါတယ် (SQL)။ */
const PROMO_PERCENT = 3;
const PROMO_END = Date.parse('2027-01-01T00:00:00+06:30');
function promoActive() { return Date.now() < PROMO_END; }
function effDiscount(p) {
  return Math.max(p.discount_percent || 0, promoActive() ? PROMO_PERCENT : 0);
}
// လျော့ဈေး % ရှိရင် လျော့ပြီးဈေး (အတိအကျ၊ မဝိုင်းဘူး)
function effPrice(p) {
  const d = effDiscount(p);
  return d > 0 ? Math.round(p.price * (100 - d) / 100) : p.price;
}
let promoTimer = null;
function promoBannerHTML() {
  if (!promoActive()) return '';
  return '<div class="promo-banner" id="promoBanner">' +
    '<div class="promo-top">' +
      '<div class="promo-txt"><div class="promo-en">🎉 HAPPY NEW YEAR</div>' +
      '<div class="promo-title">နှစ်ကုန် အထူးလျှော့ဈေး</div></div>' +
      '<div class="promo-off"><b>3%–5%</b> <span>OFF</span></div>' +
    '</div>' +
    '<div class="promo-count" id="promoCount"></div>' +
  '</div>';
}
function startPromoCountdown() {
  clearInterval(promoTimer);
  const el = document.getElementById('promoCount');
  if (!el) return;
  const tick = () => {
    const left = PROMO_END - Date.now();
    if (left <= 0) {
      clearInterval(promoTimer);
      // အချိန်ကုန် — banner ဖြုတ်၊ ပစ္စည်းမျက်နှာမှာဆို ဈေးပုံမှန် ပြန်ပြ
      if (route === 'customer' && step === 1) { renderProducts(); renderCartBar(); }
      else { const b = document.getElementById('promoBanner'); if (b) b.remove(); }
      return;
    }
    const sec = Math.floor(left / 1000);
    const d = Math.floor(sec / 86400), h = Math.floor(sec % 86400 / 3600),
          m = Math.floor(sec % 3600 / 60), ss = sec % 60;
    const p2 = n => String(n).padStart(2, '0');
    el.innerHTML =
      '<span><b>' + p2(d) + '</b> ရက်</span>' +
      '<span><b>' + p2(h) + '</b> နာရီ</span>' +
      '<span><b>' + p2(m) + '</b> မိနစ်</span>' +
      '<span><b>' + p2(ss) + '</b> စက္ကန့်</span>';
  };
  tick();
  promoTimer = setInterval(tick, 1000);
}
function productTotal() { return cartEntries().reduce((a, e) => a + e.qty * effPrice(e.p), 0); }
function setQty(id, qty) {
  // ကုန်သွားတဲ့ ပစ္စည်း ထပ်ထည့်လို့ မရဘူး
  const p0 = PRODUCTS.find(x => x.id === id);
  if (p0 && isSoldOut(p0)) qty = 0;
  qty = Math.max(0, Math.min(p0 ? stockCap(p0) : 50, qty));
  if (qty === 0) delete cart[id]; else cart[id] = qty;
  saveCart();
  renderCartBar();
  // လူကြိုက်အများဆုံး အပိုင်းနဲ့ ပစ္စည်းအားလုံးထဲမှာ ကတ် ၂ ခု ရှိနိုင်လို့ အကုန် update
  document.querySelectorAll('[data-pcard="' + id + '"]').forEach(card => updateCardQty(card, id));
  // ဓာတ်ပုံ popup ပွင့်နေရင် qty sync
  const pq = document.querySelector('[data-photo-qty="' + id + '"]');
  if (pq) {
    pq.textContent = cart[id] || 0;
    const pd = document.querySelector('[data-photo-dec="' + id + '"]');
    if (pd) pd.disabled = (cart[id] || 0) === 0;
    const pi = document.querySelector('[data-photo-inc="' + id + '"]');
    if (pi && p0) pi.disabled = isSoldOut(p0) || (cart[id] || 0) >= stockCap(p0);
  }
}
function townshipFee() {
  if (co.method === 'bus_gate') return gateFee();
  const t = TOWNSHIPS.find(x => x.name === co.township);
  return t ? t.fee : 0;
}
function totals() {
  const pt = productTotal();
  const fee = cartCount() ? townshipFee() : 0;
  const total = pt + fee;
  let payNow = 0, remaining = 0;
  if (co.method === 'deposit') { payNow = depositAmount(); remaining = total - payNow; }
  else if (co.method === 'full_product') { payNow = pt; remaining = fee; }
  else if (co.method === 'full_all' || co.method === 'bus_gate') { payNow = total; remaining = 0; }
  return { pt, fee, total, payNow, remaining };
}

/* ---------- Timeout: network ကြာရင် spinner ကပ်မနေအောင် ---------- */
function withTimeout(promise, ms) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error('အချိန်ကြာနေပါတယ် — အင်တာနက် စစ်ပြီး ပြန်ကြိုးစားပါ')), ms))
  ]);
}

/* Customer ကို English raw error မပြဘူး — မြန်မာစာပါတဲ့ message ပဲ ပြပြီး
   ကျန်တာ fallback မြန်မာစာ ပြမယ်။ (Admin alert တွေက အသေးစိတ် ဆက်ပြတယ်) */
function customerErrMsg(e, fallback) {
  const m = (e && e.message) || '';
  if (/[\u1000-\u109F]/.test(m)) return m;
  if (/expired|invalid.*(token|otp|code)|token.*invalid/i.test(m))
    return 'OTP ကုဒ် မှားနေပါတယ် (သို့) သက်တမ်းကုန်သွားပါပြီ — ကုဒ်အသစ် ပြန်တောင်းပေးပါ';
  if (/rate limit|too many/i.test(m))
    return 'ခဏစောင့်ပြီးမှ ထပ်ကြိုးစားပေးပါ';
  if (/invalid.*email|email.*invalid/i.test(m))
    return 'Email မှန်/မမှန် စစ်ပေးပါ';
  console.error(e);
  return fallback;
}

/* ---------- Routing ---------- */
/* Admin board က login session (ဆိုင် email OTP) ရှိမှ ပွင့်တယ်။
   Link (#admin / ?admin) နဲ့ ဝင်ပေါက် မရှိတော့ဘူး။ */
function cleanAdminUrl() {
  const q = new URLSearchParams(location.search);
  let changed = false;
  if (q.has('admin')) { q.delete('admin'); changed = true; }
  if ((location.hash || '').toLowerCase().replace(/\/+$/, '') === '#admin') changed = true;
  if (changed) {
    const qs = q.toString();
    history.replaceState(null, '', location.pathname + (qs ? '?' + qs : ''));
  }
}
function goAdmin() {
  if (!adminUser) { route = 'customer'; render(); return; }
  route = 'admin'; render(); ensureAdminData();
}
function goCustomer() {
  cleanAdminUrl();
  route = 'customer'; step = 1; coStep = 1; render();
}

/* ---------- Init ---------- */
document.addEventListener('DOMContentLoaded', init);

async function init() {
  window.__zuuBooted = true;
  // Supabase library (CDN) load မရရင် ရှင်းရှင်း ပြမယ် (spinner ကပ်မနေအောင်)
  if (!window.supabase || typeof sb === 'undefined' || !sb || typeof loadProducts !== 'function') {
    DATA_ERROR = 'အင်တာနက် ချိတ်ပြီး ပြန်ဖွင့်ပေးပါ။';
    route = 'customer';
    render();
    return;
  }
  // shrinking header
  const sticky = $('#stickyTop');
  window.addEventListener('scroll', () => {
    sticky.classList.toggle('shrunk', window.scrollY > 24);
  }, { passive: true });

  $('#accountBtn').addEventListener('click', openAccountSheet);
  $('#trackHeaderBtn').addEventListener('click', openTrack);
  $('#termsFooterLink').addEventListener('click', e => { e.preventDefault(); openTermsModal(); });
  $('#privacyFooterLink').addEventListener('click', e => { e.preventDefault(); openPrivacyModal(); });

  cleanAdminUrl();
  route = 'customer';
  // အရင် ဝင်ဖူးတဲ့ ဝယ်သူ — သိမ်းထားတဲ့ ပစ္စည်းစာရင်း အရင်ပြ၊ နောက်မှ အသစ် ပြန်ယူ
  const cached = readCache();
  if (cached) {
    PRODUCTS = cached.products; TOWNSHIPS = cached.townships; SETTINGS = cached.settings;
    render();
  }
  adminUser = await withTimeout(getAdminUser(), 10000).catch(() => null);
  adminChecked = true;
  if (adminUser) $('#accountBtnText').textContent = 'အကောင့် ✓';
  await loadData(!!cached);
  if (cached) {
    // checkout ရောက်နေရင် form မပျက်အောင် ပြန်မဆွဲဘူး — data ပဲ အသစ်ဖြစ်သွားမယ်
    if (route === 'customer' && step === 1) { renderProducts(); renderCartBar(); }
  } else {
    render();
  }
}

/* ---------- ပစ္စည်းစာရင်း cache (ဒုတိယအကြိမ် ဝင်ရင် ချက်ချင်းပေါ်အောင်) ---------- */
const CACHE_KEY = 'zuu-shop-cache-v1';
function saveCache() {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({
      at: Date.now(), products: PRODUCTS, townships: TOWNSHIPS, settings: SETTINGS
    }));
  } catch (e) { /* သိမ်းမရလည်း ဆိုင်အလုပ် မထိခိုက်ဘူး */ }
}
function readCache() {
  try {
    const c = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
    if (!c || !Array.isArray(c.products) || !c.products.length) return null;
    if (!Array.isArray(c.townships) || !c.settings) return null;
    if (Date.now() - c.at > 24 * 60 * 60 * 1000) return null;  // ၁ ရက်ထက် ကြာရင် မသုံးဘူး
    return c;
  } catch (e) { return null; }
}

async function loadData(silent) {
  try {
    const [p, t, s] = await withTimeout(Promise.all([loadProducts(), loadTownships(), loadSettings()]), 15000);
    PRODUCTS = p; TOWNSHIPS = t; SETTINGS = s;
    if (!PRODUCTS.length && !TOWNSHIPS.length) {
      DATA_ERROR = silent ? '' :
        'ပစ္စည်းစာရင်း တင်လို့ မရသေးပါ — ခဏနေမှ ပြန်ဖွင့်ပေးပါ။';
    } else {
      DATA_ERROR = '';
      saveCache();
    }
  } catch (e) {
    console.error(e);
    // cache ပြထားပြီးသားဆိုရင် error မပြဘူး — သိမ်းထားတာနဲ့ ဆက်သုံးလို့ရတယ်
    if (!silent) {
      DATA_ERROR = 'ချိတ်ဆက်မှု မရပါ — အင်တာနက် စစ်ပြီး ပြန်ဖွင့်ပေးပါ။';
    }
  }
}

/* ---------- Render root ---------- */
/* အလှကုန် tab မှာပဲ ပန်းရောင် — checkout/ဘောင်ချာ/Admin အစိမ်းပဲ */
function applyTheme() {
  document.body.classList.toggle('beauty-theme',
    route === 'customer' && step === 1 && category === 'beauty');
}

function render() {
  window.__zuuReady = true;
  if (route === 'admin' && !adminUser) route = 'customer';
  applyTheme();
  document.body.classList.toggle('admin-mode', route === 'admin');
  $('#stepsBar').style.display = route === 'admin' ? 'none' : '';
  $('#siteFooter').style.display = route === 'admin' ? 'none' : '';
  $('#accountBtn').style.display = route === 'admin' ? 'none' : '';
  $('#trackHeaderBtn').style.display = route === 'admin' ? 'none' : '';
  updateSteps();
  if (route === 'admin') { renderCartBar(); renderAdmin(); return; }  // Admin မှာ cart bar မပြဘူး
  if (step === 1) renderProducts();
  else if (step === 2) renderCart();
  else if (step === 3) renderCheckout();
  else renderVoucher();
  renderCartBar();
  window.scrollTo(0, 0);
}

function updateSteps() {
  const cur = step <= 2 ? 1 : step === 3 ? 2 : 3;
  for (let i = 1; i <= 3; i++) {
    const pill = $('#stepPill' + i);
    pill.classList.remove('now', 'done');
    if (route === 'customer') {
      if (i < cur) { pill.classList.add('done'); pill.textContent = '✓ ' + ['၁ ပစ္စည်း ရွေး', '၂ အော်ဒါတင်', '၃ ဘောင်ချာ'][i - 1]; }
      else if (i === cur) { pill.classList.add('now'); pill.textContent = ['၁ ပစ္စည်း ရွေး', '၂ အော်ဒါတင်', '၃ ဘောင်ချာ'][i - 1]; }
      else pill.textContent = ['၁ ပစ္စည်း ရွေး', '၂ အော်ဒါတင်', '၃ ဘောင်ချာ'][i - 1];
    }
  }
}

function navTo(n, back) {
  step = n;
  render();
  const page = app().firstElementChild;
  if (page) page.classList.add(back ? 'page-enter-back' : 'page-enter');
}

/* Header က Order စစ် — အလယ် popup (modal) ပေါ်မယ်၊ နေရာမရွေ့ဘူး */
function openTrack() {
  openModal('<button class="modal-close" id="mClose">✕</button><h3>🔍 အော်ဒါ အခြေအနေ စစ်ရန်</h3>' +
    '<div class="muted" style="margin-bottom:10px">Order နံပါတ် + ဖုန်းနံပါတ် နဲ့ စစ်လို့ရပါတယ်</div>' +
    '<div class="field"><label>Order နံပါတ်</label><input id="trackNo" placeholder="ဥပမာ ZUU-123456" autocomplete="off"></div>' +
    '<div class="field"><label>ဖုန်းနံပါတ်</label><input id="trackPhone" placeholder="09xxxxxxxxx" inputmode="tel" autocomplete="off"></div>' +
    '<button class="btn" id="trackBtn">စစ်မယ်</button>' +
    '<div id="trackOut"></div>', 'modal-center');
  $('#mClose').addEventListener('click', closeModal);
  $('#trackBtn').addEventListener('click', doTrack);
  const inp = $('#trackNo');
  if (inp) setTimeout(() => inp.focus({ preventScroll: true }), 100);
}

function renderCartBar() {
  let bar = document.querySelector('.cart-bar');
  if (route !== 'customer' || step !== 1) { if (bar) bar.remove(); return; }
  if (!bar) {
    bar = document.createElement('div');
    bar.className = 'cart-bar';
    bar.innerHTML = '<div class="cart-bar-inner"><button class="cart-btn" id="cartGoBtn"></button></div>';
    document.body.appendChild(bar);
    bar.querySelector('#cartGoBtn').addEventListener('click', () => {
      if (cartCount() > 0) navTo(2, false);
    });
  }
  const btn = bar.querySelector('#cartGoBtn');
  const n = cartCount();
  btn.disabled = n === 0;
  btn.innerHTML = n === 0
    ? '<span class="cart-left"><span class="cart-count">🛒 ပစ္စည်း ရွေးပေးပါ</span></span>' +
      '<span class="cart-go">Cart ကြည့်မယ် ›</span>'
    : '<span class="cart-left"><span class="cart-count">🛒 ' + n + ' · စုစုပေါင်း</span>' +
      '<span class="cart-amount">' + fmt(productTotal()) + ' ကျပ်</span></span>' +
      '<span class="cart-go">Cart ကြည့်မယ် ›</span>';
}

/* ============================================================
   CUSTOMER — Step 1: ပစ္စည်း ရွေး
   ============================================================ */
function popularStripHTML(popular) {
  return '<div class="section-title">🔥 လူကြိုက်အများဆုံး</div>' +
    '<div class="pop-strip pop-n' + popular.length + '">' + popular.map(p => {
      const photo = p.image_url
        ? '<img src="' + esc(p.image_url) + '" alt="' + esc(p.name) + '" loading="lazy">'
        : '<span class="pop-emoji">' + (p.category === 'beauty' ? '💅' : '🥭') + '</span>';
      const so = isSoldOut(p);
      return '<button class="pop-chip' + (so ? ' sold-out' : '') + '" data-pop-jump="' + p.id + '">' + photo +
        '<span class="pop-text"><span class="pop-name">' + esc(p.name) + '</span>' +
        (so ? '<span class="pop-price soldout">ကုန်သွားပြီ</span>'
            : '<span class="pop-price' + (effDiscount(p) > 0 ? ' disc' : '') + '">' + fmt(effPrice(p)) + ' ကျပ်</span>') +
        '</span></button>';
    }).join('') + '</div>';
}

function faqHTML() {
  const items = [
    ['🚚 ပို့ချိန် ဘယ်လောက်ကြာလဲ',
     'ရန်ကုန်မြို့တွင်း ဒီနေ့မှာရင် မနက်ဖန် ပို့ပေးပါတယ်။ လမ်းကြောင်းအလိုက် အစဉ်လိုက် ပို့တာမို့ အချိန်အတိအကျ ချိန်းပေးလို့ မရပါဘူးနော်။'],
    ['💳 စရံ ဘယ်လိုပေးရလဲ',
     'စရံ ' + fmt(depositAmount()) + ' ကျပ် ကို KPay / WavePay နဲ့ အရင် လွှဲပေးရပါတယ်။ ကျန်ငွေက ပစ္စည်းရောက်မှ ပေးလို့ရပါတယ်။ ပစ္စည်းဖိုး အပြည့် (သို့) ပစ္စည်း+ပို့ခ အကုန် တစ်ခါတည်း ရှင်းလို့လည်း ရပါတယ်။'],
    ['📦 နယ်ဝေး ပို့လို့ရလား',
     'ရပါတယ် — ကားဂိတ်တင် ပို့ပေးပါတယ်။ ပစ္စည်းဖိုး + ကားဂိတ်ခ ' + fmt(gateFee()) + ' ကျပ် တစ်ခါတည်း လွှဲပေးရပါတယ်။'],
    ['🧾 ငွေရှင်းနည်း ဘယ်လိုလုပ်လဲ',
     'KPay / WavePay နံပါတ်ကို ပေးရမယ့်ပမာဏ အတိအကျ လွှဲပြီး၊ ငွေလွှဲပြေစာပုံ (screenshot) တင်ပေးပါ။ ဆိုင်က ပြေစာစစ်ပြီး အတည်ပြုပေးပါမယ်။']
  ];
  return '<div class="faq-wrap"><div class="section-title">❓ အမေးများဆုံး မေးခွန်းများ</div>' +
    items.map(it => '<details class="faq-item"><summary><span class="faq-q">' + it[0] + '</span><span class="faq-arrow">▾</span></summary>' +
      '<div class="faq-answer">' + esc(it[1]) + '</div></details>').join('') +
    '</div>';
}

function catBodyHTML() {
  const q = searchQ.trim().toLowerCase();
  const list = PRODUCTS.filter(p => p.category === category &&
    (!q || String(p.name || '').toLowerCase().includes(q) || String(p.pack || '').toLowerCase().includes(q)));
  if (list.length) {
    let html = '';
    if (!q) {
      const popular = PRODUCTS.filter(p => p.category === category && p.is_popular === true).slice(0, 4);
      if (popular.length) {
        html = popularStripHTML(popular) +
          '<div class="section-title" style="margin-top:18px">ပစ္စည်းအားလုံး</div>';
      }
    } else {
      html = '<div class="section-title">ရှာတွေ့တာ ' + list.length + ' မျိုး</div>';
    }
    html += '<div class="plist">' + list.map(p => productCardHTML(p)).join('') + '</div>';
    return html;
  }
  if (q) return '<div class="coming-soon"><div class="big">🔍</div><b>မတွေ့ပါ</b>“' + esc(searchQ.trim()) + '” နဲ့ ကိုက်တာ မရှိပါ</div>';
  if (category === 'food') {
    return '<div class="coming-soon"><div class="big">🍲</div><b>ပစ္စည်း မရှိသေးပါ</b>မကြာမီ ပစ္စည်းတွေ ထည့်ပေးပါမယ်</div>';
  }
  return '<div class="coming-soon"><div class="big">✨</div><b>မကြာမီ လာမည်</b>' +
    esc(CAT_LABELS[category]) + ' ပစ္စည်းတွေ မကြာမီ ရောက်ပါမယ်</div>';
}

function bindCatBody() {
  document.querySelectorAll('[data-pop-jump]').forEach(b =>
    b.addEventListener('click', () => {
      const card = document.querySelector('[data-pcard="' + b.dataset.popJump + '"]');
      if (!card) return;
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      card.classList.remove('flash');
      void card.offsetWidth;
      card.classList.add('flash');
    }));
  document.querySelectorAll('[data-pcard]').forEach(bindCard);
}

function renderProducts() {
  const empty = DATA_ERROR
    ? '<div class="alert err">' + esc(DATA_ERROR) + '<br><button class="btn btn-sm mt" id="dataReloadBtn">ပြန်ဖွင့်မယ်</button></div>'
    : '';
  app().innerHTML =
    '<div class="page">' + empty +
    '<div class="search-box"><span class="search-ic">🔍</span>' +
      '<input id="searchInput" type="search" placeholder="ရှာရန်…" value="' + esc(searchQ) + '" autocomplete="off">' +
      (searchQ ? '<button class="search-clear" id="searchClear" aria-label="ရှင်းမယ်">✕</button>' : '') +
    '</div>' +
    '<div class="cat-bar">' +
      ['food', 'beauty'].map(c =>
        '<button class="cat-btn' + (category === c ? ' active' : '') + '" data-cat="' + c + '">' +
        (c === 'food' ? '🧺 ' : '💄 ') + CAT_LABELS[c] + '</button>'
      ).join('') +
    '</div>' +
    promoBannerHTML() +
    '<div id="catBody">' + catBodyHTML() + '</div>' +
    faqHTML() +
    '</div>';

  const drb = $('#dataReloadBtn');
  if (drb) drb.addEventListener('click', () => location.reload());
  document.querySelectorAll('.cat-btn').forEach(b =>
    b.addEventListener('click', () => { category = b.dataset.cat; applyTheme(); renderProducts(); renderCartBar(); }));
  const si = $('#searchInput');
  si.addEventListener('input', () => {
    searchQ = si.value;
    $('#catBody').innerHTML = catBodyHTML();
    bindCatBody();
    const clr = $('#searchClear');
    if (searchQ && !clr) renderProducts(), setTimeout(() => { const n = $('#searchInput'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 0);
  });
  const clr = $('#searchClear');
  if (clr) clr.addEventListener('click', () => { searchQ = ''; renderProducts(); renderCartBar(); });
  bindCatBody();
  startPromoCountdown();
}

/* ============================================================
   CUSTOMER — Cart မျက်နှာ
   ============================================================ */
function renderCart() {
  const entries = cartEntries();
  if (!entries.length) {
    app().innerHTML = '<div class="page">' +
      '<button class="btn btn-ghost btn-sm mb" id="cartBackBtn">← ပစ္စည်း ပြန်ရွေး</button>' +
      '<div class="coming-soon"><div class="big">🛒</div><b>Cart ဗလာပါ</b>ပစ္စည်း အရင် ရွေးပေးပါ</div></div>';
    $('#cartBackBtn').addEventListener('click', () => navTo(1, true));
    return;
  }
  app().innerHTML =
    '<div class="page">' +
    '<button class="btn btn-ghost btn-sm mb" id="cartBackBtn">← ပစ္စည်း ပြန်ရွေး</button>' +
    '<div class="section-title">🛒 ရွေးထားသော ပစ္စည်းများ</div>' +
    '<div class="card cart-list">' +
      entries.map(e =>
        '<div class="cart-item" data-cart-item="' + e.p.id + '">' +
          (e.p.image_url
            ? '<img src="' + esc(e.p.image_url) + '" alt="' + esc(e.p.name) + '">'
            : '<span class="cart-ph">' + (e.p.category === 'beauty' ? '💅' : '🥭') + '</span>') +
          '<div class="cart-item-body"><div class="p-name">' + esc(e.p.name) + '</div>' +
            (e.p.pack ? '<div class="p-pack">' + esc(e.p.pack) + '</div>' : '') +
            '<div class="p-price' + (effDiscount(e.p) > 0 ? ' disc' : '') + '">' + fmt(effPrice(e.p)) + ' ကျပ်' +
              (effDiscount(e.p) > 0 ? ' <span class="p-price-old">' + fmt(e.p.price) + '</span>' : '') + '</div>' +
            '<button class="cart-remove" data-cart-remove="' + e.p.id + '">🗑️ ဖျက်မယ်</button></div>' +
          '<div class="stepper cart-stepper">' +
            '<button data-cart-dec="' + e.p.id + '">−</button>' +
            '<span class="qty">' + e.qty + '</span>' +
            '<button data-cart-inc="' + e.p.id + '"' + (e.qty >= stockCap(e.p) ? ' disabled' : '') + '>+</button>' +
          '</div>' +
        '</div>').join('') +
    '</div>' +
    '<div class="card"><div class="section-title">စုစုပေါင်း အကောင့်</div>' +
      '<div class="sum-row"><span>ပစ္စည်းတန်ဖိုး (' + cartCount() + ' ခု)</span><span>' + fmt(productTotal()) + ' ကျပ်</span></div>' +
      '<div class="sum-row"><span>ပို့ဆောင်ခ</span><span class="muted">မြို့နယ်အလိုက်</span></div>' +
      '<div class="sum-row total"><span>စုစုပေါင်း</span><span>' + fmt(productTotal()) + ' ကျပ် + ပို့ခ</span></div>' +
      '<div class="muted small" style="margin-top:6px">ℹ️ ပို့ဆောင်ခ နေရာဒေသအလိုက် ကွာခြားနိုင်ပါသည်။</div>' +
    '</div>' +
    '<button class="btn" id="cartCheckoutBtn">အော်ဒါတင်ရန် ဆက်သွားမယ်</button>' +
    '</div>';
  $('#cartBackBtn').addEventListener('click', () => navTo(1, true));
  $('#cartCheckoutBtn').addEventListener('click', () => { coStep = 1; coInfoErrorsShown = false; coGateErrorShown = false; navTo(3, false); });
  document.querySelectorAll('[data-cart-inc]').forEach(b =>
    b.addEventListener('click', () => { setQty(b.dataset.cartInc, (cart[b.dataset.cartInc] || 0) + 1); renderCart(); }));
  document.querySelectorAll('[data-cart-dec]').forEach(b =>
    b.addEventListener('click', () => { setQty(b.dataset.cartDec, (cart[b.dataset.cartDec] || 0) - 1); renderCart(); }));
  document.querySelectorAll('[data-cart-remove]').forEach(b =>
    b.addEventListener('click', () => { setQty(b.dataset.cartRemove, 0); renderCart(); }));
}

function productPhotoHTML(p) {
  if (p.image_url) return '<div class="p-photo has-img" data-photo="' + p.id + '" role="button" aria-label="ဓာတ်ပုံ အကြီးကြည့်မယ်"><img src="' + esc(p.image_url) + '" alt="' + esc(p.name) + '" loading="lazy"></div>';
  return '<div class="p-photo ph"><span class="emoji">' + (p.category === 'beauty' ? '💅' : '🥭') + '</span><span class="ph-text">ဓာတ်ပုံ မကြာမီ</span></div>';
}

function priceHTML(p) {
  const d = effDiscount(p);
  if (!(d > 0)) return '<div class="p-price">' + fmt(p.price) + ' ကျပ်</div>';
  const now = effPrice(p);
  // ဈေးသစ် + ဈေးဟောင်းခြစ် တစ်တန်းတည်း (သက်သာငွေ box မပါ၊ -% တံဆိပ်လည်း မပါ (Htoo 2026-12-29))
  return '<div class="p-price-row"><span class="p-price-new">' + fmt(now) + ' ကျပ်</span>' +
    '<span class="p-price-old">' + fmt(p.price) + '</span></div>';
}

function productCardHTML(p) {
  const soldOut = isSoldOut(p);
  const qty = soldOut ? 0 : Math.min(cart[p.id] || 0, stockCap(p));
  const det = (p.details || '').trim();
  const packLine = (p.pack ? esc(p.pack) : '') +
    (det ? (p.pack ? ' · ' : '') +
      '<button class="p-details-btn" data-det="' + p.id + '">အသေးစိတ် ' + (detailsOpen[p.id] ? '▴' : '▾') + '</button>' : '');
  return '<div class="pcard' + (soldOut ? ' sold-out' : '') + (qty > 0 ? ' in-cart' : '') + '" data-pcard="' + p.id + '">' +
    productPhotoHTML(p) +
    (soldOut ? '<div class="stock-badge">ကုန်သွားပြီ</div>' : '') +
    '<div class="p-body">' +
      '<div class="p-name">' + esc(p.name) + '</div>' +
      '<div class="p-pack">' + (packLine || '&nbsp;') + '</div>' +
      lowStockHTML(p) +
      (det && detailsOpen[p.id] ? '<div class="p-details">' + esc(det) + '</div>' : '') +
      '<div class="p-price-row-main">' + priceHTML(p) +
        '<div class="stepper">' +
          '<button data-dec="' + p.id + '"' + (qty === 0 || soldOut ? ' disabled' : '') + '>−</button>' +
          '<span class="qty">' + qty + '</span>' +
          '<button data-inc="' + p.id + '"' + (soldOut || qty >= stockCap(p) ? ' disabled' : '') + '>+</button>' +
        '</div>' +
      '</div>' +
      '<div class="p-line-total' + (qty === 0 ? ' empty' : '') + '"><span>စုစုပေါင်း</span>' + fmt(effPrice(p) * qty) + ' ကျပ်</div>' +
    '</div></div>';
}

function bindCard(card) {
  const id = card.dataset.pcard;
  const inc = card.querySelector('[data-inc]');
  const dec = card.querySelector('[data-dec]');
  if (inc) inc.addEventListener('click', () => setQty(id, (cart[id] || 0) + 1));
  if (dec) dec.addEventListener('click', () => setQty(id, (cart[id] || 0) - 1));
  const detBtn = card.querySelector('[data-det]');
  if (detBtn) detBtn.addEventListener('click', () => {
    detailsOpen[id] = !detailsOpen[id];
    renderProducts(); renderCartBar();
  });
  const photo = card.querySelector('[data-photo]');
  if (photo) photo.addEventListener('click', () => openPhotoPopup(id));
}

/* ဓာတ်ပုံ နှိပ် → အကြီး popup (✕ / နောက်ခံနှိပ် ပိတ်) */
function openPhotoPopup(id) {
  const p = PRODUCTS.find(x => x.id === id);
  if (!p || !p.image_url) return;
  const soldOut = isSoldOut(p);
  const qty = soldOut ? 0 : Math.min(cart[p.id] || 0, stockCap(p));
  const det = (p.details || '').trim();
  openModal(
    '<div class="photo-pop-img"><img src="' + esc(p.image_url) + '" alt="' + esc(p.name) + '">' +
    '<button class="photo-pop-close" id="mClose" aria-label="ပိတ်မယ်">✕</button>' +
    (soldOut ? '<div class="stock-badge">ကုန်သွားပြီ</div>' : '') + '</div>' +
    '<div class="photo-pop-body">' +
      '<div class="photo-pop-name">' + esc(p.name) + '</div>' +
      (p.pack ? '<div class="p-pack">' + esc(p.pack) + '</div>' : '') +
      (det ? '<div class="p-details">' + esc(det) + '</div>' : '') +
      lowStockHTML(p) +
      '<div class="p-price-row-main">' + priceHTML(p) +
        '<div class="stepper photo-stepper">' +
          '<button data-photo-dec="' + p.id + '"' + (qty === 0 || soldOut ? ' disabled' : '') + '>−</button>' +
          '<span class="qty" data-photo-qty="' + p.id + '">' + qty + '</span>' +
          '<button data-photo-inc="' + p.id + '"' + (soldOut || qty >= stockCap(p) ? ' disabled' : '') + '>+</button>' +
        '</div>' +
      '</div>' +
    '</div>', 'modal-center photo-modal');
  $('#mClose').addEventListener('click', closeModal);
  const inc = document.querySelector('[data-photo-inc="' + p.id + '"]');
  const dec = document.querySelector('[data-photo-dec="' + p.id + '"]');
  if (inc) inc.addEventListener('click', () => setQty(p.id, (cart[p.id] || 0) + 1));
  if (dec) dec.addEventListener('click', () => setQty(p.id, (cart[p.id] || 0) - 1));
}

function updateCardQty(card, id) {
  const p = PRODUCTS.find(x => x.id === id);
  const qty = cart[id] || 0;
  const qtyEl = card.querySelector('.qty');
  if (qtyEl) qtyEl.textContent = qty;
  const dec = card.querySelector('[data-dec]');
  if (dec) dec.disabled = qty === 0;
  const inc = card.querySelector('[data-inc]');
  if (inc && p) inc.disabled = isSoldOut(p) || qty >= stockCap(p);
  card.classList.toggle('in-cart', qty > 0);
  const lt = card.querySelector('.p-line-total');
  if (lt) {
    lt.classList.toggle('empty', qty === 0);
    if (p) lt.innerHTML = '<span>စုစုပေါင်း</span>' + fmt(effPrice(p) * qty) + ' ကျပ်';
  }
}

/* ---------- Tracking ---------- */
async function doTrack() {
  const no = $('#trackNo').value.trim();
  const ph = $('#trackPhone').value.trim();
  const out = $('#trackOut');
  if (!no || !ph) { out.innerHTML = '<div class="alert err mt">Order နံပါတ် + ဖုန်းနံပါတ် နှစ်ခုလုံး ဖြည့်ပေးပါ</div>'; return; }
  out.innerHTML = '<div class="muted mt">ရှာနေပါတယ်…</div>';
  try {
    const o = await trackOrder(no, ph);
    if (!o) {
      out.innerHTML = '<div class="alert err mt">အော်ဒါ မတွေ့ပါ — Order နံပါတ် + ဖုန်း မှန်/မမှန် ပြန်စစ်ပေးပါ<br><span class="small">ဥပမာ: ZUU-123456</span></div>';
      return;
    }
    const items = o.order_items || [];
    const idx = STATUS_ORDER.indexOf(o.status);
    out.innerHTML = '<div class="card track-result">' +
      '<div class="v-order-no">' + esc(o.order_no) + '</div>' +
      (o.status === 'payment_failed'
        ? '<div class="pay-failed-box">⚠️ <b>ငွေလွှဲ မရောက်သေးပါရှင့်</b><br>' +
          'ဆိုင်က ပြေစာစစ်ပြီးပါပြီ၊ ငွေလွှဲ မဝင်သေးလို့ အော်ဒါကို အတည်မပြုရသေးပါဘူး။ ' +
          'ငွေလွှဲပြီးသားဆိုရင် ဆိုင်ကို ဖုန်းဆက်ပေးပါနော် — <a href="tel:+959690951338">09 690951338</a></div>'
        : timelineHTML(o.status)) +
      '<div class="v-row"><span>အခြေအနေ</span><b>' + STATUS_LABELS[o.status] + '</b></div>' +
      items.map(it => '<div class="v-item"><span>' + esc(it.product_name) + ' × ' + it.qty + '</span><span>' + fmt(it.price * it.qty) + '</span></div>').join('') +
      '<div class="v-row"><span>ပစ္စည်းဖိုး</span><span>' + fmt(o.product_total) + ' ကျပ်</span></div>' +
      '<div class="v-row"><span>ပို့ခ</span><span>' + fmt(o.delivery_fee) + ' ကျပ်</span></div>' +
      '<div class="v-row total"><span>စုစုပေါင်း</span><span>' + fmt(o.total) + ' ကျပ်</span></div>' +
      '<div class="v-row"><span>စရံ ပေးထား</span><span class="green">' + fmt(o.paid_amount) + ' ကျပ်</span></div>' +
      '<div class="v-row"><span>ကျန်ငွေ</span><b>' + fmt(o.remaining) + ' ကျပ်</b></div>' +
      '<div class="muted small" style="margin-top:8px">မှာယူချိန်: ' + fmtDate(o.created_at) + '</div>' +
      '</div>';
  } catch (e) {
    out.innerHTML = '<div class="alert err mt">' + esc(customerErrMsg(e, 'ရှာလို့ မရပါ — အင်တာနက် စစ်ပြီး ထပ်ကြိုးစားပေးပါ')) + '</div>';
  }
}

function timelineHTML(status) {
  const idx = STATUS_ORDER.indexOf(status);
  if (idx < 0) return '';
  return '<div class="timeline">' + STATUS_ORDER.map((s, i) =>
    '<div class="tl-step' + (i < idx ? ' done' : i === idx ? ' now' : '') + '">' +
    (i < idx ? '✓ ' : '') + STATUS_LABELS[s] + '</div>').join('') + '</div>';
}

/* ============================================================
   CUSTOMER — Step 2: အော်ဒါတင် (checkout)
   အကျဉ်းချုပ် အပေါ်မှာ အမြဲ (variant A)
   ============================================================ */
function renderCheckout() {
  if (cartCount() === 0) { navTo(2, true); return; }
  const t = totals();
  const entries = cartEntries();
  const townshipOpts = TOWNSHIPS.map(x =>
    '<option value="' + esc(x.name) + '"' + (co.township === x.name ? ' selected' : '') + '>' +
    esc(x.name) + ' — ' + fmt(x.fee) + ' ကျပ်</option>').join('');

  app().innerHTML =
    '<div class="page">' +
    '<button class="btn btn-ghost btn-sm mb" id="backBtn">← Cart ပြန်ကြည့်</button>' +
    '<div class="co-steps" id="coSteps">' +
      ['၁ Customer', '၂ ငွေပေး', '၃ အတည်ပြု'].map((lb, i) =>
        '<span class="co-step' + (coStep === i + 1 ? ' now' : coStep > i + 1 ? ' done' : '') + '">' +
        (coStep > i + 1 ? '✓ ' : '') + lb + '</span>').join('<span class="co-step-line"></span>') +
    '</div>' +

    '<div class="card" id="coSummary"><div class="section-title">🧾 အော်ဒါ အကျဉ်းချုပ်</div>' +
      entries.map(e => '<div class="sum-item"><span>' + esc(e.p.name) + ' × ' + e.qty + '</span><span>' + fmt(effPrice(e.p) * e.qty) + ' ကျပ်</span></div>').join('') +
      '<div class="sum-row"><span>ပစ္စည်းဖိုး</span><span>' + fmt(t.pt) + ' ကျပ်</span></div>' +
      '<div class="sum-row"><span>ပို့ခ <span class="muted small" id="feeNote"></span></span><span id="feeVal">' + fmt(t.fee) + ' ကျပ်</span></div>' +
      '<div class="sum-row total"><span>စုစုပေါင်း</span><span>' + fmt(t.total) + ' ကျပ်</span></div>' +
    '</div>' +

    '<div class="card checkout-section" id="secInfo"><div class="section-title"><span class="sec-badge" id="badgeInfo">၁</span> 👤 ပို့ရမယ့် အချက်အလက်</div>' +
      '<div class="field" id="fName"><label>အမည် *</label><input id="inName" value="' + esc(co.name) + '" placeholder="ဥပမာ မေမေ" autocomplete="name"><div class="field-error">အမည် ဖြည့်ပေးပါ</div></div>' +
      '<div class="field" id="fPhone"><label>ဖုန်းနံပါတ် *</label><input id="inPhone" value="' + esc(co.phone) + '" placeholder="09xxxxxxxxx (သို့) +95xxxxxxxxx" inputmode="tel" autocomplete="tel"><div class="field-error">ဖုန်း 09 (သို့) +95 နဲ့ စ ပြီး မှန်မှန်ကန်ကန် ဖြည့်ပေးပါ</div></div>' +
      '<div class="field" id="fTown"><label>မြို့နယ် *</label><select id="inTown"><option value="">— မြို့နယ် ရွေးပါ —</option>' + townshipOpts + '</select><div class="field-error">မြို့နယ် ရွေးပေးပါ</div><div class="hint" id="townNote"></div></div>' +
      '<div class="field"><label>လိပ်စာ အပြည့်အစုံ *</label><textarea id="inAddr" rows="2" placeholder="ရပ်ကွက် / လမ်း / အိမ်အမှတ်">' + esc(co.address) + '</textarea><div class="field-error">လိပ်စာ ဖြည့်ပေးပါ</div></div>' +
      '<div class="field"><button type="button" class="note-toggle" id="noteToggle"><span id="noteToggleLbl">' +
        (co.noteOpts.length ? '📝 မှတ်ချက် ' + co.noteOpts.length + ' ခု ရွေးထားတယ်' : '📝 မှတ်ချက် ထည့်ရန် (လိုအပ်ရင်)') +
        '</span><span id="noteArrow">' + (co.noteOpen ? '▴' : '▾') + '</span></button>' +
        '<div class="note-opts' + (co.noteOpen ? '' : ' hidden') + '" id="noteOpts">' +
        NOTE_OPTIONS.map((n, i) =>
          '<label class="check-line note-opt"><input type="checkbox" data-note="' + i + '"' + (co.noteOpts.includes(n) ? ' checked' : '') + '> <span>' + esc(n) + '</span></label>').join('') +
        '</div></div>' +
      '<button class="btn mt" id="coNext1">→ ဆက်လုပ်မယ်</button>' +
    '</div>' +

    '<div class="card checkout-section" id="secPay"><div class="section-title"><span class="sec-badge" id="badgePay">၂</span> 💳 ငွေရှင်းနည်း ရွေးပါ</div>' +
      '<div id="payOpts">' + payMethods().map(m =>
        '<button class="pay-opt' + (co.method === m.id ? ' selected' : '') + '" data-pay="' + m.id + '">' +
        esc(m.label) + '<small>' + esc(m.hint) + '</small></button>').join('') + '</div>' +
      '<div class="field hidden" id="fGate"><label>ရောက်မယ့် မြို့ / ကားဂိတ် *</label><input id="inGate" value="' + esc(co.busGate) + '" placeholder="ဥပမာ မန္တလေး — ရွှေမန္တလာ ဂိတ်"><div class="field-error">မြို့ / ဂိတ် ဖြည့်ပေးပါ</div></div>' +
      '<div id="payDetail"></div>' +
      '<div class="btn-row mt"><button class="btn btn-ghost" id="coBack2">← ပြန်သွားမယ်</button>' +
      '<button class="btn" id="coNext2">နောက်သို့ →</button></div>' +
    '</div>' +

    '<div id="secTransfer"></div>' +
    '<div class="pay-terms" id="secTerms">' +
      '<label class="check-line"><input type="checkbox" id="termsChk"' + (co.terms ? ' checked' : '') + '> <span>စည်းကမ်းသတ်မှတ်ချက်များကို ဖတ်ပြီး သဘောတူပါတယ် — <a href="#" id="termsReadLink">ဖတ်ရန်</a></span></label>' +
      '<button class="btn" id="placeBtn" disabled>🛍️ Order တင်မယ်</button>' +
      '<div class="muted small center" style="margin-top:8px" id="placeHint">ငွေရှင်းနည်း ရွေး + ပြေစာတင် + စည်းကမ်း သဘောတူမှ Order တင်လို့ရပါတယ်</div>' +
      '<div class="pay-secure">🔒 သင့် Order အချက်အလက် လုံခြုံစွာ ထိန်းသိမ်းထားပါတယ်။</div>' +
    '</div>' +
    '</div>';

  $('#backBtn').addEventListener('click', () => navTo(2, true));
  $('#coNext1').addEventListener('click', () => {
    if (!co.name.trim() || !validPhone(co.phone) || !co.address.trim() || (co.method !== 'bus_gate' && !co.township)) {
      coInfoErrorsShown = true;
      validateCheckout();
      toast('အမည် / ဖုန်း / မြို့နယ် / လိပ်စာ ဖြည့်ပေးပါ');
      const firstBad = !co.name.trim() ? $('#inName')
        : !validPhone(co.phone) ? $('#inPhone')
        : (co.method !== 'bus_gate' && !co.township) ? $('#inTown')
        : $('#inAddr');
      if (firstBad) { firstBad.scrollIntoView({ behavior: 'smooth', block: 'center' }); firstBad.focus({ preventScroll: true }); }
      return;
    }
    coInfoErrorsShown = false;
    coStep = 2; renderCheckout(); window.scrollTo(0, 0);
  });
  $('#coBack2').addEventListener('click', () => { coStep = 1; coInfoErrorsShown = false; coGateErrorShown = false; renderCheckout(); window.scrollTo(0, 0); });
  $('#coNext2').addEventListener('click', () => {
    if (!co.method) { toast('ငွေရှင်းနည်း ရွေးပေးပါ'); return; }
    if (co.method === 'bus_gate' && !co.busGate.trim()) {
      coGateErrorShown = true;
      validateCheckout();
      toast('ရောက်မယ့် မြို့ / ကားဂိတ် ဖြည့်ပေးပါ');
      const gate = $('#inGate');
      if (gate) { gate.scrollIntoView({ behavior: 'smooth', block: 'center' }); gate.focus({ preventScroll: true }); }
      return;
    }
    if (!co.transferType) co.transferType = 'KPay';
    coGateErrorShown = false;
    coStep = 3; renderCheckout(); window.scrollTo(0, 0);
  });
  $('#inName').addEventListener('input', e => { co.name = e.target.value; validateCheckout(); });
  $('#inPhone').addEventListener('input', e => { co.phone = e.target.value; validateCheckout(); });
  $('#inAddr').addEventListener('input', e => { co.address = e.target.value; validateCheckout(); });
  $('#noteToggle').addEventListener('click', () => {
    co.noteOpen = !co.noteOpen;
    $('#noteOpts').classList.toggle('hidden', !co.noteOpen);
    $('#noteArrow').textContent = co.noteOpen ? '▴' : '▾';
  });
  document.querySelectorAll('[data-note]').forEach(cb =>
    cb.addEventListener('change', () => {
      const txt = NOTE_OPTIONS[Number(cb.dataset.note)];
      co.noteOpts = cb.checked
        ? NOTE_OPTIONS.filter(n => n === txt || co.noteOpts.includes(n))
        : co.noteOpts.filter(n => n !== txt);
      co.note = co.noteOpts.join('၊ ');
      $('#noteToggleLbl').textContent = co.noteOpts.length
        ? '📝 မှတ်ချက် ' + co.noteOpts.length + ' ခု ရွေးထားတယ်'
        : '📝 မှတ်ချက် ထည့်ရန် (လိုအပ်ရင်)';
    }));
  $('#inGate').addEventListener('input', e => { co.busGate = e.target.value; validateCheckout(); });
  $('#inTown').addEventListener('change', e => {
    co.township = e.target.value;
    const t = TOWNSHIPS.find(x => x.name === co.township);
    $('#townNote').textContent = t && t.note ? '🕐 ' + t.note : '';
    refreshTotals();
    syncTransferAmount();
    validateCheckout();
  });
  document.querySelectorAll('.pay-opt').forEach(b =>
    b.addEventListener('click', () => {
      co.method = b.dataset.pay;
      coGateErrorShown = false;   // နည်းလမ်း အသစ်ရွေးတုန်း အနီစာ မပြ — ဆက်နှိပ်မှ ပြ
      document.querySelectorAll('.pay-opt').forEach(x => x.classList.toggle('selected', x.dataset.pay === co.method));
      const isGate = co.method === 'bus_gate';
      $('#fGate').classList.toggle('hidden', !isGate);
      renderPayDetail();
      refreshTotals();
      syncTransferAmount();
      validateCheckout();
    }));
  $('#termsChk').addEventListener('change', e => { co.terms = e.target.checked; validateCheckout(); });
  $('#termsReadLink').addEventListener('click', e => { e.preventDefault(); openTermsModal(); });
  $('#placeBtn').addEventListener('click', placeOrder);

  if (co.method) {
    const isGate = co.method === 'bus_gate';
    $('#fGate').classList.toggle('hidden', !isGate);
    renderPayDetail();
    syncTransferAmount();
  }
  // အဆင့်ခွဲ: လက်ရှိအဆင့်ပဲ ပြ (အကျဉ်းချုပ် အပေါ်မှာ အမြဲ)
  renderPaymentStep();
  $('#coSummary').classList.toggle('hidden', coStep === 3);
  $('#coSteps').classList.toggle('hidden', coStep === 3);
  /* Back တစ်ခု Next တစ်ခု (နံပါတ် ၇): အပေါ် back က အဆင့် ၁ မှာပဲ —
     အဆင့် ၂ မှာ အောက် coBack2၊ အဆင့် ၃ မှာ payBack ရှိပြီးသား */
  $('#backBtn').classList.toggle('hidden', coStep !== 1);
  $('#secInfo').classList.toggle('hidden', coStep !== 1);
  $('#secPay').classList.toggle('hidden', coStep !== 2);
  $('#secTransfer').classList.toggle('hidden', coStep !== 3);
  $('#secTerms').classList.toggle('hidden', coStep !== 3);
  const t0 = TOWNSHIPS.find(x => x.name === co.township);
  if (t0 && t0.note) $('#townNote').textContent = '🕐 ' + t0.note;
  validateCheckout();
  refreshCheckoutData(false);
}


/* ---------- Payment & Screenshot (အဆင့် ၃) — Htoo ပုံအတိုင်း ---------- */
function renderPaymentStep() {
  const box = $('#secTransfer');
  if (!box) return;
  const t = totals();
  const isK = co.transferType !== 'WavePay';
  const num = isK ? kpayNumber() : waveNumber();
  const methodRow = (id, name, mNum) =>
    '<button type="button" class="pay-method' + (co.transferType === id ? ' selected' : '') + '" data-pm="' + id + '">' +
      '<img class="pay-logo-ic" src="photos/' + (id === 'KPay' ? 'kbzpay-logo.jpg' : 'wavemoney-logo.jpg') + '" alt="" aria-hidden="true">' +
      '<span class="pay-method-txt"><b>' + name + '</b>' +
      '<small class="pay-acc-num">' + esc(mNum) + '</small>' +
      '<small class="pay-acc-name2">' + esc(accountName()) + '</small></span>' +
      '<span class="pay-radio">' + (co.transferType === id ? '●' : '') + '</span></button>';
  box.innerHTML =
    '<div class="pay-head">' +
      '<button type="button" class="pay-back" id="payBack" aria-label="ပြန်သွားမယ်">←</button>' +
      '<div class="pay-logo"><span class="green">Zuu</span> Shop</div>' +
      '<button type="button" class="pay-bag" id="payBag" aria-label="Cart">🛍️</button>' +
    '</div>' +
    '<div class="pay-steps">' +
      '<span class="pay-step"><i>1</i>Cart</span><span class="pay-step-line"></span>' +
      '<span class="pay-step"><i>2</i>Shipping</span><span class="pay-step-line"></span>' +
      '<span class="pay-step now"><i>3</i>Payment</span>' +
    '</div>' +
    '<h2 class="pay-title">ငွေပေးချေမှုနှင့် ပြေစာပုံ</h2>' +
    '<div class="pay-card2">' +
      '<div class="pay-amt-lbl">ပေးချေရမည့်ပမာဏ</div>' +
      '<div class="pay-amt" id="payNowAmt">' + fmt(t.payNow) + ' ကျပ်</div>' +
      '<div class="pay-div"></div>' +
      '<div class="pay-sub-lbl">ငွေလွှဲမည့်အမျိုးအစား ရွေးရန်</div>' +
      '<div class="pay-methods">' +
      methodRow('KPay', 'KBZ Pay', kpayNumber()) +
      methodRow('WavePay', 'Wave Money', waveNumber()) +
      '</div>' +
    '</div>' +
    '<div class="pay-card2">' +
      '<div class="pay-card-head"><b>' + (isK ? 'KPay' : 'WavePay') + ' ဖုန်းနံပါတ်</b>' +
      '<span class="pay-verified">🛡️ လုံခြုံစိတ်ချရ</span></div>' +
      '<div class="pay-num-row"><span class="pay-num"><span class="pay-acc-num">' + esc(num) + '</span><small class="pay-acc-name2">' + esc(accountName()) + '</small></span>' +
      '<button type="button" class="pay-copy" id="payCopy">ကူးယူရန်</button></div>' +
    '</div>' +
    '<div class="pay-card2 pay-qr-card">' +
      '<div class="pay-card-head"><b>QR Scan ဖတ်၍ ပေးချေရန်</b>' +
      '<span class="pay-verified">▦ အတည်ပြုပြီး QR</span></div>' +
      (payQrSrc(isK)
        ? '<img class="pay-qr" src="' + esc(payQrSrc(isK)) + '" alt="' + (isK ? 'KPay' : 'WavePay') + ' QR">' +
          '<div class="pay-qr-name">' + esc(num) + '</div><div class="pay-acc-name2">' + esc(accountName()) + '</div>' +
          '<div class="pay-qr-note">QR Scan ဖတ်၍ ပေးချေပါ</div>'
        : '<div class="alert warn">QR ပုံ အသစ် မထည့်ရသေးပါ — အပေါ်က ဖုန်းနံပါတ်နဲ့ပဲ လွှဲပေးပါ။</div>') +
    '</div>' +
    '<div class="pay-card2">' +
      '<div class="pay-card-head"><b>ပြေစာပုံ တင်ရန်</b>' +
      '<span class="muted small">📷 စစ်ဆေးရန်</span></div>' +
      '<label class="pay-upload' + (co.receiptFile ? ' done' : '') + '" for="receiptInput">' +
        (co.receiptFile
          ? (co.receiptPreview ? '<img class="pay-receipt-thumb" src="' + co.receiptPreview + '" alt="ပြေစာပုံ">' : '') +
            '<b class="green">✅ ပြေစာပုံ တင်ပြီး</b><span class="muted small">' + esc(co.receiptFile.name) + ' · ပြောင်းရန် နှိပ်ပါ</span>'
          : '<span class="pay-upload-ic">🖼️</span><b>ပြေစာပုံ တင်ရန် နှိပ်ပါ</b>' +
            '<span class="muted small">ဘယ်ပုံဖြစ်ဖြစ် တင်လို့ရပါတယ်</span>') +
      '</label>' +
      '<input type="file" id="receiptInput" accept="image/*" hidden>' +
      '<div class="muted small" style="margin-top:8px">တင်ပြီးရင် ငွေရောက်မရောက် စစ်ဆေးပေးပါမယ်။</div>' + receiptCheckHTML() +
    '</div>';
  $('#payBack').addEventListener('click', () => { coStep = 2; coGateErrorShown = false; renderCheckout(); window.scrollTo(0, 0); });
  $('#payBag').addEventListener('click', () => navTo(2, true));
  box.querySelectorAll('[data-pm]').forEach(b =>
    b.addEventListener('click', () => {
      co.transferType = b.dataset.pm;
      renderPaymentStep();
      validateCheckout();
    }));
  $('#payCopy').addEventListener('click', () => copyText(isK ? kpayNumber() : waveNumber(), 'နံပါတ် ကူးယူပြီးပါပြီ'));
  $('#receiptInput').addEventListener('change', e => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    // ဘယ်ပုံဖြစ်ဖြစ် တင်လို့ရ (Htoo 2026-12-31 ည လျှော့ထား) —
    // format/size ကြောင့် customer ကို မတားဘူး၊ ကြီးတဲ့ပုံကို နောက်ကွယ်မှာ ချုံ့ပေးမယ်။
    if (f.size > 20 * 1024 * 1024) { toast('ပုံက အရမ်းကြီးနေပါတယ် — screenshot ပုံ တင်ပေးပါ'); return; }
    co.receiptFile = f;
    if (co.receiptPreview) URL.revokeObjectURL(co.receiptPreview);
    co.receiptPreview = URL.createObjectURL(f);
    checkReceiptFile(f);
  });
}


/* ---------- ပြေစာပုံ OCR စစ် (Tesseract.js, client-side) ----------
   Htoo ဆုံးဖြတ်ချက် 2026-12-31 ည (လျှော့ထား): customer ပြေစာပုံ တင်မရလို့
   ဘယ်ပုံဖြစ်ဖြစ် တင်လို့ရ — OCR က customer ကို လုံးဝ မတားဘူး၊
   စစ်ချက်အားလုံး (ပြေစာဟုတ်/မဟုတ်၊ ပမာဏ၊ ရက်စွဲ၊ ပုံထပ်၊ နာမည်၊ နံပါတ်)
   Admin မှာ သတိပြဖို့ပဲ၊ ကိုယ်တိုင် ဆုံးဖြတ်။ */
let tesseractPromise = null;
function loadTesseract() {
  if (window.Tesseract) return Promise.resolve(window.Tesseract);
  if (!tesseractPromise) {
    tesseractPromise = new Promise((resolve, reject) => {
      const sc = document.createElement('script');
      sc.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
      sc.integrity = 'sha384-GJqSu7vueQ9qN0E9yLPb3Wtpd7OrgK8KmYzC8T1IysG1bcvxvIO4qtYR/D3A991F';
      sc.crossOrigin = 'anonymous';
      sc.onload = () => window.Tesseract ? resolve(window.Tesseract) : reject(new Error('no tesseract'));
      sc.onerror = () => { tesseractPromise = null; reject(new Error('tesseract load fail')); };
      document.head.appendChild(sc);
    });
  }
  return tesseractPromise;
}
function normOcrText(t) {
  const mm = '၀၁၂၃၄၅၆၇၈၉';
  return String(t || '').replace(/[၀-၉]/g, d => String(mm.indexOf(d)));
}
function ocrAmounts(text) {
  const out = new Set();
  const t = normOcrText(text).replace(/(\d)[Oo](?=[\d,\.])/g, '$10').replace(/([,\.])[Oo](?=\d)/g, '$10');
  (t.match(/\d{1,3}(?:[,\.]\d{3})+(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?/g) || []).forEach(m => {
    let v = m.replace(/,/g, '');
    // 5.000 ပုံစံ (ထောင်ဂဏန်း ခွဲတာ) ကို 5000 လို့ ယူ
    if (/^\d{1,3}(\.\d{3})+$/.test(v)) v = v.replace(/\./g, '');
    const n = parseFloat(v);
    if (Number.isFinite(n)) { out.add(Math.round(n)); if (n % 1 === 0) out.add(n); }
  });
  return out;
}
function evalReceiptText(text, payNow) {
  const t = normOcrText(text);
  const low = t.toLowerCase();
  const kws = ['kbz','wave','pay','transfer','transaction','amount','success','successful','kyat','mmk','balance','fee','reference','receipt','e-receipt','paid','payment','account','mobile','agent','cash','deposit','withdraw'];
  const hits = kws.filter(k => low.includes(k)).length;
  const amounts = ocrAmounts(t);
  const amountOk = amounts.has(payNow);
  const isReceipt = hits >= 2 || (hits >= 1 && amountOk);
  const warnings = [];
  const digits = t.replace(/\D/g, '');
  const num = (co.transferType === 'WavePay' ? waveNumber() : kpayNumber()).replace(/\D/g, '');
  if (num && !digits.includes(num) && !digits.includes(num.slice(-4)))
    warnings.push('နံပါတ် မတွေ့ပါ — ကိုယ်တိုင် စစ်ပါ');
  if (!/linn\s*htoo\s*naing/i.test(t)) warnings.push('နာမည် Linn Htoo Naing မတွေ့ပါ — ကိုယ်တိုင် စစ်ပါ');
  // ရက်စွဲ: dd/mm/yyyy, yyyy-mm-dd, dd Mon yyyy ပုံစံတွေ
  let dateFound = null;
  let m = t.match(/(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})/);
  if (m) dateFound = new Date(+m[1], +m[2] - 1, +m[3]);
  if (!dateFound && (m = t.match(/(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})/)))
    dateFound = new Date(+m[3], +m[2] - 1, +m[1]);
  if (!dateFound && (m = t.match(/(\d{1,2})\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+(\d{4})/i))) {
    const mon = 'janfebmaraprmayjunjulaugsepoctnovdec'.indexOf(m[2].toLowerCase()) / 3;
    dateFound = new Date(+m[3], mon, +m[1]);
  }
  if (dateFound && !isNaN(dateFound)) {
    const ageDays = (Date.now() - dateFound.getTime()) / 86400000;
    if (ageDays > 2 || ageDays < -1) warnings.push('ရက်စွဲ အဟောင်း ဖြစ်နိုင်တယ် (' + dateFound.toLocaleDateString('en-GB') + ') — ကိုယ်တိုင် စစ်ပါ');
  } else warnings.push('ရက်စွဲ ဖတ်လို့ မရပါ — ကိုယ်တိုင် စစ်ပါ');
  return { isReceipt, amountOk, warnings, hits };
}
async function fileHash(f) {
  try {
    const buf = await f.arrayBuffer();
    const h = await crypto.subtle.digest('SHA-256', buf);
    return Array.from(new Uint8Array(h)).map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
  } catch (e) { return ''; }
}
/* ကြီးတဲ့ပုံ / JPG-PNG မဟုတ်တဲ့ပုံကို JPEG ချုံ့ပြီး upload လွယ်အောင် လုပ်ပေး —
   မချုံ့နိုင်ရင် (ဥပမာ HEIC decode မရ) မူရင်းပုံအတိုင်းပဲ ထားပြီး ဆက်တင်ခွင့်ပြုတယ်။ */
async function prepareReceiptImage(f) {
  const isJpgPng = /image\/(jpeg|png)/.test(f.type) || /\.(jpe?g|png)$/i.test(f.name);
  if (isJpgPng && f.size <= 2 * 1024 * 1024) return f;
  try {
    let bmp = null;
    if (window.createImageBitmap) { try { bmp = await createImageBitmap(f); } catch (e) {} }
    if (!bmp) {
      bmp = await new Promise((resolve, reject) => {
        const url = URL.createObjectURL(f);
        const img = new Image();
        img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
        img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('decode fail')); };
        img.src = url;
      });
    }
    const w0 = bmp.width || bmp.naturalWidth, h0 = bmp.height || bmp.naturalHeight;
    if (!w0 || !h0) return f;
    const scale = Math.min(1, 1600 / Math.max(w0, h0));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(w0 * scale));
    canvas.height = Math.max(1, Math.round(h0 * scale));
    canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height);
    if (bmp.close) bmp.close();
    const blob = await new Promise(r => canvas.toBlob(r, 'image/jpeg', 0.88));
    if (!blob) return f;
    if (isJpgPng && blob.size >= f.size) return f;
    return new File([blob], (f.name.replace(/\.[^.]+$/, '') || 'receipt') + '.jpg',
      { type: 'image/jpeg' });
  } catch (e) { return f; }
}
async function checkReceiptFile(f) {
  const payNow = totals().payNow;
  co.receiptCheck = { status: 'checking', text: '', warnings: [], hash: '' };
  renderPaymentStep(); validateCheckout();
  // ကြီးတဲ့ပုံ ချုံ့တာ နောက်ကွယ်မှာ — customer က စောင့်စရာ မလို၊ Order တန်းတင်လို့ရ
  const prepared = await prepareReceiptImage(f);
  if (co.receiptFile !== f) return; // ပုံ ပြောင်းလိုက်ပြီ / Order တင်ပြီးပြီ
  if (prepared !== f) {
    co.receiptFile = prepared;
    if (co.receiptPreview) URL.revokeObjectURL(co.receiptPreview);
    co.receiptPreview = URL.createObjectURL(prepared);
    renderPaymentStep(); validateCheckout();
  }
  const hash = await fileHash(prepared);
  if (co.receiptFile === prepared && co.receiptCheck) co.receiptCheck.hash = hash;
  try {
    const T = await Promise.race([loadTesseract(),
      new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 30000))]);
    const res = await Promise.race([T.recognize(prepared, 'eng'),
      new Promise((_, rej) => setTimeout(() => rej(new Error('ocr timeout')), 90000))]);
    const text = (res && res.data && res.data.text) || '';
    const ev = evalReceiptText(text, payNow);
    const warnings = ev.warnings.slice();
    if (!ev.isReceipt) warnings.unshift('ပြေစာပုံ မဟုတ်နိုင်ပါ — ကိုယ်တိုင် စစ်ပါ');
    if (!ev.amountOk) warnings.unshift('ပမာဏ ' + fmt(payNow) + ' ကျပ် ပုံထဲမှာ မတွေ့ပါ — ကိုယ်တိုင် စစ်ပါ');
    try {
      const used = JSON.parse(localStorage.getItem('zuu_receipt_hashes') || '[]');
      if (hash && used.includes(hash)) warnings.push('ဒီပုံ ဒီဖုန်းကနေ အရင် သုံးဖူးတယ် — ထပ်သုံးတာ ဖြစ်နိုင်တယ်');
    } catch (e) {}
    if (co.receiptFile === prepared) co.receiptCheck = {
      status: (!ev.isReceipt || !ev.amountOk) ? 'bad' : 'ok',
      isReceipt: ev.isReceipt, amountOk: ev.amountOk, payNow,
      text: text.slice(0, 2000), warnings, hash
    };
  } catch (e) {
    console.warn('receipt OCR failed', e);
    if (co.receiptFile === prepared) co.receiptCheck = { status: 'unknown', isReceipt: null, amountOk: null, payNow,
      text: '', warnings: ['ပုံ အလိုအလျောက် စစ်လို့ မရခဲ့ပါ — ကိုယ်တိုင် သေချာ စစ်ပါ'], hash };
  }
  if (co.receiptFile === prepared) { renderPaymentStep(); validateCheckout(); }
}
function receiptCheckHTML() {
  // Customer ဘက်မှာ OCR ရလဒ်ကြောင့် error မပြ၊ မတား — ဘယ်ပုံဖြစ်ဖြစ် တင်ပြီး Order တင်လို့ရ။
  // စစ်ချက်အသေးစိတ်က Admin မှာပဲ သတိအနေနဲ့ ပေါ်မယ်။
  if (!co.receiptFile) return '';
  return '<div class="alert" style="margin-top:8px;background:var(--green-light);color:var(--green-dark)">✅ ပုံ တင်ပြီးပါပြီ — ဆိုင်က စစ်ပေးပါမယ်</div>';
}
function receiptCheckPayload() {
  const c = co.receiptCheck;
  if (!c) return null;
  // OCR မပြီးခင် Order တင်ခဲ့ရင် Admin က ကိုယ်တိုင် စစ်ဖို့ သတိအနေနဲ့ ပို့
  if (c.status === 'checking')
    return JSON.stringify({ status: 'unknown', isReceipt: null, amountOk: null,
      warnings: ['ပုံ အလိုအလျောက် စစ်မပြီးခင် အော်ဒါတင်ခဲ့တယ် — ကိုယ်တိုင် သေချာ စစ်ပါ'],
      hash: c.hash || '' }).slice(0, 1000);
  return JSON.stringify({ status: c.status, isReceipt: c.isReceipt, amountOk: c.amountOk,
    warnings: c.warnings || [], hash: c.hash || '' }).slice(0, 1000);
}
function adminReceiptCheckHTML(o) {
  if (!o.receipt_check) return '';
  let c; try { c = JSON.parse(o.receipt_check); } catch (e) { return ''; }
  const dup = c.hash && adminOrders.some(x => x.id !== o.id && x.receipt_check &&
    (function(){ try { return JSON.parse(x.receipt_check).hash === c.hash; } catch(e){ return false; } })());
  const lines = [];
  if (c.status === 'ok') lines.push('✅ ပြေစာပုံ + ပမာဏ အလိုအလျောက် စစ်ပြီး မှန်');
  else if (c.status === 'unknown' || c.status === 'checking') lines.push('⚠️ ပုံ အလိုအလျောက် စစ်လို့ မရခဲ့ — ကိုယ်တိုင် သေချာ စစ်ပါ');
  else lines.push('⚠️ ပုံ စစ်တာ သတိရှိတယ် — ကိုယ်တိုင် သေချာ စစ်ပါ');
  (c.warnings || []).forEach(w => lines.push('⚠️ ' + w));
  if (dup) lines.push('⚠️ ဒီပြေစာပုံ တခြားအော်ဒါမှာလည်း သုံးထားတယ် — ထပ်သုံးတာ ဖြစ်နိုင်တယ်');
  return '<div class="oc-line small">' + lines.map(esc).join('<br>') + '</div>';
}

/* Checkout ဝင်တိုင်း products/townships/settings အသစ် ပြန်ဖတ် —
   cache ဟောင်းထဲက ဈေး/stock/ပို့ခ/promo/နံပါတ်ဟောင်းနဲ့ ငွေလွှဲမိတာ ကာကွယ်ဖို့။
   ပြောင်းနေရင် သတိပေးပြီး အသစ်နဲ့ ပြန်ပြမယ် (form ဖြည့်ထားတာ co ထဲမှာ မပျောက်ဘူး)။
   Network မရရင် cache အတိုင်းပဲ ဆက်သုံးမယ်။ */
function checkoutSnapshot() {
  return JSON.stringify({
    items: Object.keys(cart).sort().map(id => {
      const pr = PRODUCTS.find(x => x.id === id);
      return pr ? [id, effPrice(pr), pr.in_stock !== false, pr.active !== false, stockQty(pr)] : [id, null];
    }),
    fee: townshipFee(), deposit: depositAmount(), gate: gateFee(),
    kpay: kpayNumber(), wave: waveNumber(), promo: promoActive()
  });
}
async function refreshCheckoutData(force) {
  if (checkoutSettingsBusy) {
    if (!force) return false;
    // တင်ခါနီး စစ်တာဆို ဖတ်နေဆဲ ပြီးအောင် စောင့်ပြီး အသစ် ထပ်ဖတ်
    for (let i = 0; i < 50 && checkoutSettingsBusy; i++)
      await new Promise(r => setTimeout(r, 200));
    if (checkoutSettingsBusy) return false;
  }
  if (!force && Date.now() - lastCheckoutRefresh < 15000) return false;
  checkoutSettingsBusy = true;
  const before = checkoutSnapshot();
  try {
    const [pr, tw, st] = await withTimeout(
      Promise.all([loadProducts(), loadTownships(), loadSettings()]), 8000);
    if (!pr.length && !tw.length) return false;
    if (pr.length) PRODUCTS = pr;
    if (tw.length) TOWNSHIPS = tw;
    if (st && Object.keys(st).length) SETTINGS = st;
    lastCheckoutRefresh = Date.now();
    saveCache();
    const changed = checkoutSnapshot() !== before;
    if (changed && route === 'customer' && step === 3) {
      renderCheckout();
      if (!placeBusy) toast('⚠️ ဈေး/အချက်အလက် ပြောင်းသွားလို့ အသစ် ပြထားပါတယ် — လွှဲရမယ့်ငွေ ပြန်စစ်ပေးပါ');
    }
    return changed;
  } catch (e) {
    return false; // network မရရင် cache အတိုင်း ဆက်သုံးမယ်
  } finally { checkoutSettingsBusy = false; }
}

function refreshTotals() {
  const t = totals();
  const feeVal = $('#feeVal');
  if (feeVal) feeVal.textContent = fmt(t.fee) + ' ကျပ်';
  const rows = document.querySelectorAll('.sum-row.total span:last-child');
  if (rows.length) rows[0].textContent = fmt(t.total) + ' ကျပ်';
  renderPayDetail();
}

function renderPayDetail() {
  const box = $('#payDetail');
  if (!box) return;
  if (!co.method) { box.innerHTML = ''; return; }
  const t = totals();
  box.innerHTML =
    '<div class="amount-boxes">' +
      '<div class="amount-box paynow"><div class="lbl">လွှဲရမယ့်ငွေ</div><div class="amt">' + fmt(t.payNow) + ' ကျပ်</div></div>' +
      '<div class="amount-box"><div class="lbl">ကျန်ငွေ</div><div class="amt">' + fmt(t.remaining) + ' ကျပ်</div></div>' +
    '</div>';
}

/* +95 နဲ့ ရေးလည်း ရတယ် — 09 ပုံစံ ပြောင်းပြီးမှ စစ်တယ် (နံပါတ် ၇) */
function validPhone(p) { return /^09\d{7,9}$/.test(normPhoneMM(p)); }

/* လွှဲလိုက်တဲ့ ပမာဏ ကို ပေးရမယ့်ငွေ (payNow) နဲ့ အလိုအလျောက် ဖြည့် —
   ဝယ်သူက ကိုယ်တိုင် ပြင်ရေးထားရင် မထိဘူး။ */
function syncTransferAmount() {
  // ပမာဏက payNow အတိုင်း အလိုအလျောက် — Payment မျက်နှာက MMK ပမာဏ update
  const el = $('#payNowAmt');
  if (el) el.textContent = fmt(totals().payNow) + ' ကျပ်';
}

function setSectionState(secId, badgeId, num, done, active, locked) {
  const sec = $('#' + secId);
  if (!sec) return;
  const badge = $('#' + badgeId);
  if (badge) badge.textContent = done ? '✓' : num;
  sec.classList.toggle('sec-done', !!done);
  sec.classList.toggle('sec-active', !!active && !done);
  sec.classList.toggle('sec-locked', !!locked);
}

function validateCheckout() {
  const okName = co.name.trim().length > 0;
  const okPhone = validPhone(co.phone);
  const isGate = co.method === 'bus_gate';
  const okTown = isGate ? co.busGate.trim().length > 0 : co.township.length > 0;
  const okAddr = co.address.trim().length > 0;
  /* အနီစာက ဆက်နှိပ်ပြီး မပြည့်ခဲ့တဲ့ အဆင့်မှာပဲ၊ လိုတဲ့နေရာမှာပဲ ပေါ်တယ် —
     မြို့နယ်ရွေးတုန်း/ဖြည့်နေတုန်း မပေါ်ဘူး။ ဖြည့်ပြီးသွားရင် အနီစာ ပျောက်တယ် */
  $('#fName').classList.toggle('invalid', coInfoErrorsShown && !okName);
  $('#fPhone').classList.toggle('invalid', coInfoErrorsShown && !okPhone);
  if (isGate) { $('#fGate').classList.toggle('invalid', coGateErrorShown && !okTown); $('#fTown').classList.remove('invalid'); }
  else { $('#fTown').classList.toggle('invalid', coInfoErrorsShown && !okTown); $('#fGate').classList.remove('invalid'); }
  const addrField = $('#inAddr').closest('.field');
  addrField.classList.toggle('invalid', coInfoErrorsShown && !okAddr);
  const okMethod = !!co.method;
  const payNow = totals().payNow;
  // လွှဲငွေပမာဏက payNow အတိုင်း အလိုအလျောက် ပို့တယ် (Audit H1 exact amount server စစ်)
  // customer ဖြည့်ရတာက ပြေစာပုံ (screenshot) ပဲ — ဘယ်ပုံဖြစ်ဖြစ် ရတယ်၊
  // OCR စစ်ချက်က Admin သတိအတွက်ပဲ၊ Order တင်တာကို မတားဘူး (Htoo 2026-12-31 ည)
  const okTransfer = !!(co.transferType && co.receiptFile);
  const infoDone = okName && okPhone && okTown && okAddr;
  const payDone = okMethod;
  const transferDone = okTransfer;
  setSectionState('secInfo', 'badgeInfo', '၁', infoDone, !infoDone, false);
  setSectionState('secPay', 'badgePay', '၂', payDone, infoDone && !payDone, false);
  const ok = infoDone && payDone && transferDone && co.terms;
  const btn = $('#placeBtn');
  if (btn) btn.disabled = !ok || placeBusy;
  const hint = $('#placeHint');
  if (hint) {
    hint.textContent = ok ? 'Order တင်လို့ရပါပြီ ✅' :
      (!okMethod ? 'ငွေရှင်းနည်း ရွေးပေးပါ' :
      !co.receiptFile ? 'ငွေလွှဲပြေစာပုံ (screenshot) တင်ပေးပါ' :
      !co.terms ? 'စည်းကမ်း သဘောတူဖို့ အမှန်ခြစ်ပေးပါ' :
      'အမည် / ဖုန်း / မြို့နယ် / လိပ်စာ ဖြည့်ပေးပါ');
  }
  return ok;
}

function pendingOrderIdentity(fingerprint) {
  try {
    const old = JSON.parse(localStorage.getItem('zuu_pending_order') || 'null');
    if (old && old.fingerprint === fingerprint && old.key && old.orderNo) return old;
  } catch (e) {}
  const key = (window.crypto && crypto.randomUUID) ? crypto.randomUUID()
    : 'k' + Date.now() + '-' + Math.random().toString(36).slice(2, 12);
  const fresh = { key, orderNo: 'ZUU-' + String(Math.floor(100000 + Math.random() * 900000)), fingerprint };
  try { localStorage.setItem('zuu_pending_order', JSON.stringify(fresh)); } catch (e) {}
  return fresh;
}
async function placeOrder() {
  if (placeBusy) return;               // ၂ ခါ နှိပ်မိရင် တစ်ခုတည်း
  coInfoErrorsShown = true; coGateErrorShown = true;   // Order နှိပ်မှပဲ အနီစာ ပြ
  if (!validateCheckout()) return;
  placeBusy = true;
  const btn = $('#placeBtn');
  btn.disabled = true;
  btn.textContent = 'ဈေးအသစ် စစ်နေပါတယ်…';
  try {
    // တင်ခါနီး ဈေး/stock/ပို့ခ အသစ် ပြန်စစ် — ပြောင်းနေရင် မတင်ဘဲ ပြန်စစ်ခိုင်း
    const changed = await refreshCheckoutData(true);
    if (changed) {
      alert('⚠️ ဈေး/အချက်အလက် ပြောင်းသွားပါတယ် — လွှဲရမယ့်ငွေ အသစ်ကို ပြန်စစ်ပြီးမှ Order ပြန်တင်ပေးပါ');
      return;
    }
    if (!validateCheckout()) return;
    btn.disabled = true;
    btn.textContent = 'တင်နေပါတယ်…';
    const t = totals();
    const entries = cartEntries();
    const order = {
      customer_name: co.name.trim(),
      customer_phone: normPhoneMM(co.phone),
      township: co.method === 'bus_gate' ? co.busGate.trim() : co.township,
      address: co.address.trim() + (co.note.trim() ? ' (' + co.note.trim() + ')' : ''),
      payment_method: co.method,
      product_total: t.pt,
      delivery_fee: t.fee,
      total: t.total,
      paid_amount: t.payNow,
      remaining: t.remaining,
      receipt_via: 'upload',
      transfer_type: co.transferType,
      transfer_amount: t.payNow,
      sender_name: null,
      txn_last6: null,
      bus_gate: co.method === 'bus_gate' ? co.busGate.trim() : '',
      receipt_check: receiptCheckPayload()
    };
    const items = entries.map(e => ({
      product_id: e.p.id, product_name: e.p.name,
      category: e.p.category, price: effPrice(e.p), qty: e.qty
    }));
    const fingerprint = JSON.stringify({
      cart, phone: normPhone(co.phone), method: co.method,
      township: order.township, payNow: t.payNow, transferType: co.transferType
    });
    const ident = pendingOrderIdentity(fingerprint);
    const res = await createOrder(order, items, co.receiptFile, ident);
    const orderNo = res.orderNo;
    lastOrder = { ...order, note: co.note.trim(), order_no: orderNo, status: 'pending', created_at: new Date().toISOString(), receiptFailed: !!res.receiptFailed };
    lastOrderItems = items.map(it => ({ ...it }));
    // Server က ပြန်ပေးတဲ့ အစစ်ဈေးတွေရှိရင် ဘောင်ချာမှာ အဲဒါပဲ သုံး (Audit H2)
    if (res.server) {
      const sv = res.server;
      ['product_total','delivery_fee','total','paid_amount','remaining'].forEach(k => {
        if (Number.isFinite(sv[k])) lastOrder[k] = sv[k];
      });
      if (Array.isArray(sv.items) && sv.items.length) {
        lastOrderItems = sv.items.map(it => ({
          product_name: it.product_name, category: it.category,
          price: it.price, qty: it.qty
        }));
      }
    }
    cart = {}; saveCart();
    try { localStorage.removeItem('zuu_pending_order'); } catch (e) {}
    try { const h = co.receiptCheck && co.receiptCheck.hash;
      if (h) { const used = JSON.parse(localStorage.getItem('zuu_receipt_hashes') || '[]');
        if (!used.includes(h)) { used.push(h); localStorage.setItem('zuu_receipt_hashes', JSON.stringify(used.slice(-50))); } }
    } catch (e) {}
    co.transferType = null; co.receiptFile = null; co.receiptPreview = ''; co.receiptCheck = null; co.method = null; co.terms = false;
    coInfoErrorsShown = false; coGateErrorShown = false;
    co.note = ''; co.noteOpts = []; co.noteOpen = false;
    coStep = 1;
    navTo(4, false);
    toast('Order တင်ပြီးပါပြီ ✅');
  } catch (e) {
    console.error(e);
    alert(customerErrMsg(e, 'Order တင်လို့ မရပါ — အင်တာနက် စစ်ပြီး ထပ်ကြိုးစားပေးပါ'));
  } finally {
    placeBusy = false;
    const b2 = $('#placeBtn');
    if (b2) { b2.textContent = '🛍️ Order တင်မယ်'; validateCheckout(); }
  }
}

/* ============================================================
   CUSTOMER — Step 3: ဘောင်ချာ
   ============================================================ */
/* ---------- Voucher helpers: ကောက်ခံငွေ + မှတ်ချက် ---------- */
/* မှတ်ချက်ကို လိပ်စာနောက်မှာ " (မှတ်ချက်)" လို့ သိမ်းထားတယ် (column သီးသန့် မရှိ) */
function orderNote(o) {
  if (o.note) return String(o.note).trim();
  const m = String(o.address || '').match(/\s\(([^()]*)\)\s*$/);
  return m ? m[1].trim() : '';
}
function orderAddress(o) {
  if (o.note || !orderNote(o)) return o.address;
  return String(o.address).replace(/\s\([^()]*\)\s*$/, '');
}
/* ကောက်ခံရန် = total - paid (total ထဲ Deli ခ ပါပြီးသား၊ နှစ်ခါ မပေါင်းဘူး) */
function collectInfo(o) {
  const collect = Math.max(0, (o.total || 0) - (o.paid_amount || 0));
  let sub;
  if (collect <= 0) sub = 'ကောက်ခံရန် မရှိပါ';
  else if (o.payment_method === 'full_product') sub = 'Deli ခပဲ ကျန်တယ်';
  else sub = 'ပစ္စည်းကျန် ' + fmt(Math.max(0, (o.product_total || 0) - (o.paid_amount || 0))) + ' + Deli ခ ' + fmt(o.delivery_fee || 0);
  return { collect, sub };
}
function collectBoxHTML(o) {
  const c = collectInfo(o);
  return '<div class="collect-box"><div class="cb-lbl">' + (c.collect > 0 ? 'Deli ကောက်ခံရမယ့်ငွေ' : 'ငွေရှင်းပြီး ✓') +
    '</div><div class="cb-amt">' + fmt(c.collect) + ' ကျပ်</div>' +
    '<div class="cb-sub">' + esc(c.sub) + '</div></div>';
}
function noteBoxHTML(o) {
  const n = orderNote(o);
  return n ? '<div class="note-box"><div class="nb-lbl">မှတ်ချက်</div><div>' + esc(n) + '</div></div>' : '';
}

function renderVoucher() {
  const o = lastOrder;
  if (!o) { navTo(1, true); return; }
  const t = { pt: o.product_total, fee: o.delivery_fee, total: o.total, payNow: o.paid_amount, remaining: o.remaining };
  app().innerHTML =
    '<div class="page">' +
    '<div class="card success-card">' +
      '<div class="success-logo"><span class="green">Zuu</span> Shop <span class="success-leaf">🍃</span></div>' +
      '<div class="success-burst">' +
        '<span class="confetti c1"></span><span class="confetti c2"></span><span class="confetti c3"></span>' +
        '<span class="confetti c4"></span><span class="confetti c5"></span><span class="confetti c6"></span>' +
        '<span class="confetti c7"></span><span class="confetti c8"></span>' +
        '<div class="success-ring"><span class="success-tick">✓</span></div>' +
      '</div>' +
      '<div class="success-title">Order အောင်မြင်ပါပြီ</div>' +
      '<div class="muted">အော်ဒါတင်ခြင်း အောင်မြင်ပါပြီ။ ကျေးဇူးတင်ပါတယ်ရှင့်။</div>' +
      '<div class="success-order-no">🛍️ Order Number <b>' + esc(o.order_no) + '</b></div>' +
      '<div class="success-items">' +
        '<div class="success-items-head">🛍️ ပစ္စည်းများ အကျဉ်းချုပ်</div>' +
        lastOrderItems.map(it => {
          const prod = PRODUCTS.find(x => x.name === it.product_name);
          const img = prod && prod.image_url
            ? '<img class="success-item-img" src="' + esc(prod.image_url) + '" alt="">'
            : '<span class="success-item-img success-item-ph">🛍️</span>';
          return '<div class="success-item">' + img +
            '<span class="success-item-txt"><b>' + esc(it.product_name) + '</b>' +
            '<small>' + it.qty + ' × ' + fmt(it.price) + ' Ks</small></span>' +
            '<span>' + fmt(it.price * it.qty) + ' Ks</span></div>';
        }).join('') +
        '<div class="v-row"><span>စုစုပေါင်း</span><span>' + fmt(t.pt) + ' Ks</span></div>' +
        '<div class="v-row"><span>ပို့ဆောင်ခ</span><span>' + (t.fee ? fmt(t.fee) + ' Ks' : 'အခမဲ့') + '</span></div>' +
        '<div class="v-row total"><span>ပေးချေရမည့်ပမာဏ</span><span class="green">' + fmt(t.total) + ' Ks</span></div>' +
      '</div>' +
      '<div class="success-note">🚚 အော်ဒါအား စစ်ဆေးပြီး ပို့ဆောင်ပေးပါမည်။<br>လက်ခံရရှိပါက ကျေးဇူးပြု၍ ပစ္စည်းကို စစ်ဆေးပေးပါ။</div>' +
      (o.receiptFailed ? '<div class="alert warn mt">⚠️ ပြေစာပုံ တင်လို့ မရခဲ့ပါရှင့် — Order နံပါတ်နဲ့အတူ ပြေစာပုံကို Telegram ကနေ ပို့ပေးပါနော်</div>' : '') +
      '<button class="btn mt" id="successTrackBtn">Order စစ်မယ် ›</button>' +
      '<a class="btn btn-outline mt telegram-btn" href="https://t.me/Zuuzuushopsupport_bot" target="_blank" rel="noopener">✈️ Telegram မှာ ကြည့်မယ် ›</a>' +
    '</div>' +
    '<div class="voucher" id="voucherCard">' +
      '<h2>' + esc(shopName()) + '</h2>' +
      '<div class="v-sub">အသီးစုံ အချဉ်ပေါင်း • ရန်ကုန်မြို့တွင်း ပို့ပေးပါတယ်</div>' +
      '<div class="v-order-no">' + esc(o.order_no) + '</div>' +
      '<div class="v-row"><span>အမည်</span><span>' + esc(o.customer_name) + '</span></div>' +
      '<div class="v-row"><span>ဖုန်း</span><span>' + esc(o.customer_phone) + '</span></div>' +
      '<div class="v-row"><span>မြို့နယ်</span><span>' + esc(o.township) + '</span></div>' +
      '<div class="v-row"><span>လိပ်စာ</span><span style="text-align:right">' + esc(orderAddress(o)) + '</span></div>' +
      '<div class="v-row"><span>ငွေရှင်းနည်း</span><span>' + esc(payMethodLabel(o.payment_method)) + '</span></div>' +
      '<div class="v-row"><span>မှာယူချိန်</span><span>' + fmtDate(o.created_at) + '</span></div>' +
      '<div class="v-cat-head">မှာယူသည့်အမျိုးအစား</div>' +
      lastOrderItems.map(it =>
        '<div class="v-item"><span>' + esc(it.product_name) + ' × ' + it.qty +
        '<span class="chip">' + esc(CAT_LABELS[it.category] || it.category) + '</span></span>' +
        '<span>' + fmt(it.price * it.qty) + '</span></div>').join('') +
      '<div class="v-row" style="margin-top:6px"><span>ပစ္စည်းဖိုး</span><span>' + fmt(t.pt) + ' ကျပ်</span></div>' +
      '<div class="v-row"><span>ပို့ခ</span><span>' + fmt(t.fee) + ' ကျပ်</span></div>' +
      '<div class="v-row total"><span>စုစုပေါင်း</span><span>' + fmt(t.total) + ' ကျပ်</span></div>' +
      '<div class="v-row"><span>စရံ ပေးထား</span><span class="green">' + fmt(t.payNow) + ' ကျပ်</span></div>' +
      '<div class="v-row"><span>ကျန်ငွေ</span><b>' + fmt(t.remaining) + ' ကျပ်</b></div>' +
      collectBoxHTML(o) + noteBoxHTML(o) +
    '</div>' +
    timelineHTML(o.status) +
    '<div class="order-notice">⚠️ ဆိုင်က ပြေစာစစ်ပြီး အတည်ပြုပေးပါမယ်<br>Order နံပါတ် <b>' + esc(o.order_no) + '</b> ကို မှတ်ထားပေးပါ</div>' +
    '<div class="btn-row mt">' +
      '<button class="btn" id="pngBtn">⬇️ ဘောင်ချာ သိမ်းမယ် (PNG)</button>' +
    '</div>' +
    '<button class="btn btn-ghost mt" id="againBtn">နောက်ထပ် မှာမယ်</button>' +
    '</div>';
  $('#successTrackBtn').addEventListener('click', openTrack);
  $('#pngBtn').addEventListener('click', () => downloadVoucherPNG(o, lastOrderItems));
  $('#againBtn').addEventListener('click', () => { step = 1; coStep = 1; category = 'food'; render(); });
}

/* ---------- Voucher print (80mm) ---------- */
function voucherPrintHTML(o, items) {
  return '<h2>' + esc(shopName()) + '</h2>' +
    '<div style="text-align:center;font-size:13px">အသီးစုံ အချဉ်ပေါင်း</div>' +
    '<div style="text-align:center;font-weight:800;font-size:17px;margin:4px 0">' + esc(o.order_no) + '</div>' +
    '<div class="v-row"><span>အမည်</span><span>' + esc(o.customer_name) + '</span></div>' +
    '<div class="v-row"><span>ဖုန်း</span><span>' + esc(o.customer_phone) + '</span></div>' +
    '<div class="v-row"><span>မြို့နယ်</span><span>' + esc(o.township) + '</span></div>' +
    '<div class="v-row"><span>လိပ်စာ</span><span>' + esc(orderAddress(o)) + '</span></div>' +
    '<div class="v-row"><span>ငွေရှင်းနည်း</span><span>' + esc(payMethodLabel(o.payment_method)) + '</span></div>' +
    '<div class="v-row"><span>မှာယူချိန်</span><span>' + fmtDate(o.created_at) + '</span></div>' +
    '<div style="border-top:1px dashed #000;margin:8px 0 4px;padding-top:6px;font-weight:800">မှာယူသည့်အမျိုးအစား</div>' +
    items.map(it => '<div class="v-item"><span>' + esc(it.product_name) + ' × ' + it.qty + '</span><span>' + fmt(it.price * it.qty) + '</span></div>').join('') +
    '<div style="border-top:1px solid #000;margin-top:6px;padding-top:6px">' +
    '<div class="v-row"><span>ပစ္စည်းဖိုး</span><span>' + fmt(o.product_total) + ' ကျပ်</span></div>' +
    '<div class="v-row"><span>ပို့ခ</span><span>' + fmt(o.delivery_fee) + ' ကျပ်</span></div>' +
    '<div class="v-row"><span><b>စုစုပေါင်း</b></span><span><b>' + fmt(o.total) + ' ကျပ်</b></span></div>' +
    '<div class="v-row"><span>စရံ ပေးထား</span><span>' + fmt(o.paid_amount) + ' ကျပ်</span></div>' +
    '<div class="v-row"><span><b>ကျန်ငွေ</b></span><span><b>' + fmt(o.remaining) + ' ကျပ်</b></span></div></div>' +
    collectBoxHTML(o) + noteBoxHTML(o) +
    '<div style="text-align:center;margin-top:10px;font-size:13px">ကျေးဇူးတင်ပါတယ် 🙏</div>';
}
function printVoucher(o, items) {
  $('#print-area').innerHTML = voucherPrintHTML(o, items);
  window.print();
}

/* ---------- Voucher PNG ---------- */
/* Draw the voucher on a canvas. W=640 is the PNG size; W=576 is the
   80mm thermal width (576 dots at 203dpi). Sizes scale with W/640 so the
   PNG output at 640 is exactly the same as before. */
function drawVoucherCanvas(o, items, W, forPrint) {
  const s = W / 640;
  const lineH = Math.round(50 * s), top = Math.round(34 * s), pad = Math.round(16 * s);
  const c = document.createElement('canvas');
  c.width = W;
  const x = c.getContext('2d');
  const font = (w, px) => w + ' ' + Math.round(px * s) + 'px "Noto Sans Myanmar", sans-serif';
  const wrap = (text, px, weight, maxW) => {
    x.font = font(weight || '700', px);
    const words = String(text || '').split(/\s+/).filter(Boolean);
    const lines = []; let cur = '';
    words.forEach(wd => {
      const t = cur ? cur + ' ' + wd : wd;
      if (x.measureText(t).width > (maxW || W - pad * 2) && cur) { lines.push(cur); cur = wd; } else cur = t;
    });
    if (cur) lines.push(cur);
    return lines.length ? lines : [''];
  };
  const BODY = 30;
  const addrLines = wrap('လိပ်စာ: ' + orderAddress(o), BODY);
  const note = orderNote(o);
  const noteLines = note ? wrap(note, 28, '700', W - pad * 2 - Math.round(28 * s)) : [];
  /* label + value တစ်ကြောင်းထဲ မဆန့်ရင် value ကို နောက်ကြောင်း ညာဘက်မှာ ပြမယ် */
  const rowLines = (a, b, bold) => {
    x.font = font('700', BODY);
    const aw = x.measureText(a).width;
    x.font = font(bold ? '800' : '700', BODY);
    const bw = x.measureText(b).width;
    return (aw + bw + Math.round(20 * s) > W - pad * 2) ? 2 : 1;
  };
  const payLabel = payMethodLabel(o.payment_method);
  let extra = rowLines('ငွေရှင်းနည်း', payLabel) - 1 + rowLines('အမည်', o.customer_name) - 1;
  items.forEach(it => { extra += rowLines(it.product_name + ' × ' + it.qty, fmt(it.price * it.qty) + ' ကျပ်') - 1; });
  const collectH = Math.round(158 * s);
  const rows = 14 + items.length + addrLines.length + extra + (note ? noteLines.length + 1 : 0);
  c.height = top + rows * lineH + collectH + Math.round(100 * s);
  x.fillStyle = '#fff'; x.fillRect(0, 0, W, c.height);
  x.fillStyle = forPrint ? '#000' : '#15803D'; x.font = font('800', 38);
  x.textAlign = 'center'; x.fillText(shopName(), W / 2, top + Math.round(14 * s));
  x.fillStyle = '#000'; x.font = font('700', 24);
  x.fillText('အသီးစုံ အချဉ်ပေါင်း', W / 2, top + Math.round(52 * s));
  x.font = font('800', 34);
  x.fillText(o.order_no, W / 2, top + Math.round(100 * s));
  x.textAlign = 'left';
  let y = top + Math.round(152 * s);
  const row = (a, b, bold) => {
    if (rowLines(a, b, bold) === 2) {
      x.font = font('700', BODY); x.fillText(a, pad, y); y += lineH;
      x.font = font(bold ? '800' : '700', BODY);
      x.textAlign = 'right'; x.fillText(b, W - pad, y); x.textAlign = 'left';
      y += lineH; return;
    }
    x.font = font('700', BODY);
    x.fillText(a, pad, y);
    x.font = font(bold ? '800' : '700', BODY);
    x.textAlign = 'right'; x.fillText(b, W - pad, y); x.textAlign = 'left';
    y += lineH;
  };
  row('အမည်', o.customer_name);
  row('ဖုန်း', o.customer_phone);
  row('မြို့နယ်', o.township);
  x.font = font('700', BODY);
  addrLines.forEach(l => { x.fillText(l, pad, y); y += lineH; });
  row('ငွေရှင်းနည်း', payLabel);
  row('မှာယူချိန်', fmtDate(o.created_at));
  y += Math.round(8 * s); x.font = font('800', 28);
  x.fillText('မှာယူသည့်အမျိုးအစား', pad, y); y += lineH;
  items.forEach(it => row(it.product_name + ' × ' + it.qty, fmt(it.price * it.qty) + ' ကျပ်'));
  y += Math.round(6 * s);
  x.strokeStyle = '#000'; x.lineWidth = Math.max(2, Math.round(3 * s));
  x.beginPath(); x.moveTo(pad, y); x.lineTo(W - pad, y); x.stroke(); y += lineH;
  row('ပစ္စည်းဖိုး', fmt(o.product_total) + ' ကျပ်');
  row('ပို့ခ', fmt(o.delivery_fee) + ' ကျပ်');
  row('စုစုပေါင်း', fmt(o.total) + ' ကျပ်', true);
  row('စရံ ပေးထား', fmt(o.paid_amount) + ' ကျပ်');
  row('ကျန်ငွေ', fmt(o.remaining) + ' ကျပ်', true);
  /* ကောက်ခံငွေ အကွက်ကြီး — print မှာ အဖြူခံ + အနက်အနားသတ်ထူ + စာအနက်ကြီး
     (အနက်ခံ စာဖြူက thermal မှာ မှုံလို့)၊ PNG မှာ အစိမ်းခံ စာဖြူ */
  const ci = collectInfo(o);
  const boxY = y - Math.round(32 * s);
  x.beginPath();
  if (x.roundRect) x.roundRect(pad, boxY, W - pad * 2, collectH, Math.round(14 * s));
  else x.rect(pad, boxY, W - pad * 2, collectH);
  if (forPrint) {
    x.fillStyle = '#fff'; x.fill();
    x.strokeStyle = '#000'; x.lineWidth = Math.max(3, Math.round(7 * s)); x.stroke();
    x.fillStyle = '#000';
  } else {
    x.fillStyle = '#15803D'; x.fill();
    x.fillStyle = '#fff';
  }
  x.textAlign = 'center';
  x.font = font('800', 27);
  x.fillText(ci.collect > 0 ? 'Deli ကောက်ခံရမယ့်ငွေ' : 'ငွေရှင်းပြီး ✓', W / 2, boxY + Math.round(42 * s));
  x.font = font('800', 54);
  x.fillText(fmt(ci.collect) + ' ကျပ်', W / 2, boxY + Math.round(100 * s));
  x.font = font('700', 24);
  x.fillText(ci.sub, W / 2, boxY + Math.round(138 * s));
  x.textAlign = 'left';
  y = boxY + collectH + Math.round(48 * s);
  if (note) {
    const nbH = (noteLines.length + 1) * lineH + Math.round(18 * s);
    x.strokeStyle = '#000'; x.lineWidth = Math.max(2, Math.round(4 * s));
    x.beginPath();
    if (x.roundRect) x.roundRect(pad, y - Math.round(34 * s), W - pad * 2, nbH, Math.round(12 * s));
    else x.rect(pad, y - Math.round(34 * s), W - pad * 2, nbH);
    x.stroke();
    x.fillStyle = '#000'; x.font = font('800', 28);
    x.fillText('မှတ်ချက်', pad + Math.round(16 * s), y); y += lineH;
    x.font = font('700', 28);
    noteLines.forEach(l => { x.fillText(l, pad + Math.round(16 * s), y); y += lineH; });
  }
  return c;
}
function downloadVoucherPNG(o, items) {
  const c = drawVoucherCanvas(o, items, 1152);
  const a = document.createElement('a');
  a.download = o.order_no + '.png';
  a.href = c.toDataURL('image/png');
  a.click();
  toast('ဘောင်ချာ PNG သိမ်းပြီးပါပြီ');
}

/* ---------- Share voucher PNG to printer app (Web Share API) ----------
   Admin ဘောင်ချာ ပုံကို download မလုပ်ဘဲ printer app (Easy Thermal Print
   / Thermer) ကို တိုက်ရိုက် ပို့တယ်။ Android Chrome မှာ ရတယ်။
   Share မရတဲ့ browser ဆို PNG download အဟောင်း ပြန်သုံးမယ်။ */
function canShareFiles() {
  try {
    return !!(navigator.share && navigator.canShare &&
      navigator.canShare({ files: [new File([new Blob()], 't.png', { type: 'image/png' })] }));
  } catch (e) { return false; }
}

/* Canvas -> Blob ကို synchronous လုပ်တယ် — toBlob await လုပ်ရင်
   user-activation ကုန်ပြီး navigator.share က NotAllowedError နဲ့
   ပယ်ခံရနိုင်တယ် (in-app browser / WebView မှာ ပိုဖြစ်)။ */
function canvasPngBlobSync(c) {
  const dataUrl = c.toDataURL('image/png');
  const bin = atob(dataUrl.split(',')[1] || '');
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return { blob: new Blob([bytes], { type: 'image/png' }), dataUrl };
}

/* Print တကယ် ထုတ်ပြီးမှ printed မှတ်ဖို့ အတည်ပြုခိုင်းတယ် —
   Share ရွေးရုံ / print dialog Cancel နှိပ်ရုံနဲ့ ငွေစာရင်း မဝင်အောင်။
   ထုတ်ပြီးသား (printed) အော်ဒါဆို မမေးဘူး။ */
function confirmPrintedModal(o, msg) {
  if (o.printed) return Promise.resolve(true);
  return new Promise(resolve => {
    let done = false;
    const finish = v => { if (done) return; done = true; closeModal(); resolve(v); };
    openModal('<button class="modal-close" id="mClose">✕</button><h3>🖨️ Print ထုတ်ပြီးပြီလား?</h3>' +
      '<p class="muted">' + esc(msg) + '</p>' +
      '<p class="muted small mt">“ထုတ်ပြီးပြီ” နှိပ်မှ ငွေစာရင်းထဲ ဝင်မယ်။ Cancel နှိပ်တာ / မထုတ်ရသေးရင် မဝင်ဘူး။</p>' +
      '<div class="btn-row mt">' +
        '<button class="btn" id="mPrintedYes">✅ ထုတ်ပြီးပြီ</button>' +
        '<button class="btn btn-outline" id="mPrintedNo">မထုတ်ရသေးဘူး</button>' +
      '</div>');
    $('#mClose').addEventListener('click', () => finish(false));
    $('#mPrintedYes').addEventListener('click', () => finish(true));
    $('#mPrintedNo').addEventListener('click', () => finish(false));
    $('#modalOverlay').addEventListener('click', e => {
      if (e.target.id === 'modalOverlay') finish(false);
    });
  });
}

/* Share/print မရတဲ့ browser (Telegram/Facebook in-app browser စသည်) အတွက်
   ဘောင်ချာပုံကို modal နဲ့ ပြပေးတယ် — ပုံကို ဖိပြီး သိမ်း / PNG သိမ်း ပြီး
   printer app ထဲက ထုတ်လို့ရတယ်။ တိတ်တိတ်လေး ဘာမှ မဖြစ်တာ မဖြစ်အောင်။
   Promise ပြန်တယ်: တကယ် ထုတ်ပြီးလို့ အတည်ပြုမှ true (printed မှတ်ဖို့)၊
   modal ပိတ်တာ / Cancel ဆို false။ */
function showVoucherImageModal(o, items) {
  const c = drawVoucherCanvas(o, items, 1152, true);
  const dataUrl = c.toDataURL('image/png');
  return new Promise(resolve => {
    let done = false;
    const finish = v => { if (done) return; done = true; closeModal(); resolve(v); };
    openModal('<button class="modal-close" id="mClose">✕</button><h3>🖨️ ဘောင်ချာ — ' + esc(o.order_no) + '</h3>' +
      '<div class="alert warn">ဒီ browser ထဲက တိုက်ရိုက် print ထုတ်လို့ မရပါ။<br>' +
      'အောက်က ပုံကို <b>ဖိပြီး သိမ်း</b>ပြီး Easy Thermal Print app ထဲက ထုတ်ပါ၊ ' +
      'ဒါမှမဟုတ် <b>Chrome / Zuu app</b> နဲ့ ဖွင့်ပြီး print ထုတ်ပါ။</div>' +
      '<img src="' + dataUrl + '" alt="ဘောင်ချာ" style="width:100%;border:1px solid #ddd;border-radius:8px;margin-top:10px">' +
      '<div class="btn-row mt">' +
        '<button class="btn" id="mSavePng">⬇️ PNG သိမ်းမယ်</button>' +
        '<button class="btn btn-outline" id="mWinPrint">Browser print</button>' +
      '</div>' +
      (o.printed ? '' :
        '<button class="btn mt" id="mPrintedYes" style="width:100%">✅ Print ထုတ်ပြီးပြီ — ငွေစာရင်း ထည့်မယ်</button>' +
        '<p class="muted small mt">တကယ် ထုတ်ပြီးမှ နှိပ်ပါ။ Print dialog မှာ Cancel နှိပ်ရင် ဒီခလုတ် မနှိပ်ပါနဲ့ — ငွေစာရင်း မဝင်အောင်ပါ။</p>'));
    $('#mClose').addEventListener('click', () => finish(false));
    $('#modalOverlay').addEventListener('click', e => {
      if (e.target.id === 'modalOverlay') finish(false);
    });
    $('#mSavePng').addEventListener('click', () => downloadVoucherPNG(o, items));
    $('#mWinPrint').addEventListener('click', () => {
      printVoucher(o, items);
      toast('တကယ် ထုတ်ပြီးရင် “Print ထုတ်ပြီးပြီ” နှိပ်ပါ — Cancel ဆို မနှိပ်ပါနဲ့');
    });
    const yes = $('#mPrintedYes');
    if (yes) yes.addEventListener('click', () => finish(true));
  });
}

async function shareVoucherPNG(o, items) {
  const c = drawVoucherCanvas(o, items, 1152, true);
  const { blob } = canvasPngBlobSync(c);
  const file = new File([blob], o.order_no + '.png', { type: 'image/png' });
  if (!navigator.canShare || !navigator.canShare({ files: [file] })) {
    return showVoucherImageModal(o, items);
  }
  try {
    await navigator.share({ files: [file], title: 'Zuu Online Shop — ' + o.order_no });
    // App ရွေးရုံနဲ့ printed မမှတ်ဘူး — app ထဲမှာ တကယ် ထုတ်ပြီးမှ အတည်ပြု
    return await confirmPrintedModal(o,
      'Printer app ကို ပို့ပြီးပါပြီ။ App ထဲမှာ Print တကယ် ထုတ်ပြီးပြီလား?');
  } catch (e) {
    if (e && e.name === 'AbortError') return false; // သုံးစွဲသူက share ပိတ်လိုက်
    return showVoucherImageModal(o, items);
  }
}

/* ============================================================
   NATIVE BLUETOOTH PRINT — Android app only (ZM04 thermal printer)
   Browser မှာ window.print() ပဲ သုံးတယ် (အောက်က printVoucherSmart ကြည့်)။
   Printer က မြန်မာ font မပါလို့ စာကို ESC/POS text အနေနဲ့ မပို့ဘဲ
   ဘောင်ချာကို ပုံအနေနဲ့ (raster) ပို့တယ်။
   ============================================================ */
function isNativeApp() {
  try {
    return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  } catch (e) { return false; }
}
function btPrinter() {
  try {
    const cap = window.Capacitor;
    if (!cap) return null;
    if (cap.Plugins && cap.Plugins.BtPrinter) return cap.Plugins.BtPrinter;
    if (cap.registerPlugin) return cap.registerPlugin('BtPrinter');
    return null;
  } catch (e) { return null; }
}
const BT_ADDR_KEY = 'zuu_bt_printer';

function bytesToBase64(u8) {
  let s = '';
  const CH = 0x8000;
  for (let i = 0; i < u8.length; i += CH) {
    s += String.fromCharCode.apply(null, u8.subarray(i, i + CH));
  }
  return btoa(s);
}

/* Pure helper: RGBA pixels (W x H) -> ESC/POS raster bytes.
   GS v 0 (1D 76 30 00), W/8 bytes/row, chunked. Ends with ESC d 4 (feed).
   Threshold 160: black text, green title and grey subtitle all print;
   white background stays blank. */
function escPosRasterFromImageData(W, H, d) {
  const rowBytes = W / 8;
  const bytes = [];
  const push = (...bs) => { for (const b of bs) bytes.push(b & 0xff); };
  push(0x1B, 0x40); // ESC @ — initialise printer
  const CHUNK = 100; // rows per raster command
  for (let y0 = 0; y0 < H; y0 += CHUNK) {
    const rows = Math.min(CHUNK, H - y0);
    push(0x1D, 0x76, 0x30, 0x00, rowBytes & 0xff, (rowBytes >> 8) & 0xff, rows & 0xff, (rows >> 8) & 0xff);
    for (let y = y0; y < y0 + rows; y++) {
      for (let bx = 0; bx < rowBytes; bx++) {
        let b = 0;
        for (let bit = 0; bit < 8; bit++) {
          const px = bx * 8 + bit;
          const i = (y * W + px) * 4;
          const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
          if (lum < 160) b |= (0x80 >> bit);
        }
        bytes.push(b);
      }
    }
  }
  push(0x1B, 0x64, 0x04); // ESC d 4 — feed 4 lines
  return new Uint8Array(bytes);
}

/* Voucher canvas (576 dots wide) -> ESC/POS raster bytes. */
function voucherEscPosBytes(o, items) {
  const c = drawVoucherCanvas(o, items, 576, true);
  const x = c.getContext('2d');
  const img = x.getImageData(0, 0, c.width, c.height);
  return escPosRasterFromImageData(c.width, c.height, img.data);
}

async function waitFonts() {
  try {
    if (document.fonts && document.fonts.ready) {
      await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 2000))]);
    }
  } catch (e) {}
}

function pickBtDevice(devs) {
  return new Promise((resolve) => {
    const html = '<button class="modal-close" id="mClose">✕</button><h3>🖨️ Printer ရွေးပါ</h3>' +
      '<p class="muted small">Bluetooth ချိတ်ထားတဲ့ ZM04 ကို ရွေးပေးပါ။ တစ်ခါရွေးပြီးရင် မှတ်ထားမယ်။</p>' +
      devs.map(d => '<button class="btn btn-outline mt" data-bt="' + esc(d.address) + '" style="width:100%;text-align:left">' + esc(d.name || d.address) + '<br><span class="muted small">' + esc(d.address) + '</span></button>').join('') +
      '<button class="btn btn-ghost mt" id="btCancel">မလုပ်တော့ဘူး</button>';
    openModal(html);
    const done = (addr) => { closeModal(); resolve(addr); };
    $('#mClose').addEventListener('click', () => done(null));
    $('#btCancel').addEventListener('click', () => done(null));
    document.querySelectorAll('[data-bt]').forEach(btn => {
      btn.addEventListener('click', () => done(btn.getAttribute('data-bt')));
    });
  });
}

async function ensureBtConnected() {
  const P = btPrinter();
  if (!P) throw new Error('Bluetooth plugin မရှိပါ — App ကနေ ဖွင့်ပေးပါ');
  try {
    const st = await P.isConnected();
    if (st && st.connected) return;
  } catch (e) {}
  const saved = (localStorage.getItem(BT_ADDR_KEY) || '').trim();
  if (saved) {
    try { await P.connect({ address: saved }); return; } catch (e) {}
  }
  const res = await P.listPaired();
  const devs = (res && res.devices) || [];
  if (!devs.length) throw new Error('Pair လုပ်ထားတဲ့ printer မရှိပါ — Settings → Bluetooth မှာ ZM04 ကို pair လုပ်ပေးပါ');
  const addr = await pickBtDevice(devs);
  if (!addr) throw new Error('Printer မရွေးပါ');
  await P.connect({ address: addr });
  localStorage.setItem(BT_ADDR_KEY, addr);
}

async function printVoucherNative(o, items) {
  try {
    toast('Printer ချိတ်နေပါတယ်…');
    await ensureBtConnected();
    await waitFonts();
    const P = btPrinter();
    const bytes = voucherEscPosBytes(o, items);
    await P.write({ data: bytesToBase64(bytes) });
    toast('Print ပြီးပါပြီ ✓');
    return true;
  } catch (e) {
    toast('Print မရပါ — ' + (e && e.message ? e.message : 'Printer ချိတ်လို့ မရပါ'));
    return showVoucherImageModal(o, items);
  }
}

/* Print router: native app -> Bluetooth (ZM04), browser -> Share to printer
   app (Easy Thermal Print) if supported, else window.print().
   (Bluetooth printer က system printer မဟုတ်လို့ window.print() မှာ
   Save as PDF ပဲ ပေါ်တယ် — Share နဲ့မှ printer app ကို ရောက်တယ်။) */
async function printVoucherSmart(o, items) {
  if (isNativeApp()) return await printVoucherNative(o, items);
  if (canShareFiles()) return await shareVoucherPNG(o, items);
  /* Share မရရင် window.print() က in-app browser မှာ ဘာမှ မဖြစ်ဘဲ
     တိတ်တိတ်လေး ပျောက်သွားတယ် — ဘောင်ချာပုံ modal ပြပေးမယ်။ */
  return showVoucherImageModal(o, items);
}

/* Printed မှတ်တာ fail ရင် တိတ်တိတ်လေး မပျောက်အောင် သတိပေးပြီး
   ပြန်မှတ်ခိုင်းတယ် (print ထပ်မထုတ်ဘဲ မှတ်တာပဲ ပြန်စမ်းတယ်)။
   မမှတ်ရသေးရင် o.printed မပြောင်းဘူး — ငွေစာရင်း မဝင်သေးကြောင်း ရှင်းပြတယ်။ */
async function markPrintedOrAlert(o) {
  while (true) {
    try {
      await markOrderPrinted(o.id);
      o.printed = true;
      o.printed_at = new Date().toISOString();
      logAdminAction(o, 'print');
      toast('🖨️ Print ထုတ်ပြီး — ဒီနေ့စာရင်းထဲ ဝင်ပြီ ✅');
      return true;
    } catch (e) {
      console.error('markOrderPrinted failed', e);
      const retry = confirm('⚠️ Print ထုတ်ပြီးပေမယ့် ငွေစာရင်းထဲ မှတ်လို့ မရပါ။\n' +
        'အင်တာနက် စစ်ပြီး ပြန်မှတ်မလား? (Print ထပ်မထုတ်ပါဘူး)');
      if (!retry) {
        alert('ငွေစာရင်းထဲ မဝင်သေးပါ — အင်တာနက် ရရင် print ခလုတ်နဲ့ ပြန်ကြိုးစားပေးပါ။');
        return false;
      }
    }
  }
}

/* ============================================================
   MODALS — စည်းကမ်း / အကောင့်
   ============================================================ */
function openModal(html, overlayClass) {
  $('#modalRoot').innerHTML = '<div class="modal-overlay' + (overlayClass ? ' ' + overlayClass : '') + '" id="modalOverlay"><div class="modal-sheet">' + html + '</div></div>';
  $('#modalOverlay').addEventListener('click', e => { if (e.target.id === 'modalOverlay') closeModal(); });
}
function closeModal() { $('#modalRoot').innerHTML = ''; }

function openTermsModal() {
  openModal('<button class="modal-close" id="mClose">✕</button><h3>စည်းကမ်းသတ်မှတ်ချက်များ</h3>' +
    TERMS.map((t, i) => '<p style="margin-bottom:12px"><b>' + (i + 1) + '.</b> ' + esc(t) + '</p>').join('') +
    '<button class="btn mt" id="mOk">ပိတ်မယ်</button>');
  $('#mClose').addEventListener('click', closeModal);
  $('#mOk').addEventListener('click', closeModal);
}

function openPrivacyModal() {
  openModal('<button class="modal-close" id="mClose">✕</button><h3>ကိုယ်ရေးကိုယ်တာ မူဝါဒ</h3>' +
    PRIVACY.map((t, i) => '<p style="margin-bottom:12px"><b>' + (i + 1) + '.</b> ' + (i === PRIVACY.length - 1 ? PRIVACY_CONTACT_HTML : esc(t)) + '</p>').join('') +
    '<button class="btn mt" id="mOk">ပိတ်မယ်</button>');
  $('#mClose').addEventListener('click', closeModal);
  $('#mOk').addEventListener('click', closeModal);
}

/* ---------- Customer account (optional — Supabase Auth email OTP) ---------- */
let acctState = { email: '', otpSent: false, busy: false };
async function openAccountSheet() {
  const { data } = await sb.auth.getSession().catch(() => ({ data: null }));
  const user = data?.session?.user || null;
  if (user && (user.email || '').toLowerCase() === ADMIN_EMAIL) {
    adminUser = user; adminChecked = true;
    goAdmin();
    return;
  }
  if (user) {
    openModal('<button class="modal-close" id="mClose">✕</button><h3>👤 အကောင့်</h3>' +
      '<p>ဝင်ထားတဲ့ အကောင့်: <b>' + esc(user.email || '') + '</b></p>' +
      '<p class="muted small mt">အော်ဒါ အခြေအနေ စစ်တာက Order နံပါတ် + ဖုန်းနဲ့ စစ်ရပါတယ် (ပစ္စည်း ရွေးတဲ့ စာမျက်နှာမှာ ရှိတယ်)။</p>' +
      '<div class="acct-row"><button class="btn btn-ghost" id="acctOut">ထွက်မယ်</button><button class="btn" id="mOk">ပိတ်မယ်</button></div>');
    $('#mClose').addEventListener('click', closeModal);
    $('#mOk').addEventListener('click', closeModal);
    $('#acctOut').addEventListener('click', async () => {
      await sb.auth.signOut(); adminUser = null; adminDataLoaded = false;
      $('#accountBtnText').textContent = 'အကောင့်';
      closeModal(); toast('အကောင့်က ထွက်ပြီးပါပြီ');
    });
    return;
  }
  acctState = { email: '', otpSent: false, busy: false };
  renderAccountForm();
}
function renderAccountForm() {
  openModal('<button class="modal-close" id="mClose">✕</button><h3>👤 အကောင့် ဖွင့်ရန် / ဝင်ရန်</h3>' +
    '<p class="muted small">အကောင့် မဖွင့်ဘဲ <b>ဧည့်သည်အနေနဲ့ မှာလို့ရပါတယ်</b> — အကောင့်က လုံးဝ optional ပါ။</p>' +
    '<div class="field mt"><label>Gmail / Email</label><input id="acctEmail" type="email" placeholder="ဥပမာ you@gmail.com" value="' + esc(acctState.email) + '"></div>' +
    '<div id="acctOtpWrap" class="' + (acctState.otpSent ? '' : 'hidden') + '">' +
      '<div class="field"><label>OTP ကုဒ် (၆ လုံး) — Email ထဲ ပို့ထားပါတယ်</label><input id="acctOtp" inputmode="numeric" maxlength="6" placeholder="••••••"></div></div>' +
    '<div id="acctErr"></div>' +
    '<button class="btn" id="acctSend">' + (acctState.otpSent ? 'OTP အတည်ပြုမယ်' : 'OTP ပို့မယ်') + '</button>' +
    '<p class="muted small mt">OTP code က သင့် Email ထဲ ရောက်လာပါမယ်။ (SMS မဟုတ်ပါ)</p>');
  $('#mClose').addEventListener('click', closeModal);
  $('#acctSend').addEventListener('click', async () => {
    const errBox = $('#acctErr');
    const btn = $('#acctSend');
    if (acctState.busy) return;
    acctState.busy = true; btn.disabled = true;
    try {
      if (!acctState.otpSent) {
        const email = $('#acctEmail').value.trim();
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error('Email မှန်/မမှန် စစ်ပေးပါ');
        acctState.email = email;
        const { error } = await sb.auth.signInWithOtp({ email });
        if (error) throw error;
        acctState.otpSent = true;
        renderAccountForm();
        toast('OTP ပို့ပြီးပါပြီ — Email စစ်ပေးပါ');
      } else {
        const token = $('#acctOtp').value.trim();
        if (token.length !== 6) throw new Error('OTP ၆ လုံး ဖြည့်ပေးပါ');
        const { data, error } = await sb.auth.verifyOtp({ email: acctState.email, token, type: 'email' });
        if (error) throw error;
        closeModal();
        $('#accountBtnText').textContent = 'အကောင့် ✓';
        const u = data?.user || null;
        if (u && (u.email || '').toLowerCase() === ADMIN_EMAIL) {
          adminUser = u; adminChecked = true; adminDataLoaded = false;
          goAdmin();
        } else {
          toast('အကောင့် ဝင်ပြီးပါပြီ ✅');
        }
      }
    } catch (e) {
      errBox.innerHTML = '<div class="alert err">' + esc(customerErrMsg(e, 'မရပါ — အင်တာနက် စစ်ပြီး ထပ်ကြိုးစားပေးပါ')) + '</div>';
      btn.disabled = false;
    } finally { acctState.busy = false; }
  });
}

/* ============================================================
   ADMIN
   ============================================================ */
function renderAdmin() {
  if (!adminUser) {
    // session မရှိရင် board မပွင့်ဘူး — ဝယ်သူ စာမျက်နှာပဲ ပြမယ်
    route = 'customer'; renderProducts(); renderCartBar(); return;
  }
  if (adminLoading === true) { renderAdminLoading(); return; }
  if (!adminDataLoaded && adminLoadError) { renderAdminLoadError(); return; }
  renderAdminDashboard();
}

function renderAdminLoading() {
  app().innerHTML = '<div class="page"><div class="loading-wrap"><div class="spinner"></div>' +
    '<div class="loading-title">Admin data တင်နေပါတယ်…</div>' +
    '<div class="loading-sub">ခဏစောင့်ပေးပါနော်</div></div></div>';
}

function renderAdminLoadError() {
  app().innerHTML = '<div class="page" style="max-width:480px"><div class="card">' +
    '<div class="section-title">⚠️ Admin data တင်လို့ မရပါ</div>' +
    '<p class="muted small" style="margin-bottom:12px">' + esc(adminLoadError) + '</p>' +
    '<button class="btn" id="admRetryBtn">🔄 ပြန်ကြိုးစားမယ်</button>' +
    '<button class="btn btn-ghost mt" id="admBackBtn2">← ဝယ်သူ စာမျက်နှာသို့</button>' +
    '</div></div>';
  $('#admRetryBtn').addEventListener('click', () => { adminLoadError = ''; ensureAdminData(true); });
  $('#admBackBtn2').addEventListener('click', goCustomer);
}

/* Admin ဝင်တိုင်း data မဖတ်ရသေးရင် ဖတ်ပေးတယ် (session restore အပါအဝင်) */
async function ensureAdminData(force) {
  if (!adminUser || adminLoading === true) return;
  if (adminDataLoaded && !force) return;
  adminLoading = true; adminLoadError = '';
  if (route === 'admin') renderAdmin();
  const ok = await refreshAdminData();
  if (ok) startAdminPoll();
  adminLoading = false;
  if (!ok && !adminDataLoaded) adminLoadError = 'အင်တာနက် ချိတ်ဆက်မှု စစ်ပြီး ပြန်ကြိုးစားပေးပါ။';
  if (route === 'admin') renderAdmin();
}

async function refreshAdminData() {
  try {
    const [o, p, s] = await withTimeout(
      Promise.all([loadOrders(), loadProducts(), loadSettings()]), 20000);
    adminOrders = o; adminProducts = p; SETTINGS = s;
    try { blockedPhones = await loadBlockedPhones(); blockedLoadError = false; }
    catch (e) { blockedPhones = []; blockedLoadError = true; }
    try { auditLogs = await loadAuditLog(); auditLoadError = false; }
    catch (e) { auditLogs = []; auditLoadError = true; }
    adminDataLoaded = true; adminLoadError = '';
    return true;
  } catch (e) {
    console.error(e);
    if (adminDataLoaded) toast('Admin data အသစ် ဖတ်လို့ မရပါ — အင်တာနက် စစ်ပေးပါ');
    return false;
  }
}

/* အော်ဒါအသစ် auto ပေါ် — Admin ဖွင့်ထားရင် ၃၀ စက္ကန့်တိုင်း အသစ်ဖတ်။
   Modal ဖွင့်ထားချိန် / စာရိုက်နေချိန် render မလုပ်ဘူး (လုပ်နေတာ မပျက်အောင်)။ */
function startAdminPoll() {
  if (adminPollTimer) return;
  adminPollTimer = setInterval(async () => {
    if (!adminUser || route !== 'admin' || document.hidden || adminLoading === true) return;
    const beforeIds = new Set(adminOrders.map(o => o.id));
    const beforePending = adminOrders.filter(o => o.status === 'pending').length;
    const ok = await refreshAdminData();
    if (!ok || route !== 'admin') return;
    const fresh = adminOrders.filter(o => !beforeIds.has(o.id));
    const modalOpen = !!document.querySelector('#modalRoot .modal-overlay');
    const typing = ['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName);
    if (fresh.length) toast('🆕 အော်ဒါအသစ် ' + fresh.length + ' ခု ဝင်လာပြီ');
    else if (adminOrders.filter(o => o.status === 'pending').length > beforePending) toast('🆕 အော်ဒါအသစ် ရှိတယ်');
    if (!modalOpen && !typing) renderAdminDashboard();
  }, 30000);
}

function renderAdminDashboard() {
  const pending = adminOrders.filter(o => o.status === 'pending').length;
  // ငွေစာရင်း — ဘောင်ချာထုတ်ပြီးသား (printed) အော်ဒါပဲ ပေါင်း (Htoo 2026-12-29)
  // အတည်ပြုရုံနဲ့ မဝင်၊ pending/ငွေမဝင်/ပယ်ဖျက် မပါ
  const saleOrders = adminOrders.filter(o => o.printed && ['confirmed', 'preparing', 'delivered'].includes(o.status));
  const sumField = f => saleOrders.reduce((a, o) => a + (o[f] || 0), 0);
  const sales = sumField('product_total'), received = sumField('paid_amount'), collect = sumField('remaining');
  app().innerHTML =
    '<div class="page">' +
    '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">' +
      '<h2 style="font-size:19px;color:var(--green)">Admin — ' + esc(shopName()) + '</h2>' +
      '<span><button class="mini-btn" id="admRefreshBtn">🔄 ပြန်ဖတ်မယ်</button> ' +
      '<button class="mini-btn" id="admOutBtn">ထွက်မယ်</button></span>' +
    '</div>' +
    '<div class="sales-grid">' +
      '<div class="sales-stat"><div class="lb">💰 ရောင်းရငွေ (ကျပ်)</div><div class="vl">' + fmt(sales) + '</div>' +
        '<div class="sub">ဘောင်ချာထုတ်ပြီး ' + saleOrders.length + ' ခု</div></div>' +
      '<div class="sales-stat"><div class="lb">✅ စရံ ဝင်ပြီး (ကျပ်)</div><div class="vl">' + fmt(received) + '</div>' +
        '<div class="sub">customer လွှဲပြီးသား</div></div>' +
      '<div class="sales-stat"><div class="lb">🛵 Deli ကောက်ခံရမယ် (ကျပ်)</div><div class="vl red">' + fmt(collect) + '</div>' +
        '<div class="sub">ကျန်ငွေ စုစုပေါင်း</div></div>' +
      '<div class="sales-stat"><div class="lb">🆕 အော်ဒါအသစ်</div><div class="vl dark">' + pending + '</div>' +
        '<div class="sub">ငွေမစစ်ရသေး</div></div>' +
    '</div>' +
    '<div class="admin-tabs">' +
      '<button class="admin-tab' + (adminTab === 'orders' ? ' active' : '') + '" data-tab="orders">Order များ</button>' +
      '<button class="admin-tab' + (adminTab === 'products' ? ' active' : '') + '" data-tab="products">ပစ္စည်း</button>' +
      '<button class="admin-tab' + (adminTab === 'report' ? ' active' : '') + '" data-tab="report">📋 စာရင်း</button>' +
      '<button class="admin-tab' + (adminTab === 'audit' ? ' active' : '') + '" data-tab="audit">🧾 မှတ်တမ်း</button>' +
      '<button class="admin-tab' + (adminTab === 'settings' ? ' active' : '') + '" data-tab="settings">ဆက်တင်</button>' +
    '</div>' +
    '<div id="adminTabBody"></div>' +
    '</div>';
  $('#admOutBtn').addEventListener('click', async () => {
    await adminSignOut(); adminUser = null; adminDataLoaded = false; adminOrders = []; adminProducts = [];
    $('#accountBtnText').textContent = 'အကောင့်';
    goCustomer();
  });
  $('#admRefreshBtn').addEventListener('click', async (e) => {
    const b = e.currentTarget;
    if (b.disabled) return;
    b.disabled = true; b.textContent = 'ဖတ်နေပါတယ်…';
    const ok = await refreshAdminData();
    if (route === 'admin') renderAdminDashboard();
    toast(ok ? 'အသစ် ပြန်ဖတ်ပြီးပါပြီ ✅' : 'ဖတ်လို့ မရပါ — အင်တာနက် စစ်ပေးပါ');
  });
  document.querySelectorAll('.admin-tab').forEach(b =>
    b.addEventListener('click', () => { adminTab = b.dataset.tab; renderAdminDashboard(); }));
  if (adminTab === 'orders') renderAdminOrders();
  else if (adminTab === 'products') renderAdminProducts();
  else if (adminTab === 'report') renderAdminReport();
  else if (adminTab === 'audit') renderAdminAudit();
  else renderAdminSettings();
}

/* ---------- Admin: မှတ်တမ်း ---------- */
const AUDIT_LABELS = { confirm:'✅ အတည်ပြု', cancel:'❌ ပယ်ဖျက်', payfail:'❌ ငွေမဝင်',
  advance:'➡️ အခြေအနေပြောင်း', print:'🖨️ print ထုတ်', delete:'🗑️ ဖျက်', block:'🚫 ဖုန်းပိတ်' };
function auditForOrder(o) { return auditLogs.filter(l => l.order_no === o.order_no); }
function renderAdminAudit() {
  const body = $('#adminTabBody');
  if (auditLoadError) {
    body.innerHTML = '<div class="card"><div class="section-title">🧾 မှတ်တမ်း</div>' +
      '<p class="muted small">မှတ်တမ်း မပေါ်သေးပါ — Supabase မှာ <b>add-admin-audit-log-2026-12-31.sql</b> run ပေးပါ။ Run ပြီးရင် အတည်ပြု/ပယ်/ငွေမဝင်/print/ဖျက် တိုင်း ဒီမှာ မှတ်သွားမယ်။</p></div>';
    return;
  }
  body.innerHTML = '<div class="card"><div class="section-title">🧾 Admin မှတ်တမ်း</div>' +
    (auditLogs.length ? auditLogs.map(l =>
      '<div class="oc-line" style="border-bottom:1px solid var(--border,#eee);padding:7px 0">' +
      '<b>' + esc(l.order_no || '-') + '</b> ' + esc(AUDIT_LABELS[l.action] || l.action) +
      (l.detail ? ' — ' + esc(l.detail) : '') +
      '<div class="muted small">' + esc(l.actor_email || '') + ' • ' + fmtDate(l.created_at) + '</div></div>'
    ).join('') : '<div class="muted">မှတ်တမ်း မရှိသေးပါ</div>') + '</div>';
}

/* ---------- Admin: Orders ---------- */
function renderAdminOrders() {
  const body = $('#adminTabBody');
  const news = adminOrders.filter(o => o.status === 'pending');
  const confirmed = adminOrders.filter(o => ['confirmed', 'preparing', 'delivered'].includes(o.status));
  const payfail = adminOrders.filter(o => o.status === 'payment_failed' || o.status === 'cancelled');
  const list = orderTab === 'confirmed' ? confirmed : orderTab === 'payfail' ? payfail : news;
  const emptyText = orderTab === 'confirmed' ? 'အတည်ပြုပြီး အော်ဒါ မရှိသေးပါ'
    : orderTab === 'payfail' ? 'ငွေမဝင်တဲ့ အော်ဒါ မရှိပါ' : 'အော်ဒါအသစ် မရှိသေးပါ';
  body.innerHTML =
    '<div class="subtabs order-subtabs">' +
      '<button class="subtab' + (orderTab === 'new' ? ' active' : '') + '" data-ot="new">🆕 အသစ် (' + news.length + ')</button>' +
      '<button class="subtab' + (orderTab === 'confirmed' ? ' active' : '') + '" data-ot="confirmed">✅ အတည်ပြု (' + confirmed.length + ')</button>' +
      '<button class="subtab' + (orderTab === 'payfail' ? ' active' : '') + '" data-ot="payfail">❌ ငွေမဝင် (' + payfail.length + ')</button>' +
    '</div>' +
    (list.length ? list.map(orderCardHTML).join('') :
      '<div class="coming-soon"><div class="big">📭</div><b>' + emptyText + '</b></div>');
  body.querySelectorAll('.subtab').forEach(b =>
    b.addEventListener('click', () => { orderTab = b.dataset.ot; renderAdminOrders(); }));
  body.querySelectorAll('[data-act]').forEach(bindOrderAction);
}

function orderCardHTML(o) {
  const items = o.order_items || [];
  const itemQty = items.reduce((a, it) => a + (it.qty || 0), 0);
  const blocked = blockedPhones.some(b => normPhoneMM(b.phone) === normPhoneMM(o.customer_phone));
  return '<div class="order-card" data-order="' + o.id + '">' +
    '<div class="oc-head"><span class="oc-no">' + esc(o.order_no) + '</span>' +
    '<span class="oc-amount">' + fmt(o.total) + ' ကျပ်</span></div>' +
    '<div class="oc-sub">' + esc(o.customer_name) + ' • ' + esc(o.township) +
      ' • ပစ္စည်း ' + items.length + ' မျိုး (' + itemQty + ' ခု)' +
      (o.receipt_url ? ' 📷' : '') +
      (o.printed ? ' • 🖨️ ထုတ်ပြီး' : '') + '</div>' +
    '<details class="oc-more"><summary>အသေးစိတ် ကြည့်မယ်</summary>' +
    '<div class="oc-line"><span class="status-pill st-' + o.status + '">' + STATUS_LABELS[o.status] + (o.status === 'delivered' ? ' ✓' : '') + '</span></div>' +
    '<div class="oc-line"><b>ဖုန်း:</b> ' + esc(o.customer_phone) + '</div>' +
    '<div class="oc-line"><b>လိပ်စာ:</b> ' + esc(o.township) + ' — ' + esc(o.address) + '</div>' +
    '<div class="oc-line"><b>ပစ္စည်း:</b> ' +
      items.map(it => esc(it.product_name) + ' × ' + it.qty +
        ' <span class="chip" style="font-size:11px;background:var(--green-light);color:var(--green-dark);border-radius:999px;padding:1px 7px">' + esc(CAT_LABELS[it.category] || it.category) + '</span>').join(', ') +
    '</div>' +
    '<div class="oc-line"><b>ငွေရှင်းနည်း:</b> ' + esc(payMethodLabel(o.payment_method)) + '</div>' +
    '<div class="oc-line"><b>စုစုပေါင်း:</b> ' + fmt(o.total) + ' ကျပ် • <b>စရံ ပေးထား:</b> ' + fmt(o.paid_amount) + ' • <b>ကျန်:</b> ' + fmt(o.remaining) + '</div>' +
    '<div class="oc-line muted small">မှာယူချိန်: ' + fmtDate(o.created_at) +
      (o.printed_at ? ' • print ထုတ်ချိန်: ' + fmtDate(o.printed_at) : '') + '</div>' +
    (o.transfer_type
      ? '<div class="oc-line"><b>ငွေလွှဲ:</b> ' + esc(o.transfer_type) + ' • ' + fmt(o.transfer_amount) + ' ကျပ်' +
        (o.sender_name ? ' • ' + esc(o.sender_name) : '') +
        (o.txn_last6 ? ' • ID …' + esc(o.txn_last6) : '') + '</div>'
      : '') +
    (o.receipt_url
      ? '<div class="oc-line"><b>ငွေလွှဲ ပြေစာပုံ:</b> ရှိပါတယ် <button class="mini-btn" data-act="receipt" data-id="' + o.id + '">ကြည့်မယ်</button></div>'
      : (o.transfer_type ? '' : '<div class="oc-line muted small">ပြေစာပုံ: ' + (o.receipt_via === 'upload' ? 'မတင်ထားပါ' : 'Telegram/Viber ကနေ ပို့မယ်') + '</div>')) +
    adminReceiptCheckHTML(o) +
    (auditForOrder(o).length
      ? '<div class="oc-line"><b>🧾 မှတ်တမ်း:</b>' + auditForOrder(o).slice(0, 8).map(l =>
          '<div class="muted small">' + esc(AUDIT_LABELS[l.action] || l.action) + ' • ' +
          esc(l.actor_email || '') + ' • ' + fmtDate(l.created_at) + '</div>').join('') + '</div>'
      : '') +
    '</details>' +
    '<div class="oc-actions">' +
      (o.status === 'pending' || o.status === 'payment_failed' ? '<button class="btn btn-sm" data-act="confirm" data-id="' + o.id + '">✅ အတည်ပြုမယ်</button>' : '') +
      (o.status === 'pending' ? '<button class="btn btn-payfail btn-sm" data-act="payfail" data-id="' + o.id + '">❌ ငွေမဝင်ပါ</button>' : '') +
      (o.status === 'confirmed' ? '<button class="btn btn-sm" data-act="advance" data-id="' + o.id + '">ပြင်ဆင်နေသည် →</button>' : '') +
      (o.status === 'preparing' ? '<button class="btn btn-sm" data-act="advance" data-id="' + o.id + '">ပို့ပြီး ✓</button>' : '') +
      (['confirmed', 'preparing', 'delivered'].includes(o.status) ? '<button class="btn btn-outline btn-sm" data-act="voucher" data-id="' + o.id + '">ဘောင်ချာ ကြည့်မယ်</button>' : '') +
      (o.printed ? '<button class="btn btn-ghost btn-sm" data-act="reprint" data-id="' + o.id + '">🖨️ print ပြန်ထုတ်</button>'
        : (['confirmed', 'preparing', 'delivered'].includes(o.status) ? '<button class="btn btn-sm" data-act="reprint" data-id="' + o.id + '">🖨️ print ထုတ်မယ်</button>' : '')) +
      (o.status !== 'cancelled' && o.status !== 'delivered' ? '<button class="btn btn-ghost btn-sm" data-act="cancel" data-id="' + o.id + '">ပယ်ဖျက်မယ်</button>' : '') +
      '<button class="btn btn-ghost btn-sm" data-act="delete" data-id="' + o.id + '">🗑️ ဖျက်မယ်</button>' +
      (['pending', 'payment_failed', 'cancelled'].includes(o.status)
        ? (blocked
          ? '<button class="btn btn-block btn-sm" disabled>🚫 ပိတ်ထားပြီးသား</button>'
          : '<button class="btn btn-block btn-sm" data-act="block" data-id="' + o.id + '">🚫 ဖုန်းပိတ်မယ်</button>')
        : '') +
    '</div></div>';
}

function bindOrderAction(btn) {
  btn.addEventListener('click', async () => {
    const id = btn.dataset.id;
    const act = btn.dataset.act;
    const o = adminOrders.find(x => x.id === id);
    if (!o || btn.disabled) return;
    // ထပ်ခါ နှိပ်မိတာ ကာကွယ်ရန် — server ကို သွားတဲ့ လုပ်ဆောင်ချက် (confirm/advance/reprint) တွေမှာ နှိပ်တာနဲ့ ခလုတ် ပိတ်မယ်
    const guarded = (act === 'confirm' || act === 'advance' || act === 'reprint' || act === 'cancel' || act === 'payfail' || act === 'block' || act === 'delete');
    const origText = btn.textContent;
    if (guarded) { btn.disabled = true; btn.textContent = 'လုပ်နေပါတယ်…'; }
    try {
      if (act === 'confirm') {
        // အတည်ပြုရုံနဲ့ printed မမှတ်ဘူး — တကယ် print ထုတ်မှ မှတ်မယ်။
        // Print မထုတ်ဘဲ modal ပိတ်ရင် order က အော်ဒါအသစ် ဘက်မှာပဲ ကျန်မယ်။
        await updateOrderStatus(id, 'confirmed');
        o.status = 'confirmed';
        logAdminAction(o, 'confirm');
        refreshAdminData();  // stock လျော့သွားတာ နောက်ကွယ်မှာ အသစ်ဖတ်
        orderTab = 'confirmed';   // အတည်ပြု tab ရောက် (ငွေစာရင်းက print ထုတ်မှ ဝင်)
        openAdminVoucher(o);
        renderAdminDashboard();
      } else if (act === 'advance') {
        const next = o.status === 'confirmed' ? 'preparing' : 'delivered';
        await updateOrderStatus(id, next);
        o.status = next;
        logAdminAction(o, 'advance', STATUS_LABELS[next]);
        renderAdminDashboard();
        toast('အခြေအနေ ပြောင်းပြီးပါပြီ — ' + STATUS_LABELS[next]);
      } else if (act === 'payfail') {
        if (!confirm('ငွေမဝင်သေးဘူးလို့ မှတ်မလား? (' + o.order_no + ') Customer က order စစ်ရင် ငွေမရောက်သေးကြောင်း မြင်ရမယ်။')) { btn.disabled = false; btn.textContent = origText; return; }
        await updateOrderStatus(id, 'payment_failed');
        o.status = 'payment_failed';
        logAdminAction(o, 'payfail');
        refreshAdminData();  // stock ပြန်တိုးရင် အသစ်ဖတ်
        orderTab = 'payfail';   // ငွေမဝင် tab ရောက်
        renderAdminDashboard();
        toast('ငွေမဝင် လို့ မှတ်ပြီးပါပြီ');
      } else if (act === 'block') {
        if (!confirm('ဒီဖုန်းနံပါတ် ' + o.customer_phone + ' ကို ပိတ်မလား? ဒီနံပါတ်နဲ့ order ထပ်တင်လို့ မရတော့ဘူး။')) { btn.disabled = false; btn.textContent = origText; return; }
        await blockPhone(o.customer_phone);
        logAdminAction(o, 'block', o.customer_phone);
        blockedPhones.unshift({ phone: normPhoneMM(o.customer_phone), created_at: new Date().toISOString() });
        blockedLoadError = false;
        renderAdminDashboard();
        toast('ဖုန်းနံပါတ် ပိတ်ပြီးပါပြီ 🚫');
      } else if (act === 'cancel') {
        if (!confirm('ဒီအော်ဒါကို ပယ်ဖျက်မလား? (' + o.order_no + ')')) { btn.disabled = false; btn.textContent = origText; return; }
        await updateOrderStatus(id, 'cancelled');
        o.status = 'cancelled';
        logAdminAction(o, 'cancel');
        refreshAdminData();  // stock ပြန်တိုးသွားတာ အသစ်ဖတ်
        orderTab = 'payfail';
        renderAdminDashboard();
      } else if (act === 'delete') {
        if (!confirm('🗑️ ဒီအော်ဒါ/စာရင်းကို အပြီးဖျက်မလား? (' + o.order_no + ' — ' + fmt(o.total) + ' ကျပ်)\nဖျက်ပြီးရင် ပြန်မရပါ။ မှတ်တမ်းထဲမှာတော့ ကျန်ခဲ့မယ်။')) { btn.disabled = false; btn.textContent = origText; return; }
        if (!confirm('တကယ် ဖျက်မှာ သေချာလား? ' + o.order_no)) { btn.disabled = false; btn.textContent = origText; return; }
        await logAdminAction(o, 'delete', fmt(o.total) + ' ကျပ် • ' + (STATUS_LABELS[o.status] || o.status));
        await deleteOrder(id);
        adminOrders = adminOrders.filter(x => x.id !== id);
        refreshAdminData();
        renderAdminDashboard();
        toast('🗑️ ' + o.order_no + ' ဖျက်ပြီးပါပြီ');
      } else if (act === 'voucher') {
        openAdminVoucher(o);
      } else if (act === 'reprint') {
        const ok = await printVoucherSmart(o, o.order_items || []);
        if (ok && !o.printed) {
          await markPrintedOrAlert(o);   // fail ရင် သတိပေး + ပြန်မှတ်ခိုင်း
          renderAdminDashboard();   // print ထုတ်ပြီး ဘက် ရွှေ့သွားမယ်
        } else {
          btn.disabled = false; btn.textContent = origText;
        }
      } else if (act === 'receipt') {
        openAdminVoucher(o, true);
      }
    } catch (e) {
      if (guarded) { btn.disabled = false; btn.textContent = origText; }
      if (/STOCK_NOT_ENOUGH/.test(e.message || ''))
        alert('Stock မလောက်လို့ အတည်ပြုလို့ မရပါ — Admin ပစ္စည်းစာရင်းမှာ Stock အရေအတွက် စစ်ပြီး တိုးပေးပါ (သို့) အော်ဒါကို ပယ်ဖျက်ပါ။');
      else alert('မရပါ — ' + (e.message || ''));
    }
  });
}

/* ---------- Admin voucher modal (ဘောင်ချာ အောက်မှာ ပြေစာပုံ) ---------- */
async function openAdminVoucher(o, scrollReceipt) {
  const items = o.order_items || [];
  openModal('<button class="modal-close" id="mClose">✕</button><h3>ဘောင်ချာ — ' + esc(o.order_no) + '</h3>' +
    '<div class="voucher">' + voucherPrintHTML(o, items) + '</div>' +
    '<div class="receipt-section" id="receiptSection"><h4>🧾 ငွေလွှဲ ပြေစာပုံ</h4><div class="muted">ပြေစာပုံ ဖွင့်နေပါတယ်…</div></div>' +
    (['confirmed', 'preparing', 'delivered'].includes(o.status)
      ? '<div class="btn-row mt">' +
          '<button class="btn btn-outline" id="mPrint">🖨️ Print ထုတ်မယ်</button>' +
          '<button class="btn" id="mPng">⬇️ PNG</button>' +
        '</div>'
      : '<div class="alert warn mt">အတည်မပြုရသေးလို့ ဘောင်ချာ print ထုတ်လို့ မရပါ — ငွေဝင်မှ အတည်ပြုပါ</div>'));
  $('#mClose').addEventListener('click', closeModal);
  $('#mPrint')?.addEventListener('click', async () => {
    const pb = $('#mPrint');
    if (!pb || pb.disabled) return;
    pb.disabled = true; pb.textContent = 'Print ထုတ်နေပါတယ်…';   // Print နှစ်ခါ နှိပ်မိတာ ကာကွယ်ရန်
    try {
      const ok = await printVoucherSmart(o, items);
      if (ok && !o.printed) {
        await markPrintedOrAlert(o);   // fail ရင် သတိပေး + ပြန်မှတ်ခိုင်း
        if (route === 'admin') renderAdminDashboard();   // modal နောက်က စာရင်း update
      }
    } finally {
      pb.disabled = false; pb.textContent = '🖨️ Print ထုတ်မယ်';
    }
  });
  $('#mPng')?.addEventListener('click', () => downloadVoucherPNG(o, items));
  const sec = $('#receiptSection');
  try {
    let html = '';
    if (o.transfer_type) {
      html += '<h4>💳 ငွေလွှဲ အချက်အလက်</h4>' +
        '<div class="v-row"><span>အမျိုးအစား</span><span>' + esc(o.transfer_type) + '</span></div>' +
        '<div class="v-row"><span>လွှဲတဲ့ ပမာဏ</span><span>' + fmt(o.transfer_amount) + ' ကျပ်</span></div>' +
        (o.sender_name ? '<div class="v-row"><span>လွှဲသူ</span><span>' + esc(o.sender_name) + '</span></div>' : '') +
        (o.txn_last6 ? '<div class="v-row"><span>ID နောက်ဆုံး ၆ လုံး</span><span>' + esc(o.txn_last6) + '</span></div>' : '');
    }
    if (o.receipt_url) {
      const url = await receiptSignedUrl(o.receipt_url);
      html += url
        ? '<h4 style="margin-top:12px">🧾 ငွေလွှဲ ပြေစာပုံ</h4><img src="' + url + '" alt="ပြေစာပုံ">'
        : '<h4 style="margin-top:12px">🧾 ငွေလွှဲ ပြေစာပုံ</h4><div class="alert warn">ပြေစာပုံ ဖွင့်လို့ မရပါ</div>';
    }
    if (!html) {
      html = '<h4>🧾 ငွေလွှဲ ပြေစာပုံ</h4><div class="muted">' +
        (o.receipt_via === 'upload' ? 'ပြေစာပုံ မတင်ထားပါ' : 'ဝယ်သူက ပြေစာကို Telegram / Viber ကနေ ပို့မယ်လို့ ရွေးထားပါတယ်') + '</div>';
    }
    sec.innerHTML = html;
  } catch (e) {
    sec.innerHTML = '<h4>🧾 ငွေလွှဲ ပြေစာပုံ</h4><div class="alert err">ပြေစာပုံ ဖွင့်လို့ မရပါ</div>';
  }
  if (scrollReceipt) {
    setTimeout(() => { const s = $('#receiptSection'); if (s) s.scrollIntoView({ behavior: 'smooth' }); }, 100);
  }
}


/* ---------- Admin: စာရင်း (ပြင်ဆင်ရန် + အရောင်း) ---------- */
// ရန်ကုန်အချိန် (UTC+6:30) နဲ့ ရက်တွက်ရန်
const YANGON_MS = 6.5 * 60 * 60 * 1000;
function yangonDayStart(nowMs) {
  const d = new Date(nowMs + YANGON_MS);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - YANGON_MS;
}
function periodRange(period, nowMs) {
  const today = yangonDayStart(nowMs);
  const DAY = 24 * 60 * 60 * 1000;
  if (period === 'today') return [today, today + DAY];
  if (period === 'yesterday') return [today - DAY, today];
  if (period === 'week') return [today - 6 * DAY, today + DAY];
  // month: ဒီလ ၁ ရက်နေ့ကနေ နောက်လ ၁ ရက်နေ့အထိ
  const d = new Date(nowMs + YANGON_MS);
  const start = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1) - YANGON_MS;
  const end = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1) - YANGON_MS;
  return [start, end];
}
const isSaleOrder = o => ['confirmed', 'preparing', 'delivered'].includes(o.status);
// ငွေစာရင်း — ဘောင်ချာထုတ်ပြီးသား (printed) မှ ပေါင်း (Htoo 2026-12-29)
const isMoneyOrder = o => !!o.printed && isSaleOrder(o);

// ပြင်ဆင်ရန်စာရင်း — အတည်ပြုပြီး + ပြင်ဆင်နေဆဲ အော်ဒါတွေက ပစ္စည်းအရေအတွက် စုထားတာ
function prepList(orders) {
  const active = orders.filter(o => o.status === 'confirmed' || o.status === 'preparing');
  const map = {};
  let totalQty = 0;
  active.forEach(o => (o.order_items || []).forEach(it => {
    if (!map[it.product_name]) map[it.product_name] = { name: it.product_name, qty: 0, busQty: 0 };
    map[it.product_name].qty += it.qty;
    if (o.payment_method === 'bus_gate') map[it.product_name].busQty += it.qty;
    totalQty += it.qty;
  }));
  return {
    orderCount: active.length, totalQty,
    pendingCount: orders.filter(o => o.status === 'pending' || o.status === 'payment_failed').length,
    rows: Object.values(map).sort((x, y) => y.qty - x.qty)
  };
}

// အရောင်းစာရင်း — ကာလအတွင်း အော်ဒါ/ငွေ/ရောင်းအားအကောင်းဆုံး
function salesStats(orders, period, nowMs) {
  const [start, end] = periodRange(period, nowMs);
  const inPeriod = orders.filter(o => {
    const t = new Date(o.created_at).getTime();
    return t >= start && t < end && o.status !== 'cancelled' && o.status !== 'payment_failed';
  });
  // ငွေစာရင်းက print ထုတ်တဲ့နေ့နဲ့ တွက် (Htoo 2026-12-31) — မနေ့ကမှာပြီး
  // ဒီနေ့ အတည်ပြု+print ထုတ်ရင် ဒီနေ့စာရင်းထဲ ဝင်ပေါ်ရမယ်
  const sale = orders.filter(o => {
    const t = new Date(o.printed_at || o.created_at).getTime();
    return t >= start && t < end && isMoneyOrder(o);
  });
  const pending = inPeriod.filter(o => o.status === 'pending' || o.status === 'payment_failed');
  const sum = (list, f) => list.reduce((acc, o) => acc + (o[f] || 0), 0);
  const map = {};
  sale.forEach(o => (o.order_items || []).forEach(it => {
    if (!map[it.product_name]) map[it.product_name] = { name: it.product_name, qty: 0, amount: 0 };
    map[it.product_name].qty += it.qty;
    map[it.product_name].amount += it.price * it.qty;
  }));
  return {
    orderCount: inPeriod.length, saleCount: sale.length, pendingCount: pending.length,
    revenue: sum(sale, 'product_total'), received: sum(sale, 'paid_amount'),
    remaining: sum(sale, 'remaining'),
    best: Object.values(map).sort((x, y) => y.qty - x.qty || y.amount - x.amount)
  };
}

// ရန်ကုန်ရက် YYYY-MM-DD (offsetDays: 0 ဒီနေ့, -1 မနေ့က)
function yangonDateStr(offsetDays) {
  return new Date(Date.now() + YANGON_MS + (offsetDays || 0) * 24 * 60 * 60 * 1000)
    .toISOString().slice(0, 10);
}

// နေ့ပိတ်စာရင်း — အဲဒီနေ့ (ရန်ကုန်ရက်) ဘောင်ချာထုတ်ပြီးသား အော်ဒါတွေပဲ
function dayCloseStats(orders, dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const start = Date.UTC(y, m - 1, d) - YANGON_MS;
  const end = start + 24 * 60 * 60 * 1000;
  const sale = orders.filter(o => {
    const t = new Date(o.printed_at || o.created_at).getTime();
    return t >= start && t < end && isMoneyOrder(o);
  });
  const sum = f => sale.reduce((acc, o) => acc + (o[f] || 0), 0);
  const map = {};
  let totalQty = 0;
  sale.forEach(o => (o.order_items || []).forEach(it => {
    if (!map[it.product_name]) map[it.product_name] = { name: it.product_name, qty: 0, busQty: 0 };
    map[it.product_name].qty += it.qty;
    if (o.payment_method === 'bus_gate') map[it.product_name].busQty += it.qty;
    totalQty += it.qty;
  }));
  return {
    orderCount: sale.length, totalQty,
    revenue: sum('product_total'), received: sum('paid_amount'), remaining: sum('remaining'),
    rows: Object.values(map).sort((x, z) => z.qty - x.qty)
  };
}

function unitOf(name) {
  const p = adminProducts.find(x => x.name === name);
  const parts = (p && p.pack || '').trim().split(/\s+/);
  return parts.length >= 2 ? parts[parts.length - 1] : 'ခု';
}

function renderAdminReport() {
  const body = $('#adminTabBody');
  body.innerHTML =
    '<div class="subtabs">' +
      '<button class="subtab' + (reportSub === 'prep' ? ' active' : '') + '" data-rsub="prep">📋 ပြင်ဆင်ရန်</button>' +
      '<button class="subtab' + (reportSub === 'sales' ? ' active' : '') + '" data-rsub="sales">💰 အရောင်း</button>' +
      '<button class="subtab' + (reportSub === 'dayclose' ? ' active' : '') + '" data-rsub="dayclose">📅 နေ့ပိတ်</button>' +
    '</div><div id="reportBody"></div>';
  body.querySelectorAll('[data-rsub]').forEach(b =>
    b.addEventListener('click', () => { reportSub = b.dataset.rsub; renderAdminReport(); }));
  if (reportSub === 'prep') renderPrepList();
  else if (reportSub === 'dayclose') renderDayClose();
  else renderSalesReport();
}

function renderPrepList() {
  const el = $('#reportBody');
  const r = prepList(adminOrders);
  if (!r.rows.length) {
    el.innerHTML = '<div class="card"><div class="muted">ပြင်ဆင်ရမယ့် အော်ဒါ မရှိသေးပါ။' +
      (r.pendingCount ? ' စောင့်နေဆဲ အော်ဒါ ' + r.pendingCount + ' ခု ရှိတယ် — အတည်ပြုလိုက်ရင် ဒီမှာ ပါလာမယ်။' : '') +
      '</div></div>';
    return;
  }
  el.innerHTML =
    '<div class="prep-head"><div class="prep-title">📋 မနက်ဖြန် ပို့ရန် ပြင်ဆင်ရမယ့်စာရင်း</div>' +
    '<div class="prep-sub">အော်ဒါ ' + r.orderCount + ' ခု • ပစ္စည်း စုစုပေါင်း ' + r.totalQty + ' ခု</div></div>' +
    '<div class="card prep-card">' +
    r.rows.map(row => {
      const done = !!prepDone[row.name];
      return '<div class="prep-row" data-prep="' + esc(row.name) + '">' +
        '<span class="prep-cb' + (done ? ' done' : '') + '">' + (done ? '✓' : '') + '</span>' +
        '<span class="prep-name' + (done ? ' done' : '') + '">' + esc(row.name) +
        (row.busQty ? '<span class="prep-tag">ကားဂိတ် ' + row.busQty + '</span>' : '') + '</span>' +
        '<span class="prep-qty">' + row.qty + ' <small>' + esc(unitOf(row.name)) + '</small></span></div>';
    }).join('') +
    '</div>' +
    (r.pendingCount
      ? '<div class="prep-note">⏳ စောင့်နေဆဲ အော်ဒါ ' + r.pendingCount + ' ခု မပါသေးပါ — ငွေစစ်ပြီး အတည်ပြုလိုက်တာနဲ့ စာရင်းထဲ အလိုအလျောက် ပါလာမယ်</div>'
      : '');
  el.querySelectorAll('[data-prep]').forEach(row =>
    row.addEventListener('click', () => {
      const name = row.dataset.prep;
      prepDone[name] = !prepDone[name];
      renderPrepList();
    }));
}

function renderSalesReport() {
  const el = $('#reportBody');
  const periods = [['today', 'ဒီနေ့'], ['yesterday', 'မနေ့က'], ['week', '၇ ရက်'], ['month', 'ဒီလ']];
  const s = salesStats(adminOrders, salesPeriod, Date.now());
  const maxQty = s.best.length ? s.best[0].qty : 1;
  const medals = ['🥇', '🥈', '🥉'];
  el.innerHTML =
    '<div class="subtabs">' + periods.map(([id, label]) =>
      '<button class="subtab' + (salesPeriod === id ? ' active' : '') + '" data-period="' + id + '">' + label + '</button>'
    ).join('') + '</div>' +
    '<div class="sales-grid">' +
      '<div class="sales-stat"><div class="lb">📦 အော်ဒါ</div><div class="vl dark">' + s.orderCount + ' ခု</div>' +
        '<div class="sub">ဘောင်ချာထုတ်ပြီး ' + s.saleCount + ' • စောင့်နေဆဲ ' + s.pendingCount + '</div></div>' +
      '<div class="sales-stat"><div class="lb">💰 ရောင်းရငွေ</div><div class="vl">' + fmt(s.revenue) + '</div>' +
        '<div class="sub">ကျပ် (ပို့ခ မပါ၊ ထုတ်ပြီးပဲ)</div></div>' +
      '<div class="sales-stat"><div class="lb">✅ ရပြီးငွေ</div><div class="vl dark">' + fmt(s.received) + '</div>' +
        '<div class="sub">စရံ + ရှင်းပြီး</div></div>' +
      '<div class="sales-stat"><div class="lb">⏳ ကျန်ငွေ</div><div class="vl dark">' + fmt(s.remaining) + '</div>' +
        '<div class="sub">ပစ္စည်းရောက်မှ ရမယ်</div></div>' +
    '</div>' +
    '<div class="card"><div class="section-title">🏆 ရောင်းအားအကောင်းဆုံး ပစ္စည်းများ</div>' +
    (s.best.length ? s.best.map((row, i) =>
      '<div class="best-row"><div class="best-line"><b>' + (medals[i] ? medals[i] + ' ' : '') + esc(row.name) + '</b>' +
      '<span class="best-n">' + row.qty + ' ' + esc(unitOf(row.name)) + ' • ' + fmt(row.amount) + '</span></div>' +
      '<div class="best-bar"><div class="best-fill' + (i === 0 ? ' gold' : '') +
      '" style="width:' + Math.round(row.qty / maxQty * 100) + '%"></div></div></div>'
    ).join('') : '<div class="muted">ဒီကာလအတွင်း အရောင်း မရှိသေးပါ</div>') +
    '</div>';
  el.querySelectorAll('[data-period]').forEach(b =>
    b.addEventListener('click', () => { salesPeriod = b.dataset.period; renderSalesReport(); }));
}

function renderDayClose() {
  const el = $('#reportBody');
  if (!dayCloseDate) dayCloseDate = yangonDateStr(0);
  const today = yangonDateStr(0), yesterday = yangonDateStr(-1);
  const s = dayCloseStats(adminOrders, dayCloseDate);
  const [y, m, d] = dayCloseDate.split('-');
  el.innerHTML =
    '<div class="subtabs">' +
      '<button class="subtab' + (dayCloseDate === today ? ' active' : '') + '" data-dc="today">ဒီနေ့</button>' +
      '<button class="subtab' + (dayCloseDate === yesterday ? ' active' : '') + '" data-dc="yesterday">မနေ့က</button>' +
      '<input type="date" id="dcDate" class="dc-date" value="' + dayCloseDate + '" max="' + today + '">' +
    '</div>' +
    '<div class="prep-head"><div class="prep-title">📅 နေ့ပိတ်စာရင်း — ' + d + '/' + m + '/' + y + '</div>' +
    '<div class="prep-sub">ဘောင်ချာထုတ်ပြီးသား အော်ဒါတွေပဲ ငွေစာရင်းထဲ ပါတယ်</div></div>' +
    '<div class="sales-grid">' +
      '<div class="sales-stat"><div class="lb">🧾 ဘောင်ချာထုတ်ပြီး order</div><div class="vl dark">' + s.orderCount + ' ခု</div></div>' +
      '<div class="sales-stat"><div class="lb">💰 ရောင်းရငွေ (ကျပ်)</div><div class="vl">' + fmt(s.revenue) + '</div></div>' +
      '<div class="sales-stat"><div class="lb">✅ စရံ ဝင်ပြီး (ကျပ်)</div><div class="vl">' + fmt(s.received) + '</div></div>' +
      '<div class="sales-stat"><div class="lb">🛵 Deli ကောက်ခံရမယ် (ကျပ်)</div><div class="vl red">' + fmt(s.remaining) + '</div></div>' +
    '</div>' +
    (s.rows.length
      ? '<div class="card prep-card">' +
        '<div class="section-title" style="padding-top:12px">📦 ထုတ်ရမယ့် ပစ္စည်း (စုစုပေါင်း ' + s.totalQty + ' ခု)</div>' +
        s.rows.map(row => {
          const key = dayCloseDate + '|' + row.name;
          const done = !!dayCloseDone[key];
          return '<div class="prep-row" data-dcprep="' + esc(row.name) + '">' +
            '<span class="prep-cb' + (done ? ' done' : '') + '">' + (done ? '✓' : '') + '</span>' +
            '<span class="prep-name' + (done ? ' done' : '') + '">' + esc(row.name) +
            (row.busQty ? '<span class="prep-tag">ကားဂိတ် ' + row.busQty + '</span>' : '') + '</span>' +
            '<span class="prep-qty">' + row.qty + ' <small>' + esc(unitOf(row.name)) + '</small></span></div>';
        }).join('') +
        '</div>'
      : '<div class="card"><div class="muted">ဒီနေ့မှာ ဘောင်ချာထုတ်ပြီး အော်ဒါ မရှိသေးပါ။</div></div>');
  el.querySelectorAll('[data-dc]').forEach(b =>
    b.addEventListener('click', () => {
      dayCloseDate = b.dataset.dc === 'today' ? yangonDateStr(0) : yangonDateStr(-1);
      renderDayClose();
    }));
  const dateInput = $('#dcDate');
  if (dateInput) dateInput.addEventListener('change', () => {
    if (dateInput.value) { dayCloseDate = dateInput.value; renderDayClose(); }
  });
  el.querySelectorAll('[data-dcprep]').forEach(row =>
    row.addEventListener('click', () => {
      const key = dayCloseDate + '|' + row.dataset.dcprep;
      dayCloseDone[key] = !dayCloseDone[key];
      renderDayClose();
    }));
}

/* အစဉ် save — ဆက်တိုက်နှိပ်ရင် စုပြီး တစ်ခါတည်း save (debounce)။
   ပြောင်းတဲ့ ပစ္စည်းတွေပဲ update လုပ်တယ် (အကုန်လုံး မဟုတ်ဘူး)။ */
let orderSaveTimer = null;
let orderSavePending = {};   // id -> sort_order
let orderSaveBackup = null;  // fail ရင် ပြန်ထားဖို့
function queueOrderSave(changed, backupBefore) {
  if (!orderSaveBackup) orderSaveBackup = backupBefore;
  changed.forEach(p => { orderSavePending[p.id] = p.sort_order; });
  clearTimeout(orderSaveTimer);
  orderSaveTimer = setTimeout(async () => {
    const list = Object.keys(orderSavePending).map(id => ({ id, sort_order: orderSavePending[id] }));
    const backup = orderSaveBackup;
    orderSavePending = {}; orderSaveBackup = null;
    try {
      await saveProductOrder(list);
      toast('အစဉ် သိမ်းပြီးပါပြီ ✅');
    } catch (e) {
      adminProducts.forEach(p => { if (backup[p.id] !== undefined) p.sort_order = backup[p.id]; });
      PRODUCTS = adminProducts.filter(p => p.active);
      if (route === 'admin') renderAdminDashboard();
      alert('အစဉ် သိမ်းမရပါ — အရင်အတိုင်း ပြန်ထားလိုက်ပါတယ်။ ' + (e.message || ''));
    }
  }, 600);
}

/* ---------- Admin: Products ---------- */
function renderAdminProducts() {
  const body = $('#adminTabBody');
  const list = adminProducts.slice().sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
  body.innerHTML =
    '<div class="card"><div class="section-title">➕ ပစ္စည်း အသစ် ထည့်ရန်</div>' +
      '<div class="field"><label>အမည် *</label><input id="npName" placeholder="ဥပမာ သီးစုံချဉ်ပေါင်း"></div>' +
      '<div class="field"><label>အမျိုးအစား</label><select id="npCat"><option value="food">စားသောက်ကုန်</option><option value="beauty">အလှကုန်</option></select></div>' +
      '<div class="field"><label>ဈေးနှုန်း (ကျပ်) *</label><input id="npPrice" type="number" min="0" placeholder="17500"></div>' +
      '<div class="field"><label>လျော့ဈေး % (မလျော့ရင် 0)</label><input id="npDisc" type="number" min="0" max="90" placeholder="0"></div>' +
      '<div class="field"><label>အလေးချိန် / ထုပ်</label><input id="npPack" placeholder="ဥပမာ ၁ ဗူး / ၁ ထုပ်"></div>' +
      '<div class="field"><label>အသေးစိတ် (ပါဝင်တဲ့ ပစ္စည်းများ)</label><textarea id="npDetails" rows="2" placeholder="ဥပမာ မန်ကျည်း / သရက် / မရမ်း"></textarea></div>' +
      '<div class="field"><label>ဓာတ်ပုံ URL (မရှိရင် ဗလာ ထားပါ)</label><input id="npImg" placeholder="https://…"></div>' +
      '<button class="btn" id="npAdd">ပစ္စည်း ထည့်မယ်</button>' +
    '</div>' +
    '<div class="section-title">ပစ္စည်း စာရင်း (' + list.length + ' မျိုး)</div>' +
    '<div class="muted small" style="margin-bottom:10px">🔥 လူကြိုက်အများဆုံး ကို category တစ်ခုကို ၄ ခုအထိပဲ ရွေးလို့ရတယ်။ ရွေးထားတာတွေက customer စာမျက်နှာ အပေါ်ဆုံးမှာ ပေါ်မယ်။</div>' +
    (list.length ? list.map((p, i) =>
      '<div class="ap-card' + (isSoldOut(p) ? ' sold-out' : '') + '"><div class="ap-top">' +
        '<span class="ap-num">' + (i + 1) + '</span>' +
        (p.image_url ? '<img src="' + esc(p.image_url) + '" alt="">' : '<span class="ap-ph">🥭</span>') +
        '<div class="ap-info"><div class="ap-name">' + esc(p.name) + '</div>' +
        '<div class="ap-det">' + esc(CAT_LABELS[p.category] || p.category) + (p.pack ? ' • ' + esc(p.pack) : '') + (p.details ? ' • ' + esc(p.details) : '') + '</div></div>' +
        '<button class="mini-btn edit-btn" data-edit="' + p.id + '">✏️ ပြင်မယ်</button>' +
      '</div>' +
      '<div class="ap-bottom">' +
      ((p.discount_percent || 0) > 0
        ? '<span class="p-price-old">' + fmt(p.price) + ' ကျပ်</span><span class="ap-price">' + fmt(effPrice(p)) + ' ကျပ်</span><span class="disc-pill">-' + p.discount_percent + '%</span>'
        : '<span class="ap-price">' + fmt(p.price) + ' ကျပ်</span>') +
      '<span class="ap-btns">' +
        '<button class="mini-btn stock-btn' + (p.in_stock === false ? ' off' : '') + '" data-stock="' + p.id + '">' + (p.in_stock === false ? 'ကုန်သွားပြီ' : 'ရှိတယ်') + '</button>' +
        '<button class="mini-btn" data-mv="-1" data-id="' + p.id + '"' + (i === 0 ? ' disabled' : '') + '>↑</button>' +
        '<button class="mini-btn" data-mv="1" data-id="' + p.id + '"' + (i === list.length - 1 ? ' disabled' : '') + '>↓</button>' +
        '<button class="mini-btn danger" data-del="' + p.id + '">ဖျက်မယ်</button>' +
      '</span></div>' +
      '<div class="disc-row"><label>လျော့ဈေး</label>' +
        '<input class="disc-in" type="number" min="0" max="90" value="' + (p.discount_percent || 0) + '" data-disc-in="' + p.id + '">' +
        '<span class="disc-pct">%</span><span class="disc-arrow">→ ရောင်းဈေး</span>' +
        '<span class="disc-preview" data-disc-preview="' + p.id + '">' + fmt(effPrice(p)) + ' ကျပ်</span>' +
        '<button class="btn btn-sm disc-save" data-disc-save="' + p.id + '">သိမ်းမယ်</button></div>' +
      '<div class="disc-row stock-qty-row"><label>Stock အရေအတွက်</label>' +
        (stockQty(p) === null
          ? '<span class="stock-inf">∞ အကန့်အသတ်မရှိ</span>' +
            '<button class="mini-btn" data-stock-set="' + p.id + '">အရေအတွက် သတ်မှတ်မယ်</button>'
          : '<span class="stepper stock-stepper">' +
              '<button data-stock-dec="' + p.id + '"' + (stockQty(p) === 0 ? ' disabled' : '') + '>−</button>' +
              '<span class="qty">' + stockQty(p) + '</span>' +
              '<button data-stock-inc="' + p.id + '">+</button></span>' +
            (stockQty(p) === 0 ? '<span class="stock-zero">ကုန်သွားပြီ</span>' : '') +
            '<button class="mini-btn" data-stock-inf="' + p.id + '">∞ ပြန်ထား</button>') +
      '</div>' +
      '<div class="disc-row"><button class="mini-btn pop-btn' + (p.is_popular === true ? ' on' : '') + '" data-pop="' + p.id + '">' +
        (p.is_popular === true ? '🔥 လူကြိုက်အများဆုံး ✓ ဖွင့်ထားတယ်' : '🔥 လူကြိုက်အများဆုံး ဖွင့်မယ်') + '</button></div>' +
      '<div class="edit-form" data-edit-form="' + p.id + '" hidden>' +
        '<div class="field"><label>နာမည်</label><input data-ed-name="' + p.id + '" value="' + esc(p.name) + '"></div>' +
        '<div class="field"><label>ဈေး (ကျပ်)</label><input data-ed-price="' + p.id + '" type="number" min="0" value="' + p.price + '"></div>' +
        '<div class="field"><label>အထုပ် / အလေးချိန်</label><input data-ed-pack="' + p.id + '" value="' + esc(p.pack || '') + '" placeholder="ဥပမာ ၁ ဗူး (400g)"></div>' +
        '<div class="field"><label>အသေးစိတ်</label><textarea data-ed-details="' + p.id + '" rows="2" placeholder="ဥပမာ အလေးချိန် 400g · ပါဝင်ပစ္စည်းများ">' + esc(p.details || '') + '</textarea></div>' +
        '<button class="btn btn-sm" data-ed-save="' + p.id + '">သိမ်းမယ်</button>' +
      '</div>' +
      '</div>'
    ).join('') : '<div class="muted">ပစ္စည်း မရှိသေးပါ</div>');

  $('#npAdd').addEventListener('click', async (e) => {
    const addBtn = e.currentTarget;
    if (addBtn.disabled) return;
    const name = $('#npName').value.trim();
    const price = parseInt($('#npPrice').value, 10);
    if (!name || !price || price <= 0) { alert('အမည် + ဈေးနှုန်း မှန်အောင် ဖြည့်ပေးပါ'); return; }
    addBtn.disabled = true; addBtn.textContent = 'ထည့်နေပါတယ်…';
    try {
      const maxOrder = Math.max(0, ...adminProducts.map(p => p.sort_order || 0));
      const disc = Math.max(0, Math.min(90, parseInt($('#npDisc').value, 10) || 0));
      await addProduct({
        name, category: $('#npCat').value, price, discount_percent: disc,
        pack: $('#npPack').value.trim(), details: $('#npDetails').value.trim(),
        image_url: $('#npImg').value.trim() || null, sort_order: maxOrder + 1
      });
      await refreshAdminData();
      PRODUCTS = adminProducts.filter(p => p.active);
      renderAdminDashboard();
      toast('ပစ္စည်း ထည့်ပြီးပါပြီ ✅');
    } catch (e) { addBtn.disabled = false; addBtn.textContent = 'ပစ္စည်း ထည့်မယ်'; alert('မရပါ — ' + (e.message || '')); }
  });
  body.querySelectorAll('[data-del]').forEach(b =>
    b.addEventListener('click', async () => {
      if (b.disabled || !confirm('ဒီပစ္စည်းကို ဖျက်မလား?')) return;
      b.disabled = true; b.textContent = 'ဖျက်နေပါတယ်…';
      try {
        await deleteProduct(b.dataset.del);
        await refreshAdminData();
        PRODUCTS = adminProducts.filter(p => p.active);
        renderAdminDashboard();
      } catch (e) { b.disabled = false; b.textContent = 'ဖျက်မယ်'; alert('မရပါ — ' + (e.message || '')); }
    }));
  body.querySelectorAll('[data-mv]').forEach(b =>
    b.addEventListener('click', () => {
      const sorted = adminProducts.slice().sort((a, c) => (a.sort_order || 0) - (c.sort_order || 0));
      const idx = sorted.findIndex(p => p.id === b.dataset.id);
      const j = idx + parseInt(b.dataset.mv, 10);
      if (j < 0 || j >= sorted.length) return;
      // ချက်ချင်း screen မှာ ရွှေ့ပြ (optimistic) — DB save က နောက်ကွယ်မှာ။
      // sort_order တန်ဖိုး ထပ်နေရင် swap က မရွေ့ဘူး၊ ဒါကြောင့် အကုန်လုံးကို
      // 10, 20, 30… ပြန်နံပါတ်တပ်ပြီး ပြောင်းတာတွေပဲ save တယ်။
      const backupBefore = {};
      adminProducts.forEach(p => { backupBefore[p.id] = p.sort_order; });
      const moved = sorted.splice(idx, 1)[0];
      sorted.splice(j, 0, moved);
      const changed = [];
      sorted.forEach((p, i) => {
        const v = (i + 1) * 10;
        if (p.sort_order !== v) { p.sort_order = v; changed.push(p); }
      });
      PRODUCTS = adminProducts.filter(p => p.active);
      renderAdminDashboard();
      queueOrderSave(changed, backupBefore);
    }));
  // Stock ခလုတ် — နှိပ်လိုက်တာနဲ့ ရှိတယ် / ကုန်သွားပြီ ပြောင်းတယ်
  body.querySelectorAll('[data-stock]').forEach(b =>
    b.addEventListener('click', async () => {
      const p = adminProducts.find(x => x.id === b.dataset.stock);
      if (!p || b.disabled) return;
      const newVal = p.in_stock === false; // ကုန်နေရင် ပြန်ဖွင့်, ရှိနေရင် ကုန်အောင် ပိတ်
      b.disabled = true; b.textContent = 'လုပ်နေပါတယ်…';
      p.in_stock = newVal;  // ချက်ချင်း screen မှာ ပြောင်း
      PRODUCTS = adminProducts.filter(x => x.active);
      renderAdminDashboard();
      try {
        await updateProduct(p.id, { in_stock: newVal });
        toast(newVal ? 'ပစ္စည်း ပြန်ရောင်းပါပြီ ✅' : 'ကုန်သွားပြီ လို့ သတ်မှတ်ပြီးပါပြီ');
      } catch (e) {
        p.in_stock = !newVal;  // fail ရင် အရင်အတိုင်း ပြန်ထား
        PRODUCTS = adminProducts.filter(x => x.active);
        renderAdminDashboard();
        alert('မရပါ — ' + (e.message || ''));
      }
    }));
  // Stock အရေအတွက် −/+ / ∞ — နှိပ်တိုင်း ချက်ချင်း save (null = ∞ အကန့်အသတ်မရှိ)
  const saveStockQty = async (p, newVal, btn) => {
    const oldVal = (p.stock_qty === undefined ? null : p.stock_qty);
    if (btn) btn.disabled = true;
    p.stock_qty = newVal;  // ချက်ချင်း screen မှာ ပြောင်း
    PRODUCTS = adminProducts.filter(x => x.active);
    renderAdminDashboard();
    try {
      await updateProduct(p.id, { stock_qty: newVal });
      toast(newVal === null ? '∞ အကန့်အသတ်မရှိ လို့ သတ်မှတ်ပြီးပါပြီ'
        : 'Stock ' + newVal + ' ခု လို့ သတ်မှတ်ပြီးပါပြီ');
    } catch (e) {
      p.stock_qty = oldVal;  // fail ရင် အရင်အတိုင်း ပြန်ထား
      PRODUCTS = adminProducts.filter(x => x.active);
      renderAdminDashboard();
      alert('မရပါ — Supabase မှာ add-stock-qty-2026-12-31.sql run ပြီးပြီလား စစ်ပေးပါ။ ' + (e.message || ''));
    }
  };
  body.querySelectorAll('[data-stock-inc]').forEach(b =>
    b.addEventListener('click', () => {
      const p = adminProducts.find(x => x.id === b.dataset.stockInc);
      if (p && !b.disabled) saveStockQty(p, (stockQty(p) || 0) + 1, b);
    }));
  body.querySelectorAll('[data-stock-dec]').forEach(b =>
    b.addEventListener('click', () => {
      const p = adminProducts.find(x => x.id === b.dataset.stockDec);
      if (p && !b.disabled) saveStockQty(p, Math.max(0, (stockQty(p) || 0) - 1), b);
    }));
  body.querySelectorAll('[data-stock-set]').forEach(b =>
    b.addEventListener('click', () => {
      const p = adminProducts.find(x => x.id === b.dataset.stockSet);
      if (p && !b.disabled) saveStockQty(p, 10, b);  // စသတ်မှတ်ရင် ၁၀ ကနေ စပြီး −/+ ချိန်
    }));
  body.querySelectorAll('[data-stock-inf]').forEach(b =>
    b.addEventListener('click', () => {
      const p = adminProducts.find(x => x.id === b.dataset.stockInf);
      if (p && !b.disabled) saveStockQty(p, null, b);
    }));
  // 🔥 လူကြိုက်အများဆုံး ဖွင့်/ပိတ် — category တစ်ခုကို ၄ ခုအထိပဲ
  body.querySelectorAll('[data-pop]').forEach(b =>
    b.addEventListener('click', async () => {
      const p = adminProducts.find(x => x.id === b.dataset.pop);
      if (!p || b.disabled) return;
      const newVal = p.is_popular !== true;
      if (newVal) {
        const count = adminProducts.filter(x => x.category === p.category && x.is_popular === true).length;
        if (count >= 4) {
          alert('🔥 လူကြိုက်အများဆုံး က ' + (CAT_LABELS[p.category] || p.category) +
            ' မှာ ၄ ခု ပြည့်နေပြီ။ အရင် တစ်ခုကို ပိတ်ပြီးမှ အသစ် ဖွင့်လို့ရမယ်။');
          return;
        }
      }
      b.disabled = true; b.textContent = 'လုပ်နေပါတယ်…';
      p.is_popular = newVal;  // ချက်ချင်း screen မှာ ပြောင်း
      PRODUCTS = adminProducts.filter(x => x.active);
      renderAdminDashboard();
      try {
        await updateProduct(p.id, { is_popular: newVal });
        toast(newVal ? '🔥 လူကြိုက်အများဆုံး ထဲ ထည့်ပြီးပါပြီ' : '🔥 လူကြိုက်အများဆုံး ကနေ ဖယ်ပြီးပါပြီ');
      } catch (e) {
        p.is_popular = !newVal;  // fail ရင် အရင်အတိုင်း ပြန်ထား
        PRODUCTS = adminProducts.filter(x => x.active);
        renderAdminDashboard();
        alert('မရပါ — Supabase မှာ add-popular.sql run ပြီးပြီလား စစ်ပေးပါ။ ' + (e.message || ''));
      }
    }));
  // ✏️ ပြင်မယ် — နှိပ်မှ form ပွင့်၊ နာမည်/ဈေး/အထုပ်/အသေးစိတ် ပြင်လို့ရ
  body.querySelectorAll('[data-edit]').forEach(b =>
    b.addEventListener('click', () => {
      const form = body.querySelector('[data-edit-form="' + b.dataset.edit + '"]');
      if (!form) return;
      form.hidden = !form.hidden;
      b.textContent = form.hidden ? '✏️ ပြင်မယ်' : '✕ ပိတ်မယ်';
    }));
  body.querySelectorAll('[data-ed-save]').forEach(b =>
    b.addEventListener('click', async () => {
      const p = adminProducts.find(x => x.id === b.dataset.edSave);
      if (!p || b.disabled) return;
      const name = body.querySelector('[data-ed-name="' + p.id + '"]').value.trim();
      const price = parseInt(body.querySelector('[data-ed-price="' + p.id + '"]').value, 10);
      const pack = body.querySelector('[data-ed-pack="' + p.id + '"]').value.trim();
      const details = body.querySelector('[data-ed-details="' + p.id + '"]').value.trim();
      if (!name || !price || price <= 0) { alert('နာမည် + ဈေး မှန်အောင် ဖြည့်ပေးပါ'); return; }
      b.disabled = true; b.textContent = 'သိမ်းနေပါတယ်…';
      try {
        await updateProduct(p.id, { name, price, pack, details });
        Object.assign(p, { name, price, pack, details });
        PRODUCTS = adminProducts.filter(x => x.active);
        renderAdminDashboard();
        toast('ပြင်ပြီးပါပြီ ✅');
      } catch (e) { b.disabled = false; b.textContent = 'သိမ်းမယ်'; alert('မရပါ — ' + (e.message || '')); }
    }));
  // လျော့ဈေး % — ရိုက်နေတုန်း ရောင်းဈေး preview ပြမယ်၊ သိမ်းမှ ပြောင်းမယ်
  body.querySelectorAll('[data-disc-in]').forEach(inp =>
    inp.addEventListener('input', () => {
      const p = adminProducts.find(x => x.id === inp.dataset.discIn);
      const prev = body.querySelector('[data-disc-preview="' + inp.dataset.discIn + '"]');
      if (!p || !prev) return;
      const d = Math.max(0, Math.min(90, parseInt(inp.value, 10) || 0));
      prev.textContent = fmt(Math.round(p.price * (100 - d) / 100)) + ' ကျပ်';
    }));
  body.querySelectorAll('[data-disc-save]').forEach(b =>
    b.addEventListener('click', async () => {
      const p = adminProducts.find(x => x.id === b.dataset.discSave);
      const inp = body.querySelector('[data-disc-in="' + b.dataset.discSave + '"]');
      if (!p || !inp || b.disabled) return;
      const d = Math.max(0, Math.min(90, parseInt(inp.value, 10) || 0));
      b.disabled = true; b.textContent = 'သိမ်းနေပါတယ်…';
      try {
        await updateProduct(p.id, { discount_percent: d });
        p.discount_percent = d;
        PRODUCTS = adminProducts.filter(x => x.active);
        renderAdminDashboard();
        toast(d > 0 ? 'လျော့ဈေး ' + d + '% သတ်မှတ်ပြီးပါပြီ ✅' : 'လျော့ဈေး ဖျက်ပြီးပါပြီ ✅');
      } catch (e) { b.disabled = false; b.textContent = 'သိမ်းမယ်'; alert('မရပါ — ' + (e.message || '')); }
    }));
}

/* ---------- Admin: Settings ---------- */
function renderAdminSettings() {
  const body = $('#adminTabBody');
  body.innerHTML =
    '<div class="card"><div class="section-title">⚙️ ဆိုင် ဆက်တင်</div>' +
      '<div class="field"><label>ဆိုင်အမည်</label><input id="stShop" value="' + esc(shopName()) + '"></div>' +
      '<div class="field"><label>လက်ခံသူ အမည်</label><input id="stAcc" value="' + esc(accountName()) + '"></div>' +
      '<div class="field"><label>KPay နံပါတ်</label><input id="stKpay" value="' + esc(kpayNumber()) + '"></div>' +
      '<div class="field"><label>WavePay နံပါတ်</label><input id="stWave" value="' + esc(waveNumber()) + '"></div>' +
      '<div class="field"><label>KPay QR ပုံ link (နံပါတ်ပြောင်းရင် QR အသစ် link ထည့်ပါ)</label><input id="stKpayQr" value="' + esc(S('kpay_qr_url') || '') + '" placeholder="https://…"></div>' +
      '<div class="field"><label>WavePay QR ပုံ link (နံပါတ်ပြောင်းရင် QR အသစ် link ထည့်ပါ)</label><input id="stWaveQr" value="' + esc(S('wave_qr_url') || '') + '" placeholder="https://…"></div>' +
      '<div class="field"><label>စရံ ပမာဏ (ကျပ်)</label><input id="stDep" type="number" value="' + depositAmount() + '"></div>' +
      '<div class="field"><label>ကားဂိတ်ခ (ကျပ်)</label><input id="stGate" type="number" value="' + gateFee() + '"></div>' +
      '<div class="field"><label>ဆိုင်ဖုန်း</label><input id="stPhone" value="' + esc(S('shop_phone') || '09690951338') + '"></div>' +
      '<button class="btn" id="stSave">သိမ်းမယ်</button>' +
      '<div id="stMsg"></div>' +
    '</div>' +
    '<div class="card"><div class="section-title">🚫 ပိတ်ထားတဲ့ ဖုန်းနံပါတ်များ</div>' +
      (blockedLoadError
        ? '<div class="muted small">ဒီ feature သုံးဖို့ Supabase မှာ add-blocked-phones.sql အရင် run ရပါမယ်။</div>'
        : (blockedPhones.length
          ? blockedPhones.map(b =>
              '<div style="display:flex;justify-content:space-between;align-items:center;border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin-bottom:8px">' +
              '<span>' + esc(b.phone) + '</span>' +
              '<button class="mini-btn" data-unblock="' + esc(b.phone) + '">ပြန်ဖွင့်မယ်</button></div>').join('')
          : '<div class="muted small">ပိတ်ထားတဲ့ နံပါတ် မရှိသေးပါ။</div>')) +
    '</div>' +
    '<div class="card"><div class="section-title">ℹ️ အစစ် build မှတ်ချက်</div>' +
      '<div class="muted small" style="line-height:1.8">' +
      '• Admin ဝင်တာက 👤 အကောင့်မှာ ဆိုင် email + OTP code နဲ့ ဝင်ရပါတယ် (' + esc(ADMIN_EMAIL) + ')<br>' +
      '• Telegram အသိပေးချက် — BotFather token ရမှ ထည့်ပေးမယ် (နောက်အဆင့်)<br>' +
      '• Print က browser print dialog ကနေပဲ ရပါတယ် (Bluetooth printer ကို ဖုန်းနဲ့ pair ထားရမယ်)<br>' +
      '• ပို့ခ ဇယား ပြင်ချင်ရင် Supabase → townships table မှာ ပြင်ပါ' +
      '</div></div>';
  body.querySelectorAll('[data-unblock]').forEach(b => b.addEventListener('click', async () => {
    if (b.disabled) return;
    if (!confirm(b.dataset.unblock + ' ကို ပြန်ဖွင့်မလား? ဒီနံပါတ်နဲ့ order ပြန်တင်လို့ရမယ်။')) return;
    b.disabled = true; b.textContent = 'လုပ်နေပါတယ်…';
    try {
      await unblockPhone(b.dataset.unblock);
      blockedPhones = blockedPhones.filter(x => x.phone !== b.dataset.unblock);
      renderAdminDashboard();
      toast('ဖုန်းနံပါတ် ပြန်ဖွင့်ပြီးပါပြီ ✅');
    } catch (e) { b.disabled = false; b.textContent = 'ပြန်ဖွင့်မယ်'; alert('မရပါ — ' + (e.message || '')); }
  }));
  $('#stSave').addEventListener('click', async () => {
    const btn = $('#stSave');
    if (btn.disabled) return;
    btn.disabled = true;
    btn.textContent = 'သိမ်းနေပါတယ်…';
    $('#stMsg').innerHTML = '';
    try {
      await saveSettings({
        shop_name: $('#stShop').value.trim(),
        account_name: $('#stAcc').value.trim(),
        kpay_number: $('#stKpay').value.trim(),
        wave_number: $('#stWave').value.trim(),
        kpay_qr_url: $('#stKpayQr').value.trim(),
        wave_qr_url: $('#stWaveQr').value.trim(),
        deposit_amount: $('#stDep').value.trim(),
        bus_gate_fee: $('#stGate').value.trim(),
        shop_phone: $('#stPhone').value.trim()
      });
      const s = await loadSettings();
      SETTINGS = s;
      $('#stMsg').innerHTML = '<div class="alert ok mt">သိမ်းပြီးပါပြီ ✅</div>';
    } catch (e) {
      $('#stMsg').innerHTML = '<div class="alert err mt">မရပါ — ' + esc(e.message || '') + '</div>';
    } finally {
      btn.disabled = false;
      btn.textContent = 'သိမ်းမယ်';
    }
  });
}
