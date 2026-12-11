import { createApp } from './app.js';
import { db } from './db.js';
import { seedIfEmpty } from './seed.js';

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.startsWith('CHANGE_ME')) {
  console.error('\n  JWT_SECRET is not set. Copy server/.env.example to server/.env and set a long random value.\n');
  process.exit(1);
}
await seedIfEmpty();
const port = Number(process.env.PORT || 4000);
const server = createApp().listen(port, () => console.log(`Excelwork Group API running on http://localhost:${port}`));
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => { server.close(); db.close(); process.exit(0); });
