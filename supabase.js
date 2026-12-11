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
const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

/* ---------------- ဖုန်း normalize ---------------- */
function normPhone(p) {
  return String(p || '').replace(/[\s\-]/g, '').trim();
}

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

/* ---------------- အော်ဒါ တင် (guest checkout) ---------------- */
async function createOrder(order, items, receiptFile) {
  let orderNo = await genOrderNo();
  // ဈေးနှုန်း/ပို့ခ/စရံကို server က database အစစ်ဈေးနဲ့ ပြန်တွက်တယ် —
  // ဒီဘက်က ပို့တဲ့ စုစုပေါင်းတွေကို server က မယုံဘူး (Audit Fix #2)။
  // နံပါတ် ထပ်မိရင် (23505) နံပါတ်အသစ်နဲ့ သူ့ဘာသာ ပြန်ကြိုးစားမယ် (၅ ခါ ထိ)။
  for (let attempt = 0; attempt < 5; attempt++) {
    const { error } = await sb.rpc('create_order', {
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
      p_items: (items || []).map(it => ({ product_id: it.product_id, qty: it.qty }))
    });
    if (!error) return orderNo;
    const isDup = error.code === '23505' || /duplicate key/i.test(error.message || '');
    if (isDup && attempt < 4) { orderNo = await genOrderNo(); continue; }
    // function မရှိသေးရင် (SQL မ� run ရသေး) အဟောင်းနည်းနဲ့ တင်မယ်
    if (error.code === 'PGRST202' || error.code === '42883' ||
        /could not find the function/i.test(error.message || '')) {
      return createOrderDirect(order, items, orderNo);
    }
    if (/PRODUCT_UNAVAILABLE/.test(error.message || '')) {
      throw new Error('ရွေးထားတဲ့ ပစ္စည်း ကုန်သွားပါပြီ — page ကို refresh လုပ်ပြီး ပြန်ရွေးပေးပါ');
    }
    throw error;
  }
  throw new Error('အော်ဒါ တင်မရပါ — ထပ်ကြိုးစားပေးပါ');
}

// အဟောင်းနည်း (create-order.sql run ပြီးရင် ဒီ function ဖြုတ်မယ်)
async function createOrderDirect(order, items, orderNo) {
  const orderRow = {
    id: crypto.randomUUID(),
    order_no: orderNo,
    customer_name: order.customer_name,
    customer_phone: normPhone(order.customer_phone),
    township: order.township,
    address: order.address,
    payment_method: order.payment_method,
    product_total: order.product_total,
    delivery_fee: order.delivery_fee,
    total: order.total,
    paid_amount: order.paid_amount,
    remaining: order.remaining,
    status: 'pending',
    receipt_url: null,
    receipt_via: order.receipt_via || 'transfer',
    transfer_type: order.transfer_type || null,
    transfer_amount: order.transfer_amount || null,
    sender_name: order.sender_name || null,
    txn_last6: order.txn_last6 || null,
    bus_gate: order.bus_gate || ''
  };
  for (let attempt = 0; attempt < 5; attempt++) {
    orderRow.order_no = orderNo;
    const { error } = await sb.from('orders').insert(orderRow);
    if (!error) break;
    const isDup = error.code === '23505' || /duplicate key/i.test(error.message || '');
    if (isDup && attempt < 4) { orderNo = await genOrderNo(); continue; }
    throw error;
  }
  if (items && items.length) {
    const rows = items.map(it => ({
      order_id: orderRow.id,
      product_id: it.product_id || null,
      product_name: it.product_name,
      category: it.category || 'food',
      price: it.price,
      qty: it.qty
    }));
    const { error: e2 } = await sb.from('order_items').insert(rows);
    if (e2) throw e2;
  }
  return orderNo;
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
async function adminSignIn(email, password) {
  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  if (error) throw error;
  if ((data.user?.email || '').toLowerCase() !== ADMIN_EMAIL) {
    await sb.auth.signOut();
    throw new Error('Admin အကောင့် မဟုတ်ပါ');
  }
  return data.user;
}

async function adminSignOut() {
  await sb.auth.signOut();
}

async function getAdminUser() {
  const { data } = await sb.auth.getUser();
  const u = data?.user;
  if (u && (u.email || '').toLowerCase() === ADMIN_EMAIL) return u;
  return null;
}

/* ---------------- Admin: အော်ဒါများ ---------------- */
async function loadOrders() {
  const { data, error } = await sb
    .from('orders')
    .select('*, order_items(*)')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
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
  const { error } = await sb.from('orders').delete().eq('id', orderId);
  if (error) throw error;
}

/* ---------------- Admin: ပစ္စည်းများ ---------------- */
async function addProduct(p) {
  const { data, error } = await sb.from('products').insert({
    name: p.name, category: p.category || 'food',
    price: p.price, pack: p.pack || '', details: p.details || '',
    image_url: p.image_url || null, sort_order: p.sort_order || 0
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
  for (const item of list) {
    const { error } = await sb.from('products')
      .update({ sort_order: item.sort_order }).eq('id', item.id);
    if (error) throw error;
  }
}

/* ---------------- Admin: ဆက်တင် ---------------- */
async function saveSettings(obj) {
  for (const key of Object.keys(obj)) {
    const { error } = await sb.from('settings')
      .upsert({ key, value: String(obj[key]), updated_at: new Date().toISOString() });
    if (error) throw error;
  }
}
