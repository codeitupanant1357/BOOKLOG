// Simple client-side auth helper for BookLog demo
const Auth = (function(){
  let currentUser = null;

  async function request(path, body) {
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
      const user = await request('/api/signup', { email, password, displayName });
      currentUser = user;
      return user;
    },
    login: async function(email, password) {
      const user = await request('/api/login', { email, password });
      currentUser = user;
      return user;
    },
    logout: async function() {
      await fetch('/api/logout', { method: 'POST', credentials: 'include' });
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
  const authForms = document.getElementById('auth-forms');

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
      if (authForms) authForms.classList.add('hidden');
    } else {
      if (authForms) authForms.classList.remove('hidden');
      authBar.innerHTML = '';
    }
  }

  if (authForms) {
    const signupForm = document.getElementById('signup-form');
    const loginForm = document.getElementById('login-form');

    if (signupForm) signupForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = signupForm.querySelector('#signup-email').value.trim();
      const displayName = signupForm.querySelector('#signup-name').value.trim();
      const password = signupForm.querySelector('#signup-password').value;
      try {
        await Auth.signup(email, password, displayName);
        await refresh();
      } catch (err) {
        alert(err && err.error ? err.error : 'Signup failed');
      }
    });

    if (loginForm) loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = loginForm.querySelector('#login-email').value.trim();
      const password = loginForm.querySelector('#login-password').value;
      try {
        await Auth.login(email, password);
        await refresh();
      } catch (err) {
        alert(err && err.error ? err.error : 'Login failed');
      }
    });
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  refresh();
});
