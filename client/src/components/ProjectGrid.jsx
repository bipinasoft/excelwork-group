import { useMemo, useState } from 'react';

export const CAT = { all: 'All', electrical: 'Electrical', civil: 'Civil', solar: 'Solar', 'agri-power': 'Agri-Power' };

export default function ProjectGrid({ projects, withDistrict = false }) {
  const [cat, setCat] = useState('all');
  const [district, setDistrict] = useState('');
  const cats = ['all', ...new Set(projects.map((p) => p.category))];
  const districts = [...new Set(projects.map((p) => p.district).filter(Boolean))].sort();
  const shown = useMemo(() => projects.filter((p) => (cat === 'all' || p.category === cat) && (!district || p.district === district)), [projects, cat, district]);
  return (
    <>
      <div className="filters">
        <div className="chips chips--center" role="tablist" aria-label="Filter projects">
          {cats.map((c) => <button key={c} role="tab" aria-selected={cat === c} className={`chip ${cat === c ? 'is-active' : ''}`} onClick={() => setCat(c)}>{CAT[c] || c}</button>)}
        </div>
        {withDistrict && districts.length > 1 && (
          <select className="select-pill" aria-label="Filter by district" value={district} onChange={(e) => setDistrict(e.target.value)}>
            <option value="">All districts</option>{districts.map((d) => <option key={d}>{d}</option>)}
          </select>
        )}
      </div>
      {shown.length === 0 ? <p className="empty">No projects match this filter.</p> : (
        <div className="projects">
          {shown.map((p) => (
            <article key={p.id} className="project" tabIndex={0}>
              <img src={p.image_url} alt="" loading="lazy" />
              <div className="project__overlay">
                <span className={`tag tag--${p.category}`}>{CAT[p.category] || p.category}</span>
                <h3>{p.title}</h3>
                <p className="project__meta">{[p.district, p.year].filter(Boolean).join(' · ')}</p>
                {p.department && <p className="project__dept">{p.department}</p>}
                {p.description && <p className="project__desc">{p.description}</p>}
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
