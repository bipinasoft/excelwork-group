import { useEffect, useState, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { Plus, Pencil, Trash2, Eye, EyeOff, Loader2, X } from 'lucide-react';
import { api } from '../../lib/api.js';
import FieldInput from './FieldInput.jsx';

const isMediaUrl = (v) => typeof v === 'string' && (v.startsWith('/uploads/') || v.startsWith('https://'));

export default function ResourceManager({ schema, onAuthError }) {
  const { resource } = useParams();
  const def = schema.resources[resource];
  const [rows, setRows] = useState(null);
  const [err, setErr] = useState('');
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formErr, setFormErr] = useState('');
  const [pageFilter, setPageFilter] = useState('');

  const load = () => { setErr(''); api.get(`/api/admin/${resource}`).then(setRows).catch((e) => { setErr(e.message); onAuthError(e); }); };
  useEffect(() => { setRows(null); setEditing(null); setPageFilter(''); load(); }, [resource]);

  const mediaKey = useMemo(() => def && Object.entries(def.fields).find(([, f]) => f.type === 'media')?.[0], [def]);
  const hasPage = def && def.fields.page;
  const shown = rows && (pageFilter ? rows.filter((r) => r.page === pageFilter) : rows);

  if (!def) return <p className="adm-err">Unknown section.</p>;
  const blank = () => Object.fromEntries(Object.entries(def.fields).map(([k, f]) => [k, f.default ?? '']));
  const save = async (e) => {
    e.preventDefault(); setSaving(true); setFormErr('');
    const body = { ...editing }; delete body.id; delete body.created_at; delete body.updated_at;
    for (const [k, f] of Object.entries(def.fields)) if (f.type === 'number' && body[k] === '') body[k] = 0;
    try {
      if (editing.id) await api.put(`/api/admin/${resource}/${editing.id}`, body);
      else await api.post(`/api/admin/${resource}`, body);
      setEditing(null); load();
    } catch (e2) { setFormErr(e2.message); onAuthError(e2); } finally { setSaving(false); }
  };
  const toggle = async (r) => { try { await api.put(`/api/admin/${resource}/${r.id}`, { active: r.active ? 0 : 1 }); load(); } catch (e) { setErr(e.message); } };
  const remove = async (r) => {
    if (!window.confirm('Delete this item permanently? This cannot be undone.')) return;
    try { await api.del(`/api/admin/${resource}/${r.id}`); load(); } catch (e) { setErr(e.message); }
  };

  return (
    <>
      <div className="adm-pagehead">
        <div><h1 className="adm-h1">{def.label}</h1>{def.help && <p className="adm-muted">{def.help}</p>}</div>
        {resource !== 'blocks' && <button className="adm-btn adm-btn--primary" onClick={() => { setFormErr(''); setEditing(blank()); }}><Plus size={18} /> Add new</button>}
      </div>
      {hasPage && hasPage.options && (
        <div className="adm-filters">
          <button className={!pageFilter ? 'is-active' : ''} onClick={() => setPageFilter('')}>All</button>
          {hasPage.options.map((p) => <button key={p} className={pageFilter === p ? 'is-active' : ''} onClick={() => setPageFilter(p)}>{p}</button>)}
        </div>
      )}
      {err && <p className="adm-err">{err}</p>}
      {!rows ? <p className="adm-muted">Loading…</p> : shown.length === 0 ? (
        <div className="adm-card adm-empty"><p>Nothing here yet.</p>{resource !== 'blocks' && <button className="adm-btn adm-btn--primary" onClick={() => setEditing(blank())}><Plus size={16} /> Add the first one</button>}</div>
      ) : (
        <div className="adm-card adm-card--flush">
          <table className="adm-table">
            <thead><tr>{mediaKey && <th style={{ width: 84 }}></th>}{def.list.filter((c) => c !== 'active').map((c) => <th key={c}>{def.fields[c]?.label || c}</th>)}<th>Order</th><th style={{ width: 150 }}></th></tr></thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.id} className={r.active ? '' : 'is-hidden'}>
                  {mediaKey && <td>{isMediaUrl(r[mediaKey]) ? (/\.(mp4|webm)/i.test(r[mediaKey]) ? <video className="adm-thumb" src={r[mediaKey]} muted preload="metadata" /> : <img className="adm-thumb" src={r[mediaKey]} alt="" loading="lazy" />) : <span className="adm-thumb adm-thumb--empty" />}</td>}
                  {def.list.filter((c) => c !== 'active').map((c) => <td key={c}>{String(r[c] ?? '').slice(0, 80)}</td>)}
                  <td>{r.sort_order}</td>
                  <td className="adm-actions">
                    <button title={r.active ? 'Hide from site' : 'Show on site'} onClick={() => toggle(r)}>{r.active ? <Eye size={17} /> : <EyeOff size={17} />}</button>
                    <button title="Edit" onClick={() => { setFormErr(''); setEditing({ ...r }); }}><Pencil size={17} /></button>
                    {resource !== 'blocks' && <button title="Delete" className="danger" onClick={() => remove(r)}><Trash2 size={17} /></button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <div className="adm-modal" role="dialog" aria-modal="true" onMouseDown={(e) => e.target === e.currentTarget && setEditing(null)}>
          <form className="adm-modal__card" onSubmit={save}>
            <div className="adm-modal__head"><h2>{editing.id ? 'Edit' : 'Add'} {def.label.toLowerCase()}</h2><button type="button" aria-label="Close" onClick={() => setEditing(null)}><X /></button></div>
            <div className="adm-form">
              {Object.entries(def.fields).map(([k, f]) => (
                (resource === 'blocks' && k === 'key' && editing.id)
                  ? <div key={k} className="adm-field"><label>Section</label><input value={`${editing.page} / ${editing.key}`} disabled /></div>
                  : (resource === 'blocks' && k === 'page' && editing.id) ? null
                    : <FieldInput key={k} name={k} field={f} value={editing[k]} onChange={(name, v) => setEditing((x) => ({ ...x, [name]: v }))} />
              ))}
            </div>
            {formErr && <p className="adm-err">{formErr}</p>}
            <div className="adm-modal__foot">
              <button type="button" className="adm-btn" onClick={() => setEditing(null)}>Cancel</button>
              <button className="adm-btn adm-btn--primary" disabled={saving}>{saving ? <Loader2 className="spin" size={16} /> : 'Save'}</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
