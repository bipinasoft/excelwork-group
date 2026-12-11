import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api.js';

export default function Dashboard({ schema, onAuthError }) {
  const [d, setD] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => { api.get('/api/admin/stats').then(setD).catch((e) => { setErr(e.message); onAuthError(e); }); }, []);
  if (err) return <p className="adm-err">{err}</p>;
  if (!d) return <p className="adm-muted">Loading…</p>;
  const count = (type, status) => d.enquiries.filter((e) => (!type || e.type === type) && (!status || e.status === status)).reduce((a, b) => a + b.n, 0);
  return (
    <>
      <h1 className="adm-h1">Dashboard</h1>
      <div className="adm-kpis">
        <Link to="/admin/enquiries?status=new" className="adm-kpi adm-kpi--hot"><b>{count(null, 'new')}</b><span>New enquiries</span></Link>
        <Link to="/admin/enquiries?type=event" className="adm-kpi"><b>{count('event')}</b><span>Event enquiries</span></Link>
        <Link to="/admin/enquiries?type=general" className="adm-kpi"><b>{count('general')}</b><span>Business enquiries</span></Link>
        <Link to="/admin/r/gallery" className="adm-kpi"><b>{d.counts.gallery}</b><span>Gallery items</span></Link>
      </div>
      <div className="adm-card">
        <div className="adm-card__head"><h2>Latest enquiries</h2><Link to="/admin/enquiries">View all</Link></div>
        {d.recent.length === 0 ? <p className="adm-muted">No enquiries yet. They will appear here when visitors submit a form.</p> : (
          <table className="adm-table"><thead><tr><th>#</th><th>Type</th><th>Name</th><th>Phone</th><th>About</th><th>Status</th><th>Received</th></tr></thead>
            <tbody>{d.recent.map((r) => <tr key={r.id}><td>{r.id}</td><td><span className={`adm-tag adm-tag--${r.type}`}>{r.type}</span></td><td>{r.name}</td><td>{r.phone}</td><td>{r.event_type || r.service || '-'}</td><td><span className={`adm-status adm-status--${r.status}`}>{r.status}</span></td><td>{new Date(r.created_at + 'Z').toLocaleString('en-IN')}</td></tr>)}</tbody></table>
        )}
      </div>
      <div className="adm-card">
        <h2>Manage content</h2>
        <div className="adm-tiles">
          {Object.entries(schema.resources).map(([k, r]) => <Link key={k} to={`/admin/r/${k}`} className="adm-tile"><b>{r.label}</b><span>{d.counts[k]} items</span></Link>)}
          <Link to="/admin/settings" className="adm-tile"><b>Site settings</b><span>Contact, WhatsApp, SEO</span></Link>
        </div>
      </div>
    </>
  );
}
