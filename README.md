# JARVIS

Assistente pessoal inteligente com interface web, desenvolvido em uma arquitetura modular.

## Objetivos

- Conversar em português de forma natural.
- Ajudar com programação e análise de código.
- Integrar futuramente com GitHub e Roblox Studio.
- Manter memória persistente sob controle do usuário.
- Executar ferramentas locais somente com autorização para ações importantes.

## Arquitetura atual

- **Frontend:** React + TypeScript + Vite.
- **Backend:** Python + FastAPI.
- **Persistência:** SQLite para conversas e mensagens.
- **Modelo de IA:** ainda não conectado; a API informa claramente quando está nessa condição.

## Memória de conversas

As conversas são armazenadas no arquivo local `backend/data/jarvis.db`, criado automaticamente quando o backend inicia. Esse banco não deve ser enviado ao GitHub; arquivos `.db` já são ignorados pelo `.gitignore`.

A API oferece:
- `GET /api/health` — estado do serviço.
- `GET /api/conversations` — lista de conversas.
- `GET /api/conversations/{id}/messages` — mensagens de uma conversa.
- `POST /api/chat` — salva uma mensagem e retorna a resposta atual do sistema.
- `DELETE /api/conversations/{id}` — exclui uma conversa.

## Requisitos

- Node.js 20 ou superior.
- Python 3.11 ou superior.

## Executar em desenvolvimento

### Backend

No terminal, a partir da raiz do projeto:

```bash
cd backend
python -m venv .venv
```

Ative o ambiente virtual:

- Windows PowerShell: `.venv\\Scripts\\Activate.ps1`
- macOS/Linux: `source .venv/bin/activate`

Instale as dependências e inicie a API:

```bash
pip install -r requirements.txt
uvicorn app.main:app --reload
```

A API ficará em http://127.0.0.1:8000 e a documentação em http://127.0.0.1:8000/docs.

### Frontend

Em outro terminal, a partir da raiz:

```bash
cd frontend
npm install
npm run dev
```

Abra o endereço informado pelo Vite (normalmente http://localhost:5173).

## Próximas etapas

1. Conectar um provedor de IA em uma camada independente.
2. Criar configurações e controles de privacidade.
3. Implementar memória contextual além do histórico de mensagens.
4. Planejar integrações com GitHub e Roblox Studio com autorização explícita.

O projeto está em desenvolvimento. A conexão com um modelo de IA e as integrações externas ainda não estão implementadas.
