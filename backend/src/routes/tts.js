import { Router } from 'express';

const router = Router();

/**
 * Split text into chunks safe for Google Translate TTS (max ~150 chars per chunk)
 */
function splitTextIntoChunks(text, maxLen = 150) {
  if (text.length <= maxLen) return [text];

  const sentences = text.match(/[^.!?,\n]+[.!?,\n]?/g) || [text];
  const chunks = [];
  let current = '';

  for (const sentence of sentences) {
    if ((current + sentence).length <= maxLen) {
      current += sentence;
    } else {
      if (current.trim()) chunks.push(current.trim());
      // If a single sentence is longer than maxLen, split by words
      if (sentence.length > maxLen) {
        const words = sentence.split(' ');
        let wordChunk = '';
        for (const w of words) {
          if ((wordChunk + ' ' + w).length <= maxLen) {
            wordChunk += (wordChunk ? ' ' : '') + w;
          } else {
            if (wordChunk) chunks.push(wordChunk);
            wordChunk = w;
          }
        }
        if (wordChunk) current = wordChunk;
      } else {
        current = sentence;
      }
    }
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks.length ? chunks : [text.slice(0, maxLen)];
}

/**
 * GET /api/tts
 * Proxy endpoint to generate high-clarity Telugu, Hindi, or English TTS audio.
 * Query params:
 *   - text: The sentence/script to speak
 *   - lang: 'te', 'hi', or 'en' (default: 'te')
 */
router.get('/', async (req, res) => {
  try {
    const { text, lang = 'te' } = req.query;

    if (!text || typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({ error: 'Query parameter "text" is required.' });
    }

    const cleanText = text.trim();
    // Normalize language code for Google Translate TTS
    let ttsLang = 'te';
    if (lang.startsWith('hi')) ttsLang = 'hi';
    else if (lang.startsWith('en')) ttsLang = 'en';
    else if (lang.startsWith('te')) ttsLang = 'te';

    const chunks = splitTextIntoChunks(cleanText, 140);
    const audioBuffers = [];

    for (const chunk of chunks) {
      const url = `https://translate.google.com/translate_tts?ie=UTF-8&tl=${ttsLang}&client=tw-ob&q=${encodeURIComponent(chunk)}`;
      
      const upstreamRes = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Referer': 'https://translate.google.com/'
        }
      });

      if (!upstreamRes.ok) {
        throw new Error(`Upstream TTS failed with status ${upstreamRes.status}`);
      }

      const arrayBuffer = await upstreamRes.arrayBuffer();
      audioBuffers.push(Buffer.from(arrayBuffer));
    }

    const combinedBuffer = Buffer.concat(audioBuffers);

    res.set({
      'Content-Type': 'audio/mpeg',
      'Content-Length': combinedBuffer.length,
      'Cache-Control': 'public, max-age=86400',
      'Accept-Ranges': 'bytes'
    });

    return res.send(combinedBuffer);
  } catch (err) {
    console.warn('[TTS Proxy] Audio stream error:', err.message);
    // Graceful error response so client knows to fall back to speech synthesis / visual reading
    return res.status(503).json({
      error: 'TTS stream unavailable',
      message: err.message
    });
  }
});

export default router;
