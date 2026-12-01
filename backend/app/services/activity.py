from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session, selectinload

from app.db.models import ActivityLog, User
from app.db.session import SessionLocal


def _actor_snapshot(actor: User | None, fallback_label: str | None = None) -> tuple[int | None, str | None]:
    if actor is not None:
        return actor.id, f"{actor.full_name} ({actor.email})"
    return None, fallback_label


def log_event(
    db: Session,
    *,
    category: str,
    action: str,
    title: str,
    status: str = "info",
    actor: User | None = None,
    actor_label: str | None = None,
    parent_id: int | None = None,
    details: dict | list | None = None,
) -> ActivityLog:
    """Record an activity row inside the active request transaction."""
    actor_id, label = _actor_snapshot(actor, actor_label)
    entry = ActivityLog(
        parent_id=parent_id,
        actor_id=actor_id,
        actor_label=label,
        category=category,
        action=action,
        title=title,
        status=status,
        details=details,
    )
    db.add(entry)
    db.flush()  # populates entry.id so child steps can reference parent_id
    return entry


def log_event_standalone(**kwargs) -> None:
    """Commit an activity row in its own session (use before raising HTTPException)."""
    with SessionLocal() as isolated_db:
        log_event(isolated_db, **kwargs)
        isolated_db.commit()


def list_logs(
    db: Session,
    *,
    search: str = "",
    category: str = "",
    status: str = "",
    allowed_categories: tuple[str, ...] | None = None,
    page: int = 1,
    page_size: int = 10,
) -> dict:
    """Return paginated parent timeline events with nested children."""
    filters = [ActivityLog.parent_id.is_(None)]
    
    if allowed_categories:
        filters.append(ActivityLog.category.in_(allowed_categories))
    if category:
        filters.append(ActivityLog.category == category)
    if status:
        filters.append(
            or_(
                ActivityLog.status == status,
                ActivityLog.children.any(ActivityLog.status == status),
            )
        )
    if search.strip():
        q = f"%{search.strip()}%"
        filters.append(
            or_(
                ActivityLog.title.ilike(q),
                ActivityLog.actor_label.ilike(q),
                ActivityLog.action.ilike(q),
                ActivityLog.children.any(ActivityLog.title.ilike(q)),
            )
        )

    total = db.scalar(select(func.count(ActivityLog.id)).where(*filters)) or 0
    stmt = (
        select(ActivityLog)
        .options(selectinload(ActivityLog.children))
        .where(*filters)
        .order_by(ActivityLog.created_at.desc(), ActivityLog.id.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    )
    items = list(db.scalars(stmt).all())
    return {"items": items, "total": total, "page": page, "page_size": page_size}