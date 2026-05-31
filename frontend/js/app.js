// ── API Base ──────────────────────────────────
const API = 'http://localhost:3000/api';

// ── Auth helpers ──────────────────────────────
const Auth = {
  getToken:   () => localStorage.getItem('sw_token'),
  getUser:    () => JSON.parse(localStorage.getItem('sw_user') || 'null'),
  isLoggedIn: () => !!localStorage.getItem('sw_token'),
  save(token, user) {
    localStorage.setItem('sw_token', token);
    localStorage.setItem('sw_user', JSON.stringify(user));
  },
  logout() {
    localStorage.removeItem('sw_token');
    localStorage.removeItem('sw_user');
    window.location.href = '/login.html';
  }
};

// ── Authenticated fetch ───────────────────────
async function apiFetch(path, opts = {}) {
  const headers = { 'Content-Type': 'application/json', ...opts.headers };
  if (Auth.isLoggedIn()) headers['Authorization'] = 'Bearer ' + Auth.getToken();
  const res = await fetch(API + path, { ...opts, headers });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

// ── Toast notification ────────────────────────
function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const id   = 'toast_' + Date.now();
  const bg   = type === 'success' ? 'bg-success' : type === 'danger' ? 'bg-danger' : 'bg-primary';
  const html = `
    <div id="${id}" class="toast align-items-center text-white ${bg} border-0 mb-2" role="alert">
      <div class="d-flex">
        <div class="toast-body fw-semibold">${message}</div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
      </div>
    </div>`;
  container.insertAdjacentHTML('beforeend', html);
  const el = new bootstrap.Toast(document.getElementById(id), { delay: 3000 });
  el.show();
  document.getElementById(id).addEventListener('hidden.bs.toast', () => {
    document.getElementById(id)?.remove();
  });
}

// ── Update nav cart badge ─────────────────────
async function refreshCartBadge() {
  if (!Auth.isLoggedIn()) return;
  try {
    const items = await apiFetch('/cart');
    const count = items.reduce((s, i) => s + i.qty, 0);
    document.querySelectorAll('.cart-count').forEach(el => {
      el.textContent = count;
      el.style.display = count ? '' : 'none';
    });
  } catch {}
}

// ── Update nav user state ─────────────────────
function updateNavAuth() {
  const user   = Auth.getUser();
  const loggedIn = Auth.isLoggedIn();

  document.querySelectorAll('.nav-auth').forEach(el => {
    el.innerHTML = loggedIn
      ? `<a class="nav-link" href="#">👤 ${user.name}</a>
         <a class="nav-link" href="#" onclick="Auth.logout()">Logout</a>`
      : `<a class="nav-link" href="/login.html">Login / Register</a>`;
  });
}

// ── Star renderer ─────────────────────────────
function renderStars(rating) {
  const full  = Math.floor(rating);
  const half  = rating % 1 >= 0.5 ? 1 : 0;
  const empty = 5 - full - half;
  return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(empty);
}

// ── Format currency ───────────────────────────
const fmt = (n) => '$' + Number(n).toFixed(2);

// ── Run on every page ─────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  updateNavAuth();
  refreshCartBadge();
});
