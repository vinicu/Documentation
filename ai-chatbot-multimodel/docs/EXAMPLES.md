# Exemplos de Uso - O Switch

Este guia mostra como usar O Switch para diferentes casos de uso.

## 📝 Exemplos de Chat

### Exemplo 1: Geração de Texto Simples

**Prompt:**
```
Escreva um poema sobre inteligência artificial.
```

**Roteamento Automático:**
- ✅ Detectado: TEXT_GENERATION
- 🎯 Provedor: OpenAI GPT-4o
- 💡 Razão: Modelo versátil para tarefas gerais

**Resultado:**
```
Um poema criativo gerado pelo GPT-4o
```

---

### Exemplo 2: Geração de Código

**Prompt:**
```
Escreva uma função em Python que calcula o fatorial de um número usando recursão.
```

**Roteamento Automático:**
- ✅ Detectado: CODE_GENERATION
- 🎯 Provedor: Claude 3.5 Sonnet
- 💡 Razão: Melhor para geração e análise de código

**Resultado:**
```python
def fatorial(n):
    """
    Calcula o fatorial de um número usando recursão.

    Args:
        n: Número inteiro não-negativo

    Returns:
        Fatorial de n
    """
    if n == 0 or n == 1:
        return 1
    return n * fatorial(n - 1)

# Exemplos de uso
print(fatorial(5))  # 120
print(fatorial(10)) # 3628800
```

---

### Exemplo 3: Análise de Documento Longo

**Prompt:**
```
[Upload de PDF de 100 páginas]
Analise este documento e resuma os principais pontos.
```

**Roteamento Automático:**
- ✅ Detectado: ANALYSIS (contexto longo)
- 🎯 Provedor: Gemini 1.5 Pro
- 💡 Razão: Melhor para análise de contextos longos (até 1M tokens)

**Resultado:**
```
Resumo estruturado do documento com principais tópicos
```

---

### Exemplo 4: Pesquisa Web em Tempo Real

**Prompt:**
```
Quais foram as principais notícias de tecnologia hoje?
```

**Roteamento Automático:**
- ✅ Detectado: WEB_SEARCH
- 🎯 Provedor: Perplexity
- 💡 Razão: Especializado em pesquisa web em tempo real

**Resultado:**
```
Lista atualizada de notícias com fontes e links
```

---

### Exemplo 5: Modo Manual - Escolher Provedor Específico

**Interface:**
1. Ative "Modo Manual" no menu lateral
2. Selecione "Claude 3.5 Sonnet" no dropdown
3. Digite seu prompt

**Prompt:**
```
Explique como funciona o algoritmo de ordenação quicksort.
```

**Resultado:**
```
Explicação detalhada do Claude sobre quicksort
```

---

## 🎨 Exemplos de Geração de Imagens

### Exemplo 1: Imagem Realista

**Interface:** Vá em "Imagens" no menu

**Prompt:**
```
Uma fotografia profissional de uma xícara de café em uma mesa de madeira,
luz natural da manhã entrando pela janela, foco suave no vapor subindo
```

**Configurações:**
- Tamanho: 1024x1024
- Qualidade: HD
- Provedor: DALL-E 3 (automático)

**Resultado:** Imagem fotorrealista gerada

---

### Exemplo 2: Arte Conceitual

**Prompt:**
```
Uma cidade cyberpunk futurista ao anoitecer, neon roxo e azul,
arranha-céus altos, carros voadores, estilo blade runner
```

**Configurações:**
- Tamanho: 1792x1024 (Wide)
- Qualidade: Standard
- Provedor: DALL-E 3

**Resultado:** Arte conceitual widescreen

---

### Exemplo 3: Ilustração Artística

**Prompt:**
```
Uma ilustração em aquarela de um jardim japonês com cerejeiras em flor,
ponte de madeira sobre um lago com carpas koi, estilo Studio Ghibli
```

**Resultado:** Ilustração delicada e artística

---

## 🎬 Exemplos de Geração de Vídeos

⚠️ **Nota**: APIs de vídeo ainda em private beta. Exemplos são conceituais.

### Exemplo 1: Vídeo Realista

**Prompt:**
```
Um gato laranja andando de skate em uma calçada ensolarada,
movimento suave e realista
```

**Roteamento Automático:**
- 🎯 Provedor: Kling AI
- 💡 Razão: Melhor entendimento de física e movimentos realistas

