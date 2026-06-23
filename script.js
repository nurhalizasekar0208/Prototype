/* =======================================================
   K-KOLEKT — SCRIPT.JS (BATCH 1 + BATCH 2)
   Berisi: auth flow, navigasi, search, notifikasi, PIN
   pembayaran, detail PC, chat per-seller, favorit, cart,
   checkout, tracking real-time simulasi, rating per-PC, WTT.
   Data produk diambil dari product-data.js (file terpisah).
   ======================================================= */

/* ============ STATE GLOBAL ============ */
let registeredUsers = {};
let currentUser = null;
let selectedRole = 'buyer';
let isLoggedIn = false;
let currentPC = 'jimin';
let screenHistory = ['layar-splash'];
let viewMode = 'buyer';

let favorites = {};
let cartItems = [];
let checkoutSource = { type: 'single', pcId: null };
let userPins = {};

const screensWithNav = ['layar-home', 'layar-cari', 'layar-detail', 'layar-tracking', 'layar-wtt', 'layar-profil', 'layar-seller-dashboard'];

const navMap = {
  'layar-home': 'nav-home',
  'layar-cari': 'nav-cari',
  'layar-detail': 'nav-home',
  'layar-trending': 'nav-home',
  'layar-favorit': 'nav-profil',
  'layar-cart': 'nav-profil',
  'layar-tracking': 'nav-order',
  'layar-profil': 'nav-profil',
  'layar-seller-dashboard': 'nav-profil',
  'layar-wtt': 'nav-wtt-center'
};

const sidebarNavMap = {
  'layar-home': 'sidebar-nav-home',
  'layar-cari': 'sidebar-nav-cari',
  'layar-detail': 'sidebar-nav-home',
  'layar-trending': 'sidebar-nav-home',
  'layar-favorit': 'sidebar-nav-profil',
  'layar-cart': 'sidebar-nav-profil',
  'layar-tracking': 'sidebar-nav-order',
  'layar-profil': 'sidebar-nav-profil',
  'layar-seller-dashboard': 'sidebar-nav-profil',
  'layar-wtt': 'sidebar-nav-wtt-center'
};

/* ============ NAVIGASI ============ */
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const target = document.getElementById(id);
  if (!target) return;
  target.classList.add('active');
  target.scrollTop = 0;

  const authOnlyScreens = ['layar-splash', 'layar-welcome', 'layar-login', 'layar-register', 'layar-register-success', 'layar-forgot', 'layar-setup-pin'];
  const appShellEl = document.getElementById('app-shell');
  if (appShellEl) appShellEl.classList.toggle('auth-mode', authOnlyScreens.includes(id));

  if (screenHistory[screenHistory.length - 1] !== id) {
    screenHistory.push(id);
  }

  const nav = document.getElementById('bottom-nav');
  if (screensWithNav.includes(id)) {
    nav.classList.add('show');
    target.classList.add('has-nav');
  } else {
    nav.classList.remove('show');
  }

  document.querySelectorAll('.nav-item, .nav-center').forEach(n => n.classList.remove('active'));
  const navId = navMap[id];
  if (navId === 'nav-wtt-center') {
    document.querySelector('.nav-center').classList.add('active');
  } else if (navId) {
    const navEl = document.getElementById(navId);
    if (navEl) navEl.classList.add('active');
  }

  document.querySelectorAll('.sidebar-nav-item').forEach(n => n.classList.remove('active'));
  const sidebarId = sidebarNavMap[id];
  if (sidebarId) {
    const sidebarEl = document.getElementById(sidebarId);
    if (sidebarEl) sidebarEl.classList.add('active');
  }

  if (id === 'layar-cari') {
    setTimeout(() => { const inp = document.getElementById('cari-input'); if (inp) inp.focus(); }, 100);
  }
  if (id === 'layar-trending') renderTrendingGrid();
  if (id === 'layar-favorit') renderFavoritGrid();
  if (id === 'layar-cart') renderCart();
  if (id === 'layar-forgot') setTimeout(showScreenForgotReset, 0);
  if (id === 'layar-checkout') loadCheckoutData();
  if (id === 'layar-tracking') startTrackingSimulation();
  if (id === 'layar-seller-dashboard') renderSellerDashboard();
  if (id === 'layar-seller-orders') { filterSellerOrders(currentSellerOrderFilter, document.querySelector(`.seller-order-tab[data-status="${currentSellerOrderFilter}"]`) || document.querySelector('.seller-order-tab')); }
  if (id === 'layar-seller-listings') renderSellerListingsList();
}

function goBack() {
  if (screenHistory.length > 1) {
    screenHistory.pop();
    const prev = screenHistory[screenHistory.length - 1];
    showScreen(prev);
  } else {
    showScreen('layar-home');
  }
}

function goToSearchScreen() {
  showScreen('layar-cari');
}

function goToProfilOrSellerDash() {
  if (viewMode === 'seller' && currentUser && currentUser.role === 'seller') {
    showScreen('layar-seller-dashboard');
  } else {
    showScreen('layar-profil');
  }
}

/* ============ TOAST ============ */
function showToast(message) {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  container.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add('show'));
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 2200);
}

/* ============ SPLASH -> WELCOME ============ */
window.addEventListener('DOMContentLoaded', () => {
  renderHomeGrid();
  setTimeout(() => {
    if (isLoggedIn) {
      showScreen('layar-home');
    } else {
      showScreen('layar-welcome');
    }
  }, 2200);
});

/* ============ LOGIN ============ */
function validateLogin() {
  const email = document.getElementById('login-email').value.trim();
  const pass = document.getElementById('login-password').value.trim();
  const btn = document.getElementById('btn-login');
  btn.disabled = !(email.length > 0 && pass.length > 0);
  document.getElementById('login-error-box').style.display = 'none';
}

function togglePassword(inputId, btn) {
  const input = document.getElementById(inputId);
  if (input.type === 'password') {
    input.type = 'text';
    btn.textContent = '🙈';
  } else {
    input.type = 'password';
    btn.textContent = '👁️';
  }
}

function doLogin() {
  const email = document.getElementById('login-email').value.trim().toLowerCase();
  const pass = document.getElementById('login-password').value;
  const errorBox = document.getElementById('login-error-box');

  const user = registeredUsers[email];

  if (!user) {
    errorBox.textContent = 'Akun belum terdaftar. Silakan daftar terlebih dahulu sebelum masuk.';
    errorBox.style.display = 'block';
    return;
  }
  if (user.password !== pass) {
    errorBox.textContent = 'Password salah. Coba periksa kembali password kamu.';
    errorBox.style.display = 'block';
    return;
  }

  errorBox.style.display = 'none';
  currentUser = user;
  isLoggedIn = true;
  showToast(`Selamat datang kembali, ${user.name.split(' ')[0]}! 👋`);
  document.getElementById('login-email').value = '';
  document.getElementById('login-password').value = '';
  screenHistory = [user.role === 'seller' ? 'layar-seller-dashboard' : 'layar-home'];
  applyUserProfileUI();

  if (!userPins[email]) {
    showScreen('layar-setup-pin');
  } else {
    showScreen(user.role === 'seller' ? 'layar-seller-dashboard' : 'layar-home');
  }
}

/* ============ REGISTER ============ */
function selectRole(role) {
  selectedRole = role;
  document.getElementById('role-buyer').classList.toggle('selected', role === 'buyer');
  document.getElementById('role-seller').classList.toggle('selected', role === 'seller');
}

function validateRegister() {
  const name = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const phone = document.getElementById('reg-phone').value.trim();
  const pass = document.getElementById('reg-password').value;
  const pass2 = document.getElementById('reg-password2').value;
  const terms = document.getElementById('reg-terms').checked;
  const errorEl = document.getElementById('reg-error');
  const emailErrorEl = document.getElementById('reg-email-error');
  const btn = document.getElementById('btn-register');

  let valid = name.length > 0 && email.includes('@') && phone.length >= 9 && pass.length >= 8 && terms;

  if (email.length > 0 && registeredUsers[email.toLowerCase()]) {
    emailErrorEl.textContent = 'Email ini sudah terdaftar. Coba masuk langsung.';
    valid = false;
  } else {
    emailErrorEl.textContent = '';
  }

  if (pass.length > 0 && pass2.length > 0 && pass !== pass2) {
    errorEl.textContent = 'Password tidak cocok';
    valid = false;
  } else if (pass.length > 0 && pass.length < 8) {
    errorEl.textContent = 'Password minimal 8 karakter';
    valid = false;
  } else {
    errorEl.textContent = '';
  }

  btn.disabled = !valid;
}

function doRegister() {
  const name = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim().toLowerCase();
  const phone = document.getElementById('reg-phone').value.trim();
  const pass = document.getElementById('reg-password').value;

  registeredUsers[email] = {
    name: name,
    email: email,
    phone: phone,
    password: pass,
    role: selectedRole,
    joinedAt: new Date()
  };

  const roleLabel = selectedRole === 'seller' ? 'Seller' : 'Buyer';
  document.getElementById('register-success-desc').textContent =
    `Akun kamu sebagai ${roleLabel} sudah terdaftar. Silakan masuk menggunakan email dan password yang baru kamu daftarkan untuk mulai menjelajah K-Kolekt.`;

  document.getElementById('reg-name').value = '';
  document.getElementById('reg-phone').value = '';
  document.getElementById('reg-password').value = '';
  document.getElementById('reg-password2').value = '';
  document.getElementById('reg-terms').checked = false;

  window.__lastRegisteredEmail = email;
  showScreen('layar-register-success');
}

function goToLoginAfterRegister() {
  showScreen('layar-login');
  if (window.__lastRegisteredEmail) {
    document.getElementById('login-email').value = window.__lastRegisteredEmail;
    validateLogin();
  }
}

/* ============ FORGOT PASSWORD ============ */
let forgotEmailTarget = '';

function showScreenForgotReset() {
  document.querySelectorAll('.forgot-step').forEach(s => s.style.display = 'none');
  document.getElementById('forgot-step-1').style.display = 'block';
  document.getElementById('forgot-email').value = '';
  document.getElementById('forgot-email-error').textContent = '';
  document.getElementById('btn-forgot-send').disabled = true;
}

function validateForgotEmail() {
  const email = document.getElementById('forgot-email').value.trim();
  const btn = document.getElementById('btn-forgot-send');
  const errorEl = document.getElementById('forgot-email-error');
  btn.disabled = !(email.includes('@') && email.includes('.'));
  errorEl.textContent = '';
}

function sendResetCode() {
  const email = document.getElementById('forgot-email').value.trim().toLowerCase();

  if (!registeredUsers[email]) {
    document.getElementById('forgot-email-error').textContent = 'Email ini belum terdaftar di K-Kolekt.';
    return;
  }

  forgotEmailTarget = email;
  document.getElementById('forgot-email-display').textContent = email;
  document.getElementById('forgot-step-1').style.display = 'none';
  document.getElementById('forgot-step-2').style.display = 'block';

  setTimeout(() => {
    const firstOtp = document.querySelectorAll('#layar-forgot .otp-input')[0];
    if (firstOtp) firstOtp.focus();
  }, 100);
}

