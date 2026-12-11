export default function Logo({ variant = 'corporate', light = false }) {
  if (variant === 'events') {
    return (
      <span className={`logo logo--events ${light ? 'is-light' : ''}`}>
        <img src="/brand/mark-d-events-lotus.svg" alt="" width="44" height="44" />
        <span className="logo__text"><span className="logo__name">EXCELWORK</span><span className="logo__sub">Events</span></span>
      </span>
    );
  }
  return (
    <span className={`logo ${light ? 'is-light' : ''}`}>
      <img src="/brand/mark-a-konark-sun.svg" alt="" width="44" height="44" />
      <span className="logo__text"><span className="logo__name">EXCELWORK</span><span className="logo__sub">GROUP</span></span>
    </span>
  );
}
