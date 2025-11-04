# Arquitetura Técnica - O Switch

## 📐 Visão Geral

O Switch é composto por três camadas principais:

```
┌─────────────────────────────────────────────────────────┐
│                     FRONTEND (React)                     │
│              Interface Unificada do Usuário              │
└────────────────────┬────────────────────────────────────┘
                     │ HTTP/REST
                     │
┌────────────────────▼────────────────────────────────────┐
│                BACKEND (Node.js/Express)                 │
│                                                          │
│  ┌──────────────────────────────────────────────────┐  │
│  │          ROTEADOR INTELIGENTE (Router)           │  │
│  │         Análise de Intenção + Decisão            │  │
│  └──────────────────────┬───────────────────────────┘  │
│                         │                               │
│  ┌──────────────────────▼───────────────────────────┐  │
│  │           CAMADA DE SERVIÇOS (Services)          │  │
│  │  ┌─────────┐ ┌─────────┐ ┌──────────┐           │  │
│  │  │ OpenAI  │ │ Claude  │ │  Gemini  │  ...      │  │
│  │  └─────────┘ └─────────┘ └──────────┘           │  │
│  └──────────────────────────────────────────────────┘  │
└────────────────────┬────────────────────────────────────┘
                     │ APIs REST
                     │
┌────────────────────▼────────────────────────────────────┐
│              PROVEDORES EXTERNOS (APIs)                  │
│  OpenAI | Anthropic | Google | Perplexity | Mistral     │
└─────────────────────────────────────────────────────────┘
```

---

## 🧩 Componentes Principais

### 1. Frontend (React + TypeScript)

**Localização:** `/frontend`

**Responsabilidades:**
- Interface de usuário limpa e intuitiva
- Gerenciamento de estado local
- Comunicação com backend via REST API
- Exibição de mensagens, imagens e vídeos

**Tecnologias:**
- React 18
- TypeScript
- Material-UI (MUI)
- Axios (HTTP client)
- React Markdown (renderização)

**Estrutura:**
```
frontend/
├── src/
│   ├── App.tsx              # Componente principal
│   ├── components/
│   │   ├── ChatInterface.tsx    # Interface de chat
│   │   ├── ImageGenerator.tsx   # Gerador de imagens
│   │   └── ...
│   ├── services/
│   │   └── api.ts              # Cliente da API
│   └── index.tsx
└── package.json
```

---

### 2. Backend (Node.js + Express + TypeScript)

**Localização:** `/backend`

**Responsabilidades:**
- Roteamento inteligente de requisições
- Gerenciamento de chaves de API
- Integração com provedores externos
- Cache e otimização
- Rate limiting e segurança

**Tecnologias:**
- Node.js 18+
- Express.js
- TypeScript
- Winston (logs)
- Redis (cache - opcional)
- PostgreSQL (histórico - opcional)

**Estrutura:**
```
backend/
├── src/
│   ├── index.ts                 # Entry point
│   ├── routes/
│   │   ├── chat.ts             # /api/chat
│   │   ├── image.ts            # /api/image
│   │   ├── video.ts            # /api/video
│   │   ├── voice.ts            # /api/voice
│   │   ├── external.ts         # /api/external
│   │   └── session.ts          # /api/sessions
│   ├── services/
│   │   ├── router.service.ts   # ⭐ Roteador Inteligente
│   │   └── providers/
│   │       ├── openai.service.ts
│   │       ├── claude.service.ts
│   │       ├── gemini.service.ts
│   │       └── ...
│   └── utils/
│       └── logger.ts
└── package.json
```

---

### 3. Tipos Compartilhados (TypeScript)

**Localização:** `/shared`

**Responsabilidades:**
- Definições de tipos compartilhadas entre frontend e backend
- Garantia de type-safety end-to-end

**Principais Tipos:**
```typescript
// Provedores
enum LLMProvider { OPENAI, CLAUDE, GEMINI, ... }
enum ImageProvider { DALL_E, IMAGEN, ... }
enum VideoProvider { VEO, KLING, ... }

// Mensagens
interface Message { ... }
interface ChatResponse { ... }

// Roteamento
interface RoutingDecision { ... }
interface RouterConfig { ... }
```

