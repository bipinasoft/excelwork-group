import { Quote } from 'lucide-react';
import Hero from '../components/Hero.jsx';
import SectionHead from '../components/SectionHead.jsx';
import Reveal from '../components/Reveal.jsx';
import Stats from '../components/Stats.jsx';
import ProjectGrid from '../components/ProjectGrid.jsx';
import PageCta from '../components/PageCta.jsx';
import { useContent } from '../lib/content.jsx';

export default function Work() {
  const { data } = useContent();
  const b = data.blocks.work || {};
  const stats = data.stats.filter((s) => s.page === 'work');
  const quotes = data.testimonials.filter((t) => t.page === 'work' || t.page === 'home');
  return (
    <>
      <Hero slides={data.hero_slides.filter((h) => h.page === 'work')} variant="page" />
      {b.stats && stats.length > 0 && <section className="stats-band"><div className="container"><Stats items={stats} /></div></section>}
      {b.portfolio && (
        <section id="portfolio" className="section">
          <div className="container">
            <SectionHead block={b.portfolio} />
            <ProjectGrid projects={data.projects} withDistrict />
          </div>
        </section>
      )}
      {b.testimonials && quotes.length > 0 && (
        <section className="section section--ivory">
          <div className="container">
            <SectionHead block={b.testimonials} />
            <div className="cards cards--3">
              {quotes.map((t, i) => <Reveal key={t.id} className="quote quote--white" delay={i * 80}><Quote className="quote__icon" /><p>{t.quote}</p><footer><b>{t.name}</b><span>{t.role}</span></footer></Reveal>)}
            </div>
          </div>
        </section>
      )}
      <PageCta block={b.cta} settings={data.settings} />
    </>
  );
}
