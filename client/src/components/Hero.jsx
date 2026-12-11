import { useEffect, useState, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

function CtaLink({ to, className, children }) {
  if (!to) return null;
  if (to.startsWith('http')) return <a className={className} href={to} target="_blank" rel="noopener noreferrer">{children}</a>;
  if (to.startsWith('#')) return <a className={className} href={to}>{children}</a>;
  return <Link className={className} to={to}>{children}</Link>;
}

export default function Hero({ slides = [], variant = 'corporate', interval = 7000, children }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = slides.length;
  const go = useCallback((d) => setI((x) => (x + d + n) % n), [n]);
  useEffect(() => {
    if (n < 2 || paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => go(1), interval);
    return () => clearInterval(t);
  }, [n, paused, go, interval]);
  if (!n) return <section className={`hero hero--${variant} hero--empty`} />;

  return (
    <section className={`hero hero--${variant}`} aria-roledescription="carousel" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      {slides.map((s, idx) => (
        <div key={s.id} className={`hero__slide ${idx === i ? 'is-active' : ''}`} aria-hidden={idx !== i}>
          {s.media_type === 'video' ? (
            idx === i || Math.abs(idx - i) === 1 ? (
              <video className="hero__media" src={s.media_url} poster={s.poster_url || undefined} autoPlay muted loop playsInline preload={idx === i ? 'auto' : 'none'} />
            ) : <img className="hero__media" src={s.poster_url} alt="" />
          ) : (
            <img className="hero__media kenburns" src={s.media_url} alt="" loading={idx === 0 ? 'eager' : 'lazy'} fetchpriority={idx === 0 ? 'high' : 'auto'} />
          )}
          <div className="hero__shade" />
          <div className="container hero__content">
            {s.eyebrow && <p className="hero__eyebrow">{s.eyebrow}</p>}
            <h1 className="hero__title">{s.title}</h1>
            {s.subtitle && <p className="hero__subtitle">{s.subtitle}</p>}
            <div className="hero__actions">
              <CtaLink to={s.cta_link} className="btn btn--primary btn--lg">{s.cta_label || 'Learn more'}</CtaLink>
              {children}
            </div>
          </div>
        </div>
      ))}
      {n > 1 && (
        <div className="hero__controls container">
          <div className="hero__dots" role="tablist">
            {slides.map((s, idx) => (
              <button key={s.id} role="tab" aria-selected={idx === i} aria-label={`Slide ${idx + 1}`} className={idx === i ? 'is-active' : ''} onClick={() => setI(idx)}><span style={{ animationDuration: `${interval}ms`, animationPlayState: paused ? 'paused' : 'running' }} /></button>
            ))}
          </div>
          <div className="hero__arrows">
            <button aria-label="Previous slide" onClick={() => go(-1)}><ChevronLeft /></button>
            <button aria-label="Next slide" onClick={() => go(1)}><ChevronRight /></button>
          </div>
        </div>
      )}
      <a href="#main" className="hero__scroll" aria-label="Scroll down"><span /></a>
    </section>
  );
}
