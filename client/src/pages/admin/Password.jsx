import { useState } from 'react';
import { api } from '../../lib/api.js';

export default function Password() {
  const [f, setF] = useState({ current: '', next: '', confirm: '' });
  const [msg, setMsg] = useState({});
  const save = async (e) => {
    e.preventDefault();
    if (f.next !== f.confirm) return setMsg({ err: 'New passwords do not match.' });
    try { await api.post('/api/auth/change-password', { current: f.current, next: f.next }); setMsg({ ok: 'Password changed. Other sessions have been signed out.' }); setF({ current: '', next: '', confirm: '' }); }
    catch (e2) { setMsg({ err: e2.message }); }
  };
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  return (
    <>
      <h1 className="adm-h1">Change password</h1>
      <form className="adm-card adm-narrow" onSubmit={save}>
        <div className="adm-field"><label>Current password</label><input type="password" autoComplete="current-password" required value={f.current} onChange={set('current')} /></div>
        <div className="adm-field"><label>New password (min. 10 characters)</label><input type="password" autoComplete="new-password" minLength={10} required value={f.next} onChange={set('next')} /></div>
        <div className="adm-field"><label>Confirm new password</label><input type="password" autoComplete="new-password" required value={f.confirm} onChange={set('confirm')} /></div>
        {msg.err && <p className="adm-err">{msg.err}</p>}{msg.ok && <p className="adm-ok">{msg.ok}</p>}
        <button className="adm-btn adm-btn--primary">Update password</button>
      </form>
    </>
  );
}
