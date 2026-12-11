import { useEffect, useState, useCallback } from 'react';
import { RefreshCw, Send, CheckCircle2, Loader2 } from 'lucide-react';
import { api } from '../lib/api.js';

function Captcha({ value, onChange, captcha, reload, loading }) {
  return (
    <div className="field field--captcha">
      <label htmlFor="captcha_answer">Security check: solve the sum *</label>
      <div className="captcha">
        <div className="captcha__img" aria-label="Captcha image" role="img" dangerouslySetInnerHTML={captcha ? { __html: captcha.svg } : undefined} />
        <button type="button" className="captcha__reload" onClick={reload} aria-label="Get a new captcha" disabled={loading}><RefreshCw size={18} className={loading ? 'spin' : ''} /></button>
        <input id="captcha_answer" name="captcha_answer" inputMode="numeric" autoComplete="off" maxLength={3} required value={value} onChange={(e) => onChange(e.target.value.replace(/\D/g, ''))} placeholder="Answer" />
      </div>
    </div>
  );
}

const GENERAL_SERVICES = ['Electrical works', 'Civil works', 'Solar integration', 'Agri-power / irrigation', 'Property investment', 'Event management', 'Other'];
export const EVENT_TYPES = ['Wedding', 'Reception', 'Engagement', 'Haldi / Mehendi / Sangeet', 'Birthday / Anniversary', 'Corporate event', 'Conference / Seminar', 'Other'];

export default function EnquiryForm({ type = 'general', venues = [] }) {
  const empty = type === 'event'
    ? { name: '', phone: '', email: '', event_type: '', event_date: '', guests: '', city: 'Bhubaneswar', venue: '', budget: '', message: '' }
    : { name: '', phone: '', email: '', service: '', subject: '', message: '' };
  const [form, setForm] = useState(empty);
  const [captcha, setCaptcha] = useState(null);
  const [answer, setAnswer] = useState('');
  const [status, setStatus] = useState({ state: 'idle', message: '' });
  const [loadingCaptcha, setLoadingCaptcha] = useState(false);
  const [hp, setHp] = useState('');

  const loadCaptcha = useCallback(() => {
    setLoadingCaptcha(true); setAnswer('');
    api.get('/api/captcha').then(setCaptcha).catch(() => setCaptcha(null)).finally(() => setLoadingCaptcha(false));
  }, []);
  useEffect(() => { loadCaptcha(); }, [loadCaptcha]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const submit = async (e) => {
    e.preventDefault();
    if (!captcha) return setStatus({ state: 'error', message: 'Captcha did not load. Tap the refresh icon.' });
    setStatus({ state: 'sending', message: '' });
    try {
      const payload = { ...form, type, captcha_id: captcha.id, captcha_answer: answer, website: hp };
      if (payload.guests === '') delete payload.guests;
      await api.post('/api/enquiries', payload);
      setStatus({ state: 'done', message: '' });
      setForm(empty);
    } catch (err) {
      setStatus({ state: 'error', message: err.message });
      loadCaptcha();
    }
  };

  if (status.state === 'done') {
    return (
      <div className="form-success" role="status">
        <CheckCircle2 size={48} />
        <h3>Thank you! Your enquiry has been received.</h3>
        <p>{type === 'event' ? 'Our event planner will call you within 24 hours to discuss your celebration.' : 'Our team will get back to you within one working day.'}</p>
        <button className="btn btn--ghost" onClick={() => { setStatus({ state: 'idle' }); loadCaptcha(); }}>Send another enquiry</button>
      </div>
    );
  }

  const cities = ['Bhubaneswar', 'Cuttack', 'Puri', 'Other'];
  return (
    <form className={`form form--${type}`} onSubmit={submit} noValidate={false}>
      <div className="form__grid">
        <div className="field"><label htmlFor={`${type}-name`}>Full name *</label><input id={`${type}-name`} required minLength={2} maxLength={80} autoComplete="name" value={form.name} onChange={set('name')} /></div>
        <div className="field"><label htmlFor={`${type}-phone`}>Phone / WhatsApp *</label><input id={`${type}-phone`} type="tel" required pattern="[+]?[\d\s-]{7,16}" autoComplete="tel" value={form.phone} onChange={set('phone')} placeholder="+91" /></div>
        <div className="field"><label htmlFor={`${type}-email`}>Email</label><input id={`${type}-email`} type="email" maxLength={120} autoComplete="email" value={form.email} onChange={set('email')} /></div>
        {type === 'general' ? (
          <div className="field"><label htmlFor="g-service">Interested in</label>
            <select id="g-service" value={form.service} onChange={set('service')}><option value="">Select a service</option>{GENERAL_SERVICES.map((s) => <option key={s}>{s}</option>)}</select></div>
        ) : (
          <>
            <div className="field"><label htmlFor="e-type">Event type *</label>
              <select id="e-type" required value={form.event_type} onChange={set('event_type')}><option value="">Select event</option>{EVENT_TYPES.map((s) => <option key={s}>{s}</option>)}</select></div>
            <div className="field"><label htmlFor="e-date">Event date</label><input id="e-date" type="date" min={new Date().toISOString().slice(0, 10)} value={form.event_date} onChange={set('event_date')} /></div>
            <div className="field"><label htmlFor="e-guests">Approx. guests</label><input id="e-guests" type="number" min="0" max="100000" value={form.guests} onChange={set('guests')} /></div>
            <div className="field"><label htmlFor="e-city">City</label>
              <select id="e-city" value={form.city} onChange={set('city')}>{cities.map((c) => <option key={c}>{c}</option>)}</select></div>
            <div className="field"><label htmlFor="e-venue">Preferred venue / hotel</label>
              <input id="e-venue" list="venue-list" maxLength={120} value={form.venue} onChange={set('venue')} placeholder="Any, or name a hotel" />
              <datalist id="venue-list">{venues.map((v) => <option key={v.id} value={v.name} />)}</datalist></div>
            <div className="field"><label htmlFor="e-budget">Budget range</label>
              <select id="e-budget" value={form.budget} onChange={set('budget')}><option value="">Prefer not to say</option>{['Under ₹5 lakh', '₹5 – 10 lakh', '₹10 – 25 lakh', '₹25 – 50 lakh', 'Above ₹50 lakh'].map((b) => <option key={b}>{b}</option>)}</select></div>
          </>
        )}
        {type === 'general' && <div className="field field--full"><label htmlFor="g-subject">Subject</label><input id="g-subject" maxLength={140} value={form.subject} onChange={set('subject')} /></div>}
        <div className="field field--full"><label htmlFor={`${type}-msg`}>{type === 'event' ? 'Tell us about your event' : 'Message'}</label><textarea id={`${type}-msg`} rows={4} maxLength={3000} value={form.message} onChange={set('message')} /></div>
        <div className="hp" aria-hidden="true"><label>Website<input tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} /></label></div>
        <Captcha value={answer} onChange={setAnswer} captcha={captcha} reload={loadCaptcha} loading={loadingCaptcha} />
      </div>
      {status.state === 'error' && <p className="form__error" role="alert">{status.message}</p>}
      <button className="btn btn--primary btn--lg form__submit" disabled={status.state === 'sending'}>
        {status.state === 'sending' ? <><Loader2 className="spin" size={18} /> Sending…</> : <><Send size={18} /> {type === 'event' ? 'Send event enquiry' : 'Send enquiry'}</>}
      </button>
      <p className="form__privacy">We use your details only to respond to this enquiry.</p>
    </form>
  );
}
