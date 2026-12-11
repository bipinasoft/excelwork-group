import { Check, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import Hero from '../components/Hero.jsx';
import SectionHead from '../components/SectionHead.jsx';
import Reveal from '../components/Reveal.jsx';
import Icon from '../components/Icon.jsx';
import PageCta, { parseList } from '../components/PageCta.jsx';
import { useContent } from '../lib/content.jsx';

const DIV = { electrical: 'Electrical', civil: 'Civil', solar: 'Solar', property: 'Property', events: 'Events' };

export default function Services() {
  const { data } = useContent();
  const b = data.blocks.services || {};
  const list = data.services.filter((s) => s.page === 'home' || s.page === 'services');
  const divisions = [...new Set(list.map((s) => s.division))];
  return (
    <>
      <Hero slides={data.hero_slides.filter((h) => h.page === 'services')} variant="page" />
      <section id="all-services" className="section">
        <div className="container">
          <SectionHead block={b.intro} />
          <nav className="chips chips--center" aria-label="Jump to division">
            {divisions.map((d) => <a key={d} className="chip" href={`#div-${d}`}>{DIV[d] || d}</a>)}
          </nav>
          {divisions.map((d) => (
            <div key={d} id={`div-${d}`} className="svc-division">
              <h3 className="svc-division__title">{DIV[d] || d}</h3>
              {list.filter((s) => s.division === d).map((s, i) => (
                <Reveal key={s.id} className={`svc-row ${i % 2 ? 'svc-row--flip' : ''}`}>
                  <div className="svc-row__media">{s.image_url && <img src={s.image_url} alt="" loading="lazy" />}</div>
                  <div className="svc-row__text">
                    <span className={`svc__icon svc__icon--${s.division}`}><Icon name={s.icon} /></span>
                    <h2>{s.title}</h2>
                    <p className="lead">{s.summary}</p>
                    {s.details && <ul className="ticks">{s.details.split(/\n+/).filter(Boolean).map((t) => <li key={t}><Check size={18} />{t}</li>)}</ul>}
                    {s.division === 'events'
                      ? <Link to="/events" className="btn btn--primary">Visit Event Management <ArrowRight size={18} /></Link>
                      : <Link to="/#contact" className="btn btn--primary">Enquire about this <ArrowRight size={18} /></Link>}
                  </div>
                </Reveal>
              ))}
            </div>
          ))}
        </div>
      </section>
      {b.process && (
        <section className="section section--navy">
          <div className="container">
            <SectionHead block={b.process} light />
            <ol className="steps">
              {parseList(b.process.body).map(([t, d], i) => (
                <Reveal as="li" key={t} className="step" delay={i * 80}><span className="step__n">{String(i + 1).padStart(2, '0')}</span><h3>{t}</h3>{d && <p>{d}</p>}</Reveal>
              ))}
            </ol>
          </div>
        </section>
      )}
      <PageCta block={b.cta} settings={data.settings} />
    </>
  );
}
