import {
  TaskType,
  LLMProvider,
  ImageProvider,
  VideoProvider,
  RoutingDecision,
  RouterConfig,
  OpenAIModel,
  ClaudeModel,
  GeminiModel,
  MistralModel,
} from '../../../shared/src/types';
import { logger } from '../utils/logger';

/**
 * ROTEADOR INTELIGENTE - O CÉREBRO DO SWITCH
 *
 * Este serviço analisa a intenção do usuário e decide qual provedor
 * e modelo usar para obter o melhor resultado.
 */
export class RouterService {

  /**
   * Analisa uma mensagem e determina o tipo de tarefa
   */
  private detectTaskType(message: string): TaskType {
    const lowerMessage = message.toLowerCase();

    // Detecção de geração de vídeo
    const videoKeywords = [
      'vídeo', 'video', 'filme', 'animação', 'animation',
      'crie um vídeo', 'gere um vídeo', 'make a video'
    ];
    if (videoKeywords.some(kw => lowerMessage.includes(kw))) {
      return TaskType.VIDEO_GENERATION;
    }

    // Detecção de geração de imagem
    const imageKeywords = [
      'imagem', 'image', 'foto', 'photo', 'ilustração', 'illustration',
      'desenho', 'drawing', 'arte', 'art', 'pintura', 'painting',
      'crie uma imagem', 'gere uma imagem', 'create an image'
    ];
    if (imageKeywords.some(kw => lowerMessage.includes(kw))) {
      return TaskType.IMAGE_GENERATION;
    }

    // Detecção de código
    const codeKeywords = [
      'código', 'code', 'função', 'function', 'class', 'classe',
      'implementar', 'implement', 'debug', 'refactor', 'refatorar',
      'escreva código', 'write code', 'programa', 'program'
    ];
    if (codeKeywords.some(kw => lowerMessage.includes(kw))) {
      return TaskType.CODE_GENERATION;
    }

    // Detecção de pesquisa web
    const searchKeywords = [
      'notícias', 'news', 'hoje', 'today', 'atual', 'current',
      'últimas', 'latest', 'recente', 'recent', 'pesquise', 'search'
    ];
    if (searchKeywords.some(kw => lowerMessage.includes(kw))) {
      return TaskType.WEB_SEARCH;
    }

    // Detecção de análise (documentos longos, PDFs, etc.)
    const analysisKeywords = [
      'analise', 'analyze', 'resuma', 'summarize', 'explique', 'explain',
      'compare', 'avalie', 'evaluate', 'revise', 'review'
    ];
    if (analysisKeywords.some(kw => lowerMessage.includes(kw))) {
      return TaskType.ANALYSIS;
    }

    // Default: geração de texto
    return TaskType.TEXT_GENERATION;
  }

  /**
   * Estima o tamanho do contexto necessário
   */
  private estimateContextSize(message: string, historyLength: number): 'small' | 'medium' | 'large' {
    const messageLength = message.length;
    const totalContext = messageLength + (historyLength * 500); // Estimativa

    if (totalContext > 50000) return 'large';
    if (totalContext > 10000) return 'medium';
    return 'small';
  }

