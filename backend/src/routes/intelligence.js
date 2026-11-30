import { Router } from 'express';
import { analyzeCivicInput } from '../services/intelligence.js';
import { VOICE_PROMPTS } from '../services/voicePrompts.js';

const router = Router();

/**
 * POST /api/analyze
 * Analyzes voice transcript or typed text in Telugu, Hindi, or English.
 * Extracts categories, duration, locations, urgency, and provides follow-up prompts.
 */
router.post('/', async (req, res) => {
  try {
    const { text, language } = req.body;

    if (!text || typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Text input or spoken transcript is required for analysis.'
      });
    }

    const result = await analyzeCivicInput(text.trim(), language || null);
    const lang = result.data.language;
    const voiceGuidance = VOICE_PROMPTS[lang] || VOICE_PROMPTS.te;

    res.json({
      success: true,
      analysis: result,
      voiceGuidance
    });
  } catch (err) {
    console.error('Civic Intelligence analysis error:', err);
    res.status(500).json({
      success: false,
      error: 'Failed to process voice text in intelligence engine'
    });
  }
});

export default router;
