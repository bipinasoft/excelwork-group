import { ShieldCheck, Award, Clock, FileText, MapPin, Heart } from 'lucide-react';
import Hero from '../components/Hero.jsx';
import SectionHead from '../components/SectionHead.jsx';
import Reveal from '../components/Reveal.jsx';
import Stats from '../components/Stats.jsx';
import PageCta, { parseList } from '../components/PageCta.jsx';
import { useContent } from '../lib/content.jsx';

const ICONS = [ShieldCheck, Award, Clock, FileText, MapPin, Heart];

export default function About() {
  const { data } = useContent();
  const b = data.blocks.about || {};
  const stats = data.stats.filter((s) => s.page === 'about');
  const clients = data.clients.filter((c) => c.page !== 'events');
  return (
    <>
      <Hero slides={data.hero_slides.filter((h) => h.page === 'about')} variant="page" />
      {b.story && (
        <section id="story" className="section">
          <div className="container split">
            <Reveal className="split__media">{b.story.image_url && <img src={b.story.image_url} alt="" loading="lazy" />}<div className="split__badge"><img src="/brand/mark-a-konark-sun.svg" alt="" /><span>Proudly<br />Odia</span></div></Reveal>
            <Reveal className="split__text" delay={120}>
              {b.story.eyebrow && <p className="eyebrow">{b.story.eyebrow}</p>}
              <h2>{b.story.title}</h2>
              {b.story.subtitle && <p className="lead">{b.story.subtitle}</p>}
              {(b.story.body || '').split(/\n+/).map((p, i) => <p key={i}>{p}</p>)}
            </Reveal>
          </div>
        </section>
      )}
      {b.stats && stats.length > 0 && <section className="stats-band"><div className="container"><Stats items={stats} /></div></section>}
      {b.values && (
        <section className="section section--ivory">
          <div className="container">
            <SectionHead block={b.values} />
            <div className="cards cards--3">
              {parseList(b.values.body).map(([t, d], i) => { const I = ICONS[i % ICONS.length]; return (
                <Reveal key={t} className="value" delay={i * 70}><span className="value__icon"><I size={24} /></span><h3>{t}</h3>{d && <p>{d}</p>}</Reveal>
              ); })}
            </div>
          </div>
        </section>
      )}
      {b.leadership && (
        <section className="section">
          <div className="container leader">
            {b.leadership.image_url && <Reveal className="leader__img"><img src={b.leadership.image_url} alt="" loading="lazy" /></Reveal>}
            <Reveal className="leader__text" delay={100}>
              {b.leadership.eyebrow && <p className="eyebrow">{b.leadership.eyebrow}</p>}
              <h2>{b.leadership.title}</h2>
              <blockquote>{b.leadership.body}</blockquote>
              {b.leadership.subtitle && <p className="leader__role">{b.leadership.subtitle}</p>}
            </Reveal>
          </div>
        </section>
      )}
      {b.clients && clients.length > 0 && (
        <section className="section section--ivory section--tight">
          <div className="container">
            <SectionHead block={b.clients} />
            <div className="client-grid">{clients.map((c) => <div key={c.id} className="client">{c.logo_url ? <img src={c.logo_url} alt="" /> : <span className="client__mono">{c.name.split(/\s+/).filter((w) => /^[A-Z]/.test(w)).slice(0, 3).map((w) => w[0]).join('')}</span>}<span className="client__name">{c.name}</span></div>)}</div>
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
      <PageCta block={b.cta} settings={data.settings} />
    </>
  );
}
