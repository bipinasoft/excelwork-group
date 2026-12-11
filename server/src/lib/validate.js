import { z } from 'zod';

const safeUrl = z.string().trim().max(1000).refine(
  (v) => v === '' || v.startsWith('/uploads/') || /^https:\/\/[^\s<>"']+$/i.test(v),
  'Must be an uploaded file or an https:// link',
);

function fieldSchema(f) {
  let s;
  switch (f.type) {
    case 'number': s = z.coerce.number().int().min(-1e9).max(1e9); break;
    case 'bool': s = z.union([z.boolean(), z.number(), z.string()]).transform((v) => (v === true || v === 1 || v === '1' || v === 'true' ? 1 : 0)); break;
    case 'select': s = z.enum(f.options); break;
    case 'media': s = safeUrl; break;
    case 'url': s = z.string().trim().max(500).refine((v) => v === '' || /^https:\/\/[^\s<>"']+$/i.test(v), 'Must start with https://'); break;
    default: s = z.string().trim().max(f.max || 2000);
  }
  if (f.required) {
    if (f.type === 'text' || f.type === 'textarea' || f.type === 'media') s = s.refine((v) => v !== '', `${f.label} is required`);
    return s;
  }
  return s.optional().nullable();
}

export function schemaFor(fields, { partial = false } = {}) {
  const shape = {};
  for (const [k, f] of Object.entries(fields)) shape[k] = fieldSchema(f);
  const obj = z.object(shape).strip();
  return partial ? obj.partial() : obj;
}

export function zodMessage(err) {
  return err.issues.map((i) => (i.message.startsWith('Invalid') ? `${i.path.join('.')}: ${i.message}` : i.message)).join('. ');
}

export const phoneRe = /^[+]?[\d\s-]{7,16}$/;
