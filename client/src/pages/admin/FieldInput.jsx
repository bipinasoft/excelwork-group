import { useRef, useState } from 'react';
import { Upload, Loader2, X } from 'lucide-react';
import { api } from '../../lib/api.js';

function MediaInput({ id, value, onChange }) {
  const ref = useRef();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const isVideo = /\.(mp4|webm)(\?|$)/i.test(value || '');
  const pick = async (e) => {
    const f = e.target.files?.[0]; if (!f) return;
    setBusy(true); setErr('');
    try { const r = await api.upload(f); onChange(r.url); } catch (e2) { setErr(e2.message); } finally { setBusy(false); e.target.value = ''; }
  };
  return (
    <div className="adm-media">
      {value ? (
        <div className="adm-media__preview">
          {isVideo ? <video src={value} muted controls preload="metadata" /> : <img src={value} alt="" />}
          <button type="button" className="adm-media__clear" aria-label="Remove" onClick={() => onChange('')}><X size={14} /></button>
        </div>
      ) : <div className="adm-media__empty">No file</div>}
      <div className="adm-media__ctrl">
        <button type="button" className="adm-btn" onClick={() => ref.current.click()} disabled={busy}>{busy ? <Loader2 className="spin" size={16} /> : <Upload size={16} />} Upload</button>
        <input ref={ref} type="file" hidden accept="image/*,video/mp4,video/webm" onChange={pick} />
        <input id={id} type="text" placeholder="…or paste an https:// link" value={value || ''} onChange={(e) => onChange(e.target.value)} />
        {err && <p className="adm-err">{err}</p>}
      </div>
    </div>
  );
}

export default function FieldInput({ name, field, value, onChange }) {
  const id = `f-${name}`;
  const set = (v) => onChange(name, v);
  let input;
  switch (field.type) {
    case 'textarea': input = <textarea id={id} rows={name === 'body' ? 7 : 3} maxLength={field.max} value={value ?? ''} onChange={(e) => set(e.target.value)} />; break;
    case 'number': input = <input id={id} type="number" value={value ?? ''} onChange={(e) => set(e.target.value === '' ? '' : Number(e.target.value))} />; break;
    case 'bool': return <label className="adm-check"><input type="checkbox" checked={!!value} onChange={(e) => set(e.target.checked ? 1 : 0)} /> {field.label}</label>;
    case 'select': input = <select id={id} value={value ?? ''} onChange={(e) => set(e.target.value)}>{!field.required && <option value="">-</option>}{field.options.map((o) => <option key={o} value={o}>{o}</option>)}</select>; break;
    case 'media': input = <MediaInput id={id} value={value} onChange={set} />; break;
    default: input = <input id={id} type={field.type === 'url' ? 'url' : 'text'} maxLength={field.max} value={value ?? ''} onChange={(e) => set(e.target.value)} />;
  }
  return <div className={`adm-field ${field.type === 'media' || field.type === 'textarea' ? 'adm-field--full' : ''}`}><label htmlFor={id}>{field.label}{field.required && ' *'}</label>{input}</div>;
}
