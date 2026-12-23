/**
 * Vercel Serverless Function: Fast, Realistic Human Voice via Gemini TTS.
 * IMPORTANT: Passes ONLY the clean reply text to `contents` so the model
 * never reads style instructions aloud!
 */

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const apiKey = process.env.GEMINI_API_KEY || '';
  if (!apiKey) return res.status(503).json({ error: 'TTS not configured' });

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const text = String(body.text || '')
    .replace(/[*#_`]/g, '')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/\/[a-z0-9\-/]+/gi, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 320);

  if (!text) return res.status(400).json({ error: 'Text required' });

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5500);
  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-lite-tts:generateContent?key=${encodeURIComponent(apiKey)}`;
    const r = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ parts: [{ text }] }],
        generationConfig: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Orus' },
            },
          },
        },
      }),
    });
    if (!r.ok) return res.status(502).json({ ok: false, status: r.status });
    const d = await r.json();
    const inline = d?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
    if (inline?.data) {
      return res.status(200).json({
        ok: true,
        mime_type: inline.mimeType || 'audio/wav',
        audio_base64: inline.data,
      });
    }
    return res.status(502).json({ ok: false, error: 'No audio returned' });
  } catch {
    return res.status(504).json({ ok: false, error: 'TTS timeout' });
  } finally {
    clearTimeout(timer);
  }
}
