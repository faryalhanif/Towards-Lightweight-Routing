# app/api/chat.py
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from app.db.crud import (
    create_chat_session,
    get_sessions_for_user,
    get_session_by_id,
    add_chat_message,
    get_messages_for_session,
    update_message_feedback,
)
from app.db.models import ChatMessage
from app.logger import logger

chat_router = APIRouter(prefix="/chat", tags=["Chat"])


class NewSessionRequest(BaseModel):
    user_id: Optional[int] = None
    title: Optional[str] = None


class MessageRequest(BaseModel):
    session_id: int
    role: str
    message: str
    model_used: Optional[str] = None
    model_id: Optional[str] = None
    response_time: Optional[float] = None
    complexity: Optional[str] = None
    domain: Optional[str] = None
    score: Optional[float] = None
    explanation: Optional[dict] = None


class FeedbackRequest(BaseModel):
    message_id: int
    feedback: str  # "up" | "down"


@chat_router.post("/sessions")
def new_session(body: NewSessionRequest):
    session = create_chat_session(user_id=body.user_id, title=body.title)
    return {"id": session.id, "title": session.title, "created_at": session.created_at}


@chat_router.get("/sessions/{user_id}")
def list_sessions(user_id: int):
    sessions = get_sessions_for_user(user_id)
    return [{"id": s.id, "title": s.title, "created_at": s.created_at, "updated_at": s.updated_at} for s in sessions]


@chat_router.get("/messages/{session_id}")
def list_messages(session_id: int):
    msgs = get_messages_for_session(session_id)
    return [
        {
            "id": m.id,
            "role": m.role,
            "message": m.message,
            "model_used": m.model_used,
            "model_id": m.model_id,
            "response_time": m.response_time,
            "complexity": m.complexity,
            "domain": m.domain,
            "score": m.score,
            "feedback": m.feedback,
            "explanation": m.explanation,
            "created_at": m.created_at,
        }
        for m in msgs
    ]


@chat_router.post("/messages")
def save_message(body: MessageRequest):
    msg = ChatMessage(
        session_id=body.session_id,
        role=body.role,
        message=body.message,
        model_used=body.model_used,
        model_id=body.model_id,
        response_time=body.response_time,
        complexity=body.complexity,
        domain=body.domain,
        score=body.score,
        explanation=body.explanation,
    )
    saved = add_chat_message(msg)
    return {"id": saved.id}


@chat_router.post("/feedback")
def message_feedback(body: FeedbackRequest):
    ok = update_message_feedback(body.message_id, body.feedback)
    if not ok:
        raise HTTPException(status_code=404, detail="Message not found")
    return {"ok": True}
