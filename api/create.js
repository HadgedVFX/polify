import { kv } from '@vercel/kv';

function genId() {
  const chars = 'abcdefghijkmnpqrstuvwxyz23456789';
  return Array.from({ length: 7 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).end();

  const { question, options } = req.body ?? {};
  if (!question?.trim() || !Array.isArray(options) || options.length < 2) {
    return res.status(400).json({ error: 'Invalid poll data' });
  }

  const id = genId();
  const cleanOpts = options.map(o => String(o).trim()).filter(Boolean);

  await kv.set(`poll:${id}`, {
    question: question.trim(),
    options: cleanOpts,
    created: Date.now(),
  }, { ex: 60 * 60 * 24 * 90 });

  const pipeline = kv.pipeline();
  cleanOpts.forEach((_, i) => pipeline.hset(`votes:${id}`, { [String(i)]: 0 }));
  pipeline.expire(`votes:${id}`, 60 * 60 * 24 * 90);
  await pipeline.exec();

  return res.json({ id });
}
