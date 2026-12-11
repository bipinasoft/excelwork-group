import { Link } from 'react-router-dom';
import { ArrowRight, Phone, Mail, MapPin, Clock, MessageCircle, Quote } from 'lucide-react';
import Hero from '../components/Hero.jsx';
import SectionHead from '../components/SectionHead.jsx';
import Reveal from '../components/Reveal.jsx';
import Stats from '../components/Stats.jsx';
import Icon from '../components/Icon.jsx';
import EnquiryForm from '../components/EnquiryForm.jsx';
import ProjectGrid from '../components/ProjectGrid.jsx';
import { useContent, telLink, waLink } from '../lib/content.jsx';

const STATUS = { available: 'Available', ongoing: 'Ongoing', completed: 'Completed', sold: 'Sold out' };

export default function Home() {
  const { data } = useContent();
  const b = data.blocks.home;
  const s = data.settings;
  const services = data.services.filter((x) => x.page === 'home');
  const featured = data.gallery.filter((g) => g.featured && g.media_type === 'image').slice(0, 4);
  const clients = data.clients.filter((c) => c.page !== 'events');

  return (
    <>
      <Hero slides={data.hero_slides.filter((h) => h.page === 'home')}>
        <Link to="/events" className="btn btn--glass btn--lg">Event Management <ArrowRight size={18} /></Link>
      </Hero>

      {b.stats && data.stats.some((x) => x.page === 'home') && (
        <section className="stats-band"><div className="container"><Stats items={data.stats.filter((x) => x.page === 'home')} /></div></section>
      )}

      {b.about && (
        <section id="about" className="section">
          <div className="container split">
            <Reveal className="split__media">
              {b.about.image_url && <img src={b.about.image_url} alt="" loading="lazy" />}
              <div className="split__badge"><img src="/brand/mark-a-konark-sun.svg" alt="" /><span>Proudly<br />Odia</span></div>
            </Reveal>
            <Reveal className="split__text" delay={120}>
              {b.about.eyebrow && <p className="eyebrow">{b.about.eyebrow}</p>}
              <h2>{b.about.title}</h2>
              {b.about.subtitle && <p className="lead">{b.about.subtitle}</p>}
              {b.about.body && b.about.body.split(/\n+/).map((p, i) => <p key={i}>{p}</p>)}
              <div className="pill-row">
                {['Govt. registered contractor', 'Certified engineers', 'Own skilled workforce', 'Safety first'].map((t) => <span key={t} className="pill">{t}</span>)}
              </div>
              <Link to="/about" className="link-arrow more-link">Read our story <ArrowRight size={16} /></Link>
            </Reveal>
          </div>
        </section>
      )}

      {b.services && services.length > 0 && (
        <section id="services" className="section section--ivory">
          <div className="container">
            <SectionHead block={b.services} />
            <div className="cards cards--3">
              {services.map((sv, i) => (
                <Reveal key={sv.id} className="svc" delay={i * 60}>
                  {sv.image_url && <div className="svc__img"><img src={sv.image_url} alt="" loading="lazy" /></div>}
                  <div className="svc__body">
                    <span className={`svc__icon svc__icon--${sv.division}`}><Icon name={sv.icon} /></span>
                    <h3>{sv.title}</h3>
                    <p>{sv.summary}</p>
                    {sv.division === 'events' ? <Link className="link-arrow" to="/events">Visit Events <ArrowRight size={16} /></Link> : <Link className="link-arrow" to={`/services#div-${sv.division}`}>Learn more <ArrowRight size={16} /></Link>}
                  </div>
                </Reveal>
              ))}
            </div>
            <div className="center-cta"><Link to="/services" className="btn btn--ghost btn--lg">View all services <ArrowRight size={18} /></Link></div>
          </div>
        </section>
      )}

      {b.agri && (
        <section id="agri" className="feature" style={{ '--bg': `url("${b.agri.image_url}")` }}>
          <div className="feature__shade" />
          <div className="container feature__inner">
            <Reveal className="feature__text">
              {b.agri.eyebrow && <p className="eyebrow eyebrow--light">{b.agri.eyebrow}</p>}
              <h2>{b.agri.title}</h2>
              {b.agri.subtitle && <p className="lead">{b.agri.subtitle}</p>}
              {b.agri.body && <p>{b.agri.body}</p>}
              <div className="feature__points">
                <div><Icon name="zap" /><span>Pump-set energisation</span></div>
                <div><Icon name="droplets" /><span>Lift & solar irrigation</span></div>
                <div><Icon name="tractor" /><span>More crops per year</span></div>
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {b.projects && data.projects.some((p) => p.featured) && (
        <section id="projects" className="section">
          <div className="container">
            <SectionHead block={b.projects} />
            <ProjectGrid projects={data.projects.filter((p) => p.featured)} />
            <div className="center-cta"><Link to="/our-work" className="btn btn--primary btn--lg">View all our work <ArrowRight size={18} /></Link></div>
          </div>
        </section>
      )}

      {b.events_teaser && (
        <section className="teaser">
          <div className="container teaser__inner">
            <Reveal className="teaser__text">
              <img src="/brand/mark-d-events-lotus.svg" alt="" className="teaser__mark" />
              {b.events_teaser.eyebrow && <p className="eyebrow eyebrow--gold">{b.events_teaser.eyebrow}</p>}
              <h2>{b.events_teaser.title}</h2>
              {b.events_teaser.subtitle && <p>{b.events_teaser.subtitle}</p>}
              <div className="teaser__actions">
                <Link to="/events" className="btn btn--gold btn--lg">Explore Event Management <ArrowRight size={18} /></Link>
                <Link to="/events#event-enquiry" className="btn btn--glass">Event enquiry</Link>
              </div>
            </Reveal>
            <div className="teaser__collage">
              {(featured.length ? featured : [{ id: 0, media_url: b.events_teaser.image_url }]).map((g, i) => (
                <Reveal key={g.id} delay={i * 90} className={`teaser__ph teaser__ph--${i}`}><img src={g.media_url} alt={g.caption || ''} loading="lazy" /></Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {b.properties && data.properties.length > 0 && (
        <section id="properties" className="section section--ivory">
          <div className="container">
            <SectionHead block={b.properties} />
            <div className="cards cards--4">
              {data.properties.map((p, i) => (
                <Reveal key={p.id} className="prop" delay={i * 60}>
                  <div className="prop__img">{p.image_url && <img src={p.image_url} alt="" loading="lazy" />}<span className={`prop__status prop__status--${p.status}`}>{STATUS[p.status] || p.status}</span></div>
                  <div className="prop__body"><p className="prop__city">{p.city} · {p.kind}</p><h3>{p.title}</h3>{p.description && <p>{p.description}</p>}</div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {b.clients && clients.length > 0 && (
        <section className="section section--tight">
          <div className="container"><SectionHead block={b.clients} /></div>
          <div className="marquee" aria-label="Clients and empanelments">
            <div className="marquee__track">
              {[...clients, ...clients].map((c, i) => (
                <div key={i} className="client" aria-hidden={i >= clients.length}>
                  {c.logo_url ? <img src={c.logo_url} alt={c.name} /> : <span className="client__mono">{c.name.split(/\s+/).filter((w) => /^[A-Z]/.test(w)).slice(0, 3).map((w) => w[0]).join('')}</span>}
                  <span className="client__name">{c.name}</span>
                  <span className="client__kind">{c.kind}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {b.districts && data.districts.length > 0 && (
        <section className="section section--navy">
          <div className="container districts">
            <SectionHead block={b.districts} light align="left" />
            <ul className="districts__list">{data.districts.map((d) => <li key={d.id}>{d.name}</li>)}</ul>
          </div>
        </section>
      )}

      {b.testimonials && data.testimonials.some((t) => t.page === 'home') && (
        <section className="section">
          <div className="container">
            <SectionHead block={b.testimonials} />
            <div className="cards cards--3">
              {data.testimonials.filter((t) => t.page === 'home').map((t, i) => (
                <Reveal key={t.id} className="quote" delay={i * 80}><Quote className="quote__icon" /><p>{t.quote}</p><footer><b>{t.name}</b><span>{t.role}</span></footer></Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {b.contact && (
        <section id="contact" className="section section--ivory">
          <div className="container contact">
            <div className="contact__info">
              <SectionHead block={b.contact} align="left" />
              <ul className="contact__list">
                {s.phone && <li><span><Phone /></span><div><small>Call us</small><a href={telLink(s.phone)}>{s.phone}</a>{s.phone_alt && <a href={telLink(s.phone_alt)}>{s.phone_alt}</a>}</div></li>}
                {s.whatsapp && <li><span><MessageCircle /></span><div><small>WhatsApp</small><a href={waLink(s.whatsapp, 'Hello Excelwork Group, I have an enquiry.')} target="_blank" rel="noopener noreferrer">Chat with our team</a></div></li>}
                {s.email && <li><span><Mail /></span><div><small>Email</small><a href={`mailto:${s.email}`}>{s.email}</a></div></li>}
                {s.address && <li><span><MapPin /></span><div><small>Office</small><p>{s.address}</p></div></li>}
                {s.office_hours && <li><span><Clock /></span><div><small>Hours</small><p>{s.office_hours}</p></div></li>}
              </ul>
              {s.map_query && <iframe className="contact__map" title="Office location" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src={`https://www.google.com/maps?q=${encodeURIComponent(s.map_query)}&output=embed`} />}
            </div>
            <div className="contact__form card-elevated">
              <h3>Send us an enquiry</h3>
              <EnquiryForm type="general" />
            </div>
          </div>
        </section>
      )}
    </>
  );
}
