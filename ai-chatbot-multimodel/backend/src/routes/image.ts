import { Router, Request, Response } from 'express';
import { ImageGenerationRequest } from '../../../shared/src/types';
import openaiService from '../services/providers/openai.service';
import { logger } from '../utils/logger';

const router = Router();

/**
 * POST /api/image/generate
 * Gera imagens usando DALL-E 3 ou outros provedores
 */
router.post('/generate', async (req: Request, res: Response) => {
  try {
    const request: ImageGenerationRequest = req.body;
    const { prompt, provider = 'dall-e', model, size = '1024x1024', quality = 'standard', n = 1 } = request;

    if (!prompt) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Campo "prompt" é obrigatório',
      });
    }

    logger.info(`🎨 Gerando imagem - Provedor: ${provider}`);

    // Por enquanto, apenas DALL-E 3
    const response = await openaiService.generateImage(
      prompt,
      model || 'dall-e-3',
      size,
      quality,
      n
    );

    res.json(response);
  } catch (error: any) {
    logger.error('❌ Erro no endpoint /image/generate:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: error.message || 'Erro ao gerar imagem',
    });
  }
});

/**
 * GET /api/image/providers
 * Lista provedores de imagem disponíveis
 */
router.get('/providers', (req: Request, res: Response) => {
  res.json({
    providers: [
      {
        id: 'dall-e',
        name: 'DALL-E 3 (OpenAI)',
        models: ['dall-e-3'],
        description: 'Equilíbrio ideal entre criatividade e precisão',
      },
      {
        id: 'imagen',
        name: 'Google Imagen 3',
        models: ['imagen-3'],
        description: 'Excelente fotorrealismo e compreensão de prompts',
        status: 'coming-soon',
      },
      {
        id: 'stable-diffusion',
        name: 'Stable Diffusion',
        models: ['stable-diffusion-xl-1024-v1-0'],
        description: 'Melhor para estilos artísticos e customização',
        status: 'coming-soon',
      },
    ],
  });
});

export default router;
