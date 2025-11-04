# Guia de Instalação - O Switch

## 📋 Pré-requisitos

Antes de começar, certifique-se de ter instalado:

- **Node.js** versão 18 ou superior
- **npm** ou **yarn**
- **Git**
- Chaves de API dos provedores que deseja usar (pelo menos uma)

## 🚀 Instalação Rápida

### 1. Clone o Repositório

```bash
git clone <repository-url>
cd ai-chatbot-multimodel
```

### 2. Instale o Backend

```bash
cd backend
npm install
```

### 3. Instale o Frontend

```bash
cd ../frontend
npm install
```

## 🔑 Configuração de Chaves de API

### 1. Configure o Backend

Crie um arquivo `.env` na pasta `backend`:

```bash
cd backend
cp .env.example .env
```

Edite o arquivo `.env` e adicione suas chaves de API:

```env
# Essenciais
PORT=3001
NODE_ENV=development

# LLMs - Pelo menos uma é necessária
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
GOOGLE_AI_API_KEY=...
PERPLEXITY_API_KEY=pplx-...
MISTRAL_API_KEY=...

# Geração de Imagens (Opcional)
STABILITY_API_KEY=sk-...

# Outros (Opcional)
REDIS_URL=redis://localhost:6379
DATABASE_URL=postgresql://user:password@localhost:5432/switch_ai
```

### 2. Configure o Frontend

Crie um arquivo `.env` na pasta `frontend`:

```bash
cd ../frontend
cp .env.example .env
```

Edite:

```env
REACT_APP_API_URL=http://localhost:3001/api
```

## 📦 Obtendo Chaves de API

### OpenAI (Recomendado)

1. Acesse: https://platform.openai.com/
2. Faça login ou crie uma conta
3. Vá em **API Keys** no menu
4. Clique em **Create new secret key**
5. Copie a chave (começa com `sk-`)

**Custo**: Pay-as-you-go (~$0.005 por 1k tokens para GPT-4o)

### Anthropic (Claude)

1. Acesse: https://console.anthropic.com/
2. Crie uma conta
3. Vá em **API Keys**
4. Crie uma nova chave
5. Copie a chave (começa com `sk-ant-`)

**Custo**: Pay-as-you-go (~$0.003 por 1k tokens para Claude 3.5 Sonnet)

### Google AI (Gemini)

1. Acesse: https://ai.google.dev/
2. Clique em **Get API Key**
3. Siga as instruções
4. Copie a chave

**Custo**: Free tier disponível, depois pay-as-you-go

### Perplexity (Opcional)

1. Acesse: https://www.perplexity.ai/
2. Inscreva-se para a API (waitlist)
3. Obtenha sua chave quando aprovado

### Mistral AI (Opcional)

1. Acesse: https://console.mistral.ai/
2. Crie uma conta
3. Gere uma API key
4. Copie a chave

**Custo**: Modelos open-source, preços competitivos

## ▶️ Executando a Aplicação

### Opção 1: Executar Backend e Frontend Separadamente

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

O backend estará rodando em: http://localhost:3001

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
```

O frontend estará rodando em: http://localhost:3000

### Opção 2: Script de Inicialização (Recomendado)

Crie um script na raiz do projeto:

```bash
#!/bin/bash
# start.sh

echo "🚀 Iniciando O Switch..."

# Backend
cd backend
npm run dev &
BACKEND_PID=$!

# Frontend
cd ../frontend
npm start &
FRONTEND_PID=$!

echo "✅ Backend rodando (PID: $BACKEND_PID)"
echo "✅ Frontend rodando (PID: $FRONTEND_PID)"

# Aguardar Ctrl+C
wait
```

Torne executável e rode:
```bash
chmod +x start.sh
./start.sh
```

## 🧪 Testando a Instalação

### 1. Teste o Backend

```bash
curl http://localhost:3001/health
```

Resposta esperada:
```json
{
  "status": "ok",
  "timestamp": 1234567890,
  "uptime": 10.5,
  "environment": "development"
}
```

### 2. Teste a API de Chat

```bash
curl -X POST http://localhost:3001/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "messages": [
      {
        "id": "1",
        "role": "user",
        "content": "Olá!",
        "timestamp": 1234567890
      }
    ],
    "mode": "auto"
  }'
```

### 3. Acesse o Frontend

Abra seu navegador em: http://localhost:3000

Você deve ver a interface do Switch.

## 🔧 Resolução de Problemas

### Erro: "OPENAI_API_KEY não configurada"

**Solução**: Verifique se você criou o arquivo `.env` no backend e adicionou a chave corretamente.

### Erro: "EADDRINUSE: address already in use"

**Solução**: Outra aplicação está usando a porta. Altere a porta no `.env`:
```env
PORT=3002
```

### Erro: "Cannot connect to backend"

**Solução**:
1. Verifique se o backend está rodando
2. Confirme a URL no `.env` do frontend
3. Verifique o CORS no backend

### Erro: "Module not found"

**Solução**: Reinstale as dependências:
```bash
rm -rf node_modules package-lock.json
npm install
```

## 📚 Próximos Passos

- Leia a [Documentação de Uso](./EXAMPLES.md)
- Configure [Integrações Externas](./INTEGRATIONS.md)
- Explore a [Arquitetura Técnica](./ARCHITECTURE.md)

## 🆘 Suporte

Se encontrar problemas:

1. Verifique os logs do backend e frontend
2. Consulte as [FAQs](./FAQ.md)
3. Abra uma issue no GitHub

---

**Desenvolvido com ❤️ para criadores e desenvolvedores**
