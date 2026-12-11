import { Suspense, useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Menu, X, Phone, Mail, MapPin, Clock } from 'lucide-react';
import Logo from './Logo.jsx';
import FloatingActions from './FloatingActions.jsx';
import { BrandIcon } from './Icon.jsx';
import { useContent, telLink } from '../lib/content.jsx';

const corporateNav = [
  { to: '/about', label: 'About' },
  { to: '/services', label: 'Services' },
  { to: '/our-work', label: 'Our Work' },
  { href: '/#properties', label: 'Properties' },
  { to: '/events', label: 'Events' },
  { href: '/#contact', label: 'Contact' },
];
const TITLES = { '/about': 'About Us', '/services': 'Services', '/our-work': 'Our Work' };
const eventsNav = [
  { href: '#services', label: 'Services' },
  { href: '#venues', label: 'Venues' },
  { href: '#gallery', label: 'Gallery' },
  { href: '#films', label: 'Films' },
  { to: '/', label: 'Excelwork Group' },
];

export default function SiteLayout() {
  const { data, loading, error, reload } = useContent();
  const { pathname } = useLocation();
  const isEvents = pathname.startsWith('/events');
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const s = data?.settings || {};

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on(); window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => { setMenu(false); }, [pathname]);
  useEffect(() => {
    if (!data) return;
    document.title = isEvents ? `Event Management in Bhubaneswar & Cuttack | ${s.company_name || 'Excelwork Group'}` : TITLES[pathname] ? `${TITLES[pathname]} | ${s.company_name || 'Excelwork Group'}` : (s.seo_title || 'Excelwork Group');
    document.querySelector('meta[name="description"]')?.setAttribute('content', s.seo_description || '');
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', isEvents ? '#6E1A2E' : '#0B1B34');
  }, [data, isEvents, pathname]);

  if (loading) return <div className="page-loader"><img src="/brand/mark-a-konark-sun.svg" alt="Loading" /></div>;
  if (error) return <div className="page-error"><Logo /><p>We couldn’t load the site right now.</p><button className="btn btn--primary" onClick={reload}>Try again</button></div>;

  const nav = isEvents ? eventsNav : corporateNav;
  const cta = isEvents ? { href: '#event-enquiry', label: 'Plan your event' } : { href: '/#contact', label: 'Get a quote' };
  return (
    <div className={`site ${isEvents ? 'theme-events' : 'theme-corporate'}`}>
      <a className="skip" href="#main">Skip to content</a>
      <header className={`header ${scrolled || menu ? 'is-solid' : ''}`}>
        <div className="container header__inner">
          <Link to={isEvents ? '/events' : '/'} aria-label="Home"><Logo variant={isEvents ? 'events' : 'corporate'} light /></Link>
          <nav className={`nav ${menu ? 'is-open' : ''}`} aria-label="Main">
            {nav.map((n) => n.to
              ? <NavLink key={n.label} to={n.to} className="nav__link">{n.label}</NavLink>
              : <a key={n.label} href={n.href} className="nav__link" onClick={() => setMenu(false)}>{n.label}</a>)}
            <a href={cta.href} className="btn btn--primary nav__cta" onClick={() => setMenu(false)}>{cta.label}</a>
          </nav>
          <button className="header__burger" aria-label={menu ? 'Close menu' : 'Open menu'} aria-expanded={menu} onClick={() => setMenu((m) => !m)}>{menu ? <X /> : <Menu />}</button>
        </div>
      </header>

      <main id="main"><Suspense fallback={<div className="page-loader page-loader--inline"><img src="/brand/mark-a-konark-sun.svg" alt="" /></div>}><Outlet /></Suspense></main>

      <footer className="footer">
        <div className="container footer__grid">
          <div>
            <Logo variant={isEvents ? 'events' : 'corporate'} light />
            <p className="footer__about">{s.footer_about}</p>
            <div className="footer__social">
              {['facebook', 'instagram', 'youtube', 'linkedin'].filter((k) => s[k]).map((k) => <a key={k} href={s[k]} target="_blank" rel="noopener noreferrer" aria-label={k}><BrandIcon name={k} /></a>)}
            </div>
          </div>
          <div>
            <h4>Divisions</h4>
            <ul><li><Link to="/services#div-electrical">Electrical Contracting</Link></li><li><Link to="/services#div-civil">Civil Construction</Link></li><li><Link to="/services#div-solar">Solar Integration</Link></li><li><Link to="/our-work">Our Work</Link></li><li><Link to="/events">Event Management</Link></li><li><Link to="/about">About Us</Link></li></ul>
          </div>
          <div>
            <h4>Contact</h4>
            <ul className="footer__contact">
              {(isEvents ? s.events_phone : s.phone) && <li><Phone size={16} /><a href={telLink(isEvents ? s.events_phone : s.phone)}>{isEvents ? s.events_phone : s.phone}</a></li>}
              {(isEvents ? s.events_email : s.email) && <li><Mail size={16} /><a href={`mailto:${isEvents ? s.events_email : s.email}`}>{isEvents ? s.events_email : s.email}</a></li>}
              {s.address && <li><MapPin size={16} /><span>{s.address}</span></li>}
              {s.office_hours && <li><Clock size={16} /><span>{s.office_hours}</span></li>}
            </ul>
          </div>
        </div>
        <div className="container footer__bottom">
          <span>© {new Date().getFullYear()} {s.company_name || 'Excelwork Group'}. All rights reserved.</span>
          <span>Odisha, India</span>
        </div>
      </footer>

      <FloatingActions
        whatsapp={isEvents ? (s.events_whatsapp || s.whatsapp) : s.whatsapp}
        message={isEvents ? 'Hello Excelwork Events, I would like to plan an event.' : 'Hello Excelwork Group, I have an enquiry.'}
        logo={isEvents ? '/brand/mark-d-events-lotus.svg' : '/brand/mark-a-konark-sun.svg'}
      />
    </div>
  );
}
