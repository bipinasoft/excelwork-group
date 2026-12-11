import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { api } from '../../lib/api.js';
import '../../styles/admin.css';

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true);
    try { const r = await api.post('/api/auth/login', { email, password }); onLogin(r.user); }
    catch (e2) { setErr(e2.message); } finally { setBusy(false); }
  };
  return (
    <div className="adm-login">
      <form onSubmit={submit} className="adm-login__card">
        <img src="/brand/mark-a-konark-sun.svg" alt="" width="64" />
        <h1>Excelwork Admin</h1>
        <p>Sign in to manage the website.</p>
        <label>Email<input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label>Password<input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        {err && <p className="adm-err" role="alert">{err}</p>}
        <button className="adm-btn adm-btn--primary" disabled={busy}>{busy ? <Loader2 className="spin" size={18} /> : 'Sign in'}</button>
      </form>
    </div>
  );
}
