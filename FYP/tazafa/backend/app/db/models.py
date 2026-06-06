# app/db/models.py
from sqlmodel import SQLModel, Field, Column, JSON
from typing import Optional, List
from datetime import datetime


class User(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    username: str = Field(index=True, unique=True)
    email: str = Field(index=True, unique=True)
    password: str  # hashed
    created_at: datetime = Field(default_factory=datetime.utcnow)


class ChatSession(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: Optional[int] = Field(default=None, index=True, foreign_key="user.id")
    title: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)


class ChatMessage(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    session_id: int = Field(index=True, foreign_key="chatsession.id")
    role: str  # "user" | "bot"
    message: str
    model_used: Optional[str] = None
    model_id: Optional[str] = None
    response_time: Optional[float] = None
    complexity: Optional[str] = None
    domain: Optional[str] = None
    score: Optional[float] = None
    feedback: Optional[str] = None  # "up" | "down" | None
    explanation: Optional[dict] = Field(default=None, sa_column=Column(JSON))
    created_at: datetime = Field(default_factory=datetime.utcnow)


class Query(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: Optional[str] = Field(default=None, index=True)   # username
    session_id: Optional[int] = Field(default=None, index=True)
    text: str
    domain: Optional[str] = None
    complexity: Optional[str] = None
    # Vector embedding stored as JSON list — swap sa_column to pgvector later
    embedding: Optional[List[float]] = Field(default=None, sa_column=Column(JSON))
    created_at: datetime = Field(default_factory=datetime.utcnow)


class ModelResponse(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    query_id: int = Field(index=True)
    model_id: str
    response_text: str
    response_time: float
    cpu: Optional[float] = None
    gpu: Optional[float] = None
    score: Optional[float] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
