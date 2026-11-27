import fs from 'node:fs';
import path from 'node:path';

const input = process.argv[2] || 'progress.json';
const output = process.argv[3] || 'migrations/import-progress.sql';
if (!fs.existsSync(input)) {
  console.error(`File tidak ditemukan: ${input}`);
  process.exit(1);
}

let data;
try { data = JSON.parse(fs.readFileSync(input, 'utf8')); }
catch (error) { console.error(`progress.json tidak valid: ${error.message}`); process.exit(1); }
if (!data || typeof data !== 'object' || Array.isArray(data)) {
  console.error('Format progress.json harus berupa object dengan username sebagai key.');
  process.exit(1);
}

const q = (value) => `'${String(value).replaceAll("'", "''")}'`;
const statements = ['-- Generated from your existing progress.json. Review before importing.'];
let count = 0;
for (const [key, value] of Object.entries(data)) {
  if (!/^[a-zA-Z0-9_]{3,18}$/.test(key) || !value || typeof value !== 'object') continue;
  const profile = { ...value, username: key };
  profile.completed = Array.isArray(profile.completed) ? profile.completed : [];
  profile.difficult = Array.isArray(profile.difficult) ? profile.difficult : [];
  profile.listening = profile.listening && typeof profile.listening === 'object'
    ? profile.listening : { sessions: 0, answers: 0, correct: 0, levels: {}, words: {} };
  const updatedAt = profile.updatedAt || profile.createdAt || new Date().toISOString();
  statements.push(`INSERT INTO profiles (username, profile_json, updated_at) VALUES (${q(key)}, ${q(JSON.stringify(profile))}, ${q(updatedAt)}) ON CONFLICT(username) DO UPDATE SET profile_json = excluded.profile_json, updated_at = excluded.updated_at;`);
  count++;
}
if (!count) {
  console.error('Tidak ada profil valid yang ditemukan di progress.json.');
  process.exit(1);
}
fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, statements.join('\n') + '\n', 'utf8');
console.log(`${count} profil berhasil dikonversi ke ${output}`);
