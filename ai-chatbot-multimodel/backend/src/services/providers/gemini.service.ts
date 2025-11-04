import { GoogleGenerativeAI } from '@google/generative-ai';
import { Message, ChatResponse } from '../../../../shared/src/types';
import { logger } from '../../utils/logger';

/**
 * SERVIÇO GEMINI (GOOGLE)
 * Integração com API do Google Gemini (1.5 Pro, Flash)
 */
export class GeminiService {
  private client: GoogleGenerativeAI;

  constructor() {
    if (!process.env.GOOGLE_AI_API_KEY) {
      logger.warn('⚠️ GOOGLE_AI_API_KEY não configurada');
    }

    this.client = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY || '');
  }

  /**
   * Gera uma resposta de chat usando Gemini
   */
  async chat(
    messages: Message[],
    model: string = 'gemini-1.5-pro',
    temperature: number = 0.7,
    maxTokens?: number
  ): Promise<ChatResponse> {
    const startTime = Date.now();

    try {
      logger.info(`🤖 Gemini Chat - Modelo: ${model}`);

      const geminiModel = this.client.getGenerativeModel({ model });

      // Converter mensagens para formato Gemini
      // Gemini usa um formato de "history" alternando user/model
      const history = [];
      let systemInstruction = '';

      for (let i = 0; i < messages.length - 1; i++) {
        const msg = messages[i];
        if (msg.role === 'system') {
          systemInstruction = msg.content;
        } else {
          history.push({
            role: msg.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: msg.content }],
          });
        }
      }

      // Última mensagem é sempre do usuário
      const lastMessage = messages[messages.length - 1];
      const userMessage = lastMessage.content;

      // Iniciar chat
      const chat = geminiModel.startChat({
        history: history as any,
        generationConfig: {
          temperature,
          maxOutputTokens: maxTokens,
        },
      });

      const result = await chat.sendMessage(userMessage);
      const response = result.response;
      const text = response.text();

      const latency = Date.now() - startTime;

      // Calcular custo baseado no modelo
      const costs: Record<string, { input: number; output: number }> = {
        'gemini-1.5-pro': { input: 0.0035, output: 0.0105 },
        'gemini-1.5-flash': { input: 0.0001, output: 0.0003 },
        'gemini-1.0-pro': { input: 0.0005, output: 0.0015 },
      };

      const modelCost = costs[model] || { input: 0.0035, output: 0.0105 };

      // Gemini não retorna contagem de tokens na resposta básica
      // Estimativa: ~750 tokens de input, ~500 tokens de output
      const estimatedInputTokens = 750;
      const estimatedOutputTokens = 500;

      const inputCost = (estimatedInputTokens / 1000) * modelCost.input;
      const outputCost = (estimatedOutputTokens / 1000) * modelCost.output;
      const totalCost = inputCost + outputCost;

      const responseMessage: Message = {
        id: `gemini_${Date.now()}`,
        role: 'assistant',
        content: text,
        provider: 'gemini' as any,
        model,
        timestamp: Date.now(),
        metadata: {
          tokens: estimatedInputTokens + estimatedOutputTokens,
          cost: totalCost,
          latency,
        },
      };

      logger.info(`✅ Gemini Chat - ${latency}ms, ~${estimatedInputTokens + estimatedOutputTokens} tokens, $${totalCost.toFixed(4)}`);

      return {
        id: `gemini_${Date.now()}`,
        message: responseMessage,
        provider: 'gemini' as any,
        model,
        usage: {
          promptTokens: estimatedInputTokens,
          completionTokens: estimatedOutputTokens,
          totalTokens: estimatedInputTokens + estimatedOutputTokens,
        },
        cost: totalCost,
        latency,
      };
    } catch (error: any) {
      logger.error('❌ Erro Gemini Chat:', error.message);
      throw error;
    }
  }

  /**
   * Gera uma resposta com streaming
   */
  async *chatStream(
    messages: Message[],
    model: string = 'gemini-1.5-pro',
    temperature: number = 0.7,
    maxTokens?: number
  ): AsyncGenerator<string> {
    try {
      logger.info(`🤖 Gemini Chat Stream - Modelo: ${model}`);

      const geminiModel = this.client.getGenerativeModel({ model });

      const history = [];
      for (let i = 0; i < messages.length - 1; i++) {
        const msg = messages[i];
        if (msg.role !== 'system') {
          history.push({
            role: msg.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: msg.content }],
          });
        }
      }

      const lastMessage = messages[messages.length - 1];
      const userMessage = lastMessage.content;

      const chat = geminiModel.startChat({
        history: history as any,
        generationConfig: {
          temperature,
          maxOutputTokens: maxTokens,
        },
      });

      const result = await chat.sendMessageStream(userMessage);

      for await (const chunk of result.stream) {
        const text = chunk.text();
        if (text) {
          yield text;
        }
      }

      logger.info('✅ Gemini Chat Stream - Concluído');
    } catch (error: any) {
      logger.error('❌ Erro Gemini Chat Stream:', error.message);
      throw error;
    }
  }

  /**
   * Analisa uma imagem usando Gemini Vision
   */
  async analyzeImage(
    imageData: string,
    prompt: string,
    model: string = 'gemini-1.5-pro'
  ): Promise<string> {
    try {
      logger.info(`👁️ Gemini Vision - Análise de imagem`);

      const geminiModel = this.client.getGenerativeModel({ model });

      const result = await geminiModel.generateContent([
        prompt,
        {
          inlineData: {
            mimeType: 'image/jpeg',
            data: imageData,
          },
        },
      ]);

      const response = result.response;
      const text = response.text();

      logger.info('✅ Gemini Vision - Análise concluída');

      return text;
    } catch (error: any) {
      logger.error('❌ Erro Gemini Vision:', error.message);
      throw error;
    }
  }
}

export default new GeminiService();
