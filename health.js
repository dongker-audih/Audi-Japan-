import { json } from '../_shared.js';

export async function onRequestGet({ env }) {
  if (!env.DB) return json({ ok: false, error: 'Binding D1 bernama DB belum dikonfigurasi.' }, 503);
  try {
    await env.DB.prepare('SELECT 1 AS ok').first();
    return json({ ok: true, app: 'Audi Japan', storage: 'D1' });
  } catch (error) {
    return json({ ok: false, error: 'Database D1 belum siap.', detail: error.message }, 503);
  }
}
