import { json, validUsername, defaultProfile, readProfile, writeProfile, readJson } from '../_shared.js';

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ error: 'Database D1 belum dikonfigurasi.' }, 503);
  try {
    const body = await readJson(request);
    const username = String(body.username || '').trim();
    if (!validUsername(username)) {
      return json({ error: 'Username harus 3-18 karakter, huruf, angka, atau underscore.' }, 400);
    }
    let profile = await readProfile(env.DB, username);
    if (!profile) {
      profile = defaultProfile(username);
      await writeProfile(env.DB, profile);
    }
    return json({ profile });
  } catch (error) {
    return json({ error: error.message || 'Gagal memproses login.' }, 400);
  }
}
