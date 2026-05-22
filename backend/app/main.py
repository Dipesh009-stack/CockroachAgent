from datetime import datetime, timezone
from typing import Literal
from uuid import uuid4

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field


class ChatMessage(BaseModel):
    role: Literal["user", "assistant", "system"]
    content: str = Field(min_length=1)


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=4000)
    business_id: str = "harbor-table"
    history: list[ChatMessage] = Field(default_factory=list)


class Source(BaseModel):
    title: str
    source_type: str
    snippet: str


class ChatResponse(BaseModel):
    id: str
    answer: str
    sources: list[Source]


app = FastAPI(
    title="Cockroach Agent API",
    description="Local API for the AI business assistant.",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health_check() -> dict[str, str]:
    return {
        "status": "ok",
        "service": "cockroach-agent-api",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@app.post("/api/chat", response_model=ChatResponse)
def chat(request: ChatRequest) -> ChatResponse:
    answer = (
        "I received your question and the backend is wired up. "
        "The next layer will replace this placeholder with RAG retrieval, then an LLM-generated answer grounded in restaurant data. "
        f"For now, I would start by looking for sales, menu, staffing, invoice, and policy context related to: \"{request.message}\""
    )

    return ChatResponse(
        id=str(uuid4()),
        answer=answer,
        sources=[
            Source(
                title="Backend mock context",
                source_type="System",
                snippet="FastAPI is responding. Retrieval will be connected in the next milestone.",
            )
        ],
    )
