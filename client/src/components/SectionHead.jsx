import Reveal from './Reveal.jsx';
export default function SectionHead({ block, align = 'center', light = false }) {
  if (!block) return null;
  return (
    <Reveal className={`section-head section-head--${align} ${light ? 'is-light' : ''}`}>
      {block.eyebrow && <p className="eyebrow">{block.eyebrow}</p>}
      {block.title && <h2>{block.title}</h2>}
      {block.subtitle && <p className="section-head__sub">{block.subtitle}</p>}
    </Reveal>
  );
}