function otpMove(input, index) {
  const inputs = document.querySelectorAll('#layar-forgot .otp-input');
  if (input.value.length === 1 && index < inputs.length - 1) {
    inputs[index + 1].focus();
  }
  document.getElementById('otp-error').textContent = '';
}

function verifyOtp() {
  const inputs = document.querySelectorAll('#layar-forgot .otp-input');
  let code = '';
  inputs.forEach(i => code += i.value);

  if (code.length < 6) {
    document.getElementById('otp-error').textContent = 'Masukkan 6 digit kode verifikasi';
    return;
  }
  if (code !== '123456') {
    document.getElementById('otp-error').textContent = 'Kode verifikasi salah. Coba lagi (gunakan 123456 untuk demo).';
    return;
  }

  document.getElementById('forgot-step-2').style.display = 'none';
  document.getElementById('forgot-step-3').style.display = 'block';
}

function validateNewPass() {
  const p1 = document.getElementById('forgot-newpass').value;
  const p2 = document.getElementById('forgot-newpass2').value;
  const btn = document.getElementById('btn-reset-final');
  const errorEl = document.getElementById('forgot-newpass-error');

  let valid = p1.length >= 8;
  if (p1.length > 0 && p1.length < 8) {
    errorEl.textContent = 'Password minimal 8 karakter';
    valid = false;
  } else if (p2.length > 0 && p1 !== p2) {
    errorEl.textContent = 'Password tidak cocok';
    valid = false;
  } else {
    errorEl.textContent = '';
  }
  btn.disabled = !valid;
}

function resetPasswordFinal() {
  const newPass = document.getElementById('forgot-newpass').value;
  if (registeredUsers[forgotEmailTarget]) {
    registeredUsers[forgotEmailTarget].password = newPass;
  }
  document.getElementById('forgot-step-3').style.display = 'none';
  document.getElementById('forgot-step-4').style.display = 'block';
  document.getElementById('forgot-newpass').value = '';
  document.getElementById('forgot-newpass2').value = '';
}

/* ============ NOTIFICATION PANEL ============ */
const notifData = [
  { type: 'price', icon: '📈', title: 'Price Alert: Jimin BTS turun!', desc: 'Harga PC Jimin Soundwave ver. turun 15% jadi Rp 145.000', time: '5 menit lalu', unread: true },
  { type: 'wtt', icon: '🔄', title: 'Match WTT baru ditemukan', desc: '@aespa.fan.id punya PC yang kamu cari: Karina Drama ver.', time: '32 menit lalu', unread: true },
  { type: 'chat', icon: '💬', title: 'Pesan baru dari @bts.collector', desc: 'Pakai SiCepat kak, biasanya 2-3 hari sampai...', time: '1 jam lalu', unread: true },
  { type: 'order', icon: '📦', title: 'Pesananmu sedang dikirim', desc: 'Paket BTS Jimin Soundwave ver. dalam perjalanan via SiCepat', time: '3 jam lalu', unread: false },
  { type: 'order', icon: '✓', title: 'Pembayaran berhasil dikonfirmasi', desc: 'Dana kamu sudah dikunci aman di escrow K-Kolekt', time: 'Kemarin', unread: false }
];

function openNotifPanel() {
  const list = document.getElementById('notif-list');
  list.innerHTML = notifData.map(n => `
    <div class="notif-item ${n.unread ? 'unread' : ''}" onclick="handleNotifClick('${n.type}')">
      <div class="notif-icon-box type-${n.type}">${n.icon}</div>
      <div class="notif-right">
        <div class="notif-title">${n.title}</div>
        <div class="notif-desc">${n.desc}</div>
        <div class="notif-time">${n.time}</div>
      </div>
    </div>
  `).join('');

  document.getElementById('notif-panel').classList.add('show');
  document.getElementById('notif-dot').style.display = 'none';
}

function closeNotifPanel() {
  document.getElementById('notif-panel').classList.remove('show');
}

function handleNotifClick(type) {
  closeNotifPanel();
  if (type === 'wtt') {
    showScreen('layar-wtt');
  } else if (type === 'order') {
    showScreen('layar-tracking');
  } else if (type === 'price' || type === 'chat') {
    openDetail(currentPC);
  }
}

/* ============ RENDER PRODUK ============ */
function pcCardHtml(d) {
  const bg = d.image ? `style="background-image:url('${d.image}')"` : '';
  const cls = d.image ? '' : d.thumbClass;
  return `
    <div class="pc-card" onclick="openDetail('${d.id}')">
      <div class="pc-thumbnail ${cls}" ${bg}>
        <span class="badge-kondisi" style="background:${d.kondisiColor}">${d.kondisi}</span>
        <span class="badge-seller">${d.sellerLevel === 'Trusted' ? 'Trusted ⭐' : d.sellerLevel === 'Verified' ? 'Verified ✓' : 'Basic'}</span>
      </div>
      <div class="pc-info">
        <div class="pc-name">${d.name.replace(' — ', '<br>')}</div>
        <div class="mini-chart">${(d.priceHistory || [40,55,50,70,60,80,65]).map(h => `<div class="mini-bar" style="height:${h}%;opacity:${0.4 + (h/100)*0.6}"></div>`).join('')}</div>
        <div class="pc-price">${d.price}</div>
        <div class="pc-seller">${d.seller} · ⭐ ${d.sellerRating}</div>
      </div>
    </div>
  `;
}

function renderHomeGrid() {
  const grid = document.getElementById('home-pc-grid');
  if (!grid) return;
  const items = Object.values(pcData).slice(0, 4);
  grid.innerHTML = items.map(pcCardHtml).join('');
}

function renderTrendingGrid() {
  const grid = document.getElementById('trending-pc-grid');
  if (!grid) return;
  grid.innerHTML = Object.values(pcData).map(pcCardHtml).join('');
}

