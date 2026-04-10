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
        if (res.ok) {
          const user = await res.json();
          currentUser = user;
          return user;
        }
      } catch (e) {
        // fall through to localStorage fallback
      }
      // localStorage fallback
      try {
        const id = parseInt(localStorage.getItem('localCurrentUserId'));
        if (!id) return null;
        const users = JSON.parse(localStorage.getItem('localUsers') || '[]');
        const user = users.find(u => u.id === id);
        if (!user) return null;
        currentUser = { id: user.id, email: user.email, displayName: user.displayName };
        return currentUser;
      } catch (e) {
        return null;
      }
    },
    getCurrentUser: () => currentUser
  };
})();

// Basic DOM wiring for login/signup UI
document.addEventListener('DOMContentLoaded', () => {
  const authBar = document.getElementById('auth-bar');
  const loginBtn = document.getElementById('login-btn');
  const signupBtn = document.getElementById('signup-btn');
  const accountBtn = document.getElementById('account-btn');
  const loginModal = document.getElementById('login-modal');
  const signupModal = document.getElementById('signup-modal');
  const accountModal = document.getElementById('account-modal');
  const loginFormModal = document.getElementById('login-form-modal');
  const signupFormModal = document.getElementById('signup-form-modal');
  const accountForm = document.getElementById('account-form');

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
      if (loginBtn) loginBtn.classList.add('hidden');
      if (signupBtn) signupBtn.classList.add('hidden');
      if (accountBtn) accountBtn.classList.remove('hidden');
    } else {
      if (loginBtn) loginBtn.classList.remove('hidden');
      if (signupBtn) signupBtn.classList.remove('hidden');
      if (accountBtn) accountBtn.classList.add('hidden');
      authBar.innerHTML = '';
    }
  }

  // Open auth modal
  // Open login modal
  if (loginBtn) loginBtn.addEventListener('click', () => loginModal && loginModal.classList.remove('hidden'));
  if (signupBtn) signupBtn.addEventListener('click', () => signupModal && signupModal.classList.remove('hidden'));
  if (accountBtn) accountBtn.addEventListener('click', async () => {
    // populate account fields
    const user = await Auth.me();
    if (user) {
      const disp = document.getElementById('account-displayName');
      if (disp) disp.value = user.displayName || '';
      accountModal && accountModal.classList.remove('hidden');
    }
  });

  // Close buttons (delegated via data-close attr)
  document.addEventListener('click', (e) => {
    const target = e.target;
    if (target && target.getAttribute && target.getAttribute('data-close')) {
      const id = target.getAttribute('data-close');
      const el = document.getElementById(id);
      if (el) el.classList.add('hidden');
    }
  });

  if (signupFormModal) signupFormModal.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = signupFormModal.querySelector('#signup-modal-email').value.trim();
    const displayName = signupFormModal.querySelector('#signup-modal-name').value.trim();
    const password = signupFormModal.querySelector('#signup-modal-password').value;
    try {
      await Auth.signup(email, password, displayName);
      await refresh();
      signupModal && signupModal.classList.add('hidden');
    } catch (err) {
      alert(err && err.error ? err.error : 'Signup failed');
    }
  });

  if (loginFormModal) loginFormModal.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = loginFormModal.querySelector('#login-modal-email').value.trim();
    const password = loginFormModal.querySelector('#login-modal-password').value;
    try {
      await Auth.login(email, password);
      await refresh();
      loginModal && loginModal.classList.add('hidden');
    } catch (err) {
      alert(err && err.error ? err.error : 'Login failed');
    }
  });

  if (accountForm) accountForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const displayName = document.getElementById('account-displayName').value.trim();
    const password = document.getElementById('account-password').value;
    try {
      // Try server update first
      const res = await fetch('/api/update-profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ displayName, password })
      });
      if (res.ok) {
        const user = await res.json();
        currentUser = user;
        await refresh();
        accountModal && accountModal.classList.add('hidden');
        return;
      }
      // otherwise fallback
      throw new Error('server update failed');
    } catch (err) {
      // localStorage fallback update
      const users = JSON.parse(localStorage.getItem('localUsers') || '[]');
      const id = parseInt(localStorage.getItem('localCurrentUserId'));
      const idx = users.findIndex(u => u.id === id);
      if (idx !== -1) {
        users[idx].displayName = displayName;
        if (password) users[idx].password = password;
        localStorage.setItem('localUsers', JSON.stringify(users));
        currentUser = { id: users[idx].id, email: users[idx].email, displayName: users[idx].displayName };
        await refresh();
        accountModal && accountModal.classList.add('hidden');
        return;
      }
      alert('Failed to update account');
    }
  });

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  refresh();
});

cd 'd:\P_1\BOOKLOG\TEST_2'
npm install
npm start
