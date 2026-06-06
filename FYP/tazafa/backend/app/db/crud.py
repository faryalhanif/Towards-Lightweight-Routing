# app/db/crud.py
from sqlmodel import SQLModel, Session, create_engine, select
from app.db.models import User, ChatSession, ChatMessage, Query, ModelResponse
from app.config import settings
from app.logger import logger

# Render gives a postgres:// URL — SQLAlchemy needs postgresql+psycopg2://
_db_url = settings.database_url
if _db_url.startswith("postgres://"):
    _db_url = _db_url.replace("postgres://", "postgresql+psycopg2://", 1)

engine = create_engine(_db_url, echo=False)


def init_db():
    SQLModel.metadata.create_all(engine)
    logger.info("Database initialized")


# ── Users ─────────────────────────────────────────────────────────────────────

def create_user(username: str, email: str, hashed_password: str) -> User:
    with Session(engine) as session:
        user = User(username=username, email=email, password=hashed_password)
        session.add(user)
        session.commit()
        session.refresh(user)
        return user


def get_user_by_username(username: str) -> User | None:
    with Session(engine) as session:
        return session.exec(select(User).where(User.username == username)).first()


def get_user_by_email(email: str) -> User | None:
    with Session(engine) as session:
        return session.exec(select(User).where(User.email == email)).first()


# ── Chat Sessions ─────────────────────────────────────────────────────────────

def create_chat_session(user_id: int | None, title: str | None = None) -> ChatSession:
    with Session(engine) as session:
        s = ChatSession(user_id=user_id, title=title)
        session.add(s)
        session.commit()
        session.refresh(s)
        return s


def get_sessions_for_user(user_id: int) -> list[ChatSession]:
    with Session(engine) as session:
        return session.exec(
            select(ChatSession).where(ChatSession.user_id == user_id)
            .order_by(ChatSession.updated_at.desc())
        ).all()


def get_session_by_id(session_id: int) -> ChatSession | None:
    with Session(engine) as session:
        return session.get(ChatSession, session_id)


# ── Chat Messages ─────────────────────────────────────────────────────────────

def add_chat_message(msg: ChatMessage) -> ChatMessage:
    with Session(engine) as session:
        session.add(msg)
        session.commit()
        session.refresh(msg)
        return msg


def get_messages_for_session(session_id: int) -> list[ChatMessage]:
    with Session(engine) as session:
        return session.exec(
            select(ChatMessage).where(ChatMessage.session_id == session_id)
            .order_by(ChatMessage.created_at.asc())
        ).all()


def update_message_feedback(message_id: int, feedback: str) -> bool:
    with Session(engine) as session:
        msg = session.get(ChatMessage, message_id)
        if not msg:
            return False
        msg.feedback = feedback
        session.add(msg)
        session.commit()
        return True


# ── Queries ───────────────────────────────────────────────────────────────────

def save_query(query: Query) -> Query:
    with Session(engine) as session:
        session.add(query)
        session.commit()
        session.refresh(query)
        return query


def get_query_by_id(qid: int) -> Query | None:
    with Session(engine) as session:
        return session.get(Query, qid)


# ── Model Responses ───────────────────────────────────────────────────────────

def save_model_response(resp: ModelResponse) -> ModelResponse:
    with Session(engine) as session:
        session.add(resp)
        session.commit()
        session.refresh(resp)
        return resp
