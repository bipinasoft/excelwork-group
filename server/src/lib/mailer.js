import nodemailer from 'nodemailer';

let transporter;
function getTransport() {
  const { SMTP_USER, SMTP_APP_PASSWORD } = process.env;
  if (!SMTP_USER || !SMTP_APP_PASSWORD || SMTP_APP_PASSWORD.startsWith('YOUR_')) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: Number(process.env.SMTP_PORT || 465),
      secure: Number(process.env.SMTP_PORT || 465) === 465,
      auth: { user: SMTP_USER, pass: SMTP_APP_PASSWORD.replace(/\s+/g, '') },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
    });
  }
  return transporter;
}

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const LABELS = {
  name: 'Name', phone: 'Phone', email: 'Email', service: 'Service', subject: 'Subject',
  event_type: 'Event type', event_date: 'Event date', guests: 'Guests', city: 'City',
  venue: 'Preferred venue', budget: 'Budget', message: 'Message',
};

export async function sendEnquiryEmail(enquiry) {
  const t = getTransport();
  if (!t) return { sent: false, reason: 'SMTP not configured' };
  const isEvent = enquiry.type === 'event';
  const to = isEvent ? (process.env.EVENT_ENQUIRY_TO || process.env.ENQUIRY_TO) : process.env.ENQUIRY_TO;
  if (!to) return { sent: false, reason: 'No recipient configured' };

  const rows = Object.entries(LABELS)
    .filter(([k]) => enquiry[k] !== undefined && enquiry[k] !== null && enquiry[k] !== '')
    .map(([k, label]) => `<tr><td style="padding:8px 12px;background:#f6f3ec;font-weight:600;width:160px">${label}</td><td style="padding:8px 12px">${esc(enquiry[k]).replace(/\n/g, '<br>')}</td></tr>`)
    .join('');
  const accent = isEvent ? '#7a1f35' : '#0b1b34';
  const html = `<div style="font-family:Arial,sans-serif;max-width:640px;margin:auto;border:1px solid #e5e0d5">
    <div style="background:${accent};color:#fff;padding:18px 20px"><b style="font-size:18px">Excelwork Group</b><br>
    <span style="color:#f5a524">${isEvent ? 'New Event Management enquiry' : 'New website enquiry'} #${enquiry.id}</span></div>
    <table style="border-collapse:collapse;width:100%;font-size:14px">${rows}</table>
    <p style="padding:12px 20px;color:#777;font-size:12px">Sent from the website enquiry form. Reply directly to respond to the customer.</p></div>`;
  const text = Object.entries(LABELS).filter(([k]) => enquiry[k]).map(([k, l]) => `${l}: ${enquiry[k]}`).join('\n');

  await t.sendMail({
    from: `"Excelwork Group Website" <${process.env.SMTP_USER}>`,
    to,
    replyTo: enquiry.email || undefined,
    subject: `${isEvent ? '[Event] ' + (enquiry.event_type || 'Enquiry') : '[Enquiry] ' + (enquiry.service || enquiry.subject || 'Website')} – ${enquiry.name}`,
    text,
    html,
  });
  return { sent: true };
}
