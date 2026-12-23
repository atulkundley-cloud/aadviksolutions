/**
 * Vercel Serverless Function: Realistic Human Voice Synthesis via Gemini TTS.
 * Voice Persona: Calm, warm, experienced ~40-year-old Indian male business consultant.
 * Returns playable audio/wav straight to the browser — GEMINI_API_KEY stays server-side.
 */

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const apiKey = process.env.GEMINI_API_KEY || '';
  if (!apiKey) return res.status(503).json({ error: 'TTS not configured' });

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const text = String(body.text || '').replace(/[*#_`]/g, '').trim().slice(0, 600);
  if (!text) return res.status(400).json({ error: 'Text required' });

  const prompt = `Speak the following message naturally in a calm, warm, mature, experienced 40-year-old Indian male business advisor voice. Maintain a polite, reassuring, professional human tone and natural Indian accent matching the language of the text:\n\n${text}`;

  const models = ['gemini-3.8-flash-lite-tts', 'gemini-3.8-flash-tts'];
  for (const model of models) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const r = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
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
      if (!r.ok) continue;
      const d = await r.json();
      const inline = d?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
      if (inline?.data && inline?.mimeType && inline.mimeType.includes('wav')) {
        return res.status(200).json({
          ok: true,
          model_used: model,
          mime_type: inline.mimeType,
          audio_base64: inline.data,
        });
      }
    } catch {}
    finally {
      clearTimeout(timer);
    }
  }

  return res.status(502).json({ ok: false, error: 'TTS temporarily unavailable' });
}
