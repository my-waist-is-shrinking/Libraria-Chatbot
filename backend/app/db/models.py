from datetime import datetime

from pgvector.sqlalchemy import Vector
from sqlalchemy import JSON, Column, DateTime, ForeignKey, String, Table, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.session import Base

# Junction table: links books ↔ courses
book_courses = Table(
    "book_courses",
    Base.metadata,
    Column("book_id", ForeignKey("books.id"), primary_key=True),
    Column("course_id", ForeignKey("courses.id"), primary_key=True),
)


class Course(Base):
    __tablename__ = "courses"

    id: Mapped[int] = mapped_column(primary_key=True)
    code: Mapped[str] = mapped_column(String(20))
    name: Mapped[str] = mapped_column(String(150))


class Book(Base):
    __tablename__ = "books"

    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column(Text)
    author: Mapped[str | None] = mapped_column(Text)          # "| None" = can be empty
    edition: Mapped[str | None] = mapped_column(String(50))
    publisher: Mapped[str | None] = mapped_column(String(255))
    call_number: Mapped[str | None] = mapped_column(String(50))
    format: Mapped[str] = mapped_column(String(10))
    description: Mapped[str | None] = mapped_column(Text)
    cover_image: Mapped[str | None] = mapped_column(Text)    
    is_available: Mapped[bool]
    copies: Mapped[int] = mapped_column(default=1)             # how many copies the library owns
    embedding = mapped_column(Vector(768), nullable=True)      # AI numbers (filled in part 2)
    needs_reindex: Mapped[bool] = mapped_column(default=False)

    # All courses this book belongs to (uses the junction table)
    courses: Mapped[list[Course]] = relationship(secondary=book_courses)

    @property
    def is_indexed(self) -> bool:
        """True = the AI already knows this book and has no pending edits."""
        return self.embedding is not None and not self.needs_reindex

class User(Base):
    """A logged-in account. Guests are NOT stored."""
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    full_name: Mapped[str] = mapped_column(String(100))
    email: Mapped[str] = mapped_column(String(255), unique=True)
    hashed_password: Mapped[str] = mapped_column(String(255))     # bcrypt scramble, never the real password
    role: Mapped[str] = mapped_column(String(20), default="user") # user / librarian / admin
    is_active: Mapped[bool] = mapped_column(default=True)         # False = can't log in
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()        # database fills in the time
    )


class Conversation(Base):
    """One saved chat of a logged-in user (shown in the sidebar). Guests are NOT saved."""
    __tablename__ = "conversations"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"))   # whose chat this is
    title: Mapped[str | None] = mapped_column(String(255))         # the first message, cut short
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()        # database fills in the time
    )

    # All messages in this chat, oldest first
    # (cascade = deleting the chat also deletes its messages)
    messages: Mapped[list["Message"]] = relationship(
        order_by="Message.id", cascade="all, delete-orphan"
    )


class Message(Base):
    """One message inside a saved chat: from the student ("user") or the AI ("assistant")."""
    __tablename__ = "messages"

    id: Mapped[int] = mapped_column(primary_key=True)
    conversation_id: Mapped[int] = mapped_column(ForeignKey("conversations.id"))  # which chat it belongs to
    role: Mapped[str] = mapped_column(String(20))       # "user" or "assistant"
    content: Mapped[str] = mapped_column(Text)          # the message text
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )

class ActivityLog(Base):
    """Audit trail entry. Top-level rows have parent_id=None and can hold child steps."""
    __tablename__ = "activity_logs"
    id: Mapped[int] = mapped_column(primary_key=True)
    parent_id: Mapped[int | None] = mapped_column(ForeignKey("activity_logs.id", ondelete="CASCADE"))
    actor_id: Mapped[int | None] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"))
    actor_label: Mapped[str | None] = mapped_column(String(255))
    category: Mapped[str] = mapped_column(String(30))
    action: Mapped[str] = mapped_column(String(60))
    title: Mapped[str] = mapped_column(Text)
    status: Mapped[str] = mapped_column(String(20), default="info")
    details: Mapped[dict | list | None] = mapped_column(JSON, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    children: Mapped[list["ActivityLog"]] = relationship(
        order_by="ActivityLog.created_at.asc(), ActivityLog.id.asc()",
        cascade="all, delete-orphan",
    )