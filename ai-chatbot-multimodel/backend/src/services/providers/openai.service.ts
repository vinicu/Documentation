import OpenAI from 'openai';
import { Message, ChatResponse, ImageGenerationResponse, VoiceResponse } from '../../../../shared/src/types';
import { logger } from '../../utils/logger';

/**
 * SERVIÇO OPENAI
 * Integração com API da OpenAI (GPT-4o, DALL-E 3, Whisper, TTS)
 */
export class OpenAIService {
  private client: OpenAI;

  constructor() {
    if (!process.env.OPENAI_API_KEY) {
      logger.warn('⚠️ OPENAI_API_KEY não configurada');
    }

    this.client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }

  /**
   * Gera uma resposta de chat usando GPT-4o
   */
  async chat(
    messages: Message[],
    model: string = 'gpt-4o',
    temperature: number = 0.7,
    maxTokens?: number
  ): Promise<ChatResponse> {
    const startTime = Date.now();

    try {
      logger.info(`🤖 OpenAI Chat - Modelo: ${model}`);

      // Converter mensagens para formato OpenAI
      const openaiMessages = messages.map(msg => ({
        role: msg.role,
        content: msg.content,
      }));

      const completion = await this.client.chat.completions.create({
        model,
        messages: openaiMessages as any,
        temperature,
        max_tokens: maxTokens,
      });

      const latency = Date.now() - startTime;
      const usage = completion.usage!;

      // Calcular custo (estimativa)
      const inputCost = (usage.prompt_tokens / 1000) * 0.005; // $0.005 per 1k tokens
      const outputCost = (usage.completion_tokens / 1000) * 0.015; // $0.015 per 1k tokens
      const totalCost = inputCost + outputCost;

      const responseMessage: Message = {
        id: completion.id,
        role: 'assistant',
        content: completion.choices[0].message.content || '',
        provider: 'openai' as any,
        model,
        timestamp: Date.now(),
        metadata: {
          tokens: usage.total_tokens,
          cost: totalCost,
          latency,
        },
      };

      logger.info(`✅ OpenAI Chat - ${latency}ms, ${usage.total_tokens} tokens, $${totalCost.toFixed(4)}`);

      return {
        id: completion.id,
        message: responseMessage,
        provider: 'openai' as any,
        model,
        usage: {
          promptTokens: usage.prompt_tokens,
          completionTokens: usage.completion_tokens,
          totalTokens: usage.total_tokens,
        },
        cost: totalCost,
        latency,
      };
    } catch (error: any) {
      logger.error('❌ Erro OpenAI Chat:', error.message);
      throw error;
    }
  }

  /**
   * Gera uma imagem usando DALL-E 3
   */
  async generateImage(
    prompt: string,
    model: string = 'dall-e-3',
    size: string = '1024x1024',
    quality: 'standard' | 'hd' = 'standard',
    n: number = 1
  ): Promise<ImageGenerationResponse> {
    const startTime = Date.now();

    try {
      logger.info(`🎨 OpenAI Image - Modelo: ${model}, Qualidade: ${quality}`);

      const response = await this.client.images.generate({
        model,
        prompt,
        n,
        size: size as any,
        quality,
      });

      const latency = Date.now() - startTime;

      // Custo estimado: $0.04 por imagem (1024x1024 standard), $0.08 (hd)
      const costPerImage = quality === 'hd' ? 0.08 : 0.04;
      const totalCost = costPerImage * n;

      const images = response.data.map((img) => ({
        url: img.url!,
        prompt,
        revisedPrompt: img.revised_prompt,
        size,
      }));

      logger.info(`✅ OpenAI Image - ${latency}ms, ${n} imagem(ns), $${totalCost.toFixed(4)}`);

      return {
        id: `img_${Date.now()}`,
        images,
        provider: 'dall-e' as any,
        model,
        cost: totalCost,
        latency,
      };
    } catch (error: any) {
      logger.error('❌ Erro OpenAI Image:', error.message);
      throw error;
    }
  }

  /**
   * Transcreve áudio usando Whisper
   */
  async transcribeAudio(audioFile: File | Buffer, language?: string): Promise<VoiceResponse> {
    const startTime = Date.now();

    try {
      logger.info(`🎤 OpenAI Whisper - Transcrição de áudio`);

      const transcription = await this.client.audio.transcriptions.create({
        file: audioFile as any,
        model: 'whisper-1',
        language,
      });

      const latency = Date.now() - startTime;
      const cost = 0.006; // $0.006 por minuto

      logger.info(`✅ OpenAI Whisper - ${latency}ms, $${cost.toFixed(4)}`);

      return {
        id: `stt_${Date.now()}`,
        text: transcription.text,
        provider: 'whisper' as any,
        cost,
      };
    } catch (error: any) {
      logger.error('❌ Erro OpenAI Whisper:', error.message);
      throw error;
    }
  }

  /**
   * Sintetiza voz usando TTS
   */
  async synthesizeSpeech(
    text: string,
    voice: string = 'alloy',
    model: string = 'tts-1'
  ): Promise<VoiceResponse> {
    const startTime = Date.now();

    try {
      logger.info(`🔊 OpenAI TTS - Voz: ${voice}, Modelo: ${model}`);

      const mp3 = await this.client.audio.speech.create({
        model: model as any,
        voice: voice as any,
        input: text,
      });

      const buffer = Buffer.from(await mp3.arrayBuffer());
      const latency = Date.now() - startTime;

      // Custo estimado: $0.015 por 1k caracteres (tts-1), $0.030 (tts-1-hd)
      const costPerChar = model === 'tts-1-hd' ? 0.030 / 1000 : 0.015 / 1000;
      const cost = text.length * costPerChar;

      // Salvar buffer como arquivo temporário ou base64
      const audioBase64 = buffer.toString('base64');
      const audioUrl = `data:audio/mp3;base64,${audioBase64}`;

      logger.info(`✅ OpenAI TTS - ${latency}ms, ${text.length} chars, $${cost.toFixed(4)}`);

      return {
        id: `tts_${Date.now()}`,
        audioUrl,
        provider: 'openai-tts' as any,
        cost,
      };
    } catch (error: any) {
      logger.error('❌ Erro OpenAI TTS:', error.message);
      throw error;
    }
  }
}

export default new OpenAIService();