---

## 🧠 Roteador Inteligente (O Cérebro)

**Arquivo:** `backend/src/services/router.service.ts`

### Algoritmo de Roteamento

```typescript
async route(message: string, historyLength: number, config: RouterConfig):
  Promise<RoutingDecision>
```

**Passos:**

1. **Detecção de Tipo de Tarefa**
   ```typescript
   detectTaskType(message) → TaskType
   ```
   - Analisa palavras-chave na mensagem
   - Identifica: texto, código, imagem, vídeo, pesquisa, análise

2. **Estimativa de Contexto**
   ```typescript
   estimateContextSize(message, historyLength) → 'small' | 'medium' | 'large'
   ```
   - Calcula tamanho total do contexto necessário
   - Influencia escolha de modelo (Gemini para contextos longos)

3. **Decisão de Provedor**
   ```typescript
   routeLLM(taskType, contextSize, config) → { provider, model, reasoning }
   ```
   - Mapeia tarefa → melhor provedor
   - Considera preferências do usuário
   - Aplica limites de custo

4. **Estimativa de Custo**
   ```typescript
   estimateCost(provider, model, taskType) → number
   ```
   - Calcula custo estimado da requisição
   - Pode acionar fallback para modelo mais barato

### Tabela de Decisões

| Tipo de Tarefa | Contexto | Provedor Escolhido | Razão |
|----------------|----------|-------------------|-------|
| CODE_GENERATION | Qualquer | **Claude 3.5 Sonnet** | Melhor para código |
| ANALYSIS | Large | **Gemini 1.5 Pro** | Até 1M tokens |
| ANALYSIS | Small/Medium | **Claude 3.5 Sonnet** | Análise profunda |
| WEB_SEARCH | Qualquer | **Perplexity** | Pesquisa em tempo real |
| TEXT_GENERATION | Fast mode | **Mistral Small** | Rápido e barato |
| TEXT_GENERATION | Quality mode | **Claude 3.5 Sonnet** | Máxima qualidade |
| TEXT_GENERATION | Balanced | **GPT-4o** | Equilíbrio ideal |
| IMAGE_GENERATION | Artístico | **Stable Diffusion** | Customização |
| IMAGE_GENERATION | Realista | **Imagen 3** | Fotorrealismo |
| IMAGE_GENERATION | Padrão | **DALL-E 3** | Versatilidade |
| VIDEO_GENERATION | Físico | **Kling AI** | Realismo físico |
| VIDEO_GENERATION | Animação | **Minimax** | Estilos específicos |
| VIDEO_GENERATION | Padrão | **Veo** | Alta definição |

---

## 🔌 Integração com Provedores

### OpenAI Service

**Arquivo:** `backend/src/services/providers/openai.service.ts`

**Funcionalidades:**
- Chat (GPT-4o, GPT-4o-mini)
- Imagens (DALL-E 3)
- Transcrição (Whisper)
- TTS (Text-to-Speech)

**Exemplo:**
```typescript
const response = await openaiService.chat(messages, 'gpt-4o');
```

### Claude Service

**Arquivo:** `backend/src/services/providers/claude.service.ts`

**Funcionalidades:**
- Chat (Claude 3.5 Sonnet, Opus, Haiku)
- Streaming

**Exemplo:**
```typescript
const response = await claudeService.chat(messages, 'claude-3-5-sonnet-20241022');
```

### Gemini Service

**Arquivo:** `backend/src/services/providers/gemini.service.ts`

**Funcionalidades:**
- Chat (Gemini 1.5 Pro, Flash)
- Vision (análise de imagens)
- Contexto longo (até 1M tokens)

**Exemplo:**
```typescript
const response = await geminiService.chat(messages, 'gemini-1.5-pro');
```

---

## 🔐 Segurança

### Proteções Implementadas

