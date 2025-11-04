import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { rateLimit } from 'express-rate-limit';
import { logger } from './utils/logger';
import { SwitchError } from '../../shared/src/types';

// Importar rotas
import chatRouter from './routes/chat';
import imageRouter from './routes/image';
import videoRouter from './routes/video';
import voiceRouter from './routes/voice';
import externalRouter from './routes/external';
import sessionRouter from './routes/session';

// Carregar variáveis de ambiente
dotenv.config();

const app: Express = express();
const PORT = process.env.PORT || 3001;

// ============================================================================
// MIDDLEWARES
// ============================================================================

// Segurança
app.use(helmet());

// CORS
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));

// Parser JSON
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Logging
app.use(morgan('combined', {
  stream: {
    write: (message: string) => logger.info(message.trim())
  }
}));

// Rate Limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'), // 15 minutos
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
  message: 'Muitas requisições deste IP, tente novamente mais tarde.',
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api/', limiter);

// ============================================================================
// ROTAS
// ============================================================================

// Health Check
app.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    timestamp: Date.now(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
  });
});

// Rota principal
app.get('/', (req: Request, res: Response) => {
  res.json({
    name: 'O Switch - API Multi-Modelo',
    version: '1.0.0',
    description: 'Roteador inteligente de IA para múltiplos provedores',
    endpoints: {
      chat: '/api/chat',
      image: '/api/image',
      video: '/api/video',
      voice: '/api/voice',
      external: '/api/external',
      sessions: '/api/sessions',
    },
    docs: '/api/docs',
  });
});

// API Routes
app.use('/api/chat', chatRouter);
app.use('/api/image', imageRouter);
app.use('/api/video', videoRouter);
app.use('/api/voice', voiceRouter);
app.use('/api/external', externalRouter);
app.use('/api/sessions', sessionRouter);

// ============================================================================
// ERROR HANDLING
// ============================================================================

// 404 Handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Rota ${req.originalUrl} não encontrada`,
    code: 'ROUTE_NOT_FOUND',
  });
});

// Error Handler
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  logger.error('Error:', {
    message: err.message,
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
  });

  if (err instanceof SwitchError) {
    return res.status(err.statusCode).json({
      error: err.name,
      message: err.message,
      code: err.code,
      details: err.details,
    });
  }

  // Erro genérico
  res.status(500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development'
      ? err.message
      : 'Ocorreu um erro interno no servidor',
    code: 'INTERNAL_ERROR',
  });
});

// ============================================================================
// INICIALIZAÇÃO
// ============================================================================

app.listen(PORT, () => {
  logger.info(`
╔═══════════════════════════════════════════════════════════════╗
║                                                               ║
║   🎯 O SWITCH - API Multi-Modelo                             ║
║                                                               ║
║   Status: ✅ Online                                          ║
║   Porta: ${PORT}                                              ║
║   Ambiente: ${process.env.NODE_ENV || 'development'}         ║
║   URL: http://localhost:${PORT}                              ║
║                                                               ║
║   "Um prompt. Todos os resultados."                          ║
║                                                               ║
╚═══════════════════════════════════════════════════════════════╝
  `);

  logger.info('Provedores disponíveis:');
  logger.info('  LLMs: OpenAI, Claude, Gemini, Perplexity, Mistral');
  logger.info('  Imagens: DALL-E 3, Imagen 3, Stable Diffusion');
  logger.info('  Vídeos: Veo, Kling, Minimax');
  logger.info('  Voz: Whisper, Google STT, OpenAI TTS, Google TTS');
});

// Graceful Shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM recebido, encerrando servidor...');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT recebido, encerrando servidor...');
  process.exit(0);
});

export default app;
