import { useEffect, useState } from 'react';
import { useInView } from './Reveal.jsx';

function Counter({ value, suffix, start }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!start) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setV(value); return; }
    let raf; const t0 = performance.now(); const dur = 1800;
    const tick = (t) => { const p = Math.min(1, (t - t0) / dur); setV(Math.round(value * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [start, value]);
  return <>{v.toLocaleString('en-IN')}{suffix}</>;
}

export default function Stats({ items = [], className = '' }) {
  const [ref, inView] = useInView();
  if (!items.length) return null;
  return (
    <div ref={ref} className={`stats ${className}`}>
      {items.map((s) => (
        <div key={s.id} className="stats__item">
          <div className="stats__value"><Counter value={s.value} suffix={s.suffix || ''} start={inView} /></div>
          <div className="stats__label">{s.label}</div>
        </div>
      ))}
    </div>
  );
}