1. **Rate Limiting**
   ```typescript
   limiter = rateLimit({
     windowMs: 15 * 60 * 1000, // 15 minutos
     max: 100, // 100 requisições
   });
   ```

2. **Helmet.js**
   - Proteção contra vulnerabilidades comuns
   - Headers de segurança

3. **CORS**
   - Controle de origens permitidas
   - Configurável via .env

4. **Validação de Input**
   - Zod para validação de tipos
   - Sanitização de dados

### Gerenciamento de Chaves

- Chaves armazenadas em `.env` (nunca no código)
- Uso de variáveis de ambiente
- Suporte futuro para vault (HashiCorp Vault, AWS Secrets Manager)

---

## 📊 Fluxo de Dados Completo

### Exemplo: Chat

```
1. Usuário digita mensagem
   ↓
2. Frontend envia POST /api/chat
   {
     messages: [...],
     mode: 'auto'
   }
   ↓
3. Backend recebe requisição
   ↓
4. Roteador analisa última mensagem
   ↓
5. Detecta: CODE_GENERATION
   ↓
6. Decide: Claude 3.5 Sonnet
   ↓
7. claudeService.chat(messages)
   ↓
8. Anthropic API retorna resposta
   ↓
9. Backend formata resposta
   {
     message: {...},
     provider: 'claude',
     model: 'claude-3-5-sonnet-20241022',
     cost: 0.0042,
     routing: {
       decision: '...',
       confidence: 0.9
     }
   }
   ↓
10. Frontend exibe mensagem
```

---

## 🗄️ Persistência (Opcional)

### PostgreSQL (Histórico de Sessões)

**Schema:**
```sql
CREATE TABLE sessions (
  id VARCHAR PRIMARY KEY,
  user_id VARCHAR,
  title VARCHAR,
  messages JSONB,
  created_at TIMESTAMP,
  updated_at TIMESTAMP,
  metadata JSONB
);

CREATE INDEX idx_sessions_user ON sessions(user_id);
```

### Redis (Cache)

**Uso:**
- Cache de respostas comuns
- Rate limiting distribuído
- Session storage

```typescript
// Exemplo de cache
const cacheKey = `chat:${hash(messages)}`;
const cached = await redis.get(cacheKey);

if (cached) return JSON.parse(cached);

const response = await provider.chat(messages);
await redis.setex(cacheKey, 3600, JSON.stringify(response));
```

---

## 🚀 Escalabilidade

### Horizontal Scaling

**Load Balancer:**
```
     ┌──────────┐
     │   Nginx  │
     └────┬─────┘
          │
    ┌─────┴─────┐
    │           │
┌───▼───┐   ┌───▼───┐
│ API 1 │   │ API 2 │
└───────┘   └───────┘
```

**Session Affinity:** Não necessário (stateless)

### Vertical Scaling

- Node.js com cluster mode
- PM2 para gerenciamento de processos
- CPU otimizada para I/O

---

## 📈 Monitoramento

### Métricas Recomendadas

1. **Latência por provedor**
2. **Custo por requisição**
3. **Taxa de erro por provedor**
4. **Uso de cache (hit rate)**
5. **Requisições por usuário**

### Ferramentas

- **Winston** - Logs estruturados
- **Prometheus** - Métricas
- **Grafana** - Dashboards
- **Sentry** - Error tracking

---

## 🔄 CI/CD

### Pipeline Recomendado

```yaml
# .github/workflows/deploy.yml

1. Lint & Type Check
2. Unit Tests
3. Integration Tests
4. Build
5. Deploy to Staging
6. E2E Tests
7. Deploy to Production
```

---

## 📚 Recursos Técnicos

- [Express.js Docs](https://expressjs.com/)
- [React Docs](https://react.dev/)
- [OpenAI API](https://platform.openai.com/docs)
- [Anthropic Claude API](https://docs.anthropic.com/)
- [Google Gemini API](https://ai.google.dev/docs)

---

**Arquitetura projetada para alta performance, escalabilidade e baixo custo.**
