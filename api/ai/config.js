export default function handler(req, res) {
  res.setHeader('Content-Type', 'application/json');
  return res.status(200).json({
    enabled: true,
    model_name: process.env.GEMINI_MODEL || 'gemini-flash-lite-latest',
    gemini_configured: Boolean(process.env.GEMINI_API_KEY),
  });
}
