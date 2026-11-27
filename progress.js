import { json, validUsername, readProfile, writeProfile, readJson } from '../_shared.js';

export async function onRequestGet({ request, env }) {
  if (!env.DB) return json({ error: 'Database D1 belum dikonfigurasi.' }, 503);
  const username = String(new URL(request.url).searchParams.get('username') || '').trim();
  if (!validUsername(username)) return json({ error: 'Username tidak valid.' }, 400);
  try {
    const profile = await readProfile(env.DB, username);
    if (!profile) return json({ error: 'Profil belum ditemukan.' }, 404);
    return json({ profile });
  } catch {
    return json({ error: 'Gagal membaca progres dari database.' }, 500);
  }
}

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ error: 'Database D1 belum dikonfigurasi.' }, 503);
  try {
    const body = await readJson(request);
    const username = String(body.username || '').trim();
    if (!validUsername(username)) return json({ error: 'Username tidak valid.' }, 400);

    const existing = await readProfile(env.DB, username);
    if (!existing) return json({ error: 'Profil tidak ditemukan. Silakan login ulang.' }, 404);

    const answers = Math.max(0, Number(body.answers) || 0);
    const oldListening = existing.listening && typeof existing.listening === 'object'
      ? existing.listening : { sessions: 0, answers: 0, correct: 0 };
    const incomingListening = body.listening && typeof body.listening === 'object'
      ? body.listening : oldListening;
    const listeningAnswers = Math.max(0, Number(incomingListening.answers) || 0);

    const profile = {
      ...existing,
      username,
      xp: Math.max(0, Math.min(1000000, Number(body.xp) || 0)),
      completed: Array.isArray(body.completed) ? [...new Set(body.completed.map(String))].slice(0, 500) : (existing.completed || []),
      difficult: Array.isArray(body.difficult) ? [...new Set(body.difficult.map(String))].slice(0, 500) : (existing.difficult || []),
      answers,
      correct: Math.max(0, Math.min(answers, Number(body.correct) || 0)),
      listening: {
        ...oldListening,
        ...incomingListening,
        sessions: Math.max(0, Number(incomingListening.sessions) || 0),
        answers: listeningAnswers,
        correct: Math.max(0, Math.min(listeningAnswers, Number(incomingListening.correct) || 0)),
        levels: incomingListening.levels && typeof incomingListening.levels === 'object' ? incomingListening.levels : (oldListening.levels || {}),
        words: incomingListening.words && typeof incomingListening.words === 'object' ? incomingListening.words : (oldListening.words || {})
      },
      updatedAt: new Date().toISOString()
    };
    await writeProfile(env.DB, profile);
    return json({ saved: true, profile });
  } catch (error) {
    return json({ error: error.message || 'Gagal menyimpan progres.' }, 400);
  }
}
