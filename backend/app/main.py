from __future__ import annotations

import sqlite3
import uuid
from contextlib import asynccontextmanager, contextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

DATABASE_PATH = Path(__file__).resolve().parent.parent / "data" / "jarvis.db"


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def connect_database() -> sqlite3.Connection:
    DATABASE_PATH.parent.mkdir(parents=True, exist_ok=True)
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    return connection


@contextmanager
def database_session():
    connection = connect_database()
    try:
        yield connection
        connection.commit()
    except Exception:
        connection.rollback()
        raise
    finally:
        connection.close()


def initialize_database() -> None:
    with database_session() as connection:
        connection.executescript(
            """
            CREATE TABLE IF NOT EXISTS conversations (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS messages (
                id TEXT PRIMARY KEY,
                conversation_id TEXT NOT NULL,
                role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
                content TEXT NOT NULL,
                created_at TEXT NOT NULL,
                FOREIGN KEY (conversation_id)
                    REFERENCES conversations(id) ON DELETE CASCADE
            );

            CREATE INDEX IF NOT EXISTS idx_messages_conversation
            ON messages(conversation_id, created_at);
            """
        )


@asynccontextmanager
async def lifespan(_: FastAPI):
    initialize_database()
    yield


app = FastAPI(
    title="JARVIS API",
    description="API local do assistente pessoal JARVIS.",
    version="0.2.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://srfdxytbr-max.github.io",
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "DELETE"],
    allow_headers=["Content-Type"],
)


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=8000)
    conversation_id: str | None = None


class ChatResponse(BaseModel):
    conversation_id: str
    conversation_title: str
    reply: str
    status: str = "not_connected"


class ConversationSummary(BaseModel):
    id: str
    title: str
    created_at: str
    updated_at: str


class MessageRecord(BaseModel):
    id: str
    role: str
    content: str
    created_at: str


def create_conversation(title: str) -> dict[str, str]:
    conversation_id = str(uuid.uuid4())
    timestamp = now_iso()
    clean_title = title.strip().replace("\n", " ")[:48] or "Nova conversa"

    with database_session() as connection:
        connection.execute(
            """
            INSERT INTO conversations (id, title, created_at, updated_at)
            VALUES (?, ?, ?, ?)
            """,
            (conversation_id, clean_title, timestamp, timestamp),
        )

    return {
        "id": conversation_id,
        "title": clean_title,
        "created_at": timestamp,
        "updated_at": timestamp,
    }


@app.get("/api/health")
def health() -> dict[str, str]:
    return {
        "status": "ok",
        "application": "JARVIS",
        "version": "0.2.0",
        "storage": "sqlite",
    }


@app.get("/api/conversations", response_model=list[ConversationSummary])
def list_conversations() -> list[dict[str, Any]]:
    with database_session() as connection:
        rows = connection.execute(
            """
            SELECT id, title, created_at, updated_at
            FROM conversations
            ORDER BY updated_at DESC
            """
        ).fetchall()
    return [dict(row) for row in rows]


@app.get(
    "/api/conversations/{conversation_id}/messages",
    response_model=list[MessageRecord],
)
def list_messages(conversation_id: str) -> list[dict[str, Any]]:
    with database_session() as connection:
        conversation = connection.execute(
            "SELECT id FROM conversations WHERE id = ?",
            (conversation_id,),
        ).fetchone()
        if conversation is None:
            raise HTTPException(status_code=404, detail="Conversa não encontrada.")

        rows = connection.execute(
            """
            SELECT id, role, content, created_at
            FROM messages
            WHERE conversation_id = ?
            ORDER BY created_at ASC
            """,
            (conversation_id,),
        ).fetchall()

    return [dict(row) for row in rows]


@app.delete("/api/conversations/{conversation_id}")
def delete_conversation(conversation_id: str) -> dict[str, bool]:
    with database_session() as connection:
        cursor = connection.execute(
            "DELETE FROM conversations WHERE id = ?",
            (conversation_id,),
        )
        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Conversa não encontrada.")
    return {"deleted": True}


@app.post("/api/chat", response_model=ChatResponse)
def chat(request: ChatRequest) -> ChatResponse:
    message = request.message.strip()
    if not message:
        raise HTTPException(status_code=422, detail="A mensagem não pode estar vazia.")

    with database_session() as connection:
        if request.conversation_id:
            conversation = connection.execute(
                "SELECT id, title FROM conversations WHERE id = ?",
                (request.conversation_id,),
            ).fetchone()
            if conversation is None:
                raise HTTPException(status_code=404, detail="Conversa não encontrada.")
            conversation_id = conversation["id"]
            conversation_title = conversation["title"]
        else:
            conversation_id = str(uuid.uuid4())
            conversation_title = message.replace("\n", " ")[:48] or "Nova conversa"
            timestamp = now_iso()
            connection.execute(
                """
                INSERT INTO conversations (id, title, created_at, updated_at)
                VALUES (?, ?, ?, ?)
                """,
                (conversation_id, conversation_title, timestamp, timestamp),
            )

        timestamp = now_iso()
        connection.execute(
            """
            INSERT INTO messages (id, conversation_id, role, content, created_at)
            VALUES (?, ?, 'user', ?, ?)
            """,
            (str(uuid.uuid4()), conversation_id, message, timestamp),
        )

        # Nesta etapa, a resposta é provisória. O provedor de IA será conectado depois.
        reply = (
            "Recebi sua mensagem e salvei esta conversa. "
            "Meu modelo de inteligência artificial ainda não foi conectado. "
            "Essa será uma das próximas etapas do desenvolvimento."
        )

        connection.execute(
            """
            INSERT INTO messages (id, conversation_id, role, content, created_at)
            VALUES (?, ?, 'assistant', ?, ?)
            """,
            (str(uuid.uuid4()), conversation_id, reply, now_iso()),
        )
        connection.execute(
            "UPDATE conversations SET updated_at = ? WHERE id = ?",
            (now_iso(), conversation_id),
        )

    return ChatResponse(
        conversation_id=conversation_id,
        conversation_title=conversation_title,
        reply=reply,
    )
