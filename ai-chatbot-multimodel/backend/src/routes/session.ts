import { Router, Request, Response } from 'express';
import { ChatSession } from '../../../shared/src/types';
import { logger } from '../utils/logger';

const router = Router();

// In-memory storage (substituir por banco de dados em produção)
const sessions: Map<string, ChatSession> = new Map();

/**
 * POST /api/sessions
 * Cria uma nova sessão de chat
 */
router.post('/', (req: Request, res: Response) => {
  try {
    const { userId, title } = req.body;

    const session: ChatSession = {
      id: `session_${Date.now()}`,
      userId: userId || 'anonymous',
      title: title || 'Nova Conversa',
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    sessions.set(session.id, session);

    logger.info(`📝 Nova sessão criada: ${session.id}`);

    res.status(201).json(session);
  } catch (error: any) {
    logger.error('❌ Erro ao criar sessão:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: error.message,
    });
  }
});

/**
 * GET /api/sessions/:id
 * Recupera uma sessão específica
 */
router.get('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const session = sessions.get(id);

    if (!session) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Sessão não encontrada',
      });
    }

    res.json(session);
  } catch (error: any) {
    logger.error('❌ Erro ao recuperar sessão:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: error.message,
    });
  }
});

/**
 * GET /api/sessions
 * Lista todas as sessões de um usuário
 */
router.get('/', (req: Request, res: Response) => {
  try {
    const { userId = 'anonymous' } = req.query;

    const userSessions = Array.from(sessions.values()).filter(
      s => s.userId === userId
    );

    res.json({
      sessions: userSessions,
      total: userSessions.length,
    });
  } catch (error: any) {
    logger.error('❌ Erro ao listar sessões:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: error.message,
    });
  }
});

/**
 * PATCH /api/sessions/:id
 * Atualiza uma sessão (adicionar mensagem, etc.)
 */
router.patch('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { message, title } = req.body;

    const session = sessions.get(id);

    if (!session) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Sessão não encontrada',
      });
    }

    if (message) {
      session.messages.push(message);
    }

    if (title) {
      session.title = title;
    }

    session.updatedAt = Date.now();

    sessions.set(id, session);

    logger.info(`📝 Sessão atualizada: ${id}`);

    res.json(session);
  } catch (error: any) {
    logger.error('❌ Erro ao atualizar sessão:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: error.message,
    });
  }
});

/**
 * DELETE /api/sessions/:id
 * Deleta uma sessão
 */
router.delete('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const deleted = sessions.delete(id);

    if (!deleted) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Sessão não encontrada',
      });
    }

    logger.info(`🗑️ Sessão deletada: ${id}`);

    res.status(204).send();
  } catch (error: any) {
    logger.error('❌ Erro ao deletar sessão:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: error.message,
    });
  }
});

export default router;