  /**
   * Decide qual provedor e modelo usar para LLMs
   */
  private routeLLM(
    taskType: TaskType,
    contextSize: 'small' | 'medium' | 'large',
    config: RouterConfig
  ): { provider: LLMProvider; model: string; reasoning: string } {

    // Se modo manual com provedor preferido
    if (config.mode === 'manual' && config.preferredProviders?.text) {
      const provider = config.preferredProviders.text;
      const model = this.getDefaultModelForProvider(provider);
      return {
        provider,
        model,
        reasoning: 'Provedor selecionado manualmente pelo usuário',
      };
    }

    // Roteamento automático baseado em tarefa e contexto
    switch (taskType) {
      case TaskType.CODE_GENERATION:
        // Claude é excelente para código
        return {
          provider: LLMProvider.CLAUDE,
          model: ClaudeModel.CLAUDE_3_5_SONNET,
          reasoning: 'Claude 3.5 Sonnet: melhor para geração e análise de código',
        };

      case TaskType.ANALYSIS:
        if (contextSize === 'large') {
          // Gemini tem o maior contexto
          return {
            provider: LLMProvider.GEMINI,
            model: GeminiModel.GEMINI_1_5_PRO,
            reasoning: 'Gemini 1.5 Pro: melhor para análise de contextos longos (até 1M tokens)',
          };
        }
        // Claude também é ótimo para análise
        return {
          provider: LLMProvider.CLAUDE,
          model: ClaudeModel.CLAUDE_3_5_SONNET,
          reasoning: 'Claude 3.5 Sonnet: excelente para análise e raciocínio profundo',
        };

      case TaskType.WEB_SEARCH:
        // Perplexity é especializado em pesquisa web
        return {
          provider: LLMProvider.PERPLEXITY,
          model: 'sonar-medium-online',
          reasoning: 'Perplexity: especializado em pesquisa web em tempo real',
        };

      case TaskType.TEXT_GENERATION:
        // Baseado na preferência de qualidade
        if (config.qualityPreference === 'fast') {
          return {
            provider: LLMProvider.MISTRAL,
            model: MistralModel.MISTRAL_SMALL,
            reasoning: 'Mistral Small: rápido e eficiente para geração de texto simples',
          };
        } else if (config.qualityPreference === 'quality') {
          return {
            provider: LLMProvider.CLAUDE,
            model: ClaudeModel.CLAUDE_3_5_SONNET,
            reasoning: 'Claude 3.5 Sonnet: máxima qualidade para geração de texto',
          };
        } else {
          // Balanced: GPT-4o
          return {
            provider: LLMProvider.OPENAI,
            model: OpenAIModel.GPT_4O,
            reasoning: 'GPT-4o: equilíbrio ideal entre velocidade, qualidade e multimodalidade',
          };
        }

      default:
        // Default: GPT-4o
        return {
          provider: LLMProvider.OPENAI,
          model: OpenAIModel.GPT_4O,
          reasoning: 'GPT-4o: modelo versátil para tarefas gerais',
        };
    }
  }

  /**
   * Decide qual provedor usar para geração de imagens
   */
  private routeImage(
    prompt: string,
    config: RouterConfig
  ): { provider: ImageProvider; model: string; reasoning: string } {

    const lowerPrompt = prompt.toLowerCase();

    // Detecção de estilo artístico/conceitual
    const artisticKeywords = ['arte', 'art', 'conceitual', 'conceptual', 'estilo', 'style'];

    // Detecção de fotorrealismo
    const realisticKeywords = ['realista', 'realistic', 'foto', 'photo', 'fotografia'];

    if (artisticKeywords.some(kw => lowerPrompt.includes(kw))) {
      return {
        provider: ImageProvider.STABLE_DIFFUSION,
        model: 'stable-diffusion-xl-1024-v1-0',
        reasoning: 'Stable Diffusion: melhor para estilos artísticos e customização',
      };
    }

    if (realisticKeywords.some(kw => lowerPrompt.includes(kw))) {
      return {
        provider: ImageProvider.IMAGEN,
        model: 'imagen-3',
        reasoning: 'Google Imagen 3: excelente fotorrealismo e compreensão de prompts',
      };
    }

    // Default: DALL-E 3
    return {
      provider: ImageProvider.DALL_E,
      model: 'dall-e-3',
      reasoning: 'DALL-E 3: equilíbrio ideal entre criatividade e precisão',
    };
  }

  /**
   * Decide qual provedor usar para geração de vídeos
   */
  private routeVideo(
    prompt: string,
    config: RouterConfig
  ): { provider: VideoProvider; model: string; reasoning: string } {

    const lowerPrompt = prompt.toLowerCase();

    // Detecção de realismo físico
    const physicsKeywords = ['realista', 'realistic', 'física', 'physics', 'movimento'];

    // Detecção de animação
    const animationKeywords = ['animação', 'animation', 'cartoon', 'desenho'];

    if (physicsKeywords.some(kw => lowerPrompt.includes(kw))) {
      return {
        provider: VideoProvider.KLING,
        model: 'kling-1.0',
        reasoning: 'Kling AI: melhor entendimento de física e movimentos realistas',
      };
    }

    if (animationKeywords.some(kw => lowerPrompt.includes(kw))) {
      return {
        provider: VideoProvider.MINIMAX,
        model: 'minimax-video-1',
        reasoning: 'Minimax: especializado em animações e estilos específicos',
      };
    }

    // Default: Veo
    return {
      provider: VideoProvider.VEO,
      model: 'veo-1',
      reasoning: 'Google Veo: alta definição e consistência cinematográfica',
    };
  }

