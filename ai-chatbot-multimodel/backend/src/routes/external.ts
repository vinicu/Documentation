import { Router, Request, Response } from 'express';
import { ExternalActionRequest, ExternalService } from '../../../shared/src/types';
import { logger } from '../utils/logger';

const router = Router();

/**
 * POST /api/external/action
 * Executa ações em serviços externos
 */
router.post('/action', async (req: Request, res: Response) => {
  try {
    const request: ExternalActionRequest = req.body;
    const { service, action, parameters } = request;

    if (!service || !action) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Campos "service" e "action" são obrigatórios',
      });
    }

    logger.info(`🔗 Ação externa - Serviço: ${service}, Ação: ${action}`);

    // Placeholder - integrações em desenvolvimento
    res.status(501).json({
      error: 'Not Implemented',
      message: `Integração com ${service} em desenvolvimento`,
      availableServices: [
        ExternalService.GOOGLE_CALENDAR,
        ExternalService.TRELLO,
        ExternalService.SLACK,
        ExternalService.NOTION,
        ExternalService.GITHUB,
      ],
    });
  } catch (error: any) {
    logger.error('❌ Erro external action:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: error.message,
    });
  }
});

/**
 * GET /api/external/services
 * Lista serviços externos disponíveis
 */
router.get('/services', (req: Request, res: Response) => {
  res.json({
    services: [
      {
        id: ExternalService.GOOGLE_CALENDAR,
        name: 'Google Calendar',
        description: 'Agendamento de eventos',
        status: 'coming-soon',
      },
      {
        id: ExternalService.TRELLO,
        name: 'Trello',
        description: 'Gerenciamento de tarefas',
        status: 'coming-soon',
      },
      {
        id: ExternalService.SLACK,
        name: 'Slack',
        description: 'Notificações e mensagens',
        status: 'coming-soon',
      },
      {
        id: ExternalService.NOTION,
        name: 'Notion',
        description: 'Documentação e notas',
        status: 'coming-soon',
      },
      {
        id: ExternalService.GITHUB,
        name: 'GitHub',
        description: 'Repositórios e issues',
        status: 'coming-soon',
      },
    ],
  });
});

export default router;
