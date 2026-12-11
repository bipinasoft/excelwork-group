import { useEffect, useState } from 'react';
import { Routes, Route, NavLink, Navigate, useNavigate, Link } from 'react-router-dom';
import { LayoutDashboard, Inbox, Settings as Cog, LogOut, ExternalLink, Lock, Menu, X } from 'lucide-react';
import { api } from '../../lib/api.js';
import '../../styles/admin.css';
import Login from './Login.jsx';
import Dashboard from './Dashboard.jsx';
import Enquiries from './Enquiries.jsx';
import ResourceManager from './ResourceManager.jsx';
import SettingsForm from './SettingsForm.jsx';
import Password from './Password.jsx';

export default function AdminApp() {
  const [user, setUser] = useState(undefined);
  const [schema, setSchema] = useState(null);
  const [open, setOpen] = useState(false);
  const nav = useNavigate();

  useEffect(() => {
    document.title = 'Admin | Excelwork Group';
    const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex,nofollow'; document.head.appendChild(m);
    api.get('/api/auth/me').then((r) => setUser(r.user)).catch(() => setUser(null));
    return () => m.remove();
  }, []);
  useEffect(() => { if (user) api.get('/api/admin/schema').then(setSchema).catch(() => setUser(null)); }, [user]);

  if (user === undefined) return <div className="adm-loading">Loading…</div>;
  if (!user) return <Login onLogin={setUser} />;
  if (!schema) return <div className="adm-loading">Loading…</div>;

  const groups = {};
  for (const [key, r] of Object.entries(schema.resources)) (groups[r.group] ||= []).push([key, r]);
  const logout = async () => { await api.post('/api/auth/logout').catch(() => {}); setUser(null); nav('/admin'); };
  const onAuthError = (e) => { if (e?.status === 401) setUser(null); };

  return (
    <div className="adm">
      <aside className={`adm-side ${open ? 'is-open' : ''}`}>
        <Link to="/admin" className="adm-brand"><img src="/brand/mark-a-konark-sun.svg" alt="" /><span>Excelwork<br /><small>Admin</small></span></Link>
        <nav onClick={() => setOpen(false)}>
          <NavLink end to="/admin"><LayoutDashboard size={18} /> Dashboard</NavLink>
          <NavLink to="/admin/enquiries"><Inbox size={18} /> Enquiries</NavLink>
          {Object.entries(groups).map(([g, items]) => (
            <div key={g} className="adm-navgroup">
              <p>{g}</p>
              {items.map(([key, r]) => <NavLink key={key} to={`/admin/r/${key}`}>{r.label}</NavLink>)}
            </div>
          ))}
          <div className="adm-navgroup"><p>Site</p>
            <NavLink to="/admin/settings"><Cog size={18} /> Settings</NavLink>
            <NavLink to="/admin/password"><Lock size={18} /> Password</NavLink>
          </div>
        </nav>
        <div className="adm-side__foot">
          <a href="/" target="_blank" rel="noopener noreferrer"><ExternalLink size={16} /> View site</a>
          <button onClick={logout}><LogOut size={16} /> Log out</button>
        </div>
      </aside>
      <div className="adm-main">
        <header className="adm-top">
          <button className="adm-burger" aria-label="Menu" onClick={() => setOpen((o) => !o)}>{open ? <X /> : <Menu />}</button>
          <span className="adm-user">{user.email}</span>
        </header>
        <div className="adm-content">
          <Routes>
            <Route index element={<Dashboard schema={schema} onAuthError={onAuthError} />} />
            <Route path="enquiries" element={<Enquiries schema={schema} onAuthError={onAuthError} />} />
            <Route path="r/:resource" element={<ResourceManager schema={schema} onAuthError={onAuthError} />} />
            <Route path="settings" element={<SettingsForm schema={schema} onAuthError={onAuthError} />} />
            <Route path="password" element={<Password />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}
