import { useState } from 'react';
import { Phone, MessageCircle, Mail, Quote, Play, Hotel } from 'lucide-react';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/500-italic.css';
import '@fontsource/pinyon-script/400.css';
import '../styles/events.css';
import Hero from '../components/Hero.jsx';
import SectionHead from '../components/SectionHead.jsx';
import Reveal from '../components/Reveal.jsx';
import Stats from '../components/Stats.jsx';
import Icon from '../components/Icon.jsx';
import Gallery, { Lightbox } from '../components/Gallery.jsx';
import EnquiryForm from '../components/EnquiryForm.jsx';
import { useContent, telLink, waLink } from '../lib/content.jsx';

export default function Events() {
  const { data } = useContent();
  const b = data.blocks.events;
  const s = data.settings;
  const [film, setFilm] = useState(-1);
  const services = data.services.filter((x) => x.page === 'events');
  const films = data.gallery.filter((g) => g.media_type === 'video');
  const photos = data.gallery;
  const cities = [...new Set(data.venues.map((v) => v.city))];
  const clients = data.clients.filter((c) => c.page !== 'home');

  return (
    <div className="events">
      <Hero slides={data.hero_slides.filter((h) => h.page === 'events')} variant="events">
        {s.events_whatsapp && <a className="btn btn--glass btn--lg" href={waLink(s.events_whatsapp, 'Hello Excelwork Events, I would like to plan an event.')} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} /> WhatsApp us</a>}
      </Hero>

      {b.intro && (
        <section className="ev-section ev-intro">
          <div className="container ev-split">
            <Reveal className="ev-split__text">
              <p className="ev-script">{b.intro.eyebrow}</p>
              <h2 className="ev-title">{b.intro.title}</h2>
              {b.intro.subtitle && <p className="ev-lead">{b.intro.subtitle}</p>}
              {b.intro.body && b.intro.body.split(/\n+/).map((p, i) => <p key={i}>{p}</p>)}
              <div className="ev-badges">
                <span>Authorised hotel partner</span><span>Empanelled vendor</span><span>End-to-end planning</span>
              </div>
            </Reveal>
            <Reveal className="ev-split__media" delay={120}>
              <div className="ev-arch"><img src={b.intro.image_url} alt="" loading="lazy" /></div>
              <img className="ev-split__lotus" src="/brand/mark-d-events-lotus.svg" alt="" />
            </Reveal>
          </div>
        </section>
      )}

      {b.services && services.length > 0 && (
        <section id="services" className="ev-section ev-section--blush">
          <div className="container">
            <SectionHead block={b.services} />
            <div className="ev-services">
              {services.map((sv, i) => (
                <Reveal key={sv.id} className="ev-svc" delay={i * 70}>
                  <div className="ev-svc__img">{sv.image_url && <img src={sv.image_url} alt="" loading="lazy" />}</div>
                  <div className="ev-svc__body"><span className="ev-svc__icon"><Icon name={sv.icon} /></span><h3>{sv.title}</h3><p>{sv.summary}</p></div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {b.stats && data.stats.some((x) => x.page === 'events') && (
        <section className="ev-stats"><div className="container"><Stats items={data.stats.filter((x) => x.page === 'events')} /></div></section>
      )}

      {b.venues && data.venues.length > 0 && (
        <section id="venues" className="ev-section">
          <div className="container">
            <SectionHead block={b.venues} />
            {cities.map((c) => (
              <div key={c} className="ev-venues">
                <h3 className="ev-venues__city">{c}</h3>
                <div className="ev-venues__grid">
                  {data.venues.filter((v) => v.city === c).map((v, i) => (
                    <Reveal key={v.id} className="venue" delay={i * 60}>
                      {v.image_url ? <img src={v.image_url} alt="" loading="lazy" /> : <div className="venue__ph"><Hotel /></div>}
                      <div className="venue__body"><h4>{v.name}</h4>{v.category && <span>{v.category}</span>}</div>
                    </Reveal>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {b.gallery && photos.length > 0 && (
        <section id="gallery" className="ev-section ev-section--blush">
          <div className="container">
            <SectionHead block={b.gallery} />
            <Gallery items={photos} />
          </div>
        </section>
      )}

      {b.films && films.length > 0 && (
        <section id="films" className="ev-section ev-films">
          <div className="container">
            <SectionHead block={b.films} light />
            <div className="films">
              {films.map((f, i) => (
                <button key={f.id} className={`film ${i === 0 ? 'film--hero' : ''}`} onClick={() => setFilm(i)} aria-label={`Play ${f.caption || 'film'}`}>
                  {i === 0 ? <video src={f.media_url} poster={f.poster_url || undefined} muted loop autoPlay playsInline preload="none" /> : f.poster_url ? <img src={f.poster_url} alt="" loading="lazy" /> : <video src={f.media_url} muted preload="metadata" />}
                  <span className="film__play"><Play fill="currentColor" /></span>
                  {f.caption && <span className="film__cap">{f.caption}</span>}
                </button>
              ))}
            </div>
          </div>
          {film >= 0 && <Lightbox items={films} index={film} onClose={() => setFilm(-1)} onIndex={setFilm} />}
        </section>
      )}

      {b.clients && clients.length > 0 && (
        <section className="ev-section ev-section--tight">
          <div className="container">
            <SectionHead block={b.clients} />
            <div className="ev-clients">{clients.map((c) => <div key={c.id} className="ev-client">{c.logo_url ? <img src={c.logo_url} alt={c.name} /> : <span>{c.name}</span>}</div>)}</div>
          </div>
        </section>
      )}

      {b.testimonials && data.testimonials.some((t) => t.page === 'events') && (
        <section className="ev-section ev-section--blush">
          <div className="container">
            <SectionHead block={b.testimonials} />
            <div className="ev-quotes">
              {data.testimonials.filter((t) => t.page === 'events').map((t, i) => (
                <Reveal key={t.id} className="ev-quote" delay={i * 80}><Quote /><p>“{t.quote}”</p><footer><b>{t.name}</b><span>{t.role}</span></footer></Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {b.enquiry && (
        <section id="event-enquiry" className="ev-section ev-enquiry">
          <div className="container ev-enquiry__inner">
            <div className="ev-enquiry__info">
              <SectionHead block={b.enquiry} align="left" light />
              <ul>
                {s.events_phone && <li><Phone size={18} /><a href={telLink(s.events_phone)}>{s.events_phone}</a></li>}
                {s.events_whatsapp && <li><MessageCircle size={18} /><a href={waLink(s.events_whatsapp, 'Hello Excelwork Events, I would like to plan an event.')} target="_blank" rel="noopener noreferrer">WhatsApp our planner</a></li>}
                {s.events_email && <li><Mail size={18} /><a href={`mailto:${s.events_email}`}>{s.events_email}</a></li>}
              </ul>
              <p className="ev-script ev-script--light">we can’t wait to celebrate with you</p>
            </div>
            <div className="ev-enquiry__form"><EnquiryForm type="event" venues={data.venues} /></div>
          </div>
        </section>
      )}
    </div>
  );
}
