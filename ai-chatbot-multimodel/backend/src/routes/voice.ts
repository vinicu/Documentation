import { Router, Request, Response } from 'express';
import { VoiceRequest } from '../../../shared/src/types';
import openaiService from '../services/providers/openai.service';
import { logger } from '../utils/logger';

const router = Router();

/**
 * POST /api/voice/tts
 * Text-to-Speech
 */
router.post('/tts', async (req: Request, res: Response) => {
  try {
    const { text, voice = 'alloy', provider = 'openai-tts' } = req.body;

    if (!text) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Campo "text" é obrigatório',
      });
    }

    logger.info(`🔊 TTS - Voz: ${voice}`);

    const response = await openaiService.synthesizeSpeech(text, voice);
    res.json(response);
  } catch (error: any) {
    logger.error('❌ Erro TTS:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: error.message,
    });
  }
});

/**
 * POST /api/voice/stt
 * Speech-to-Text (placeholder)
 */
router.post('/stt', async (req: Request, res: Response) => {
  try {
    logger.info('🎤 STT requisição recebida');

    // Placeholder - requer upload de arquivo
    res.status(501).json({
      error: 'Not Implemented',
      message: 'Upload de áudio em desenvolvimento',
    });
  } catch (error: any) {
    logger.error('❌ Erro STT:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: error.message,
    });
  }
});

export default router;
