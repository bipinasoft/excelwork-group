import { useEffect, useMemo, useState, useCallback } from 'react';
import { X, ChevronLeft, ChevronRight, Play } from 'lucide-react';

const LABELS = { all: 'All', wedding: 'Weddings', reception: 'Receptions', 'haldi-mehendi': 'Haldi & Mehendi', decor: 'Decor', corporate: 'Corporate', social: 'Social', video: 'Films' };

export function Lightbox({ items, index, onClose, onIndex }) {
  const item = items[index];
  const go = useCallback((d) => onIndex((index + d + items.length) % items.length), [index, items.length, onIndex]);
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') onClose(); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); };
    document.addEventListener('keydown', k);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', k); document.body.style.overflow = ''; };
  }, [go, onClose]);
  if (!item) return null;
  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={item.caption || 'Gallery item'} onClick={onClose}>
      <button className="lightbox__close" aria-label="Close" onClick={onClose}><X /></button>
      {items.length > 1 && <button className="lightbox__nav lightbox__nav--prev" aria-label="Previous" onClick={(e) => { e.stopPropagation(); go(-1); }}><ChevronLeft size={32} /></button>}
      <figure onClick={(e) => e.stopPropagation()}>
        {item.media_type === 'video'
          ? <video key={item.id} src={item.media_url} poster={item.poster_url || undefined} controls autoPlay playsInline />
          : <img key={item.id} src={item.media_url.replace(/w=\d+/, 'w=2000')} alt={item.caption || ''} />}
        {item.caption && <figcaption>{item.caption}</figcaption>}
      </figure>
      {items.length > 1 && <button className="lightbox__nav lightbox__nav--next" aria-label="Next" onClick={(e) => { e.stopPropagation(); go(1); }}><ChevronRight size={32} /></button>}
    </div>
  );
}

export default function Gallery({ items = [], filters = true, limit }) {
  const [filter, setFilter] = useState('all');
  const [open, setOpen] = useState(-1);
  const albums = useMemo(() => ['all', ...new Set(items.map((i) => i.album)), ...(items.some((i) => i.media_type === 'video') ? ['video'] : [])], [items]);
  const shown = useMemo(() => {
    const f = filter === 'all' ? items : filter === 'video' ? items.filter((i) => i.media_type === 'video') : items.filter((i) => i.album === filter);
    return limit ? f.slice(0, limit) : f;
  }, [items, filter, limit]);
  if (!items.length) return <p className="empty">Gallery coming soon.</p>;
  return (
    <div className="gallery">
      {filters && albums.length > 2 && (
        <div className="chips" role="tablist" aria-label="Filter gallery">
          {albums.map((a) => <button key={a} role="tab" aria-selected={filter === a} className={`chip ${filter === a ? 'is-active' : ''}`} onClick={() => setFilter(a)}>{LABELS[a] || a}</button>)}
        </div>
      )}
      <div className="masonry">
        {shown.map((it, idx) => (
          <button key={it.id} className="masonry__item" onClick={() => setOpen(idx)} aria-label={`Open ${it.caption || 'item'}`}>
            {it.media_type === 'video' ? (
              <>
                {it.poster_url ? <img src={it.poster_url} alt="" loading="lazy" /> : <video src={it.media_url} muted preload="metadata" />}
                <span className="masonry__play"><Play size={26} fill="currentColor" /></span>
              </>
            ) : <img src={it.media_url} alt={it.caption || ''} loading="lazy" />}
            {it.caption && <span className="masonry__cap">{it.caption}</span>}
          </button>
        ))}
      </div>
      {open >= 0 && <Lightbox items={shown} index={open} onClose={() => setOpen(-1)} onIndex={setOpen} />}
    </div>
  );
}
