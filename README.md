# JARVIS

Assistente pessoal inteligente com interface web, desenvolvido em uma arquitetura modular.

## Acessar a interface

Quando a publicação do GitHub Pages terminar, a interface estará disponível em:

**https://srfdxytbr-max.github.io/JarvisIA/**

O endereço acima abre a aplicação web. A página do repositório e este README são apenas a documentação do código.

## Arquitetura atual

- **Frontend:** React + TypeScript + Vite.
- **Backend:** Python + FastAPI.
- **Persistência:** SQLite para conversas e mensagens.
- **Modelo de IA:** ainda não conectado.

## Importante sobre o funcionamento

O GitHub Pages hospeda somente a interface estática. Para enviar mensagens e salvar conversas, o backend precisa estar iniciado no mesmo computador que está abrindo o site, em `http://127.0.0.1:8000`.

A interface publicada ainda não terá uma IA real até conectarmos um provedor de modelo. No estado atual, o backend responde com uma mensagem provisória.

## Executar o backend no Windows

Na pasta do projeto:

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Depois, abra a interface publicada no mesmo computador. A API ficará em `http://127.0.0.1:8000` e sua documentação em `http://127.0.0.1:8000/docs`.

## Executar o frontend localmente

Em outro terminal:

```powershell
cd frontend
npm install
npm run dev
```

Abra o endereço informado pelo Vite, normalmente `http://localhost:5173`.

## Publicação

O GitHub Actions compila automaticamente o frontend e publica a pasta `frontend/dist` no GitHub Pages sempre que houver alterações na branch `main`.

## Próximas etapas

1. Conectar um provedor de IA em uma camada independente.
2. Criar configurações e controles de privacidade.
3. Implementar memória contextual além do histórico de mensagens.
4. Planejar integrações com GitHub e Roblox Studio com autorização explícita.
