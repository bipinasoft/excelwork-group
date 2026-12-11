// Usage: npm run create-admin -- email@example.com "StrongPassword123"
import bcrypt from 'bcryptjs';
import { db } from './db.js';
const [email = process.env.ADMIN_EMAIL, password = process.env.ADMIN_PASSWORD] = process.argv.slice(2);
if (!email || !password || password.length < 10) { console.error('Provide an email and a password of at least 10 characters.'); process.exit(1); }
const hash = bcrypt.hashSync(password, 12);
db.prepare('INSERT INTO admin_users (email, password_hash) VALUES (?, ?) ON CONFLICT(email) DO UPDATE SET password_hash = excluded.password_hash, token_version = token_version + 1').run(email, hash);
console.log(`Admin ready: ${email}`);