  /**
   * Estima o custo de uma requisição
   */
  private estimateCost(
    provider: LLMProvider | ImageProvider | VideoProvider,
    model: string,
    taskType: TaskType
  ): number {
    // Custos estimados (em USD)
    const costs: Record<string, number> = {
      // LLMs (por 1k tokens)
      [OpenAIModel.GPT_4O]: 0.005,
      [OpenAIModel.GPT_4O_MINI]: 0.0001,
      [ClaudeModel.CLAUDE_3_5_SONNET]: 0.003,
      [ClaudeModel.CLAUDE_3_OPUS]: 0.015,
      [GeminiModel.GEMINI_1_5_PRO]: 0.0035,
      [GeminiModel.GEMINI_1_5_FLASH]: 0.0001,
      [MistralModel.MIXTRAL_8X22B]: 0.002,
      [MistralModel.MISTRAL_SMALL]: 0.0001,

      // Imagens
      [OpenAIModel.DALL_E_3]: 0.04,
      'imagen-3': 0.02,
      'stable-diffusion-xl-1024-v1-0': 0.001,

      // Vídeos
      'veo-1': 0.10,
      'kling-1.0': 0.08,
      'minimax-video-1': 0.05,
    };

    return costs[model] || 0.01;
  }

  /**
   * Obtém o modelo padrão para um provedor
   */
  private getDefaultModelForProvider(provider: LLMProvider): string {
    const defaults: Record<LLMProvider, string> = {
      [LLMProvider.OPENAI]: OpenAIModel.GPT_4O,
      [LLMProvider.CLAUDE]: ClaudeModel.CLAUDE_3_5_SONNET,
      [LLMProvider.GEMINI]: GeminiModel.GEMINI_1_5_PRO,
      [LLMProvider.PERPLEXITY]: 'sonar-medium-online',
      [LLMProvider.MISTRAL]: MistralModel.MIXTRAL_8X22B,
    };
    return defaults[provider];
  }

  /**
   * MÉTODO PRINCIPAL: Roteamento Inteligente
   */
  public async route(
    message: string,
    historyLength: number = 0,
    config: RouterConfig = { mode: 'auto', qualityPreference: 'balanced' }
  ): Promise<RoutingDecision> {

    logger.info('🧠 Roteamento inteligente iniciado');
    logger.debug(`Mensagem: "${message.substring(0, 100)}..."`);

    // 1. Detectar tipo de tarefa
    const taskType = this.detectTaskType(message);
    logger.info(`📋 Tipo de tarefa detectado: ${taskType}`);

    // 2. Estimar tamanho do contexto
    const contextSize = this.estimateContextSize(message, historyLength);
    logger.debug(`📏 Tamanho do contexto: ${contextSize}`);

    let provider: LLMProvider | ImageProvider | VideoProvider;
    let model: string;
    let reasoning: string;

    // 3. Rotear baseado no tipo de tarefa
    switch (taskType) {
      case TaskType.IMAGE_GENERATION:
        const imageRoute = this.routeImage(message, config);
        provider = imageRoute.provider;
        model = imageRoute.model;
        reasoning = imageRoute.reasoning;
        break;

      case TaskType.VIDEO_GENERATION:
        const videoRoute = this.routeVideo(message, config);
        provider = videoRoute.provider;
        model = videoRoute.model;
        reasoning = videoRoute.reasoning;
        break;

      default:
        const llmRoute = this.routeLLM(taskType, contextSize, config);
        provider = llmRoute.provider;
        model = llmRoute.model;
        reasoning = llmRoute.reasoning;
    }

    // 4. Estimar custo
    const costEstimate = this.estimateCost(provider, model, taskType);

    // 5. Validar limite de custo
    if (config.costLimit && costEstimate > config.costLimit) {
      logger.warn(`⚠️ Custo estimado (${costEstimate}) excede limite (${config.costLimit})`);
      // Fallback para modelo mais barato
      provider = LLMProvider.MISTRAL;
      model = MistralModel.MISTRAL_SMALL;
      reasoning = 'Fallback para modelo mais econômico devido ao limite de custo';
    }

    const decision: RoutingDecision = {
      taskType,
      provider,
      model,
      confidence: 0.9, // Implementar lógica de confiança mais sofisticada
      reasoning,
      costEstimate,
    };

    logger.info(`✅ Decisão de roteamento:`);
    logger.info(`   Provedor: ${provider}`);
    logger.info(`   Modelo: ${model}`);
    logger.info(`   Razão: ${reasoning}`);
    logger.info(`   Custo estimado: $${costEstimate.toFixed(4)}`);

    return decision;
  }
}

export default new RouterService();
