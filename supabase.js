/* ============================================================
   Zuu Online Shop — supabase.js
   Supabase backend နဲ့ ချိတ်ဆက်တဲ့ အပိုင်း
   Project: zuu-shop
   URL: https://ewnrzzuaruwotwkpchkm.supabase.co
   ------------------------------------------------------------
   သုံးထားတာ anon PUBLIC key ပဲ — client-side app မှာ သုံးဖို့
   ရည်ရွယ်ထားတဲ့ key ပါ။ service_role key ကို ဒီမှာ
   ဘယ်တော့မှ မထည့်ဘူး။ Admin password ကိုလည်း ဒီမှာ
   ဘယ်တော့မှ မရေးဘူး — Supabase Auth ထဲမှာပဲ ထားတယ်။
   ============================================================ */

const SUPABASE_URL = 'https://ewnrzzuaruwotwkpchkm.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV3bnJ6enVhcnV3b3R3a3BjaGttIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY4MjI3NDQsImV4cCI6MjExMjM5ODc0NH0.wTiLCcQsafnFf_8gVzte6X0vW7RBDLvANDIlbRcZKxg';

// Admin အကောင့် email (Supabase Auth မှာ ဖွင့်ထားတဲ့ အကောင့်)
const ADMIN_EMAIL = 'zuezuez268@gmail.com';

// Supabase JS client (CDN ကနေ supabase-js v2 load လုပ်ထားရမယ်)
/* CDN library load မရရင် ဒီ file တစ်ခုလုံး မပျက်အောင် null ထားတယ် —
   app.js က စစ်ပြီး error + ပြန်ဖွင့်ခလုတ် ပြမယ် (spinner ကပ်မနေအောင်) */
const sb = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

/* ---------------- ဖုန်း normalize (နံပါတ် ၇၊ 2026-12-31) ----------------
   +95 9796060769 / 959796060769 / 09 796060769 အကုန် 09796060769 တစ်ပုံစံတည်း။
   order / tracking / blacklist အကုန် ဒီပုံစံနဲ့ပဲ သိမ်း/စစ်တယ် — +95 ပြောင်းရေးပြီး
   ပိတ်ထားတဲ့ဖုန်း ရှောင်လို့ မရဘူး။ */
function normPhoneMM(p) {
  let d = String(p || '').replace(/\D/g, '');
  if (d.startsWith('95') && d.length > 9) d = '0' + d.slice(2);
  return d;
}
function normPhone(p) { return normPhoneMM(p); }

/* ---------------- Order နံပါတ် ထုတ် ----------------
   ZUU- + ဂဏန်း ၆ လုံး (100000–999999 = ၉၀၀,၀၀၀ ခု)။ ထပ်နေရင် ပြန်ထုတ်တယ်။ */
async function genOrderNo() {
  // orders table ကို အပြင်လူ ဖတ်လို့မရတော့လို့ DB မှာ မစစ်တော့ဘူး။
  // နံပါတ် ထပ်မိရင် createOrder က 23505 ဖမ်းပြီး နံပါတ်အသစ်နဲ့ ပြန်ကြိုးစားတယ်။
  return 'ZUU-' + String(Math.floor(100000 + Math.random() * 900000));
}

/* ---------------- စာရင်း ဖတ် (customer + admin) ---------------- */
async function loadProducts() {
  const { data, error } = await sb
    .from('products')
    .select('*')
    .eq('active', true)
    .order('sort_order', { ascending: true });
  if (error) throw error;
  return data || [];
}

async function loadTownships() {
  const { data, error } = await sb
    .from('townships')
    .select('*')
    .order('sort_order', { ascending: true });
  if (error) throw error;
  return data || [];
}

async function loadSettings() {
  const { data, error } = await sb.from('settings').select('*');
  if (error) throw error;
  const out = {};
  (data || []).forEach(r => { out[r.key] = r.value; });
  return out;
}

/* ---------------- ပြေစာပုံ တင် (Storage: receipts) ---------------- */
async function uploadReceipt(file, orderNo) {
  if (!file) return null;
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
  const path = orderNo + '/' + Date.now() + '.' + ext;
  const { error } = await sb.storage.from('receipts').upload(path, file, {
    cacheControl: '3600',
    upsert: false,
    contentType: file.type || 'image/jpeg'
  });
  if (error) throw error;
  return path; // DB ထဲမှာ path ပဲ သိမ်းမယ် (signed URL က Admin ကြည့်မှ ထုတ်တယ်)
}

