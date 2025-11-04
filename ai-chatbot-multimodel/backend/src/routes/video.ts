import { Router, Request, Response } from 'express';
import { VideoGenerationRequest } from '../../../shared/src/types';
import { logger } from '../utils/logger';

const router = Router();

/**
 * POST /api/video/generate
 * Gera vídeos (placeholder - APIs em private beta)
 */
router.post('/generate', async (req: Request, res: Response) => {
  try {
    const request: VideoGenerationRequest = req.body;
    const { prompt, provider = 'veo' } = request;

    if (!prompt) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Campo "prompt" é obrigatório',
      });
    }

    logger.info(`🎬 Requisição de geração de vídeo - Provedor: ${provider}`);

    // Placeholder: APIs de vídeo ainda não estão públicas
    res.status(503).json({
      error: 'Service Unavailable',
      message: 'Geração de vídeo ainda não disponível. Provedores em private beta.',
      providers: {
        veo: 'Google Veo - Private Beta',
        kling: 'Kling AI - Waitlist',
        minimax: 'Minimax - Limited Access',
        sora: 'OpenAI Sora - Not Public',
      },
    });
  } catch (error: any) {
    logger.error('❌ Erro no endpoint /video/generate:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: error.message,
    });
  }
});

/**
 * GET /api/video/providers
 */
router.get('/providers', (req: Request, res: Response) => {
  res.json({
    providers: [
      {
        id: 'veo',
        name: 'Google Veo',
        description: 'Cinema em alta definição',
        status: 'private-beta',
      },
      {
        id: 'kling',
        name: 'Kling AI',
        description: 'Realismo físico avançado',
        status: 'waitlist',
      },
      {
        id: 'minimax',
        name: 'Minimax',
        description: 'Animações e estilos específicos',
        status: 'limited-access',
      },
      {
        id: 'sora',
        name: 'OpenAI Sora',
        description: 'Narrativas longas',
        status: 'not-public',
      },
    ],
  });
});

export default router;
