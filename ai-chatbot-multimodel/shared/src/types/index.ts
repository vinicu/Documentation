// ============================================================================
// TIPOS COMPARTILHADOS - O SWITCH AI
// ============================================================================

// ----------------------------------------------------------------------------
// Tipos de Providers (Provedores de IA)
// ----------------------------------------------------------------------------

export enum LLMProvider {
  OPENAI = 'openai',
  CLAUDE = 'claude',
  GEMINI = 'gemini',
  PERPLEXITY = 'perplexity',
  MISTRAL = 'mistral',
}

export enum ImageProvider {
  DALL_E = 'dall-e',
  IMAGEN = 'imagen',
  STABLE_DIFFUSION = 'stable-diffusion',
}

export enum VideoProvider {
  VEO = 'veo',
  KLING = 'kling',
  MINIMAX = 'minimax',
  SORA = 'sora',
}

export enum VoiceProvider {
  OPENAI_TTS = 'openai-tts',
  GOOGLE_TTS = 'google-tts',
  WHISPER = 'whisper',
  GOOGLE_STT = 'google-stt',
}

// ----------------------------------------------------------------------------
// Tipos de Tarefas (Task Types)
// ----------------------------------------------------------------------------

export enum TaskType {
  TEXT_GENERATION = 'text-generation',
  CODE_GENERATION = 'code-generation',
  ANALYSIS = 'analysis',
  IMAGE_GENERATION = 'image-generation',
  VIDEO_GENERATION = 'video-generation',
  VOICE_SYNTHESIS = 'voice-synthesis',
  SPEECH_TO_TEXT = 'speech-to-text',
  WEB_SEARCH = 'web-search',
  EXTERNAL_ACTION = 'external-action',
}

// ----------------------------------------------------------------------------
// Modelos Específicos
// ----------------------------------------------------------------------------

export enum OpenAIModel {
  GPT_4O = 'gpt-4o',
  GPT_4O_MINI = 'gpt-4o-mini',
  GPT_4_TURBO = 'gpt-4-turbo-preview',
  DALL_E_3 = 'dall-e-3',
  WHISPER = 'whisper-1',
  TTS_1 = 'tts-1',
  TTS_1_HD = 'tts-1-hd',
}

export enum ClaudeModel {
  CLAUDE_3_5_SONNET = 'claude-3-5-sonnet-20241022',
  CLAUDE_3_OPUS = 'claude-3-opus-20240229',
  CLAUDE_3_HAIKU = 'claude-3-haiku-20240307',
}

export enum GeminiModel {
  GEMINI_1_5_PRO = 'gemini-1.5-pro',
  GEMINI_1_5_FLASH = 'gemini-1.5-flash',
  GEMINI_1_0_PRO = 'gemini-1.0-pro',
}

export enum MistralModel {
  MIXTRAL_8X22B = 'mixtral-8x22b',
  MIXTRAL_8X7B = 'mixtral-8x7b',
  MISTRAL_SMALL = 'mistral-small',
  MISTRAL_MEDIUM = 'mistral-medium',
}

// ----------------------------------------------------------------------------
// Interfaces de Mensagens
// ----------------------------------------------------------------------------

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  provider?: LLMProvider | ImageProvider | VideoProvider;
  model?: string;
  timestamp: number;
  attachments?: Attachment[];
  metadata?: MessageMetadata;
}

export interface Attachment {
  id: string;
  type: 'image' | 'video' | 'audio' | 'document';
  url: string;
  filename: string;
  mimeType: string;
  size: number;
}

export interface MessageMetadata {
  tokens?: number;
  cost?: number;
  latency?: number;
  cached?: boolean;
  taskType?: TaskType;
}

// ----------------------------------------------------------------------------
// Request/Response Types
// ----------------------------------------------------------------------------

export interface ChatRequest {
  messages: Message[];
  provider?: LLMProvider;
  model?: string;
  temperature?: number;
  maxTokens?: number;
  stream?: boolean;
  mode?: 'auto' | 'manual';
}

export interface ChatResponse {
  id: string;
  message: Message;
  provider: LLMProvider;
  model: string;
  usage: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  cost: number;
  latency: number;
}

export interface ImageGenerationRequest {
  prompt: string;
  provider?: ImageProvider;
  model?: string;
  size?: string;
  quality?: 'standard' | 'hd';
  n?: number;
  style?: string;
}

