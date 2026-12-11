import { useEffect, useState } from 'react';
import { Loader2, CheckCircle2 } from 'lucide-react';
import { api } from '../../lib/api.js';
import FieldInput from './FieldInput.jsx';

export default function SettingsForm({ schema, onAuthError }) {
  const [v, setV] = useState(null);
  const [state, setState] = useState({ busy: false, err: '', ok: false });
  useEffect(() => { api.get('/api/admin/settings').then(setV).catch((e) => { setState({ err: e.message }); onAuthError(e); }); }, []);
  if (!v) return <p className="adm-muted">{state.err || 'Loading…'}</p>;
  const groups = {};
  for (const [k, f] of Object.entries(schema.settingsFields)) (groups[f.group] ||= []).push([k, f]);
  const save = async (e) => {
    e.preventDefault(); setState({ busy: true });
    try { await api.put('/api/admin/settings', v); setState({ ok: true }); setTimeout(() => setState({}), 2500); } catch (e2) { setState({ err: e2.message }); }
  };
  return (
    <form onSubmit={save}>
      <div className="adm-pagehead"><div><h1 className="adm-h1">Site settings</h1><p className="adm-muted">Contact numbers, WhatsApp, address, social links and search engine text.</p></div>
        <button className="adm-btn adm-btn--primary" disabled={state.busy}>{state.busy ? <Loader2 className="spin" size={16} /> : state.ok ? <><CheckCircle2 size={16} /> Saved</> : 'Save changes'}</button></div>
      {state.err && <p className="adm-err">{state.err}</p>}
      {Object.entries(groups).map(([g, fields]) => (
        <div key={g} className="adm-card"><h2>{g}</h2><div className="adm-form">{fields.map(([k, f]) => <FieldInput key={k} name={k} field={f} value={v[k]} onChange={(n, val) => setV((x) => ({ ...x, [n]: val }))} />)}</div></div>
      ))}
      <p className="adm-muted">Email delivery (Gmail app password and receiving addresses) is configured in <code>server/.env</code> for security, not here.</p>
    </form>
  );
}
