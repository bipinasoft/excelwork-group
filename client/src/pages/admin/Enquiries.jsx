import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Download, Trash2, Search, X, Phone, Mail, MessageCircle } from 'lucide-react';
import { api } from '../../lib/api.js';

const FIELDS = [['phone', 'Phone'], ['email', 'Email'], ['service', 'Service'], ['subject', 'Subject'], ['event_type', 'Event type'], ['event_date', 'Event date'], ['guests', 'Guests'], ['city', 'City'], ['venue', 'Venue'], ['budget', 'Budget'], ['message', 'Message']];

export default function Enquiries({ schema, onAuthError }) {
  const [params, setParams] = useSearchParams();
  const type = params.get('type') || ''; const status = params.get('status') || '';
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');
  const [sel, setSel] = useState(null);

  const load = () => {
    const q = new URLSearchParams({ page, limit: 25 }); if (type) q.set('type', type); if (status) q.set('status', status); if (search) q.set('search', search);
    api.get(`/api/admin/enquiries?${q}`).then(setData).catch((e) => { setErr(e.message); onAuthError(e); });
  };
  useEffect(load, [type, status, page]);
  const setFilter = (k, v) => { const p = new URLSearchParams(params); v ? p.set(k, v) : p.delete(k); setParams(p); setPage(1); };
  const update = async (id, body) => { try { await api.patch(`/api/admin/enquiries/${id}`, body); load(); setSel((s) => s && { ...s, ...body }); } catch (e) { setErr(e.message); } };
  const remove = async (id) => { if (!window.confirm('Delete this enquiry permanently?')) return; try { await api.del(`/api/admin/enquiries/${id}`); setSel(null); load(); } catch (e) { setErr(e.message); } };

  return (
    <>
      <div className="adm-pagehead"><div><h1 className="adm-h1">Enquiries</h1><p className="adm-muted">Every form submission is saved here, even if the email could not be sent.</p></div>
        <a className="adm-btn" href="/api/admin/enquiries.csv"><Download size={16} /> Export CSV</a></div>
      <div className="adm-toolbar">
        <select value={type} onChange={(e) => setFilter('type', e.target.value)}><option value="">All types</option><option value="general">Business</option><option value="event">Event</option></select>
        <select value={status} onChange={(e) => setFilter('status', e.target.value)}><option value="">All statuses</option>{schema.enquiryStatuses.map((s) => <option key={s}>{s}</option>)}</select>
        <form onSubmit={(e) => { e.preventDefault(); setPage(1); load(); }} className="adm-search"><Search size={16} /><input placeholder="Search name, phone, email" value={search} onChange={(e) => setSearch(e.target.value)} /></form>
      </div>
      {err && <p className="adm-err">{err}</p>}
      {!data ? <p className="adm-muted">Loading…</p> : data.items.length === 0 ? <div className="adm-card adm-empty"><p>No enquiries match.</p></div> : (
        <div className="adm-card adm-card--flush">
          <table className="adm-table adm-table--click">
            <thead><tr><th>#</th><th>Type</th><th>Name</th><th>Phone</th><th>About</th><th>Email sent</th><th>Status</th><th>Received</th></tr></thead>
            <tbody>{data.items.map((r) => (
              <tr key={r.id} onClick={() => { setSel(r); if (r.status === 'new') update(r.id, { status: 'in-progress' }); }} className={r.status === 'new' ? 'is-new' : ''}>
                <td>{r.id}</td><td><span className={`adm-tag adm-tag--${r.type}`}>{r.type}</span></td><td>{r.name}</td><td>{r.phone}</td><td>{r.event_type || r.service || r.subject || '-'}</td><td>{r.email_sent ? 'Yes' : 'No'}</td><td><span className={`adm-status adm-status--${r.status}`}>{r.status}</span></td><td>{new Date(r.created_at + 'Z').toLocaleString('en-IN')}</td>
              </tr>))}</tbody>
          </table>
          <div className="adm-pager"><span>{data.total} total</span><button disabled={page <= 1} onClick={() => setPage(page - 1)}>Prev</button><button disabled={page * data.limit >= data.total} onClick={() => setPage(page + 1)}>Next</button></div>
        </div>
      )}
      {sel && (
        <div className="adm-modal" onMouseDown={(e) => e.target === e.currentTarget && setSel(null)}>
          <div className="adm-modal__card">
            <div className="adm-modal__head"><h2>#{sel.id} · {sel.name}</h2><button aria-label="Close" onClick={() => setSel(null)}><X /></button></div>
            <div className="adm-quick">
              <a className="adm-btn" href={`tel:${sel.phone}`}><Phone size={16} /> Call</a>
              <a className="adm-btn" href={`https://wa.me/${sel.phone.replace(/\D/g, '').replace(/^(\d{10})$/, '91$1')}`} target="_blank" rel="noopener noreferrer"><MessageCircle size={16} /> WhatsApp</a>
              {sel.email && <a className="adm-btn" href={`mailto:${sel.email}`}><Mail size={16} /> Email</a>}
            </div>
            <dl className="adm-dl">{FIELDS.filter(([k]) => sel[k]).map(([k, l]) => <div key={k}><dt>{l}</dt><dd>{String(sel[k])}</dd></div>)}<div><dt>Received</dt><dd>{new Date(sel.created_at + 'Z').toLocaleString('en-IN')}</dd></div></dl>
            <div className="adm-form">
              <div className="adm-field"><label>Status</label><select value={sel.status} onChange={(e) => update(sel.id, { status: e.target.value })}>{schema.enquiryStatuses.map((s) => <option key={s}>{s}</option>)}</select></div>
              <div className="adm-field adm-field--full"><label>Internal notes</label><textarea rows={3} defaultValue={sel.notes || ''} onBlur={(e) => e.target.value !== (sel.notes || '') && update(sel.id, { notes: e.target.value })} /></div>
            </div>
            <div className="adm-modal__foot"><button className="adm-btn danger" onClick={() => remove(sel.id)}><Trash2 size={16} /> Delete</button><button className="adm-btn adm-btn--primary" onClick={() => setSel(null)}>Done</button></div>
          </div>
        </div>
      )}
    </>
  );
}
