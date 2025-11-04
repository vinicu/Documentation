import { Router, Request, Response } from 'express';
import { ChatRequest, LLMProvider } from '../../../shared/src/types';
import routerService from '../services/router.service';
import openaiService from '../services/providers/openai.service';
import claudeService from '../services/providers/claude.service';
import geminiService from '../services/providers/gemini.service';
import { logger } from '../utils/logger';

const router = Router();

/**
 * POST /api/chat
 * Endpoint principal para chat multi-modelo
 */
router.post('/', async (req: Request, res: Response) => {
  try {
    const chatRequest: ChatRequest = req.body;
    const { messages, provider, model, temperature, maxTokens, mode = 'auto' } = chatRequest;

    if (!messages || messages.length === 0) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Campo "messages" é obrigatório e não pode estar vazio',
      });
    }

    logger.info(`📨 Nova requisição de chat - Modo: ${mode}`);

    // Se modo manual e provedor especificado, usar diretamente
    if (mode === 'manual' && provider && model) {
      logger.info(`🎯 Modo manual - Provedor: ${provider}, Modelo: ${model}`);

      let response;
      switch (provider) {
        case LLMProvider.OPENAI:
          response = await openaiService.chat(messages, model, temperature, maxTokens);
          break;
        case LLMProvider.CLAUDE:
          response = await claudeService.chat(messages, model, temperature, maxTokens || 4096);
          break;
        case LLMProvider.GEMINI:
          response = await geminiService.chat(messages, model, temperature, maxTokens);
          break;
        default:
          return res.status(400).json({
            error: 'Bad Request',
            message: `Provedor "${provider}" não suportado`,
          });
      }

      return res.json(response);
    }

    // Modo automático: usar roteador inteligente
    logger.info('🧠 Modo automático - Usando roteador inteligente');

    const lastMessage = messages[messages.length - 1];
    const routingDecision = await routerService.route(
      lastMessage.content,
      messages.length - 1,
      {
        mode: 'auto',
        qualityPreference: 'balanced',
      }
    );

    logger.info(`✨ Roteamento: ${routingDecision.provider} - ${routingDecision.model}`);
    logger.info(`💡 Razão: ${routingDecision.reasoning}`);

    // Executar com o provedor escolhido
    let response;
    switch (routingDecision.provider) {
      case LLMProvider.OPENAI:
        response = await openaiService.chat(
          messages,
          routingDecision.model,
          temperature,
          maxTokens
        );
        break;
      case LLMProvider.CLAUDE:
        response = await claudeService.chat(
          messages,
          routingDecision.model,
          temperature,
          maxTokens || 4096
        );
        break;
      case LLMProvider.GEMINI:
        response = await geminiService.chat(
          messages,
          routingDecision.model,
          temperature,
          maxTokens
        );
        break;
      default:
        return res.status(500).json({
          error: 'Internal Server Error',
          message: 'Provedor roteado não está implementado',
        });
    }

    // Adicionar informações de roteamento à resposta
    const enrichedResponse = {
      ...response,
      routing: {
        decision: routingDecision.reasoning,
        confidence: routingDecision.confidence,
        alternatives: routingDecision.alternatives,
      },
    };

    res.json(enrichedResponse);
  } catch (error: any) {
    logger.error('❌ Erro no endpoint /chat:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: error.message || 'Erro ao processar requisição de chat',
    });
  }
});

/**
 * POST /api/chat/stream
 * Endpoint para chat com streaming (respostas em tempo real)
 */
router.post('/stream', async (req: Request, res: Response) => {
  try {
    const chatRequest: ChatRequest = req.body;
    const { messages, provider, model, temperature } = chatRequest;

    if (!messages || messages.length === 0) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Campo "messages" é obrigatório',
      });
    }

    logger.info('📨 Nova requisição de chat stream');

    // Configurar streaming SSE
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    // Determinar provedor
    const effectiveProvider = provider || LLMProvider.CLAUDE;

    let streamGenerator;
    switch (effectiveProvider) {
      case LLMProvider.CLAUDE:
        streamGenerator = claudeService.chatStream(messages, model, temperature);
        break;
      case LLMProvider.GEMINI:
        streamGenerator = geminiService.chatStream(messages, model, temperature);
        break;
      default:
        return res.status(400).json({
          error: 'Bad Request',
          message: 'Streaming não suportado para este provedor',
        });
    }

    // Enviar chunks via SSE
    for await (const chunk of streamGenerator) {
      res.write(`data: ${JSON.stringify({ chunk })}\n\n`);
    }

    res.write('data: [DONE]\n\n');
    res.end();
  } catch (error: any) {
    logger.error('❌ Erro no endpoint /chat/stream:', error);
    if (!res.headersSent) {
      res.status(500).json({
        error: 'Internal Server Error',
        message: error.message,
      });
    }
  }
});

/**
 * GET /api/chat/providers
 * Lista provedores disponíveis
 */
router.get('/providers', (req: Request, res: Response) => {
  res.json({
    providers: [
      {
        id: LLMProvider.OPENAI,
        name: 'OpenAI',
        models: ['gpt-4o', 'gpt-4o-mini', 'gpt-4-turbo-preview'],
        capabilities: ['text', 'multimodal', 'vision'],
        description: 'O "resolvedor" rápido e multimodal',
      },
      {
        id: LLMProvider.CLAUDE,
        name: 'Claude (Anthropic)',
        models: ['claude-3-5-sonnet-20241022', 'claude-3-opus-20240229', 'claude-3-haiku-20240307'],
        capabilities: ['text', 'code', 'analysis'],
        description: 'O "escritor" denso, ótimo para código e textos longos',
      },
      {
        id: LLMProvider.GEMINI,
        name: 'Gemini (Google)',
        models: ['gemini-1.5-pro', 'gemini-1.5-flash', 'gemini-1.0-pro'],
        capabilities: ['text', 'vision', 'long-context'],
        description: 'O "contexto" gigante, para analisar docs e vídeos (até 1M tokens)',
      },
      {
        id: LLMProvider.PERPLEXITY,
        name: 'Perplexity',
        models: ['sonar-medium-online', 'sonar-small-online'],
        capabilities: ['web-search', 'real-time'],
        description: 'A "pesquisa" em tempo real, para respostas baseadas na web',
      },
      {
        id: LLMProvider.MISTRAL,
        name: 'Mistral',
        models: ['mixtral-8x22b', 'mixtral-8x7b', 'mistral-small'],
        capabilities: ['text', 'fast'],
        description: 'O "open-source" eficiente, rápido e direto',
      },
    ],
  });
});

export default router;
