import { useEffect, useState } from 'react';
import { BrandIcon } from './Icon.jsx';
import { waLink } from '../lib/content.jsx';

export default function FloatingActions({ whatsapp, message, logo = '/brand/mark-a-konark-sun.svg' }) {
  const [show, setShow] = useState(false);
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const on = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setShow(window.scrollY > 500);
      setProgress(h > 0 ? window.scrollY / h : 0);
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  const C = 2 * Math.PI * 26;
  return (
    <>
      {whatsapp && (
        <a className="fab fab--wa" href={waLink(whatsapp, message)} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp">
          <BrandIcon name="whatsapp" size={30} />
          <span className="fab__tip">Chat with us</span>
        </a>
      )}
      <button className={`fab fab--top ${show ? 'is-visible' : ''}`} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Back to top">
        <svg viewBox="0 0 60 60" className="fab__ring" aria-hidden="true"><circle cx="30" cy="30" r="26" style={{ strokeDasharray: C, strokeDashoffset: C * (1 - progress) }} /></svg>
        <img src={logo} alt="" className="fab__logo" />
        <span className="fab__arrow" aria-hidden="true">↑</span>
      </button>
    </>
  );
}
