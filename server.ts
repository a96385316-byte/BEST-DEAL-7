import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '10mb' }));

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

const STYLE_RESULT_SCHEMA = {
  type: 'object',
  properties: {
    faceShape: { type: 'string', description: 'Detected or given face shape: Oval, Round, Square, or Diamond.' },
    skinTone: { type: 'string', description: 'Detected or given skin tone: Fair, Wheatish, Dusky, or Deep.' },
    bodyType: { type: 'string', description: 'Detected or given body type: Slim, Athletic, or Broad.' },
    overallVibe: { type: 'string', description: 'Concise 1-2 sentence styling direction.' },
    recommendedColors: {
      type: 'array',
      items: { type: 'string' },
      description: '4 flattering clothing color names for the user.',
    },
    hairAndBeardTip: { type: 'string', description: 'One concise hairstyle or beard grooming suggestion.' },
    fitTip: { type: 'string', description: 'One concise silhouette/fit tip for the body type.' },
    slotNotes: {
      type: 'object',
      properties: {
        Topwear: { type: 'string' },
        Bottomwear: { type: 'string' },
        Watch: { type: 'string' },
        Shoes: { type: 'string' },
        Accessories: { type: 'string' },
      },
      required: ['Topwear', 'Bottomwear', 'Watch', 'Shoes', 'Accessories'],
    },
  },
  required: [
    'faceShape',
    'skinTone',
    'bodyType',
    'overallVibe',
    'recommendedColors',
    'hairAndBeardTip',
    'fitTip',
    'slotNotes',
  ],
} as const;

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    aiConfigured: Boolean(process.env.GEMINI_API_KEY),
  });
});

app.post('/api/analyze-style', async (req, res) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(503).json({
      error: 'Gemini API key is not configured in Settings > Secrets.',
    });
    return;
  }

  const body = req.body ?? {};
  const imageBase64 = typeof body.imageBase64 === 'string' ? body.imageBase64.trim() : '';
  const mimeType = typeof body.mimeType === 'string' ? body.mimeType.trim() : '';
  const faceShape = typeof body.faceShape === 'string' ? body.faceShape.slice(0, 40) : 'Oval';
  const skinTone = typeof body.skinTone === 'string' ? body.skinTone.slice(0, 40) : 'Wheatish';
  const bodyType = typeof body.bodyType === 'string' ? body.bodyType.slice(0, 40) : 'Athletic';
  const styleType = typeof body.styleType === 'string' ? body.styleType.slice(0, 60) : 'Casual';
  const budgetLabel = typeof body.budgetLabel === 'string' ? body.budgetLabel.slice(0, 40) : 'No Limit';

  if (imageBase64) {
    if (!ALLOWED_MIME_TYPES.has(mimeType)) {
      res.status(400).json({ error: 'Please upload a valid JPEG, PNG, or WebP photo.' });
      return;
    }
    if (imageBase64.length > 8_000_000) {
      res.status(400).json({ error: 'Image is too large. Please choose a photo under 5 MB.' });
      return;
    }
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });

  const promptText = imageBase64
    ? `Analyze this user photo strictly for positive, respectful fashion styling (do not identify the person). Detect approximate faceShape (Oval/Round/Square/Diamond), skinTone (Fair/Wheatish/Dusky/Deep), and bodyType (Slim/Athletic/Broad). The user wants a "${styleType}" look within a "${budgetLabel}" budget. Recommend 4 flattering colors, 1 concise hairstyle/beard tip, 1 body-fit tip, and crisp 1-line styling notes for each of these 5 slots: Topwear, Bottomwear, Watch, Shoes, Accessories.`
    : `Create a tailored men's/unisex Indian fashion styling recommendation for Face Shape: ${faceShape}, Skin Tone: ${skinTone}, Body Type: ${bodyType}, Occasion/Style: ${styleType}, Total Budget: ${budgetLabel}. Return 4 flattering colors, 1 concise hairstyle/beard tip, 1 body-fit tip, and crisp 1-line styling notes for each of these 5 slots: Topwear, Bottomwear, Watch, Shoes, Accessories.`;

  try {
    const input = imageBase64
      ? [
          {
            type: 'image' as const,
            mime_type: mimeType as 'image/jpeg' | 'image/png' | 'image/webp',
            data: imageBase64,
          },
          {
            type: 'text' as const,
            text: promptText,
          },
        ]
      : promptText;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'You are an upbeat, practical Indian personal stylist. Keep every tip sharp, modern, flattering, and concise. Return valid JSON matching the schema.',
      input,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: STYLE_RESULT_SCHEMA,
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(502).json({ error: 'The stylist returned an empty response. Please try again.' });
      return;
    }

    const parsed = JSON.parse(rawText);
    res.json({ result: parsed, source: 'gemini' });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to analyze style right now.';
    const status = message.includes('429') || message.includes('RESOURCE_EXHAUSTED') ? 429 : 502;
    res.status(status).json({ error: message });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (isProd) {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
        watch: process.env.DISABLE_HMR === 'true' ? null : {},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
