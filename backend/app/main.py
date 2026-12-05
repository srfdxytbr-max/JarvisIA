from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(
    title="JARVIS API",
    description="API local do assistente pessoal JARVIS.",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=8000)


class ChatResponse(BaseModel):
    reply: str
    status: str = "not_connected"


@app.get("/api/health")
async def health():
    return {"status": "ok", "application": "JARVIS", "version": "0.1.0"}


@app.post("/api/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    # A conexão com o modelo de IA será adicionada em uma etapa posterior.
    return ChatResponse(
        reply=(
            "A interface e a API do JARVIS já estão conectadas. "
            "O modelo de inteligência artificial ainda não foi configurado."
        )
    )