document.addEventListener('click', function(e) {
  const chip = e.target.closest('#home-filter-row .chip');
  if (chip) {
    document.querySelectorAll('#home-filter-row .chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    const group = chip.dataset.group;
    const grid = document.getElementById('home-pc-grid');
    const items = group === 'Semua' ? Object.values(pcData).slice(0, 4) : Object.values(pcData).filter(p => p.group === group);
    grid.innerHTML = items.length ? items.map(pcCardHtml).join('') : `<div style="grid-column:1/-1;text-align:center;padding:30px 0;color:#999;font-size:13px">Belum ada PC untuk grup ini</div>`;
  }
});

/* ============ SEARCH ============ */
let currentSearchGroup = 'Semua';

document.addEventListener('click', function(e) {
  const chip = e.target.closest('#cari-filter-row .chip');
  if (chip) {
    document.querySelectorAll('#cari-filter-row .chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    currentSearchGroup = chip.dataset.group;
    runSearch();
  }
});

function runSearch() {
  const input = document.getElementById('cari-input');
  const query = input.value.trim().toLowerCase();
  document.getElementById('search-clear-x').style.display = query ? 'block' : 'none';

  let results = Object.values(pcData);

  if (currentSearchGroup !== 'Semua') {
    results = results.filter(p => p.group === currentSearchGroup);
  }
  if (query) {
    results = results.filter(p =>
      p.name.toLowerCase().includes(query) ||
      p.group.toLowerCase().includes(query) ||
      p.seller.toLowerCase().includes(query) ||
      p.sellerName.toLowerCase().includes(query)
    );
  }

  const infoEl = document.getElementById('search-result-info');
  const gridEl = document.getElementById('search-pc-grid');
  const emptyEl = document.getElementById('search-empty');

  if (!query && currentSearchGroup === 'Semua') {
    infoEl.textContent = 'Ketik kata kunci atau pilih grup untuk mulai mencari';
    gridEl.innerHTML = '';
    gridEl.style.display = 'none';
    emptyEl.style.display = 'none';
    return;
  }

  gridEl.style.display = 'grid';

  if (results.length === 0) {
    infoEl.textContent = '';
    gridEl.innerHTML = '';
    gridEl.style.display = 'none';
    emptyEl.style.display = 'flex';
  } else {
    infoEl.textContent = `${results.length} hasil ditemukan`;
    gridEl.innerHTML = results.map(pcCardHtml).join('');
    emptyEl.style.display = 'none';
  }
}

function clearSearch() {
  document.getElementById('cari-input').value = '';
  runSearch();
}

/* ============ PIN PEMBAYARAN: SETUP ============ */
let pinCreateBuffer = '';
let pinConfirmBuffer = '';

function pinMove(input, index, stage) {
  const selector = stage === 'create' ? '.pin-digit' : '.pin-digit-confirm';
  const inputs = document.querySelectorAll('#layar-setup-pin ' + selector);
  if (input.value.length === 1 && index < inputs.length - 1) {
    inputs[index + 1].focus();
  }
  document.getElementById('pin-setup-error').textContent = '';

  let code = '';
  inputs.forEach(i => code += i.value);

  if (code.length === 6) {
    if (stage === 'create') {
      pinCreateBuffer = code;
      document.getElementById('pin-create-step').style.display = 'none';
      document.getElementById('pin-confirm-step').style.display = 'block';
      setTimeout(() => {
        const first = document.querySelector('#layar-setup-pin .pin-digit-confirm');
        if (first) first.focus();
      }, 50);
    } else {
      pinConfirmBuffer = code;
      if (pinConfirmBuffer === pinCreateBuffer) {
        userPins[currentUser.email] = pinCreateBuffer;
        showToast('PIN pembayaran berhasil dibuat! 🔐');
        pinCreateBuffer = ''; pinConfirmBuffer = '';
        document.querySelectorAll('#layar-setup-pin .otp-input').forEach(i => i.value = '');
        document.getElementById('pin-create-step').style.display = 'block';
        document.getElementById('pin-confirm-step').style.display = 'none';
        showScreen(currentUser && currentUser.role === 'seller' ? 'layar-seller-dashboard' : 'layar-home');
      } else {
        document.getElementById('pin-setup-error').textContent = 'PIN tidak cocok, coba ulangi dari awal.';
        document.querySelectorAll('#layar-setup-pin .pin-digit-confirm').forEach(i => i.value = '');
        setTimeout(() => {
          const first = document.querySelector('#layar-setup-pin .pin-digit-confirm');
          if (first) first.focus();
        }, 50);
      }
    }
  }
}

function skipPinSetup() {
  document.querySelectorAll('#layar-setup-pin .otp-input').forEach(i => i.value = '');
  document.getElementById('pin-create-step').style.display = 'block';
  document.getElementById('pin-confirm-step').style.display = 'none';
  showScreen(currentUser && currentUser.role === 'seller' ? 'layar-seller-dashboard' : 'layar-home');
}

/* ============ PIN PEMBAYARAN: KONFIRMASI SAAT CHECKOUT ============ */
function payPinMove(input, index) {
  const inputs = document.querySelectorAll('.pay-pin-digit');
  if (input.value.length === 1 && index < inputs.length - 1) {
    inputs[index + 1].focus();
  }
  document.getElementById('pay-pin-error').textContent = '';

  let code = '';
  inputs.forEach(i => code += i.value);

  if (code.length === 6) {
    const myPin = userPins[currentUser ? currentUser.email : ''];
    if (!myPin || code === myPin) {
      showToast('PIN benar, memproses pembayaran...');
      setTimeout(() => {
        inputs.forEach(i => i.value = '');
        finalizePayment();
      }, 500);
    } else {
      document.getElementById('pay-pin-error').textContent = 'PIN salah. Coba lagi.';
      inputs.forEach(i => i.value = '');
      inputs[0].focus();
    }
  }
}

function proceedToPinConfirm() {
  const totalEl = document.getElementById('cost-total');
  document.getElementById('pin-confirm-total').textContent = totalEl.textContent;
  document.querySelectorAll('.pay-pin-digit').forEach(i => i.value = '');
  document.getElementById('pay-pin-error').textContent = '';

  if (!currentUser || !userPins[currentUser.email]) {
    showToast('Kamu belum membuat PIN. Mengarahkan ke pembuatan PIN...');
    showScreen('layar-setup-pin');
    return;
  }

  showScreen('layar-pin-confirm');
  setTimeout(() => {
    const first = document.querySelector('.pay-pin-digit');
    if (first) first.focus();
  }, 100);
}

/* ============ DETAIL PC ============ */
function openDetail(pcKey) {
  currentPC = pcKey;
  const d = pcData[pcKey];

  document.getElementById('detail-category').textContent = d.category;
  document.getElementById('detail-name').textContent = d.name;
  document.getElementById('detail-price').textContent = d.price;
  document.getElementById('detail-watermark').textContent = d.watermark;
  document.getElementById('detail-seller-username').textContent = d.seller;
  document.getElementById('detail-seller-avatar').textContent = d.sellerAvatar;
  document.getElementById('detail-seller-meta').innerHTML = `⭐ ${d.sellerRating} &nbsp;•&nbsp; ${d.sellerTransaksi} transaksi &nbsp;•&nbsp; &lt; 1 jam`;

  const badgeLabel = d.sellerLevel === 'Trusted' ? 'Trusted ⭐' : d.sellerLevel === 'Verified' ? 'Verified ✓' : 'Basic';
  document.getElementById('detail-seller-badge').textContent = badgeLabel;

  const kondisiBadge = document.getElementById('detail-kondisi-badge');
  kondisiBadge.textContent = d.kondisi;
  kondisiBadge.style.background = d.kondisiColor;

  let tableHtml = '';
  for (const [label, val] of Object.entries(d.table)) {
    const valStyle = label === 'Kondisi' ? `style="color:${d.kondisiColor};font-weight:700"` : '';
    tableHtml += `<div class="detail-row"><span class="detail-label">${label}</span><span class="detail-val" ${valStyle}>${val}</span></div>`;
  }
  document.getElementById('detail-table-body').innerHTML = tableHtml;

  const fav = favorites[pcKey];
  document.getElementById('fav-btn').textContent = fav ? '❤️' : '🤍';

  const hist = d.priceHistory || [40,55,50,70,60,80,65,75];
  const max = Math.max(...hist), min = Math.min(...hist);
  document.getElementById('insight-low').textContent = formatRupiah(Math.round(d.priceNum * (min/100)));
  document.getElementById('insight-avg').textContent = formatRupiah(d.priceNum);
  document.getElementById('insight-high').textContent = formatRupiah(Math.round(d.priceNum * (max/100) * 1.15));

  const reviews = d.reviews || [];
  document.getElementById('detail-review-count').textContent = `${reviews.length} ulasan →`;
  const previewEl = document.getElementById('detail-review-preview');
  if (reviews.length === 0) {
    previewEl.innerHTML = `<div class="review-empty" style="padding:14px 0">Belum ada ulasan untuk PC ini</div>`;
  } else {
    previewEl.innerHTML = reviews.slice(0, 1).map(reviewItemHtml).join('');
  }

  showScreen('layar-detail');
}

function reviewItemHtml(r) {
  const stars = '⭐'.repeat(r.stars);
  return `
    <div class="review-item" style="padding:10px 0;border-bottom:none">
      <div class="review-avatar" style="background:linear-gradient(135deg,#9B59B6,#4A3AB5)">${r.avatar}</div>
      <div class="review-right">
        <div class="review-top">
          <span class="review-user">${r.user}</span>
          <span class="review-stars">${stars}</span>
        </div>
        <div class="review-text">${r.text}</div>
        <div class="review-meta">${r.date}</div>
      </div>
    </div>
  `;
}

function openReviewsForCurrentPC() {
  showScreen('layar-seller-public');
  setTimeout(() => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-btn')[1].classList.add('active');
    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    document.getElementById('tab-ulasan-all').classList.add('active');
    filterUlasanByPc(currentPC);
  }, 50);
}

/* ============ FAVORIT ============ */
function toggleFavorite() {
  const btn = document.getElementById('fav-btn');
  favorites[currentPC] = !favorites[currentPC];
  if (favorites[currentPC]) {
    btn.textContent = '❤️';
    showToast('Ditambahkan ke favorit ❤️');
  } else {
    btn.textContent = '🤍';
    showToast('Dihapus dari favorit');
  }
}

function renderFavoritGrid() {
  const grid = document.getElementById('favorit-pc-grid');
  const empty = document.getElementById('favorit-empty');
  const favIds = Object.keys(favorites).filter(k => favorites[k]);
  if (favIds.length === 0) {
    grid.style.display = 'none';
    empty.style.display = 'flex';
    return;
  }
  grid.style.display = 'grid';
  empty.style.display = 'none';
  grid.innerHTML = favIds.map(id => pcCardHtml(pcData[id])).join('');
}

/* ============ PRICE TRACKER TABS ============ */
function setTab(btn) {
  btn.closest('.price-tabs').querySelectorAll('.price-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  const d = pcData[currentPC];
  const variants = {
    '7H': d.priceHistory || [60,45,55,30,40,20,35,25],
    '30H': (d.priceHistory || []).map(v => Math.max(10, v - 10 + Math.round(Math.random()*15))),
    '3B': (d.priceHistory || []).map(v => Math.max(10, v - 20 + Math.round(Math.random()*30)))
  };
  const points = variants[btn.textContent] || variants['7H'];
  const w = 340, h = 80, step = w / (points.length - 1);
  const coords = points.map((p, i) => `${Math.round(i*step)},${Math.round(h - (p/100)*h)}`);
  document.getElementById('chart-polyline').setAttribute('points', coords.join(' '));
  document.getElementById('chart-polygon').setAttribute('points', coords.join(' ') + ` ${w},${h} 0,${h}`);
}

/* ============ CHAT (per-seller, dinamis & terisolasi) ============ */
let chatHistories = {};

function getChatHistory(sellerUsername) {
  if (!chatHistories[sellerUsername]) {
    chatHistories[sellerUsername] = [
      { from: 'seller', text: 'Halo kak! Terima kasih sudah tertarik dengan PC ini 😊' },
      { from: 'seller', text: 'Kondisinya beneran sesuai deskripsi ya, sudah aku rekam video condi-nya juga di listing' }
    ];
  }
  return chatHistories[sellerUsername];
}

function openChat() {
  const d = pcData[currentPC];
  document.getElementById('chat-username').textContent = d.seller;
  document.getElementById('chat-avatar').textContent = d.sellerAvatar;
  window.__activeChatSeller = d.seller;
  window.__activeChatPC = currentPC;
  renderChatBody();
  showScreen('layar-chat');
}

function renderChatBody() {
  const chatBody = document.getElementById('chat-body');
  const d = pcData[window.__activeChatPC];
  const history = getChatHistory(window.__activeChatSeller);

  let productCardHtml = '';
  if (d) {
    const bg = d.image ? `style="background-image:url('${d.image}');background-size:cover"` : '';
    const cls = d.image ? '' : d.thumbClass;
    productCardHtml = `
      <div class="chat-product-card">
        <div class="chat-product-thumb ${cls}" ${bg}></div>
        <div class="chat-product-info">
          <div class="chat-product-name">${d.name}</div>
          <div class="chat-product-price">${d.price}</div>
        </div>
      </div>
    `;
  }

  const bubblesHtml = history.map(m => `
    <div class="chat-bubble-row ${m.from === 'buyer' ? 'buyer' : 'seller'}">
      <div class="chat-bubble ${m.from === 'buyer' ? 'buyer' : 'seller'}">${escapeHtml(m.text)}</div>
    </div>
  `).join('');

  chatBody.innerHTML = `
    <div class="chat-date-divider">Percakapan dengan ${window.__activeChatSeller}</div>
    ${productCardHtml}
    ${bubblesHtml}
    <div class="chat-typing-indicator" id="chat-typing" style="display:none">
      <span></span><span></span><span></span>
    </div>
  `;
  chatBody.scrollTop = chatBody.scrollHeight;
}

function sendChatMessage() {
  const input = document.getElementById('chat-input');
  const text = input.value.trim();
  if (!text) return;

  const sellerKey = window.__activeChatSeller;
  const history = getChatHistory(sellerKey);
  history.push({ from: 'buyer', text: text });
  input.value = '';
  renderChatBody();

  const typingEl = document.getElementById('chat-typing');
  if (typingEl) typingEl.style.display = 'flex';
  const chatBody = document.getElementById('chat-body');
  chatBody.scrollTop = chatBody.scrollHeight;

  setTimeout(() => {
    const replies = [
      "Baik kak, ditunggu ya orderannya 😊",
      "Siap kak, nanti aku update kalau sudah dikirim",
      "Oke kak, kalau ada pertanyaan lain langsung tanya aja ya"
    ];
    const reply = replies[Math.floor(Math.random() * replies.length)];
    history.push({ from: 'seller', text: reply });
    renderChatBody();
  }, 1400);
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/* ============ SELLER PROFILE (publik) ============ */
function openSellerProfile() {
  const d = pcData[currentPC];
  document.getElementById('seller-public-avatar').textContent = d.sellerAvatar;
  document.getElementById('seller-public-name').textContent = d.sellerName;
  document.getElementById('seller-public-username').textContent = d.seller;
  document.getElementById('seller-public-badge').textContent = d.sellerLevel + ' Seller ⭐';
  document.getElementById('seller-public-rating').textContent = d.sellerRating + ' ⭐';
  document.getElementById('seller-public-trx').textContent = d.sellerTransaksi;

  const sellerListings = Object.values(pcData).filter(p => p.seller === d.seller);
  document.getElementById('seller-listing-grid').innerHTML = sellerListings.map(p => `
    <div class="seller-mini-card" onclick="openDetail('${p.id}')">
      <div class="seller-mini-thumb ${p.image ? '' : p.thumbClass}" ${p.image ? `style="background-image:url('${p.image}')"` : ''}></div>
      <div class="seller-mini-info">
        <div class="seller-mini-name">${p.name}</div>
        <div class="seller-mini-price">${p.price}</div>
      </div>
    </div>
  `).join('');

  window.__sellerProfileUsername = d.seller;
  renderUlasanFilter(sellerListings);
  filterUlasanByPc('all');

  document.querySelectorAll('.tab-btn').forEach((b,i) => b.classList.toggle('active', i === 0));
  document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
  document.getElementById('tab-dijual').classList.add('active');

  showScreen('layar-seller-public');
}

function renderUlasanFilter(sellerListings) {
  const filterEl = document.getElementById('ulasan-pc-filter');
  filterEl.innerHTML = `<span class="ulasan-pc-chip active" data-pc="all" onclick="filterUlasanByPc('all')">Semua PC</span>` +
    sellerListings.map(p => `<span class="ulasan-pc-chip" data-pc="${p.id}" onclick="filterUlasanByPc('${p.id}')">${p.name.split(' — ')[0]}</span>`).join('');
}

function filterUlasanByPc(pcId) {
  document.querySelectorAll('.ulasan-pc-chip').forEach(c => c.classList.toggle('active', c.dataset.pc === pcId));

  const sellerListings = Object.values(pcData).filter(p => p.seller === window.__sellerProfileUsername);
  let allReviews = [];
  sellerListings.forEach(p => {
    if (pcId === 'all' || pcId === p.id) {
      (p.reviews || []).forEach(r => allReviews.push({ ...r, pcName: p.name }));
    }
  });

  const listEl = document.getElementById('seller-reviews-list');
  if (allReviews.length === 0) {
    listEl.innerHTML = `<div class="review-empty">Belum ada ulasan untuk PC ini</div>`;
    return;
  }

  listEl.innerHTML = allReviews.map(r => `
    <div class="review-item">
      <div class="review-avatar" style="background:linear-gradient(135deg,#9B59B6,#4A3AB5)">${r.avatar}</div>
      <div class="review-right">
        <div class="review-top">
          <span class="review-user">${r.user}</span>
          <span class="review-stars">${'⭐'.repeat(r.stars)}</span>
        </div>
        <div class="review-text">${r.text}</div>
        <div class="review-meta">${r.date} • ${r.pcName}</div>
      </div>
    </div>
  `).join('');
}

function switchTab(btn, targetId) {
  btn.closest('.tab-nav').querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.querySelectorAll('.tab-content').forEach(tc => tc.classList.remove('active'));
  document.getElementById(targetId).classList.add('active');
}

/* ============ CART ============ */
function addToCart() {
  const d = pcData[currentPC];
  const exists = cartItems.find(i => i.id === currentPC);
  if (exists) {
    showToast('PC ini sudah ada di keranjangmu');
    return;
  }
  cartItems.push({ id: currentPC });
  showToast(`${d.name} ditambahkan ke keranjang 🛒`);
}

function renderCart() {
  const listEl = document.getElementById('cart-list');
  const emptyEl = document.getElementById('cart-empty');
  const stickyEl = document.getElementById('cart-sticky-bottom');

  if (cartItems.length === 0) {
    listEl.innerHTML = '';
    emptyEl.style.display = 'flex';
    stickyEl.style.display = 'none';
    return;
  }

  emptyEl.style.display = 'none';
  stickyEl.style.display = 'block';

  let total = 0;
  listEl.innerHTML = cartItems.map(item => {
    const d = pcData[item.id];
    total += d.priceNum;
    const bg = d.image ? `style="background-image:url('${d.image}')"` : '';
    const cls = d.image ? '' : d.thumbClass;
    return `
      <div class="cart-item-card">
        <div class="cart-item-thumb ${cls}" ${bg}></div>
        <div class="cart-item-info">
          <div class="cart-item-name">${d.name}</div>
          <div class="cart-item-seller">${d.seller}</div>
          <div class="cart-item-price">${d.price}</div>
        </div>
        <button class="cart-item-remove" onclick="removeFromCart('${item.id}')">✕</button>
      </div>
    `;
  }).join('');

  document.getElementById('cart-total-count').textContent = cartItems.length;
  document.getElementById('cart-total-amount').textContent = formatRupiah(total);
}

function removeFromCart(id) {
  cartItems = cartItems.filter(i => i.id !== id);
  renderCart();
  showToast('Item dihapus dari keranjang');
}

function checkoutFromCart() {
  checkoutSource = { type: 'cart' };
  showScreen('layar-checkout');
}

function buyNow() {
  checkoutSource = { type: 'single', pcId: currentPC };
  showScreen('layar-checkout');
}

/* ============ CHECKOUT ============ */
function getCheckoutItems() {
  if (checkoutSource.type === 'cart') {
    return cartItems.map(i => pcData[i.id]);
  }
  return [pcData[checkoutSource.pcId || currentPC]];
}

function loadCheckoutData() {
  const items = getCheckoutItems();
  const listEl = document.getElementById('checkout-items-list');
  document.getElementById('checkout-order-title').textContent = items.length > 1 ? `Ringkasan Order (${items.length} item)` : 'Ringkasan Order';

  listEl.innerHTML = items.map(d => {
    const bg = d.image ? `style="background-image:url('${d.image}')"` : '';
    const cls = d.image ? '' : d.thumbClass;
    return `
      <div class="order-item-row">
        <div class="order-thumb ${cls}" ${bg}></div>
        <div class="order-item-info">
          <div class="order-item-name">${d.name}</div>
          <span class="badge-kondisi" style="background:${d.kondisiColor};position:static;display:inline-block;margin-top:4px">${d.kondisi}</span>
          <div class="order-item-price">${d.price}</div>
          <div class="order-item-seller">${d.seller}</div>
        </div>
      </div>
    `;
  }).join('');

  recalcTotal();
}

function recalcTotal() {
  const items = getCheckoutItems();
  const harga = items.reduce((sum, d) => sum + d.priceNum, 0);
  const layanan = Math.round(harga * 0.04);
  const ongkir = 12000 * items.length;
  const protectToggle = document.getElementById('protect-toggle');
  const protect = (protectToggle && protectToggle.checked) ? 4000 * items.length : 0;
  const total = harga + layanan + ongkir + protect;

  document.getElementById('cost-harga').textContent = formatRupiah(harga);
  document.getElementById('cost-layanan').textContent = formatRupiah(layanan);
  document.getElementById('cost-ongkir').textContent = formatRupiah(ongkir);
  document.getElementById('cost-total').textContent = formatRupiah(total);
}

function formatRupiah(num) {
  return 'Rp ' + num.toLocaleString('id-ID');
}

function selectPayment(el) {
  document.querySelectorAll('.payment-opt').forEach(o => {
    o.classList.remove('selected');
    const check = o.querySelector('.payment-check');
    if (check) check.remove();
  });
  el.classList.add('selected');
  const check = document.createElement('span');
  check.className = 'payment-check';
  check.textContent = '✓';
  el.appendChild(check);
  showToast(`Metode pembayaran: ${el.dataset.method}`);
}

function toggleBankList() {
  const list = document.getElementById('bank-list');
  const icon = document.getElementById('bank-toggle-icon');
  const isOpen = list.style.display === 'flex';
  list.style.display = isOpen ? 'none' : 'flex';
  icon.classList.toggle('open', !isOpen);
}

function finalizePayment() {
  if (checkoutSource.type === 'cart') {
    cartItems = [];
  }
  showScreen('layar-success');
}

/* ============ TRACKING (simulasi real-time) ============ */
let trackingTimer = null;
let trackingProgress = 0;
let packageDelivered = false;

const trackingSteps = [
  { title: 'Order Dikonfirmasi', detail: 'Escrow terkunci', time: '9 Jun, 14:45' },
  { title: 'Seller Packing', detail: 'Barang disiapkan', time: '9 Jun, 17:20' },
  { title: 'Paket Dikirim', detail: 'SiCepat Tangerang', time: '9 Jun, 19:00' },
  { title: 'Dalam Perjalanan', detail: 'Menuju kota tujuan', time: '10 Jun, 08:30' },
  { title: 'Tiba di Kota Tujuan', detail: 'Gudang ekspedisi kota tujuan', time: '11 Jun, 09:10' },
  { title: 'Siap Diantar', detail: 'Kurir sedang mengantar ke alamatmu', time: '11 Jun, 10:45' },
  { title: 'Diterima Pembeli', detail: 'Menunggu konfirmasi', time: '' }
];

function renderTimelineSteps(activeIndex) {
  const container = document.getElementById('timeline-steps-container');
  container.innerHTML = trackingSteps.map((s, i) => {
    const isDone = i < activeIndex;
    const isActive = i === activeIndex;
    const isPending = i > activeIndex;
    const dotClass = isDone ? '' : isActive ? 'active' : 'pending';
    const dotContent = isDone ? '✓' : isActive ? '●' : '';
    const lineClass = isDone ? '' : 'pending';
    const titleClass = isActive ? 'active' : isPending ? 'pending' : '';
    return `
      <div class="timeline-step">
        <div class="timeline-left">
          <div class="timeline-dot ${dotClass}">${dotContent}</div>
          ${i < trackingSteps.length - 1 ? `<div class="timeline-line ${lineClass}"></div>` : ''}
        </div>
        <div class="timeline-right">
          <div class="timeline-step-title ${titleClass}">${s.title}</div>
          <div class="timeline-step-detail" style="${isPending ? 'color:#ccc' : ''}">${isPending ? 'Menunggu' : s.detail}</div>
          ${s.time && !isPending ? `<div class="timeline-step-time">${isActive ? 'sedang berjalan...' : s.time}</div>` : ''}
        </div>
      </div>
    `;
  }).join('');
}

function startTrackingSimulation() {
  if (trackingTimer) clearInterval(trackingTimer);
  trackingProgress = 4;
  packageDelivered = false;
  renderTimelineSteps(trackingProgress);
  updateTrackingProgressBar();

  const btn = document.getElementById('btn-confirm-terima');
  btn.classList.remove('enabled');
  btn.disabled = false;
  btn.textContent = 'Konfirmasi Terima (Belum Aktif)';
  document.getElementById('confirm-note-text').textContent = 'Tombol aktif setelah paket terkirim';
  document.getElementById('tracking-status-text').textContent = '📦 Dalam Perjalanan';

  trackingTimer = setInterval(() => {
    if (trackingProgress < 5) {
      trackingProgress++;
      renderTimelineSteps(trackingProgress);
      updateTrackingProgressBar();
    } else if (trackingProgress === 5 && !packageDelivered) {
      packageDelivered = true;
      btn.classList.add('enabled');
      btn.textContent = 'Konfirmasi Terima Barang ✓';
      document.getElementById('confirm-note-text').textContent = 'Pastikan barang sudah kamu terima dengan kondisi baik';
      document.getElementById('tracking-status-text').textContent = '🛵 Siap Diantar';
      clearInterval(trackingTimer);
    }
  }, 3500);
}

function updateTrackingProgressBar() {
  const pct = Math.min(100, Math.round((trackingProgress / 5) * 100));
  document.getElementById('tracking-progress-fill').style.width = pct + '%';
  document.getElementById('tracking-progress-pct').textContent = pct;
}

function confirmTerima() {
  if (!packageDelivered) {
    showToast('Paket belum tiba. Tunggu hingga status "Siap Diantar" aktif.');
    return;
  }
  if (trackingTimer) clearInterval(trackingTimer);

  renderTimelineSteps(7);
  document.getElementById('tracking-status-text').textContent = '✅ Diterima Pembeli';
  document.getElementById('tracking-progress-fill').style.width = '100%';
  document.getElementById('tracking-progress-pct').textContent = '100';

  const btn = document.getElementById('btn-confirm-terima');
  btn.textContent = 'Sudah Dikonfirmasi ✓';
  btn.disabled = true;
  btn.classList.remove('enabled');
  document.getElementById('confirm-note-text').textContent = 'Dana telah dicairkan ke seller. Terima kasih!';

  showToast('Transaksi selesai! Dana sudah dicairkan ke seller 🎉');
  setTimeout(() => openRatingScreen(currentPC), 1200);
}

/* ============ RATING & ULASAN (per-PC) ============ */
let currentRatingValue = 0;

function openRatingScreen(pcId) {
  const d = pcData[pcId];
  window.__ratingTargetPC = pcId;
  const bg = d.image ? `style="background-image:url('${d.image}');background-size:cover"` : '';
  const cls = d.image ? '' : d.thumbClass;
  document.getElementById('rating-product-card').innerHTML = `
    <div class="cart-item-thumb ${cls}" ${bg}></div>
    <div class="cart-item-info">
      <div class="cart-item-name">${d.name}</div>
      <div class="cart-item-seller">${d.seller}</div>
    </div>
  `;
  currentRatingValue = 0;
  document.querySelectorAll('.rating-star').forEach(s => { s.textContent = '☆'; s.classList.remove('filled'); });
  document.getElementById('rating-text').value = '';
  document.getElementById('rating-stars-hint').textContent = 'Tap bintang untuk menilai';
  showScreen('layar-rating');
}

function setRatingStar(val) {
  currentRatingValue = val;
  document.querySelectorAll('.rating-star').forEach(s => {
    const v = parseInt(s.dataset.val);
    s.textContent = v <= val ? '★' : '☆';
    s.classList.toggle('filled', v <= val);
  });
  const labels = { 1: 'Buruk', 2: 'Kurang', 3: 'Cukup', 4: 'Bagus', 5: 'Sangat Bagus' };
  document.getElementById('rating-stars-hint').textContent = labels[val] || '';
}

function submitRating() {
  if (currentRatingValue === 0) {
    showToast('Pilih bintang dulu untuk menilai ya');
    return;
  }
  const text = document.getElementById('rating-text').value.trim();
  const pcId = window.__ratingTargetPC;
  const d = pcData[pcId];

  if (!d.reviews) d.reviews = [];
  d.reviews.unshift({
    user: currentUser ? '@' + currentUser.name.toLowerCase().replace(/\s+/g, '') : '@kamu',
    avatar: currentUser ? currentUser.name.substring(0,2).toUpperCase() : 'KM',
    stars: currentRatingValue,
    text: text || '(Tidak ada komentar tertulis)',
    date: 'Baru saja'
  });

  showToast('Terima kasih atas penilaianmu! ⭐');
  showScreen('layar-home');
}

/* ============ WTT ============ */
function toggleAccordion(btn) {
  const body = btn.nextElementSibling;
  const icon = btn.querySelector('.accordion-icon');
  body.classList.toggle('open');
  icon.classList.toggle('open');
}

let wttCurrentStep = 0;
const wttStepDefs = [
  { title: 'Match Disetujui', desc: 'Kedua pihak setuju untuk bertukar' },
  { title: 'Setor Dana Jaminan', desc: 'Kamu & partner setor dana ke escrow' },
  { title: 'Kirim Paket', desc: 'Kedua pihak kirim PC dalam 2 hari kerja' },
  { title: 'Konfirmasi Diterima', desc: 'Kedua pihak konfirmasi barang diterima' },
  { title: 'Dana Jaminan Kembali', desc: 'Pertukaran selesai, dana cair penuh' }
];

function startWtt(username, avatarInitial, gradClass) {
  document.getElementById('wtt-proses-username').textContent = username;
  const avatarEl = document.getElementById('wtt-proses-avatar');
  avatarEl.textContent = avatarInitial;
  avatarEl.className = 'match-avatar ' + gradClass;
  avatarEl.style.width = '48px'; avatarEl.style.height = '48px'; avatarEl.style.fontSize = '18px';

  wttCurrentStep = 0;
  renderWttSteps();
  showScreen('layar-wtt-proses');
}

function renderWttSteps() {
  const container = document.getElementById('wtt-proses-steps');
  container.innerHTML = wttStepDefs.map((s, i) => {
    const isDone = i < wttCurrentStep;
    const isActive = i === wttCurrentStep;
    const isPending = i > wttCurrentStep;
    const dotClass = isDone ? 'done' : isActive ? 'active' : '';
    const dotContent = isDone ? '✓' : (i + 1);
    return `
      <div class="wtt-step-item">
        <div class="wtt-step-dot ${dotClass}">${dotContent}</div>
        ${i < wttStepDefs.length - 1 ? `<div class="wtt-step-line ${isDone ? 'done' : ''}"></div>` : ''}
        <div>
          <div class="wtt-step-text-title ${isPending ? 'pending' : ''}">${s.title}</div>
          <div class="wtt-step-text-desc">${s.desc}</div>
        </div>
      </div>
    `;
  }).join('');

  const btn = document.getElementById('wtt-proses-action-btn');
  const labels = ['Setor Dana Jaminan', 'Tandai Sudah Dikirim', 'Konfirmasi Diterima', 'Selesai ✓', 'Selesai ✓'];
  if (wttCurrentStep >= wttStepDefs.length - 1) {
    btn.textContent = 'Pertukaran Selesai 🎉';
    btn.disabled = true;
  } else {
    btn.textContent = labels[wttCurrentStep] || 'Lanjutkan';
    btn.disabled = false;
  }
}

function advanceWttStep() {
  if (wttCurrentStep < wttStepDefs.length - 1) {
    wttCurrentStep++;
    renderWttSteps();
    if (wttCurrentStep >= wttStepDefs.length - 1) {
      showToast('Pertukaran WTT selesai! Dana jaminan sudah kembali penuh 🎉');
    } else {
      showToast(`${wttStepDefs[wttCurrentStep - 1].title} berhasil dikonfirmasi`);
    }
  }
}

function saveWttProfile() {
  const have = document.getElementById('edit-wtt-have').value;
  const want = document.getElementById('edit-wtt-want').value;
  document.getElementById('wtt-my-have').innerHTML = have.replace(' - ', '<br>');
  document.getElementById('wtt-my-want').innerHTML = want.replace(' - ', '<br>');
  showToast('WTT Profile berhasil diperbarui!');
  showScreen('layar-wtt');
}

/* ============ PROFIL & ROLE ============ */
function applyUserProfileUI() {
  if (!currentUser) return;
  const initials = currentUser.name.split(' ').map(w => w[0]).slice(0,2).join('').toUpperCase();
  document.getElementById('my-profile-avatar').textContent = initials;
  document.getElementById('my-profile-name').textContent = currentUser.name;
  document.getElementById('my-profile-username').textContent = '@' + currentUser.name.toLowerCase().replace(/\s+/g, '.');

  const rolePill = document.getElementById('my-profile-role-pill');
  const becomeSellerItem = document.getElementById('become-seller-menu-item');
  const toggleWrap = document.getElementById('view-mode-toggle-wrap');

  if (currentUser.role === 'seller') {
    rolePill.textContent = '🏪 Seller';
    becomeSellerItem.style.display = 'none';
    toggleWrap.style.display = 'block';
    viewMode = 'seller';
  } else {
    rolePill.textContent = '🛍️ Buyer';
    becomeSellerItem.style.display = 'flex';
    toggleWrap.style.display = 'none';
    viewMode = 'buyer';
  }
  updateViewModeButtons();
}

function updateViewModeButtons() {
  const btnBuyer = document.getElementById('view-mode-btn-buyer');
  const btnSeller = document.getElementById('view-mode-btn-seller');
  if (!btnBuyer || !btnSeller) return;
  btnBuyer.classList.toggle('active', viewMode === 'buyer');
  btnSeller.classList.toggle('active', viewMode === 'seller');
}

function setViewMode(mode) {
  viewMode = mode;
  updateViewModeButtons();
  if (mode === 'seller') {
    showToast('Beralih ke tampilan Seller 🏪');
    showScreen('layar-seller-dashboard');
  } else {
    showToast('Beralih ke tampilan Buyer 🛍️');
    showScreen('layar-home');
  }
}

function becomeSellerFlow() {
  if (!currentUser) return;
  currentUser.role = 'seller';
  if (registeredUsers[currentUser.email]) {
    registeredUsers[currentUser.email].role = 'seller';
  }
  showToast('Selamat! Toko kamu di K-Kolekt sudah aktif 🎉');
  applyUserProfileUI();
  setViewMode('seller');
}

/* ============ LOGOUT ============ */
function doLogout() {
  isLoggedIn = false;
  currentUser = null;
  viewMode = 'buyer';
  document.getElementById('login-email').value = '';
  document.getElementById('login-password').value = '';
  screenHistory = ['layar-welcome'];
  showToast('Kamu telah keluar dari akun');
  showScreen('layar-welcome');
}

/* =======================================================
   BATCH 3 — SELLER DASHBOARD
   ======================================================= */

/* ============ DATA: SELLER ORDERS (dummy/simulasi) ============ */
let sellerOrders = [
  {
    id: 'ORD-1001', pcId: 'jimin', buyerName: 'Sarah Aulia', buyerAvatar: 'SA',
    status: 'baru', price: 145000, date: '12 Jun 2026, 14:20'
  },
  {
    id: 'ORD-1002', pcId: 'mingyu', buyerName: 'Dinda Putri', buyerAvatar: 'DP',
    status: 'baru', price: 175000, date: '12 Jun 2026, 10:05'
  },
  {
    id: 'ORD-1003', pcId: 'mingyu', buyerName: 'Rangga Pratama', buyerAvatar: 'RP',
    status: 'diproses', price: 175000, date: '11 Jun 2026, 19:40'
  },
  {
    id: 'ORD-1004', pcId: 'jimin', buyerName: 'Citra Lestari', buyerAvatar: 'CL',
    status: 'dikirim', price: 145000, date: '10 Jun 2026, 08:15'
  },
  {
    id: 'ORD-1005', pcId: 'mingyu', buyerName: 'Bayu Setiawan', buyerAvatar: 'BS',
    status: 'selesai', price: 175000, date: '5 Jun 2026, 16:00'
  }
];

let sellerListingIdCounter = 1000;

function getMySellerUsername() {
  if (!currentUser) return null;
  return '@' + currentUser.name.toLowerCase().replace(/\s+/g, '.');
}

function getMyListings() {
  const myUsername = getMySellerUsername();
  return Object.values(pcData).filter(p => p.seller === myUsername || p.__ownedByCurrentUser);
}

/* ============ DASHBOARD UTAMA SELLER ============ */
function renderSellerDashboard() {
  if (!currentUser) return;
  document.getElementById('seller-dash-name').textContent = currentUser.name.split(' ')[0];

  const myListings = getMyListings();
  const myOrders = sellerOrders;
  const totalRevenue = myOrders.filter(o => o.status === 'selesai').reduce((sum, o) => sum + o.price, 0);
  const activeOrders = myOrders.filter(o => o.status !== 'selesai').length;

  document.getElementById('seller-stat-revenue').textContent = formatRupiah(totalRevenue);
  document.getElementById('seller-stat-listing').textContent = myListings.length;
  document.getElementById('seller-stat-orders').textContent = activeOrders;
  document.getElementById('seller-stat-rating').textContent = myListings.length ? (myListings[0].sellerRating || 5.0).toFixed(1) : '5.0';

  document.getElementById('seller-notif-dot').textContent = myOrders.filter(o => o.status === 'baru').length;

  const recentOrders = [...myOrders].slice(0, 3);
  document.getElementById('seller-dash-recent-orders').innerHTML = recentOrders.length
    ? recentOrders.map(sellerOrderCardHtml).join('')
    : `<div class="review-empty">Belum ada order masuk</div>`;

  document.getElementById('seller-dash-listing-grid').innerHTML = myListings.length
    ? myListings.slice(0, 4).map(pcCardHtml).join('')
    : `<div style="grid-column:1/-1;text-align:center;padding:20px 0;color:#999;font-size:13px">Belum ada listing. Yuk tambah PC pertamamu!</div>`;
}

function sellerOrderCardHtml(o) {
  const d = pcData[o.pcId];
  if (!d) return '';
  const bg = d.image ? `style="background-image:url('${d.image}')"` : '';
  const cls = d.image ? '' : d.thumbClass;
  const statusLabel = { baru: 'Baru', diproses: 'Diproses', dikirim: 'Dikirim', selesai: 'Selesai' }[o.status];
  return `
    <div class="seller-order-card" onclick="openSellerOrderDetail('${o.id}')">
      <div class="seller-order-top">
        <span class="seller-order-id">${o.id} • ${o.date}</span>
        <span class="seller-order-status-badge ${o.status}">${statusLabel}</span>
      </div>
      <div class="seller-order-body">
        <div class="seller-order-thumb ${cls}" ${bg}></div>
        <div class="seller-order-info">
          <div class="seller-order-pc-name">${d.name}</div>
          <div class="seller-order-buyer">Pembeli: ${o.buyerName}</div>
          <div class="seller-order-price">${formatRupiah(o.price)}</div>
        </div>
      </div>
    </div>
  `;
}

/* ============ KELOLA ORDER ============ */
let currentSellerOrderFilter = 'baru';

function filterSellerOrders(status, btn) {
  currentSellerOrderFilter = status;
  document.querySelectorAll('.seller-order-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  renderSellerOrdersList();
}

function renderSellerOrdersList() {
  const filtered = sellerOrders.filter(o => o.status === currentSellerOrderFilter);
  const listEl = document.getElementById('seller-orders-list');
  const emptyEl = document.getElementById('seller-orders-empty');

  if (filtered.length === 0) {
    listEl.innerHTML = '';
    emptyEl.style.display = 'flex';
    return;
  }
  emptyEl.style.display = 'none';

  listEl.innerHTML = filtered.map(o => {
    const d = pcData[o.pcId];
    if (!d) return '';
    let actionsHtml = '';
    if (o.status === 'baru') {
      actionsHtml = `<div class="seller-order-actions">
        <button class="seller-order-action-btn filled" onclick="event.stopPropagation();advanceSellerOrder('${o.id}')">Proses Order</button>
      </div>`;
    } else if (o.status === 'diproses') {
      actionsHtml = `<div class="seller-order-actions">
        <button class="seller-order-action-btn filled" onclick="event.stopPropagation();advanceSellerOrder('${o.id}')">Tandai Dikirim</button>
      </div>`;
    } else if (o.status === 'dikirim') {
      actionsHtml = `<div class="seller-order-actions">
        <span style="font-size:11.5px;color:#999;padding:6px 0">⏳ Menunggu konfirmasi pembeli</span>
      </div>`;
    }
    return sellerOrderCardHtml(o) + (actionsHtml ? `<div style="margin:-6px 16px 10px;background:white;border-radius:0 0 14px 14px;border:1px solid var(--border);border-top:none;padding:0 12px 12px">${actionsHtml}</div>` : '');
  }).join('');
}

function advanceSellerOrder(orderId) {
  const order = sellerOrders.find(o => o.id === orderId);
  if (!order) return;
  const flow = { baru: 'diproses', diproses: 'dikirim', dikirim: 'selesai' };
  const next = flow[order.status];
  if (next) {
    order.status = next;
    showToast(`Order ${orderId} berhasil diperbarui ke status "${next}"`);
    renderSellerOrdersList();
    renderSellerDashboard();
  }
}

function openSellerOrderDetail(orderId) {
  const order = sellerOrders.find(o => o.id === orderId);
  if (!order) return;
  const d = pcData[order.pcId];
  const statusLabel = { baru: '🆕 Order Baru', diproses: '⚙️ Sedang Diproses', dikirim: '🚚 Sedang Dikirim', selesai: '✅ Selesai' }[order.status];

  const bg = d.image ? `style="background-image:url('${d.image}')"` : '';
  const cls = d.image ? '' : d.thumbClass;

  let actionBtn = '';
  if (order.status === 'baru') actionBtn = `<button class="btn-primary-full" onclick="advanceSellerOrder('${order.id}');goBack()">Proses Order Ini</button>`;
  else if (order.status === 'diproses') actionBtn = `<button class="btn-primary-full" onclick="advanceSellerOrder('${order.id}');goBack()">Tandai Sudah Dikirim</button>`;
  else if (order.status === 'dikirim') actionBtn = `<div class="form-error" style="text-align:center;color:#999">Menunggu pembeli mengonfirmasi barang diterima</div>`;
  else actionBtn = `<div class="price-status-chip" style="display:flex;justify-content:center">✓ Order Selesai, Dana Sudah Cair</div>`;

  document.getElementById('seller-order-detail-body').innerHTML = `
    <div class="order-detail-status-banner ${order.status}">
      <div class="order-detail-status-text">${statusLabel}</div>
    </div>

    <div class="order-detail-section">
      <div class="order-detail-section-title">Produk</div>
      <div class="order-item-row" style="border:none;padding:0;margin:0">
        <div class="order-thumb ${cls}" ${bg}></div>
        <div class="order-item-info">
          <div class="order-item-name">${d.name}</div>
          <div class="order-item-price">${formatRupiah(order.price)}</div>
        </div>
      </div>
    </div>

    <div class="order-detail-section">
      <div class="order-detail-section-title">Pembeli</div>
      <div class="seller-info-row">
        <div class="seller-avatar-lg">${order.buyerAvatar}</div>
        <div class="seller-info-mid">
          <div class="seller-username">${order.buyerName}</div>
          <div class="seller-meta">Order dibuat ${order.date}</div>
        </div>
      </div>
    </div>

    <div class="order-detail-section">
      <div class="order-detail-section-title">ID Order</div>
      <div style="font-size:13px;font-weight:600">${order.id}</div>
    </div>

    ${actionBtn}
  `;
  showScreen('layar-seller-order-detail');
}

/* ============ KELOLA LISTING ============ */
function renderSellerListingsList() {
  const myListings = getMyListings();
  const listEl = document.getElementById('seller-listings-list');
  const emptyEl = document.getElementById('seller-listings-empty');

  if (myListings.length === 0) {
    listEl.innerHTML = '';
    emptyEl.style.display = 'flex';
    return;
  }
  emptyEl.style.display = 'none';

  listEl.innerHTML = myListings.map(d => {
    const bg = d.image ? `style="background-image:url('${d.image}')"` : '';
    const cls = d.image ? '' : d.thumbClass;
    return `
      <div class="seller-listing-card">
        <div class="seller-listing-thumb ${cls}" ${bg}></div>
        <div class="seller-listing-info">
          <div class="seller-listing-name">${d.name}</div>
          <div class="seller-listing-price">${d.price}</div>
          <div class="seller-listing-meta">${d.kondisi} • ${d.group}</div>
        </div>
        <div class="seller-listing-actions">
          <button class="seller-listing-action-icon" onclick="openListingForm('${d.id}')" title="Edit">✏️</button>
          <button class="seller-listing-action-icon" onclick="quickDeleteListing('${d.id}')" title="Hapus">🗑️</button>
        </div>
      </div>
    `;
  }).join('');
}

function quickDeleteListing(pcId) {
  if (!confirm) {} // no native confirm in this UI pattern; use toast-based flow
  delete pcData[pcId];
  showToast('Listing berhasil dihapus');
  renderSellerListingsList();
  renderSellerDashboard();
}

/* ============ FORM TAMBAH/EDIT LISTING ============ */
let currentListingPhotoData = null;
let currentEditingListingId = null;
let currentPhotoUploadMode = 'file';
let currentSelectedKondisi = null;

function openListingForm(pcId) {
  currentEditingListingId = pcId;
  currentListingPhotoData = null;
  currentSelectedKondisi = null;
  currentPhotoUploadMode = 'file';

  document.getElementById('listing-form-title').textContent = pcId ? 'Edit Listing PC' : 'Tambah Listing PC';
  document.getElementById('btn-delete-listing').style.display = pcId ? 'block' : 'none';

  // reset form
  document.getElementById('listing-grup').value = '';
  document.getElementById('listing-member').value = '';
  document.getElementById('listing-album').value = '';
  document.getElementById('listing-versi').value = '';
  document.getElementById('listing-harga').value = '';
  document.getElementById('listing-photo-url').value = '';
  document.getElementById('vc-depan').checked = false;
  document.getElementById('vc-belakang').checked = false;
  document.getElementById('vc-watermark').checked = false;
  document.querySelectorAll('.kondisi-chip').forEach(c => { c.classList.remove('selected'); c.style.background = 'white'; c.style.color = '#666'; c.style.borderColor = 'var(--border)'; });
  document.getElementById('listing-photo-error').textContent = '';

  const photoBox = document.getElementById('photo-upload-box');
  photoBox.classList.remove('has-image');
  photoBox.style.backgroundImage = '';
  document.getElementById('photo-upload-box-icon').style.display = 'block';
  document.getElementById('photo-upload-box-text').style.display = 'block';
  document.getElementById('photo-upload-box-text').textContent = 'Tap untuk pilih foto dari perangkat';
  document.getElementById('photo-url-preview-box').style.display = 'none';

  setPhotoUploadMode('file', document.querySelector('.photo-upload-tab'));
  updateVideoCondiProgress();

  if (pcId && pcData[pcId]) {
    const d = pcData[pcId];
    document.getElementById('listing-grup').value = d.table.Grup || d.group || '';
    document.getElementById('listing-member').value = d.table.Member || '';
    document.getElementById('listing-album').value = d.table.Album || '';
    document.getElementById('listing-versi').value = d.table.Versi || '';
    document.getElementById('listing-harga').value = d.priceNum || '';
    currentListingPhotoData = d.image || null;
    if (d.image) {
      photoBox.style.backgroundImage = `url('${d.image}')`;
      photoBox.classList.add('has-image');
    }
    const kondisiChip = document.querySelector(`.kondisi-chip[data-val="${d.kondisi}"]`);
    if (kondisiChip) selectKondisi(kondisiChip);

    // Listing yang sudah pernah disimpan dengan sukses berarti video condi-nya
    // sudah pernah diverifikasi sebelumnya, jadi checklist otomatis tercentang
    // (tidak perlu rekam ulang video tiap kali edit harga/detail lain).
    if (d.__videoCondiVerified) {
      document.getElementById('vc-depan').checked = true;
      document.getElementById('vc-belakang').checked = true;
      document.getElementById('vc-watermark').checked = true;
      updateVideoCondiProgress();
    }
  }

  showScreen('layar-listing-form');
}

function setPhotoUploadMode(mode, btn) {
  currentPhotoUploadMode = mode;
  document.querySelectorAll('.photo-upload-tab').forEach(t => t.classList.remove('active'));
  if (btn) btn.classList.add('active');
  document.getElementById('photo-upload-file-panel').style.display = mode === 'file' ? 'block' : 'none';
  document.getElementById('photo-upload-url-panel').style.display = mode === 'url' ? 'block' : 'none';
}

function handlePhotoFileUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  if (!file.type.startsWith('image/')) {
    document.getElementById('listing-photo-error').textContent = 'File harus berupa gambar (JPG, PNG, dll.)';
    return;
  }

  const reader = new FileReader();
  reader.onload = function(e) {
    currentListingPhotoData = e.target.result;
    const box = document.getElementById('photo-upload-box');
    box.style.backgroundImage = `url('${e.target.result}')`;
    box.classList.add('has-image');
    document.getElementById('listing-photo-error').textContent = '';
  };
  reader.readAsDataURL(file);
}

function handlePhotoUrlInput() {
  const url = document.getElementById('listing-photo-url').value.trim();
  const previewBox = document.getElementById('photo-url-preview-box');
  const previewImg = document.getElementById('photo-url-preview-img');

  if (!url) {
    previewBox.style.display = 'none';
    currentListingPhotoData = null;
    return;
  }

  previewImg.onerror = function() {
    document.getElementById('listing-photo-error').textContent = 'URL gambar tidak valid atau tidak bisa dimuat';
    previewBox.style.display = 'none';
    currentListingPhotoData = null;
  };
  previewImg.onload = function() {
    document.getElementById('listing-photo-error').textContent = '';
    currentListingPhotoData = url;
  };
  previewImg.src = url;
  previewBox.style.display = 'block';
}

function selectKondisi(btn) {
  document.querySelectorAll('.kondisi-chip').forEach(c => {
    c.classList.remove('selected');
    c.style.background = 'white';
    c.style.color = '#666';
    c.style.borderColor = 'var(--border)';
  });
  btn.classList.add('selected');
  const color = btn.dataset.color;
  btn.style.background = color;
  btn.style.color = 'white';
  btn.style.borderColor = color;
  currentSelectedKondisi = { val: btn.dataset.val, color: color, label: btn.textContent };
}

function updateVideoCondiProgress() {
  const checks = [
    document.getElementById('vc-depan').checked,
    document.getElementById('vc-belakang').checked,
    document.getElementById('vc-watermark').checked
  ];
  const doneCount = checks.filter(Boolean).length;
  const pct = Math.round((doneCount / 3) * 100);
  document.getElementById('vc-progress-fill').style.width = pct + '%';
  document.getElementById('vc-progress-label').textContent = `${doneCount} dari 3 langkah selesai`;
}

function saveListing() {
  const grup = document.getElementById('listing-grup').value.trim();
  const member = document.getElementById('listing-member').value.trim();
  const album = document.getElementById('listing-album').value.trim();
  const versi = document.getElementById('listing-versi').value;
  const harga = parseInt(document.getElementById('listing-harga').value);

  if (!grup || !member || !album || !versi) {
    showToast('Lengkapi dulu Grup, Member, Album, dan Versi Benefit ya');
    return;
  }
  if (!currentSelectedKondisi) {
    showToast('Pilih kondisi photocard terlebih dahulu');
    return;
  }
  if (!harga || harga <= 0) {
    showToast('Masukkan harga yang valid');
    return;
  }
  if (!currentListingPhotoData) {
    showToast('Tambahkan foto photocard terlebih dahulu (upload file atau URL)');
    return;
  }

  const vcDone = document.getElementById('vc-depan').checked && document.getElementById('vc-belakang').checked && document.getElementById('vc-watermark').checked;
  if (!vcDone) {
    showToast('Lengkapi checklist Video Condi Watermark sebelum menyimpan listing');
    return;
  }

  const mySellerUsername = getMySellerUsername();
  const id = currentEditingListingId || ('seller_listing_' + (++sellerListingIdCounter));

  const listingObj = {
    id: id,
    group: grup,
    category: `${grup} • ${album}`,
    name: `${member} — ${versi}`,
    price: formatRupiah(harga),
    priceNum: harga,
    kondisi: currentSelectedKondisi.val,
    kondisiColor: currentSelectedKondisi.color,
    seller: mySellerUsername,
    sellerName: currentUser.name,
    sellerAvatar: currentUser.name.split(' ').map(w => w[0]).slice(0,2).join('').toUpperCase(),
    sellerLevel: 'Basic',
    sellerRating: 5.0,
    sellerTransaksi: 0,
    watermark: `${mySellerUsername} • ${new Date().toLocaleDateString('id-ID')} • #KC-${id.toString().slice(-5)}`,
    table: { Grup: grup, Member: member, Album: album, Versi: versi, Kondisi: currentSelectedKondisi.label },
    thumbClass: 'grad-jimin',
    image: currentListingPhotoData && currentListingPhotoData.startsWith('http') ? currentListingPhotoData : (currentListingPhotoData && currentListingPhotoData.startsWith('data:') ? currentListingPhotoData : null),
    priceHistory: [50, 60, 55, 70, 65, 75, 68],
    reviews: (currentEditingListingId && pcData[currentEditingListingId]) ? pcData[currentEditingListingId].reviews : [],
    __ownedByCurrentUser: true,
    __videoCondiVerified: true
  };

  pcData[id] = listingObj;

  showToast(currentEditingListingId ? 'Listing berhasil diperbarui ✓' : 'Listing baru berhasil ditambahkan 🎉');
  showScreen('layar-seller-listings');
  renderSellerListingsList();
  renderSellerDashboard();
}

function deleteListingConfirm() {
  if (!currentEditingListingId) return;
  delete pcData[currentEditingListingId];
  showToast('Listing berhasil dihapus');
  showScreen('layar-seller-listings');
  renderSellerListingsList();
  renderSellerDashboard();
}

/* =======================================================
   FINAL POLISH — Edit Profil, KYC, Rekening Bank, Hiatus,
   Notif Settings, FAQ — mengganti menu yang tadinya toast-only
   ======================================================= */

/* ============ EDIT PROFIL ============ */
let editProfilePhotoData = null;

const originalShowScreenBeforePolish = showScreen;
showScreen = function(id) {
  if (id === 'layar-edit-profil') prefillEditProfil();
  if (id === 'layar-kyc') prefillKycScreen();
  if (id === 'layar-rekening') renderRekeningList();
  if (id === 'layar-hiatus') prefillHiatusScreen();
  originalShowScreenBeforePolish(id);
};

function prefillEditProfil() {
  if (!currentUser) return;
  const initials = currentUser.name.split(' ').map(w => w[0]).slice(0,2).join('').toUpperCase();
  const avatarEl = document.getElementById('edit-profil-avatar-preview');
  if (editProfilePhotoData) {
    avatarEl.style.backgroundImage = `url('${editProfilePhotoData}')`;
    avatarEl.style.backgroundSize = 'cover';
    avatarEl.textContent = '';
  } else {
    avatarEl.style.backgroundImage = '';
    avatarEl.textContent = initials;
  }
  document.getElementById('edit-profil-name').value = currentUser.name;
  document.getElementById('edit-profil-email').value = currentUser.email;
  document.getElementById('edit-profil-phone').value = currentUser.phone || '';
  document.getElementById('edit-profil-bio').value = currentUser.bio || '';
}

function handleProfilePhotoUpload(event) {
  const file = event.target.files[0];
  if (!file || !file.type.startsWith('image/')) {
    showToast('Pilih file gambar yang valid');
    return;
  }
  const reader = new FileReader();
  reader.onload = function(e) {
    editProfilePhotoData = e.target.result;
    const avatarEl = document.getElementById('edit-profil-avatar-preview');
    avatarEl.style.backgroundImage = `url('${e.target.result}')`;
    avatarEl.style.backgroundSize = 'cover';
    avatarEl.textContent = '';
  };
  reader.readAsDataURL(file);
}

function saveProfileEdit() {
  const name = document.getElementById('edit-profil-name').value.trim();
  const phone = document.getElementById('edit-profil-phone').value.trim();
  const bio = document.getElementById('edit-profil-bio').value.trim();

  if (!name) {
    showToast('Nama tidak boleh kosong');
    return;
  }

  currentUser.name = name;
  currentUser.phone = phone;
  currentUser.bio = bio;
  if (editProfilePhotoData) currentUser.photo = editProfilePhotoData;

  if (registeredUsers[currentUser.email]) {
    registeredUsers[currentUser.email].name = name;
    registeredUsers[currentUser.email].phone = phone;
    registeredUsers[currentUser.email].bio = bio;
    if (editProfilePhotoData) registeredUsers[currentUser.email].photo = editProfilePhotoData;
  }

  applyUserProfileUI();
  showToast('Profil berhasil diperbarui ✓');
  showScreen('layar-profil');
}

/* ============ KYC ============ */
let kycPhotoData = { ktp: null, selfie: null };

function prefillKycScreen() {
  const banner = document.getElementById('kyc-status-banner');
  const icon = document.getElementById('kyc-status-icon');
  const title = document.getElementById('kyc-status-title');
  const desc = document.getElementById('kyc-status-desc');
  const formSection = document.getElementById('kyc-form-section');
  const pendingSection = document.getElementById('kyc-pending-section');

  const status = currentUser && currentUser.kycStatus;

  if (status === 'pending') {
    banner.classList.remove('verified');
    icon.textContent = '⏳';
    title.textContent = 'Menunggu Verifikasi';
    desc.textContent = 'Datamu sedang diproses tim K-Kolekt';
    formSection.style.display = 'none';
    pendingSection.style.display = 'block';
  } else if (status === 'verified') {
    banner.classList.add('verified');
    icon.textContent = '✅';
    title.textContent = 'Terverifikasi';
    desc.textContent = 'Identitasmu sudah terverifikasi penuh';
    formSection.style.display = 'none';
    pendingSection.style.display = 'none';
  } else {
    banner.classList.remove('verified');
    icon.textContent = '⚠️';
    title.textContent = 'Belum Terverifikasi';
    desc.textContent = 'Lengkapi verifikasi untuk membuka limit transaksi lebih tinggi';
    formSection.style.display = 'block';
    pendingSection.style.display = 'none';
  }
}

function handleKycFileUpload(event, type) {
  const file = event.target.files[0];
  if (!file || !file.type.startsWith('image/')) {
    showToast('Pilih file gambar yang valid');
    return;
  }
  const reader = new FileReader();
  reader.onload = function(e) {
    kycPhotoData[type] = e.target.result;
    const boxId = type === 'ktp' ? 'kyc-ktp-upload-box' : 'kyc-selfie-upload-box';
    const box = document.getElementById(boxId);
    box.style.backgroundImage = `url('${e.target.result}')`;
    box.classList.add('has-image');
    showToast((type === 'ktp' ? 'Foto KTP' : 'Foto selfie') + ' berhasil diunggah');
  };
  reader.readAsDataURL(file);
}

function submitKyc() {
  const nik = document.getElementById('kyc-nik').value.trim();
  const name = document.getElementById('kyc-name-ktp').value.trim();

  if (nik.length !== 16) {
    showToast('NIK harus 16 digit');
    return;
  }
  if (!name) {
    showToast('Isi nama sesuai KTP');
    return;
  }
  if (!kycPhotoData.ktp || !kycPhotoData.selfie) {
    showToast('Upload foto KTP dan selfie terlebih dahulu');
    return;
  }

  currentUser.kycStatus = 'pending';
  showToast('Verifikasi berhasil dikirim, sedang diproses');
  prefillKycScreen();
}

/* ============ REKENING BANK ============ */
let userBankAccounts = [];

const bankIconColors = {
  'Bank BCA': '#003D79', 'Bank Mandiri': '#003A70', 'Bank BNI': '#FF6600',
  'Bank BRI': '#00529C', 'Bank Permata': '#00833E'
};
const bankIconShort = {
  'Bank BCA': 'BCA', 'Bank Mandiri': 'M', 'Bank BNI': 'BNI', 'Bank BRI': 'BRI', 'Bank Permata': 'P'
};

function renderRekeningList() {
  const listEl = document.getElementById('rekening-list');
  const emptyEl = document.getElementById('rekening-empty');

  if (userBankAccounts.length === 0) {
    listEl.innerHTML = '';
    emptyEl.style.display = 'block';
    return;
  }
  emptyEl.style.display = 'none';

  listEl.innerHTML = userBankAccounts.map((acc, idx) => `
    <div class="rekening-card">
      <div class="rekening-bank-icon" style="background:${bankIconColors[acc.bank] || '#666'}">${bankIconShort[acc.bank] || acc.bank.substring(0,2)}</div>
      <div class="rekening-info">
        <div class="rekening-bank-name">${acc.bank}</div>
        <div class="rekening-number">${maskAccountNumber(acc.number)}</div>
        <div class="rekening-owner">a.n. ${acc.owner}</div>
      </div>
      <button class="rekening-delete-btn" onclick="deleteRekening(${idx})">🗑️</button>
    </div>
  `).join('');
}

function maskAccountNumber(num) {
  if (num.length <= 4) return num;
  return num.slice(0, 4) + '••••' + num.slice(-2);
}

function saveRekening() {
  const bank = document.getElementById('add-rekening-bank').value;
  const number = document.getElementById('add-rekening-number').value.trim();
  const owner = document.getElementById('add-rekening-name').value.trim();

  if (!bank || !number || !owner) {
    showToast('Lengkapi semua data rekening terlebih dahulu');
    return;
  }
  if (number.length < 6) {
    showToast('Nomor rekening tidak valid');
    return;
  }

  userBankAccounts.push({ bank, number, owner });
  showToast('Rekening berhasil ditambahkan ✓');

  document.getElementById('add-rekening-bank').value = '';
  document.getElementById('add-rekening-number').value = '';
  document.getElementById('add-rekening-name').value = '';

  showScreen('layar-rekening');
}

function deleteRekening(idx) {
  userBankAccounts.splice(idx, 1);
  showToast('Rekening dihapus');
  renderRekeningList();
}

/* ============ STATUS HIATUS ============ */
let currentHiatusStatus = 'aktif';
let selectedHiatusStatus = 'aktif';

const hiatusLabels = {
  aktif: { dot: '🟢', title: 'Status Saat Ini: Aktif', desc: 'Listing kamu tayang normal dan bisa menerima order baru' },
  slow: { dot: '🟡', title: 'Status Saat Ini: Slow Response', desc: 'Listing tayang dengan label peringatan, masih bisa dipesan' },
  hiatus: { dot: '🔴', title: 'Status Saat Ini: Hiatus', desc: 'Semua listing disembunyikan, tidak menerima order baru' }
};

function prefillHiatusScreen() {
  selectedHiatusStatus = currentHiatusStatus;
  updateHiatusBanner();
  document.querySelectorAll('.hiatus-option-card').forEach(c => {
    c.classList.toggle('selected', c.dataset.status === currentHiatusStatus);
  });
}

function updateHiatusBanner() {
  const info = hiatusLabels[currentHiatusStatus];
  document.getElementById('hiatus-current-dot').textContent = info.dot;
  document.getElementById('hiatus-current-title').textContent = info.title;
  document.getElementById('hiatus-current-desc').textContent = info.desc;
}

function selectHiatusOption(status, el) {
  selectedHiatusStatus = status;
  document.querySelectorAll('.hiatus-option-card').forEach(c => c.classList.remove('selected'));
  el.classList.add('selected');
}

function saveHiatusStatus() {
  currentHiatusStatus = selectedHiatusStatus;
  updateHiatusBanner();
  const label = { aktif: 'Aktif', slow: 'Slow Response', hiatus: 'Hiatus' }[currentHiatusStatus];
  showToast(`Status toko berhasil diubah ke "${label}"`);
  showScreen('layar-settings');
}

/* ============ FAQ ============ */
function toggleFaq(btn) {
  const answer = btn.nextElementSibling;
  const icon = btn.querySelector('.accordion-icon');
  const isOpen = answer.classList.contains('open');

  document.querySelectorAll('.faq-answer.open').forEach(a => a.classList.remove('open'));
  document.querySelectorAll('.faq-question .accordion-icon.open').forEach(i => i.classList.remove('open'));

  if (!isOpen) {
    answer.classList.add('open');
    icon.classList.add('open');
  }
}

/* ============ VIDEO CONDI MODAL ============ */
function openVideoCondiModal(pcId) {
  const d = pcData[pcId];
  if (!d) return;
  document.getElementById('video-modal-pc-name').textContent = d.name + ' — ' + d.seller;
  document.getElementById('video-modal-watermark').textContent = d.watermark;
  document.getElementById('video-condi-modal').classList.add('show');
}

function closeVideoCondiModal() {
  document.getElementById('video-condi-modal').classList.remove('show');
}

/* ============ RIWAYAT TRANSAKSI ============ */
let transactionHistory = [
  { type: 'beli', pcId: 'jimin', date: '9 Jun 2026', status: 'Selesai', price: 145000 },
  { type: 'beli', pcId: 'mingyu', date: '2 Jun 2026', status: 'Selesai', price: 175000 },
  { type: 'wtt', pcId: 'karina', date: '28 Mei 2026', status: 'Selesai', price: 0, partner: '@aespa.fan.id' }
];

let currentRiwayatFilter = 'semua';

function filterRiwayat(filter, btn) {
  currentRiwayatFilter = filter;
  document.querySelectorAll('.riwayat-filter-row .chip').forEach(c => c.classList.remove('active'));
  btn.classList.add('active');
  renderRiwayatList();
}

function renderRiwayatList() {
  const filtered = currentRiwayatFilter === 'semua'
    ? transactionHistory
    : transactionHistory.filter(t => t.type === currentRiwayatFilter);

  const listEl = document.getElementById('riwayat-list');
  const emptyEl = document.getElementById('riwayat-empty');

  if (filtered.length === 0) {
    listEl.innerHTML = '';
    emptyEl.style.display = 'flex';
    return;
  }
  emptyEl.style.display = 'none';

  listEl.innerHTML = filtered.map(t => {
    const d = pcData[t.pcId];
    if (!d) return '';
    const bg = d.image ? `style="background-image:url('${d.image}')"` : '';
    const cls = d.image ? '' : d.thumbClass;
    const priceLabel = t.type === 'wtt' ? `Tukar dengan ${t.partner}` : formatRupiah(t.price);
    return `
      <div class="riwayat-card" onclick="openDetail('${t.pcId}')">
        <div class="riwayat-thumb ${cls}" ${bg}></div>
        <div class="riwayat-info">
          <div class="riwayat-name">${d.name}</div>
          <div class="riwayat-meta">${t.date} • ${t.status}</div>
          <div class="riwayat-price">${priceLabel}</div>
        </div>
        <span class="riwayat-type-badge">${t.type === 'wtt' ? 'WTT' : 'Beli'}</span>
      </div>
    `;
  }).join('');
}

const originalShowScreenFinal = showScreen;
showScreen = function(id) {
  originalShowScreenFinal(id);
  if (id === 'layar-riwayat') {
    currentRiwayatFilter = 'semua';
    const allChip = document.querySelector('.riwayat-filter-row .chip[data-filter="semua"]');
    if (allChip) filterRiwayat('semua', allChip);
  }
};
