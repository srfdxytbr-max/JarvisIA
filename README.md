# JARVIS

Assistente pessoal inteligente com interface web, desenvolvido em uma arquitetura modular.

## Objetivos

- Conversar em português de forma natural.
- Ajudar com programação e análise de código.
- Integrar futuramente com GitHub e Roblox Studio.
- Manter memória persistente sob controle do usuário.
- Executar ferramentas locais somente com autorização para ações importantes.

## Arquitetura inicial

- **Frontend:** React + TypeScript + Vite.
- **Backend:** Python + FastAPI.
- **Persistência:** SQLite (etapa futura).
- **Modelo de IA:** camada modular, a ser definida após testar opções gratuitas compatíveis com o notebook.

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

## Estado do projeto

Esta é a estrutura inicial. A conexão com um modelo de IA, banco de dados, GitHub e ferramentas locais será implementada em etapas, com validação e autorização antes de ações importantes.
