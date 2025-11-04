# O Switch - Chatbot de IA Multi-Modelo

> **"Um prompt. Todos os resultados."**
> **O cockpit do criativo.**

## 🎯 Conceito

O Switch é um roteador inteligente de IA que unifica múltiplos modelos de linguagem, geração de imagens e vídeos em uma única interface. Ao invés de hospedar modelos (impossível e custaria trilhões), o Switch conecta-se às APIs dos melhores serviços de IA do mercado.

## ✨ Funcionalidades

### 🤖 Modelos de Linguagem (LLMs)
- **OpenAI GPT-4o** - O "resolvedor" rápido e multimodal
- **Claude 3.5 Sonnet** - O "escritor" denso, ótimo para código e textos longos
- **Gemini 1.5 Advanced** - O "contexto" gigante, para analisar docs e vídeos
- **Perplexity** - A "pesquisa" em tempo real com dados da web
- **Mistral Mixtral 8x22B** - O "open-source" eficiente

### 🎨 Geração de Imagens
- **Google Imagen 3** - Fotorrealismo e compreensão avançada de prompts
- **DALL-E 3** - Criatividade e precisão da OpenAI
- **Stable Diffusion 3** - Controle fino e customização

### 🎬 Geração de Vídeos
- **Google Veo** - Cinema em alta definição
- **Kling AI** - Realismo físico avançado
- **Minimax** - Animações e estilos específicos
- **OpenAI Sora** - Narrativas longas (quando público)

### 🎙️ Funcionalidades Adicionais
- **Bate-papo por voz** - STT (Speech-to-Text) e TTS (Text-to-Speech)
- **Conexões externas** - Google Calendar, Trello, Slack, etc.
- **Roteamento inteligente** - Automático ou manual
- **Multimodalidade** - Texto, imagens, áudio, PDFs e vídeos

## 🏗️ Arquitetura

```
ai-chatbot-multimodel/
├── backend/           # API Node.js/TypeScript
│   ├── src/
│   │   ├── routers/   # Roteadores de IA
│   │   ├── services/  # Integrações com APIs
│   │   ├── config/    # Configurações e chaves
│   │   └── utils/     # Utilitários
│   └── package.json
├── frontend/          # React/TypeScript
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   └── pages/
│   └── package.json
├── shared/            # Tipos compartilhados
│   └── src/types/
└── docs/              # Documentação
```

## 🚀 Começando

### Pré-requisitos

- Node.js 18+
- npm ou yarn
- Chaves de API dos provedores desejados

### Instalação

```bash
# Clone o repositório
git clone <repo-url>
cd ai-chatbot-multimodel

# Instale o backend
cd backend
npm install

# Instale o frontend
cd ../frontend
npm install
```

### Configuração

1. Copie `.env.example` para `.env` no backend:
```bash
cd backend
cp .env.example .env
```

2. Adicione suas chaves de API no arquivo `.env`:
```env
# LLMs
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
GOOGLE_AI_API_KEY=...
PERPLEXITY_API_KEY=pplx-...
MISTRAL_API_KEY=...

# Geração de Imagens
STABILITY_API_KEY=sk-...

# Serviços de Voz
GOOGLE_SPEECH_API_KEY=...

# Serviços Externos
GOOGLE_CALENDAR_API_KEY=...
TRELLO_API_KEY=...
SLACK_WEBHOOK_URL=...
```

### Executando

```bash
# Backend (porta 3001)
cd backend
npm run dev

# Frontend (porta 3000)
cd frontend
npm start
```

Acesse: http://localhost:3000

## 📖 Módulos Principais

### Módulo 1: O Cérebro (Backend Roteador)

**Gerenciador de API**: Armazenamento seguro de chaves de API

**Roteador Inteligente**:
- **Modo Automático**: Classificador de intenção que escolhe o melhor modelo
- **Modo Manual**: Seleção explícita de modelo pelo usuário

**Gerenciador de Estado**: Histórico universal de conversas

### Módulo 2: A Interface (Frontend)

- **Input Unificado**: Caixa de texto única e simples
- **Multimodalidade**: Upload fácil de mídia
- **Visualização Rica**: Player de vídeo e visualizador de imagens
- **Layout Otimizado**: Design limpo e focado no fluxo criativo

### Módulo 3: Features Avançadas

**Bate-papo por Voz**:
- STT: Whisper (OpenAI) ou Google Speech-to-Text
- TTS: OpenAI TTS ou Google WaveNet

**Conexões Externas**:
- Google Calendar (agendamentos)
- Trello (gerenciamento de tarefas)
- Slack (notificações)
- Web Browsing (Perplexity)

### Módulo 4: Otimizações

**Sistema de Custos**:
- **Modelo Rápido**: Para tarefas simples (Gemini Flash, Mistral Small)
- **Modelo HD**: Para tarefas complexas (GPT-4o, Claude 3.5)

**Cache Inteligente**: Redução de custos com cache de respostas

**Rate Limiting**: Controle de uso e custos

## 📚 Documentação

Documentação completa disponível em `/docs`:

- [Guia de Instalação](docs/INSTALLATION.md)
- [Configuração de APIs](docs/API_SETUP.md)
- [Exemplos de Uso](docs/EXAMPLES.md)
- [Arquitetura Técnica](docs/ARCHITECTURE.md)
- [Contribuindo](docs/CONTRIBUTING.md)

## 🎯 Exemplos de Uso

### Exemplo 1: Roteamento Automático
```
Usuário: "Crie um vídeo realista de um gato andando de skate"
Switch: [Detecta intenção de vídeo] → Envia para Kling AI
```

### Exemplo 2: Análise de Documentos
```
Usuário: [Upload de PDF de 100 páginas] "Resuma este documento"
Switch: [Detecta contexto longo] → Envia para Gemini 1.5 Advanced
```

### Exemplo 3: Geração de Arte
```
Usuário: "Crie uma ilustração cyberpunk de uma cidade futurista"
Switch: [Detecta estilo artístico] → Envia para DALL-E 3
```

### Exemplo 4: Pesquisa em Tempo Real
```
Usuário: "Quais foram as principais notícias de tecnologia hoje?"
Switch: [Detecta necessidade de dados atuais] → Envia para Perplexity
```

## 🔧 Tecnologias Utilizadas

- **Backend**: Node.js, TypeScript, Express
- **Frontend**: React, TypeScript, Material-UI
- **APIs**: OpenAI, Anthropic, Google AI, Perplexity, Mistral
- **Autenticação**: JWT
- **Banco de Dados**: PostgreSQL (para histórico)
- **Cache**: Redis

## ⚠️ Desafios e Limitações

### APIs Privadas
- **Midjourney**: Sem API pública (usa alternativas como DALL-E 3)
- **Google Veo**: Em private beta
- **OpenAI Sora**: Ainda não público

### Custos
O uso intensivo de APIs premium pode ser custoso. O Switch implementa:
- Sistema de quotas
- Cache inteligente
- Fallback para modelos mais baratos

## 🤝 Contribuindo

Contribuições são bem-vindas! Veja [CONTRIBUTING.md](docs/CONTRIBUTING.md) para detalhes.

## 📄 Licença

MIT License - veja [LICENSE](LICENSE) para detalhes.

## 🔗 Links Úteis

- [OpenAI API Docs](https://platform.openai.com/docs)
- [Anthropic Claude API](https://docs.anthropic.com/)
- [Google AI Studio](https://ai.google.dev/)
- [Perplexity API](https://docs.perplexity.ai/)
- [Mistral AI](https://docs.mistral.ai/)

---

**Desenvolvido com ❤️ para criadores e desenvolvedores**
