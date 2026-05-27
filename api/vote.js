import { kv } from '@vercel/kv';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).end();

  const { id, optionIndex } = req.body ?? {};
  if (!id || optionIndex === undefined) return res.status(400).json({ error: 'Missing params' });

  const poll = await kv.get(`poll:${id}`);
  if (!poll) return res.status(404).json({ error: 'Poll not found' });

  const idx = Number(optionIndex);
  if (idx < 0 || idx >= poll.options.length) return res.status(400).json({ error: 'Invalid option' });

  await kv.hincrby(`votes:${id}`, String(idx), 1);

  return res.json({ ok: true });
}