---

### Exemplo 2: Animação

**Prompt:**
```
Uma animação cartoon de um foguete decolando para o espaço,
estrelas piscando ao fundo
```

**Roteamento Automático:**
- 🎯 Provedor: Minimax
- 💡 Razão: Especializado em animações e estilos específicos

---

## 🎤 Exemplos de Voz

### Text-to-Speech (TTS)

**Endpoint:** `/api/voice/tts`

```javascript
const response = await fetch('http://localhost:3001/api/voice/tts', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    text: 'Olá! Bem-vindo ao Switch, o roteador inteligente de IA.',
    voice: 'alloy',
  }),
});

const data = await response.json();
// data.audioUrl contém o áudio em base64
```

**Vozes disponíveis:**
- `alloy` - Neutra e balanceada
- `echo` - Masculina
- `fable` - Expressiva
- `onyx` - Grave
- `nova` - Feminina
- `shimmer` - Suave

---

## 🔗 Exemplos de Integrações (Em Desenvolvimento)

### Google Calendar

```javascript
// Criar evento
await fetch('http://localhost:3001/api/external/action', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    service: 'google-calendar',
    action: 'create-event',
    parameters: {
      title: 'Reunião de Sprint',
      start: '2024-01-15T10:00:00Z',
      end: '2024-01-15T11:00:00Z',
      attendees: ['joao@example.com', 'maria@example.com'],
    },
  }),
});
```

### Slack

```javascript
// Enviar mensagem
await fetch('http://localhost:3001/api/external/action', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    service: 'slack',
    action: 'send-message',
    parameters: {
      channel: '#design',
      message: 'Nova imagem gerada pelo Switch!',
      image: 'https://...',
    },
  }),
});
```

### Trello

```javascript
// Criar card
await fetch('http://localhost:3001/api/external/action', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    service: 'trello',
    action: 'create-card',
    parameters: {
      board: 'Projeto X',
      list: 'To Do',
      title: 'Implementar nova feature',
      description: 'Detalhes...',
    },
  }),
});
```

---

## 📊 Exemplos Avançados

### Workflow Completo: Criação de Conteúdo

**1. Gerar ideias (Claude):**
```
Liste 10 ideias de posts para blog sobre inteligência artificial
```

**2. Expandir uma ideia (GPT-4o):**
```
Escreva um artigo completo sobre: "Como a IA está transformando a educação"
```

**3. Gerar imagem de capa (DALL-E):**
```
Ilustração moderna sobre IA na educação, estudantes usando tablets,
cores vibrantes, estilo flat design
```

**4. Enviar para Trello:**
```javascript
// Criar card com o artigo e imagem
```

---

### Workflow: Análise de Dados

**1. Upload de dados (Gemini):**
```
[Upload CSV com 10000 linhas]
Analise estes dados de vendas e identifique padrões
```

**2. Gerar visualizações (Claude):**
```
Crie código Python com matplotlib para visualizar esses padrões
```

**3. Executar código (local):**
```python
# Código gerado pelo Claude
```

**4. Compartilhar (Slack):**
```javascript
// Enviar gráficos para equipe
```

---

## 💡 Dicas de Prompts

### Para Melhores Resultados em Chat:

1. **Seja específico:**
   - ❌ "Escreva código"
   - ✅ "Escreva uma função Python que valida CPF"

2. **Forneça contexto:**
   - ❌ "Como faço isso?"
   - ✅ "Como implemento autenticação JWT em Node.js com Express?"

3. **Use exemplos:**
   ```
   Crie uma função similar a esta, mas para calcular média:
   [exemplo de código]
   ```

### Para Melhores Imagens:

1. **Descreva estilo:**
   ```
   [seu prompt], fotorrealista / arte digital / aquarela / 3D render
   ```

2. **Especifique iluminação:**
   ```
   [seu prompt], luz natural / luz dramática / golden hour / neon
   ```

3. **Detalhe composição:**
   ```
   [seu prompt], close-up / plano aberto / visão aérea / perspectiva isométrica
   ```

---

## 📚 Recursos Adicionais

- [Guia de API](./API.md)
- [Arquitetura](./ARCHITECTURE.md)
- [Otimização de Custos](./COST_OPTIMIZATION.md)

---

**Experimente diferentes combinações e descubra o poder do Switch!**
