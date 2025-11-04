import Anthropic from '@anthropic-ai/sdk';
import { Message, ChatResponse } from '../../../../shared/src/types';
import { logger } from '../../utils/logger';

/**
 * SERVIÇO CLAUDE (ANTHROPIC)
 * Integração com API da Anthropic (Claude 3.5 Sonnet, Opus, Haiku)
 */
export class ClaudeService {
  private client: Anthropic;

  constructor() {
    if (!process.env.ANTHROPIC_API_KEY) {
      logger.warn('⚠️ ANTHROPIC_API_KEY não configurada');
    }

    this.client = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });
  }

  /**
   * Gera uma resposta de chat usando Claude
   */
  async chat(
    messages: Message[],
    model: string = 'claude-3-5-sonnet-20241022',
    temperature: number = 0.7,
    maxTokens: number = 4096
  ): Promise<ChatResponse> {
    const startTime = Date.now();

    try {
      logger.info(`🤖 Claude Chat - Modelo: ${model}`);

      // Extrair mensagem de sistema se existir
      const systemMessage = messages.find(m => m.role === 'system');
      const conversationMessages = messages.filter(m => m.role !== 'system');

      // Converter mensagens para formato Claude
      const claudeMessages = conversationMessages.map(msg => ({
        role: msg.role === 'assistant' ? 'assistant' : 'user',
        content: msg.content,
      }));

      const response = await this.client.messages.create({
        model,
        max_tokens: maxTokens,
        temperature,
        system: systemMessage?.content,
        messages: claudeMessages as any,
      });

      const latency = Date.now() - startTime;

      // Calcular custo baseado no modelo
      const costs: Record<string, { input: number; output: number }> = {
        'claude-3-5-sonnet-20241022': { input: 0.003, output: 0.015 },
        'claude-3-opus-20240229': { input: 0.015, output: 0.075 },
        'claude-3-haiku-20240307': { input: 0.00025, output: 0.00125 },
      };

      const modelCost = costs[model] || { input: 0.003, output: 0.015 };
      const inputCost = (response.usage.input_tokens / 1000) * modelCost.input;
      const outputCost = (response.usage.output_tokens / 1000) * modelCost.output;
      const totalCost = inputCost + outputCost;

      const content = response.content[0].type === 'text' ? response.content[0].text : '';

      const responseMessage: Message = {
        id: response.id,
        role: 'assistant',
        content,
        provider: 'claude' as any,
        model,
        timestamp: Date.now(),
        metadata: {
          tokens: response.usage.input_tokens + response.usage.output_tokens,
          cost: totalCost,
          latency,
        },
      };

      const totalTokens = response.usage.input_tokens + response.usage.output_tokens;

      logger.info(`✅ Claude Chat - ${latency}ms, ${totalTokens} tokens, $${totalCost.toFixed(4)}`);

      return {
        id: response.id,
        message: responseMessage,
        provider: 'claude' as any,
        model,
        usage: {
          promptTokens: response.usage.input_tokens,
          completionTokens: response.usage.output_tokens,
          totalTokens,
        },
        cost: totalCost,
        latency,
      };
    } catch (error: any) {
      logger.error('❌ Erro Claude Chat:', error.message);
      throw error;
    }
  }

  /**
   * Gera uma resposta com streaming (para interfaces em tempo real)
   */
  async *chatStream(
    messages: Message[],
    model: string = 'claude-3-5-sonnet-20241022',
    temperature: number = 0.7,
    maxTokens: number = 4096
  ): AsyncGenerator<string> {
    try {
      logger.info(`🤖 Claude Chat Stream - Modelo: ${model}`);

      const systemMessage = messages.find(m => m.role === 'system');
      const conversationMessages = messages.filter(m => m.role !== 'system');

      const claudeMessages = conversationMessages.map(msg => ({
        role: msg.role === 'assistant' ? 'assistant' : 'user',
        content: msg.content,
      }));

      const stream = await this.client.messages.stream({
        model,
        max_tokens: maxTokens,
        temperature,
        system: systemMessage?.content,
        messages: claudeMessages as any,
      });

      for await (const chunk of stream) {
        if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
          yield chunk.delta.text;
        }
      }

      logger.info('✅ Claude Chat Stream - Concluído');
    } catch (error: any) {
      logger.error('❌ Erro Claude Chat Stream:', error.message);
      throw error;
    }
  }
}

export default new ClaudeService();
