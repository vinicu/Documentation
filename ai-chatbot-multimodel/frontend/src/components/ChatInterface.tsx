import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Paper,
  TextField,
  IconButton,
  Typography,
  Avatar,
  Chip,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  Send as SendIcon,
  Person as PersonIcon,
  SmartToy as BotIcon,
  AttachFile as AttachIcon,
} from '@mui/icons-material';
import ReactMarkdown from 'react-markdown';
import { Message, LLMProvider } from '../../../shared/src/types';
import { chatService } from '../services/api';

interface ChatInterfaceProps {
  routingMode: 'auto' | 'manual';
  selectedProvider?: LLMProvider;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ routingMode, selectedProvider }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll para última mensagem
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Enviar mensagem
  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage: Message = {
      id: `msg_${Date.now()}`,
      role: 'user',
      content: input,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);
    setError(null);

    try {
      const response = await chatService.sendMessage(
        [...messages, userMessage],
        routingMode,
        selectedProvider
      );

      setMessages((prev) => [...prev, response.message]);
    } catch (err: any) {
      setError(err.message || 'Erro ao enviar mensagem');
      console.error('Erro:', err);
    } finally {
      setLoading(false);
    }
  };

  // Handle Enter key
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Área de mensagens */}
      <Paper
        elevation={0}
        sx={{
          flexGrow: 1,
          overflow: 'auto',
          p: 3,
          mb: 2,
          backgroundColor: 'background.default',
        }}
      >
        {messages.length === 0 ? (
          <Box
            sx={{
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'column',
            }}
          >
            <BotIcon sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h5" gutterBottom fontWeight={600}>
              Bem-vindo ao Switch
            </Typography>
            <Typography color="text.secondary" align="center" sx={{ maxWidth: 600 }}>
              Digite sua mensagem abaixo e o Switch automaticamente escolherá o melhor modelo de IA
              para responder. Você pode gerar texto, código, imagens e muito mais.
            </Typography>
            <Box sx={{ mt: 3, display: 'flex', gap: 1, flexWrap: 'wrap', justifyContent: 'center' }}>
              <Chip label="💬 Chat" />
              <Chip label="🎨 Imagens" />
              <Chip label="🎬 Vídeos" />
              <Chip label="🎤 Voz" />
              <Chip label="🔗 Integrações" />
            </Box>
          </Box>
        ) : (
          messages.map((msg) => (
            <Box
              key={msg.id}
              sx={{
                display: 'flex',
                mb: 3,
                flexDirection: msg.role === 'user' ? 'row-reverse' : 'row',
              }}
            >
              <Avatar
                sx={{
                  bgcolor: msg.role === 'user' ? 'primary.main' : 'secondary.main',
                  mx: 1,
                }}
              >
                {msg.role === 'user' ? <PersonIcon /> : <BotIcon />}
              </Avatar>

              <Box sx={{ maxWidth: '70%' }}>
                <Paper
                  elevation={1}
                  sx={{
                    p: 2,
                    backgroundColor: msg.role === 'user' ? 'primary.main' : 'background.paper',
                    color: msg.role === 'user' ? 'white' : 'text.primary',
                  }}
                >
                  {msg.role === 'assistant' ? (
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  ) : (
                    <Typography>{msg.content}</Typography>
                  )}
                </Paper>

                {/* Metadata */}
                {msg.metadata && (
                  <Box sx={{ mt: 1, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    {msg.provider && (
                      <Chip
                        label={msg.provider}
                        size="small"
                        variant="outlined"
                      />
                    )}
                    {msg.model && (
                      <Chip
                        label={msg.model}
                        size="small"
                        variant="outlined"
                      />
                    )}
                    {msg.metadata.latency && (
                      <Chip
                        label={`${msg.metadata.latency}ms`}
                        size="small"
                        variant="outlined"
                      />
                    )}
                    {msg.metadata.cost && (
                      <Chip
                        label={`$${msg.metadata.cost.toFixed(4)}`}
                        size="small"
                        variant="outlined"
                      />
                    )}
                  </Box>
                )}
              </Box>
            </Box>
          ))
        )}

        {loading && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar sx={{ bgcolor: 'secondary.main' }}>
              <BotIcon />
            </Avatar>
            <CircularProgress size={24} />
            <Typography color="text.secondary">Pensando...</Typography>
          </Box>
        )}

        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}

        <div ref={messagesEndRef} />
      </Paper>

      {/* Input área */}
      <Paper elevation={3} sx={{ p: 2 }}>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <IconButton>
            <AttachIcon />
          </IconButton>

          <TextField
            fullWidth
            multiline
            maxRows={4}
            placeholder="Digite sua mensagem... (Shift+Enter para nova linha)"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={loading}
            variant="outlined"
            size="small"
          />

          <IconButton
            color="primary"
            onClick={handleSend}
            disabled={!input.trim() || loading}
            sx={{
              bgcolor: 'primary.main',
              color: 'white',
              '&:hover': {
                bgcolor: 'primary.dark',
              },
              '&:disabled': {
                bgcolor: 'action.disabledBackground',
              },
            }}
          >
            <SendIcon />
          </IconButton>
        </Box>
      </Paper>
    </Box>
  );
};

export default ChatInterface;