export interface ImageGenerationResponse {
  id: string;
  images: GeneratedImage[];
  provider: ImageProvider;
  model: string;
  cost: number;
  latency: number;
}

export interface GeneratedImage {
  url: string;
  prompt: string;
  revisedPrompt?: string;
  size: string;
}

export interface VideoGenerationRequest {
  prompt: string;
  provider?: VideoProvider;
  duration?: number;
  resolution?: string;
  fps?: number;
  style?: string;
}

export interface VideoGenerationResponse {
  id: string;
  videoUrl: string;
  thumbnailUrl?: string;
  provider: VideoProvider;
  duration: number;
  resolution: string;
  cost: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
}

export interface VoiceRequest {
  text?: string;
  audioUrl?: string;
  provider?: VoiceProvider;
  voice?: string;
  language?: string;
}

export interface VoiceResponse {
  id: string;
  audioUrl?: string;
  text?: string;
  provider: VoiceProvider;
  duration?: number;
  cost: number;
}

// ----------------------------------------------------------------------------
// Roteamento Inteligente
// ----------------------------------------------------------------------------

export interface RoutingDecision {
  taskType: TaskType;
  provider: LLMProvider | ImageProvider | VideoProvider;
  model: string;
  confidence: number;
  reasoning: string;
  costEstimate: number;
  alternatives?: Array<{
    provider: string;
    model: string;
    confidence: number;
    costEstimate: number;
  }>;
}

export interface RouterConfig {
  mode: 'auto' | 'manual';
  preferredProviders?: {
    text?: LLMProvider;
    image?: ImageProvider;
    video?: VideoProvider;
  };
  costLimit?: number;
  qualityPreference?: 'fast' | 'balanced' | 'quality';
}

// ----------------------------------------------------------------------------
// Integrações Externas
// ----------------------------------------------------------------------------

export enum ExternalService {
  GOOGLE_CALENDAR = 'google-calendar',
  TRELLO = 'trello',
  SLACK = 'slack',
  NOTION = 'notion',
  GITHUB = 'github',
}

export interface ExternalActionRequest {
  service: ExternalService;
  action: string;
  parameters: Record<string, any>;
}

export interface ExternalActionResponse {
  success: boolean;
  data?: any;
  error?: string;
}

// ----------------------------------------------------------------------------
// Histórico e Sessões
// ----------------------------------------------------------------------------

export interface ChatSession {
  id: string;
  userId: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
  metadata?: {
    totalCost?: number;
    totalTokens?: number;
    providersUsed?: string[];
  };
}

// ----------------------------------------------------------------------------
// Usuário e Autenticação
// ----------------------------------------------------------------------------

export interface User {
  id: string;
  email: string;
  name: string;
  apiKeys?: Partial<Record<LLMProvider | ImageProvider | VideoProvider, string>>;
  preferences?: UserPreferences;
  createdAt: number;
}

export interface UserPreferences {
  defaultProvider?: LLMProvider;
  routerConfig?: RouterConfig;
  theme?: 'light' | 'dark';
  language?: string;
}

// ----------------------------------------------------------------------------
// Analytics e Métricas
// ----------------------------------------------------------------------------

export interface UsageStats {
  userId: string;
  period: 'day' | 'week' | 'month';
  totalRequests: number;
  totalCost: number;
  totalTokens: number;
  byProvider: Record<string, {
    requests: number;
    cost: number;
    tokens: number;
  }>;
  byTaskType: Record<TaskType, number>;
}

// ----------------------------------------------------------------------------
// Configurações do Sistema
// ----------------------------------------------------------------------------

export interface SystemConfig {
  maxTokensPerRequest: number;
  maxCostPerRequest: number;
  rateLimits: {
    requestsPerMinute: number;
    requestsPerHour: number;
    requestsPerDay: number;
  };
  enabledProviders: {
    llm: LLMProvider[];
    image: ImageProvider[];
    video: VideoProvider[];
  };
  cacheTTL: number;
}

// ----------------------------------------------------------------------------
// Erros
// ----------------------------------------------------------------------------

export interface APIError {
  code: string;
  message: string;
  details?: any;
  provider?: string;
}

export class SwitchError extends Error {
  constructor(
    public code: string,
    message: string,
    public statusCode: number = 500,
    public details?: any
  ) {
    super(message);
    this.name = 'SwitchError';
  }
}