/* Admin က ပြေစာပုံ ကြည့်ဖို့ signed URL (၁ နာရီ သက်တမ်း) */
async function receiptSignedUrl(path) {
  if (!path) return null;
  const { data, error } = await sb.storage.from('receipts')
    .createSignedUrl(path, 3600);
  if (error) { console.warn('receipt url error', error); return null; }
  return data.signedUrl;
}

/* ---------------- အော်ဒါ တင် (guest checkout) ----------------
   Idempotency: ident {key, orderNo} ကို retry/timeout တိုင်း အတူတူ သုံးတယ် —
   server က client_key တူတဲ့ အော်ဒါ ရှိပြီးသားဆို အသစ် မလုပ်ဘဲ အဲဒါပဲ ပြန်ပေးတယ်
   (SQL: add-order-idempotency-2026-12-31.sql)။ SQL မ� run ရသေးရင် param ဖြုတ်
   ပြန်ကြိုးစားပြီး order_no ထပ်တာနဲ့ပဲ ကာကွယ်ထားတယ်။ */
async function createOrder(order, items, receiptFile, ident) {
  let orderNo = (ident && ident.orderNo) || await genOrderNo();
  const clientKey = (ident && ident.key) || null;
  let receiptPath = null, receiptFailed = false;
  if (receiptFile) {
    try { receiptPath = await uploadReceipt(receiptFile, orderNo); }
    catch (e) { console.warn('receipt upload failed', e); receiptFailed = true; }
  }
  let sentOnce = false;   // server ကို တစ်ခါ ပို့ပြီးပြီလား (timeout retry ခွဲဖို့)
  for (let attempt = 0; attempt < 5; attempt++) {
    const params = {
      p_order_no: orderNo,
      p_customer_name: order.customer_name,
      p_customer_phone: normPhone(order.customer_phone),
      p_township: order.township,
      p_address: order.address,
      p_payment_method: order.payment_method,
      p_transfer_type: order.transfer_type || null,
      p_transfer_amount: order.transfer_amount || null,
      p_sender_name: order.sender_name || null,
      p_txn_last6: order.txn_last6 || null,
      p_bus_gate: order.bus_gate || '',
      p_items: (items || []).map(it => ({ product_id: it.product_id, qty: it.qty })),
      p_receipt_url: receiptPath,
      p_client_key: clientKey,
      p_receipt_check: order.receipt_check || null
    };
    let data, error;
    try {
      // 20s timeout — ကြာရင် တူညီတဲ့ key/orderNo နဲ့ ပြန်ပို့ (အော်ဒါ တစ်ခုတည်း)
      ({ data, error } = await Promise.race([
        sb.rpc('create_order', params),
        new Promise((_, rej) => setTimeout(() => rej(new Error('RPC_TIMEOUT')), 20000))
      ]));
    } catch (e) {
      if (e && e.message === 'RPC_TIMEOUT' && attempt < 2) { sentOnce = true; continue; }
      throw new Error('အချိန်ကြာနေပါတယ် — အင်တာနက် စစ်ပြီး ထပ်ကြိုးစားပေးပါ (အော်ဒါ ထပ်မဝင်အောင် ကာကွယ်ထားပါတယ်)');
    }
    // SQL အသစ် မ� run ရသေးရင် မသိတဲ့ param တွေ ဖြုတ်ပြီး ပြန်ကြိုးစား
    if (error && (error.code === 'PGRST202' || /p_receipt_check|p_client_key|p_receipt_url|Could not find the function/i.test(error.message || ''))) {
      const oldParams = { ...params };
      delete oldParams.p_receipt_check;
      delete oldParams.p_client_key;
      ({ data, error } = await sb.rpc('create_order', oldParams));
      if (error && (error.code === 'PGRST202' || /p_receipt_url|Could not find the function/i.test(error.message || ''))) {
        delete oldParams.p_receipt_url;
        ({ data, error } = await sb.rpc('create_order', oldParams));
      }
      if (!error && receiptPath && !('p_receipt_url' in oldParams)) receiptFailed = true;
    }
    if (!error) {
      return { orderNo: (data && data.order_no) || orderNo,
               server: (data && typeof data === 'object') ? data : null, receiptFailed };
    }
    const isDup = error.code === '23505' || /duplicate key/i.test(error.message || '');
    if (isDup && sentOnce) {
      // timeout နောက် ပြန်ပို့တာ ထပ်နေတယ် = ပထမအကြိမ် ဝင်ပြီးသား ဖြစ်ဖို့များ
      return { orderNo, server: null, receiptFailed };
    }
    if (isDup && attempt < 4) { orderNo = await genOrderNo(); continue; }
    if (/PHONE_BLOCKED/.test(error.message || '')) {
      throw new Error('⚠️ ဒီဖုန်းနံပါတ်နဲ့ မှာယူလို့ မရပါရှင့်။ ဆိုင်ကို ဖုန်းဆက်ပေးပါနော် — 09 690951338');
    }
    if (/TOO_MANY_ORDERS/.test(error.message || '')) {
      throw new Error('အော်ဒါ အများကြီး တင်ထားပြီးပါပြီ — ခဏနေမှ ထပ်ကြိုးစားပေးပါ');
    }
    if (/TRANSFER_AMOUNT_MISMATCH/.test(error.message || '')) {
      throw new Error('လွှဲလိုက်တဲ့ ပမာဏ မကိုက်ပါ — လွှဲရမယ့်ငွေ အတိအကျကို ပြန်စစ်ပြီး ဖြည့်ပေးပါ');
    }
    if (/STOCK_NOT_ENOUGH/.test(error.message || '')) {
      throw new Error('ရွေးထားတဲ့ ပစ္စည်း Stock ကျန်တာထက် ပိုမှာထားပါတယ် — အရေအတွက် လျှော့ပြီး ပြန်ကြိုးစားပေးပါ');
    }
    if (/PRODUCT_UNAVAILABLE/.test(error.message || '')) {
      throw new Error('ရွေးထားတဲ့ ပစ္စည်း ကုန်သွားပါပြီ — page ကို refresh လုပ်ပြီး ပြန်ရွေးပေးပါ');
    }
    if (/TOWNSHIP_INVALID/.test(error.message || '')) {
      throw new Error('မြို့နယ် ရွေးတာ မမှန်ပါ — ပြန်ရွေးပေးပါ');
    }
    if (/QTY_INVALID|ITEMS_EMPTY/.test(error.message || '')) {
      throw new Error('ပစ္စည်း အရေအတွက် မမှန်ပါ — ပြန်စစ်ပေးပါ');
    }
    if (/METHOD_INVALID/.test(error.message || '')) {
      throw new Error('ငွေရှင်းနည်း ရွေးတာ မမှန်ပါ — ပြန်ရွေးပေးပါ');
    }
    console.error('create_order error', error);
    throw new Error('Order တင်လို့ မရပါ — အင်တာနက် စစ်ပြီး ထပ်ကြိုးစားပေးပါ');
  }
  throw new Error('အော်ဒါ တင်မရပါ — ထပ်ကြိုးစားပေးပါ');
}


