# 🧠 vocab-api — API (BFF) de Palavras em Inglês

API (Backend For Frontend) em **Node.js + Express 5** que retorna palavras em inglês com explicação em português e exemplo real de uso. Desenvolvida como **API própria** para o projeto **WordWise** na disciplina **Front-end Engineering (FIAP)**, mantendo total compatibilidade de contrato com o BFF construído em aula ([jaisonschmidt/fiap-bff](https://github.com/jaisonschmidt/fiap-bff)).

## 🔗 Links do Projeto

- **Repositório da API:** [https://github.com/thiagoLopesAlvim/vocab-api](https://github.com/thiagoLopesAlvim/vocab-api)
- **Endpoint público publicado:** [https://thiagolopesalvim.github.io/vocab-api/ask.json](https://thiagolopesalvim.github.io/vocab-api/ask.json) *(também compatível com Render/Vercel em `/ask`)*
- **Front-end publicado (WordWise):** [https://thiagolopesalvim.github.io/vocab-app/](https://thiagolopesalvim.github.io/vocab-app/)
- **Repositório do Front-end:** [https://github.com/thiagoLopesAlvim/vocab-app](https://github.com/thiagoLopesAlvim/vocab-app)

## ✨ Funcionalidades

- **`GET /ask`** → retorna array JSON no contrato `{ word, description, useCase }`.
- **Integração com IA (Google Gemini)** usando *Structured Output* (JSON validado por schema).
- **Fallback local resiliente (`src/data/words.json`)**: banco curado com 60 palavras divididas em 3 níveis (`beginner`, `intermediate`, `advanced`). Se a chave de IA não estiver configurada ou a cota/rede falhar, a API responde instantaneamente sem sair do ar.
- **Filtros opcionais via query string**: `?level=beginner|intermediate|advanced&count=1..10`.
- **Segurança e observabilidade**: CORS configurável (`cors`), proteção por IP (`express-rate-limit`), cabeçalho `X-Words-Source` (`gemini` ou `local`) e rota de `GET /health`.
- **Pronta para multi-cloud**: funciona tanto no **Render** (`render.yaml`) quanto na **Vercel** (`vercel.json` + Serverless Function em `api/index.js`).

## 🛠️ Stack Utilizada

| Tecnologia | Finalidade |
|---|---|
| **Node.js 22 + Express 5** | Servidor HTTP e roteamento REST |
| **@google/genai (Gemini SDK)** | Geração dinâmica de vocabulário via IA com JSON Schema |
| **cors** | Controle de acesso Cross-Origin para consumo pelo Front-end |
| **express-rate-limit** | Limite de requisições por minuto para proteção da API |
| **dotenv** | Carregamento seguro de variáveis de ambiente |
| **Render / Vercel** | Deploy em nuvem |

## 📡 Endpoints

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/ask` | Retorna 5 palavras em inglês (nível `beginner` por padrão) |
| `GET` | `/ask?level=advanced&count=6` | Retorna palavras filtradas por nível e quantidade (1 a 10) |
| `GET` | `/health` | Health check da aplicação (`{ status: "ok", uptime }`) |
| `GET` | `/` | Resumo dos endpoints disponíveis |

### Exemplo de retorno (`GET /ask`)

```json
[
  {
    "word": "borrow",
    "description": "pegar emprestado; usar algo de alguém com a intenção de devolver",
    "useCase": "Can I borrow your umbrella? It's raining."
  },
  {
    "word": "improve",
    "description": "melhorar; tornar algo melhor",
    "useCase": "Reading every day will improve your vocabulary."
  }
]
```

## ▶️ Como Executar Localmente

Pré-requisito: **Node.js 20+** instalado.

```bash
# 1. Clone o repositório
git clone https://github.com/thiagoLopesAlvim/vocab-api.git
cd vocab-api

# 2. Instale as dependências
npm install

# 3. Configure as variáveis de ambiente (opcional)
cp .env.example .env      # No PowerShell: Copy-Item .env.example .env
# Adicione sua GEMINI_API_KEY (gratuita em https://aistudio.google.com/apikey)
# Caso deixe em branco, a API funcionará normalmente usando o banco local!

# 4. Inicie o servidor em modo de desenvolvimento
npm run dev
```

Teste no navegador ou terminal: `http://localhost:3000/ask`.

### Variáveis de Ambiente

| Variável | Obrigatória | Padrão | Descrição |
|---|---|---|---|
| `GEMINI_API_KEY` | Não | *(vazio)* | Chave da API Google Gemini. Sem ela, usa o fallback local |
| `GEMINI_MODEL` | Não | `gemini-3.5-flash-lite` | Modelo Gemini utilizado na geração |
| `PORT` | Não | `3000` | Porta HTTP local (definida automaticamente em cloud) |
| `ALLOWED_ORIGINS` | Não | `*` | Origens permitidas no CORS separadas por vírgula |
| `RATE_LIMIT_PER_MINUTE` | Não | `20` | Limite de chamadas por IP por minuto na rota `/ask` |

## 🚀 Como Realizar o Deploy

### Opção A — Deploy no Render (Blueprint automático)

O projeto inclui o arquivo [`render.yaml`](./render.yaml) pré-configurado:

1. Suba este projeto em um repositório público no GitHub.
2. Acesse [dashboard.render.com](https://dashboard.render.com) → **New +** → **Blueprint**.
3. Selecione o repositório `vocab-api`.
4. Preencha `GEMINI_API_KEY` (ou deixe em branco para usar o banco curado) e clique em **Apply**.
5. Sua API ficará disponível em `https://<seu-servico>.onrender.com/ask`.

### Opção B — Deploy na Vercel (Serverless, sem cold start longo)

O projeto também inclui [`vercel.json`](./vercel.json) e [`api/index.js`](./api/index.js):

```bash
npx vercel login
npx vercel --prod
```

Ou importe o repositório em [vercel.com/new](https://vercel.com/new) e adicione `GEMINI_API_KEY` em **Environment Variables** (opcional). O endpoint ficará em `https://<seu-projeto>.vercel.app/ask`.

## 📁 Estrutura de Pastas

```text
vocab-api/
├── api/
│   └── index.js            # Entrypoint Serverless para deploy na Vercel
├── src/
│   ├── data/
│   │   └── words.json      # Banco curado com 60 palavras (3 níveis) para fallback
│   ├── services/
│   │   └── words.js        # Integração Google Gemini + validação + fallback
│   └── index.js            # Servidor Express, CORS, Rate Limit e rotas
├── .env.example            # Modelo de variáveis de ambiente
├── render.yaml             # Blueprint de deploy no Render
└── vercel.json             # Configuração de rewrites para Vercel
```

## 👨‍💻 Integrantes do Grupo

- **Thiago Lopes Alvim** — GitHub: [@thiagoLopesAlvim](https://github.com/thiagoLopesAlvim)
- **Vitor Hugo de Souza Mascarenhas** — **RM371243**
- **Karine Haubert Cagliari** — **RM373548**
