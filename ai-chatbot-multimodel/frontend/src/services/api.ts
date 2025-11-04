import axios from 'axios';
import {
  Message,
  ChatResponse,
  ImageGenerationResponse,
  LLMProvider,
} from '../../../shared/src/types';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Serviço de Chat
 */
export const chatService = {
  /**
   * Envia mensagem para o backend
   */
  async sendMessage(
    messages: Message[],
    mode: 'auto' | 'manual' = 'auto',
    provider?: LLMProvider,
    model?: string
  ): Promise<ChatResponse> {
    const response = await api.post<ChatResponse>('/chat', {
      messages,
      mode,
      provider,
      model,
      temperature: 0.7,
    });

    return response.data;
  },

  /**
   * Lista provedores disponíveis
   */
  async getProviders(): Promise<any> {
    const response = await api.get('/chat/providers');
    return response.data;
  },
};

/**
 * Serviço de Imagens
 */
export const imageService = {
  /**
   * Gera uma imagem
   */
  async generateImage(
    prompt: string,
    size: string = '1024x1024',
    quality: 'standard' | 'hd' = 'standard'
  ): Promise<ImageGenerationResponse> {
    const response = await api.post<ImageGenerationResponse>('/image/generate', {
      prompt,
      size,
      quality,
      n: 1,
    });

    return response.data;
  },

  /**
   * Lista provedores de imagem disponíveis
   */
  async getProviders(): Promise<any> {
    const response = await api.get('/image/providers');
    return response.data;
  },
};

/**
 * Serviço de Vídeos
 */
export const videoService = {
  /**
   * Gera um vídeo (placeholder)
   */
  async generateVideo(prompt: string): Promise<any> {
    const response = await api.post('/video/generate', {
      prompt,
    });

    return response.data;
  },

  /**
   * Lista provedores de vídeo disponíveis
   */
  async getProviders(): Promise<any> {
    const response = await api.get('/video/providers');
    return response.data;
  },
};

/**
 * Serviço de Voz
 */
export const voiceService = {
  /**
   * Text-to-Speech
   */
  async textToSpeech(text: string, voice: string = 'alloy'): Promise<any> {
    const response = await api.post('/voice/tts', {
      text,
      voice,
    });

    return response.data;
  },

  /**
   * Speech-to-Text (placeholder)
   */
  async speechToText(audioFile: File): Promise<any> {
    const formData = new FormData();
    formData.append('audio', audioFile);

    const response = await api.post('/voice/stt', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  },
};

/**
 * Serviço de Sessões
 */
export const sessionService = {
  /**
   * Cria nova sessão
   */
  async createSession(userId: string, title: string): Promise<any> {
    const response = await api.post('/sessions', {
      userId,
      title,
    });

    return response.data;
  },

  /**
   * Lista sessões do usuário
   */
  async getSessions(userId: string): Promise<any> {
    const response = await api.get('/sessions', {
      params: { userId },
    });

    return response.data;
  },

  /**
   * Obtém uma sessão específica
   */
  async getSession(sessionId: string): Promise<any> {
    const response = await api.get(`/sessions/${sessionId}`);
    return response.data;
  },

  /**
   * Atualiza uma sessão
   */
  async updateSession(sessionId: string, data: any): Promise<any> {
    const response = await api.patch(`/sessions/${sessionId}`, data);
    return response.data;
  },

  /**
   * Deleta uma sessão
   */
  async deleteSession(sessionId: string): Promise<void> {
    await api.delete(`/sessions/${sessionId}`);
  },
};

export default api;