/* ---------------- အော်ဒါ ပြန်ရှာ (order_no + phone) ---------------- */
async function trackOrder(orderNo, phone) {
  const no = String(orderNo || '').trim().toUpperCase();
  const ph = normPhone(phone);
  if (!no || !ph) return null;
  // လုံခြုံတဲ့ tracking function ကနေ ရှာတယ် (order_no + phone နှစ်ခုလုံး မှန်မှ ပြတယ်)
  const { data, error } = await sb.rpc('track_order', { p_order_no: no, p_phone: ph });
  if (error) throw error;
  return data; // မတွေ့ရင် null
}

/* ---------------- Admin Auth ---------------- */
async function adminSignOut() {
  await sb.auth.signOut();
}

async function getAdminUser() {
  // getSession က local မှာ သိမ်းထားတဲ့ session ကို ဖတ်တာမို့ မြန်တယ်။
  // getUser က server ကို လှမ်းစစ်ရလို့ network နှေးရင် Admin blank ကြာတယ်။
  const { data } = await sb.auth.getSession();
  const u = data?.session?.user;
  if (u && (u.email || '').toLowerCase() === ADMIN_EMAIL) return u;
  return null;
}

/* ---------------- Admin: အော်ဒါများ ---------------- */
async function loadOrders() {
  // Supabase/PostgREST က တစ်ခါတောင်းရင် အများဆုံး row ၁၀၀၀ ပဲ ပြန်ပေးတယ်။
  // အော်ဒါ ၁၀၀၀ ကျော်သွားရင် အဟောင်းတွေ Admin မှာ ပျောက်မသွားအောင်
  // range နဲ့ အပိုင်းလိုက် ဆက်တောင်းပြီး အကုန် စုပေးတယ်။
  const PAGE = 1000;
  const all = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await sb
      .from('orders')
      .select('*, order_items(*)')
      .order('created_at', { ascending: false })
      .range(from, from + PAGE - 1);
    if (error) throw error;
    const rows = data || [];
    all.push(...rows);
    if (rows.length < PAGE) break;
  }
  return all;
}

