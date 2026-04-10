# BookLog (Test2) - Signup / Login Demo

This is a small demo of the BookLog UI with a minimal Node/Express backend providing signup/login via cookie sessions.

Getting started (Windows PowerShell):

1. Install dependencies:

```powershell
cd 'd:\P_1\BOOKLOG\TEST_2'
npm install
```

2. Start the server:

```powershell
npm start
```

3. Open http://localhost:3000/BOOKLOG.html in your browser.

Notes:
- This is a demo: the session secret is not secure for production. Do not use this in production.
- User accounts are stored in `data/users.json` with bcrypt-hashed passwords.
- For further improvements, consider using a real database and CSRF protection.
