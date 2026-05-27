import { kv } from '@vercel/kv';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 'no-store');

  const { id } = req.query;
  if (!id) return res.status(400).json({ error: 'Missing id' });

  const [poll, rawVotes] = await Promise.all([
    kv.get(`poll:${id}`),
    kv.hgetall(`votes:${id}`),
  ]);

  if (!poll) return res.status(404).json({ error: 'Poll not found' });

  const votes = poll.options.map((_, i) => Number(rawVotes?.[String(i)] ?? 0));

  return res.json({ ...poll, votes });
}