async function updateOrderStatus(orderId, status) {
  const { error } = await sb.from('orders')
    .update({ status }).eq('id', orderId);
  if (error) throw error;
}

async function markOrderPrinted(orderId) {
  const { error } = await sb.from('orders').update({
    printed: true,
    printed_at: new Date().toISOString()
  }).eq('id', orderId);
  if (error) throw error;
}

async function deleteOrder(orderId) {
  // order_items အရင် ဖျက် (FK cascade မရှိရင်လည်း ရအောင်)
  const r1 = await sb.from('order_items').delete().eq('order_id', orderId);
  if (r1.error) throw r1.error;
  const { error } = await sb.from('orders').delete().eq('id', orderId);
  if (error) throw error;
}

/* ---------------- Admin မှတ်တမ်း (audit log) ----------------
   ဘယ်သူ အတည်ပြု/ပယ်/ငွေမဝင်/print/ဖျက် + အချိန်။
   SQL (add-admin-audit-log-2026-12-31.sql) မ� run ရသေးရင် တိတ်တိတ်လေး
   ကျော်သွားတယ် — ဆိုင်/Admin မပျက်ဘူး။ */
async function logAdminAction(order, action, detail) {
  try {
    const { data } = await sb.auth.getSession();
    const email = data?.session?.user?.email || ADMIN_EMAIL;
    const { error } = await sb.from('order_audit_log').insert({
      order_id: order?.id || null,
      order_no: order?.order_no || '',
      action, actor_email: email, detail: detail || ''
    });
    if (error) throw error;
    return true;
  } catch (e) { console.warn('audit log failed (SQL run ရသေးလား စစ်ပါ)', e); return false; }
}
async function loadAuditLog() {
  const { data, error } = await sb.from('order_audit_log')
    .select('*').order('created_at', { ascending: false }).limit(300);
  if (error) throw error;
  return data || [];
}

/* ---------------- Admin: ပစ္စည်းများ ---------------- */
async function addProduct(p) {
  const { data, error } = await sb.from('products').insert({
    name: p.name, category: p.category || 'food',
    price: p.price, pack: p.pack || '', details: p.details || '',
    image_url: p.image_url || null, sort_order: p.sort_order || 0,
    discount_percent: p.discount_percent || 0
  }).select().single();
  if (error) throw error;
  return data;
}

async function updateProduct(id, patch) {
  const { error } = await sb.from('products').update(patch).eq('id', id);
  if (error) throw error;
}

async function deleteProduct(id) {
  const { error } = await sb.from('products').delete().eq('id', id);
  if (error) throw error;
}

/* အစဉ် ပြင်: [{id, sort_order}, ...] */
async function saveProductOrder(list) {
  // တစ်ခုချင်း စောင့်မနေဘဲ အပြိုင် ပို့တယ် (ပြောင်းတဲ့ ပစ္စည်းတွေပဲ လာတယ်)
  const results = await Promise.all(list.map(item =>
    sb.from('products').update({ sort_order: item.sort_order }).eq('id', item.id)));
  const bad = results.find(r => r.error);
  if (bad) throw bad.error;
}

/* ---------------- Admin: ဆက်တင် ---------------- */
async function saveSettings(obj) {
  for (const key of Object.keys(obj)) {
    const { error } = await sb.from('settings')
      .upsert({ key, value: String(obj[key]), updated_at: new Date().toISOString() });
    if (error) throw error;
  }
}

/* ---------------- Admin: ဖုန်းနံပါတ် ပိတ် (blacklist) ----------------
   blocked_phones table မရှိသေးရင် (SQL မ� run ရသေး) error ပစ်တယ် —
   ခေါ်တဲ့ဘက်က ဖမ်းပြီး website မပျက်အောင် လုပ်ထားတယ်။ */
async function loadBlockedPhones() {
  const { data, error } = await sb.from('blocked_phones')
    .select('phone, created_at').order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}
async function blockPhone(phone) {
  const { error } = await sb.from('blocked_phones')
    .insert({ phone: normPhoneMM(phone) });
  if (error && error.code !== '23505') throw error;  // ပိတ်ပြီးသားဆို ကိစ္စမရှိ
}
async function unblockPhone(phone) {
  const { error } = await sb.from('blocked_phones')
    .delete().eq('phone', normPhoneMM(phone));
  if (error) throw error;
}
