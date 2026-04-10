// Simple client-side auth helper for BookLog demo
const Auth = (function(){
  let currentUser = null;

  async function request(path, body) {
    // Try contacting the server; if network error occurs, bubble up for fallback
    const res = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(body)
    });
    const data = await res.json();
    if (!res.ok) throw data;
    return data;
  }

  return {
    signup: async function(email, password, displayName) {
      try {
        const user = await request('/api/signup', { email, password, displayName });
        currentUser = user;
        return user;
      } catch (err) {
        // Fallback: localStorage-based demo users (insecure, for demo only)
        const users = JSON.parse(localStorage.getItem('localUsers') || '[]');
        if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
          throw { error: 'User already exists (local)' };
        }
        const user = { id: Date.now(), email, displayName: displayName || '' , password };
        users.push(user);
        localStorage.setItem('localUsers', JSON.stringify(users));
        localStorage.setItem('localCurrentUserId', user.id);
        currentUser = { id: user.id, email: user.email, displayName: user.displayName };
        return currentUser;
      }
    },
    login: async function(email, password) {
      try {
        const user = await request('/api/login', { email, password });
        currentUser = user;
        return user;
      } catch (err) {
        // Fallback to localStorage users
        const users = JSON.parse(localStorage.getItem('localUsers') || '[]');
        const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
        if (!user) throw { error: 'Invalid credentials (local)' };
        localStorage.setItem('localCurrentUserId', user.id);
        currentUser = { id: user.id, email: user.email, displayName: user.displayName };
        return currentUser;
      }
    },
    logout: async function() {
      try {
        await fetch('/api/logout', { method: 'POST', credentials: 'include' });
      } catch (e) {
        // ignore network errors for demo
      }
      localStorage.removeItem('localCurrentUserId');
      currentUser = null;
    },
    me: async function() {
      try {
        const res = await fetch('/api/me', { credentials: 'include' });
        if (!res.ok) return null;
        const user = await res.json();
        currentUser = user;
        return user;
      } catch (e) { return null; }
    },
    getCurrentUser: () => currentUser
  };
})();

// Basic DOM wiring for login/signup UI
document.addEventListener('DOMContentLoaded', () => {
  const authBar = document.getElementById('auth-bar');
  const openAuthBtn = document.getElementById('open-auth-btn');
  const authModal = document.getElementById('auth-modal');
  const authClose = document.getElementById('auth-close');
  const authTabLogin = document.getElementById('auth-tab-login');
  const authTabSignup = document.getElementById('auth-tab-signup');
  const modalLoginForm = document.getElementById('modal-login-form');
  const modalSignupForm = document.getElementById('modal-signup-form');
  const authCancel = document.getElementById('auth-cancel');
  const authCancel2 = document.getElementById('auth-cancel-2');

  async function refresh() {
    const user = await Auth.me();
    if (user) {
      authBar.innerHTML = `
        <span class="auth-welcome">Hi, ${escapeHtml(user.displayName || user.email)}</span>
        <button id="logout-btn" class="btn">Logout</button>
      `;
      const btn = document.getElementById('logout-btn');
      btn.addEventListener('click', async () => {
        await Auth.logout();
        location.reload();
      });
      if (openAuthBtn) openAuthBtn.classList.add('hidden');
    } else {
      if (openAuthBtn) openAuthBtn.classList.remove('hidden');
      authBar.innerHTML = '';
    }
  }

  // Open auth modal
  if (openAuthBtn) {
    openAuthBtn.addEventListener('click', () => {
      if (authModal) authModal.classList.remove('hidden');
      showLogin();
    });
  }

  if (authClose) authClose.addEventListener('click', () => authModal && authModal.classList.add('hidden'));
  if (authCancel) authCancel.addEventListener('click', () => authModal && authModal.classList.add('hidden'));
  if (authCancel2) authCancel2.addEventListener('click', () => authModal && authModal.classList.add('hidden'));

  function showLogin() {
    modalLoginForm.classList.remove('hidden');
    modalSignupForm.classList.add('hidden');
  }

  function showSignup() {
    modalLoginForm.classList.add('hidden');
    modalSignupForm.classList.remove('hidden');
  }

  if (authTabLogin) authTabLogin.addEventListener('click', showLogin);
  if (authTabSignup) authTabSignup.addEventListener('click', showSignup);

  if (modalSignupForm) modalSignupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = modalSignupForm.querySelector('#modal-signup-email').value.trim();
    const displayName = modalSignupForm.querySelector('#modal-signup-name').value.trim();
    const password = modalSignupForm.querySelector('#modal-signup-password').value;
    try {
      await Auth.signup(email, password, displayName);
      await refresh();
      if (authModal) authModal.classList.add('hidden');
    } catch (err) {
      alert(err && err.error ? err.error : 'Signup failed');
    }
  });

  if (modalLoginForm) modalLoginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = modalLoginForm.querySelector('#modal-login-email').value.trim();
    const password = modalLoginForm.querySelector('#modal-login-password').value;
    try {
      await Auth.login(email, password);
      await refresh();
      if (authModal) authModal.classList.add('hidden');
    } catch (err) {
      alert(err && err.error ? err.error : 'Login failed');
    }
  });

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  refresh();
});
