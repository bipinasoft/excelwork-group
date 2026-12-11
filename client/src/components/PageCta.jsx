import { Link } from 'react-router-dom';
import { ArrowRight, MessageCircle } from 'lucide-react';
import Reveal from './Reveal.jsx';
import { waLink } from '../lib/content.jsx';

export default function PageCta({ block, settings }) {
  if (!block) return null;
  return (
    <section className="cta-band">
      <Reveal className="container cta-band__inner">
        <div><h2>{block.title}</h2>{block.subtitle && <p>{block.subtitle}</p>}</div>
        <div className="cta-band__actions">
          <Link to="/#contact" className="btn btn--primary btn--lg">Send an enquiry <ArrowRight size={18} /></Link>
          {settings.whatsapp && <a className="btn btn--glass btn--lg" href={waLink(settings.whatsapp, 'Hello Excelwork Group, I have an enquiry.')} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} /> WhatsApp</a>}
        </div>
      </Reveal>
    </section>
  );
}

export const parseList = (body) => (body || '').split(/\n+/).map((l) => l.split('|').map((x) => x.trim())).filter((x) => x[0]);
