export const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  }
});

export const validUsername = (name) => /^[a-zA-Z0-9_]{3,18}$/.test(String(name || '').trim());

export function defaultProfile(username) {
  return {
    username,
    xp: 0,
    completed: [],
    difficult: [],
    answers: 0,
    correct: 0,
    listening: { sessions: 0, answers: 0, correct: 0, levels: {}, words: {} },
    createdAt: new Date().toISOString()
  };
}

export async function readProfile(db, username) {
  const row = await db.prepare('SELECT profile_json FROM profiles WHERE username = ?')
    .bind(username).first();
  if (!row) return null;
  try {
    const profile = JSON.parse(row.profile_json);
    return profile && typeof profile === 'object' ? profile : null;
  } catch {
    return null;
  }
}

export async function writeProfile(db, profile) {
  await db.prepare(`INSERT INTO profiles (username, profile_json, updated_at)
    VALUES (?, ?, ?)
    ON CONFLICT(username) DO UPDATE SET
      profile_json = excluded.profile_json,
      updated_at = excluded.updated_at`)
    .bind(profile.username, JSON.stringify(profile), new Date().toISOString()).run();
}

export async function readJson(request) {
  const raw = await request.text();
  if (!raw) throw new Error('Body permintaan kosong.');
  if (raw.length > 100000) throw new Error('Data terlalu besar.');
  try { return JSON.parse(raw); }
  catch { throw new Error('JSON permintaan tidak valid.'); }
}
