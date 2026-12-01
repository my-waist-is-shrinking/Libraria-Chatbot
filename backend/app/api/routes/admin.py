from typing import Any

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from fastapi import Query
from app.schemas.activity import ActivityLogPage
from app.services import activity as activity_service

from app.api.deps import require_roles
from app.db.models import User
from app.db.session import get_db
from app.schemas.user import PasswordReset, RoleUpdate, StatusUpdate, UserCreate, UserRead
from app.services import admin as admin_service
from app.services import auth as auth_service

# Every door here is admin-only (require_roles checks the token + role)
router = APIRouter(prefix="/api/admin", tags=["admin"])
admin_only = require_roles("admin")


def handle_errors(action):
    """Run an admin action and turn its errors into messages the app can show."""
    try:
        return action()
    except LookupError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))     # user doesn't exist
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))   # not allowed / bad input


@router.get("/users", response_model=list[UserRead])
def read_users(db: Session = Depends(get_db), admin: User = Depends(admin_only)) -> Any:
    """List every account."""
    return admin_service.list_users(db)


@router.post("/users", response_model=UserRead, status_code=status.HTTP_201_CREATED)
def create_user(data: UserCreate, db: Session = Depends(get_db), admin: User = Depends(admin_only)) -> Any:
    """Make a new account with any role (e.g. a librarian)."""
    if len(data.password) < 8:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Password must be at least 8 characters.")
    created = handle_errors(lambda: auth_service.register_user(db, data))
    activity_service.log_event(
        db,
        category="user",
        action="user_create",
        title=f'Created {created.role} account for {created.full_name} ({created.email}).',
        status="success",
        actor=admin,
    )
    return created


@router.patch("/users/{user_id}/status", response_model=UserRead)
def update_status(user_id: int, data: StatusUpdate, db: Session = Depends(get_db), admin: User = Depends(admin_only)) -> Any:
    """Activate or deactivate an account."""
    updated = handle_errors(lambda: admin_service.set_active(db, admin, user_id, data.is_active))
    old_state = "Active" if not updated.is_active else "Deactivated"
    new_state = "Active" if updated.is_active else "Deactivated"
    activity_service.log_event(
        db,
        category="user",
        action="status_change",
        title=f'Status for {updated.full_name}: "{old_state}" → "{new_state}".',
        status="success" if updated.is_active else "info",
        actor=admin,
    )
    return updated


@router.post("/users/{user_id}/reset-password", response_model=UserRead)
def reset_password(user_id: int, data: PasswordReset, db: Session = Depends(get_db), admin: User = Depends(admin_only)) -> Any:
    """Give someone a new password."""
    updated = handle_errors(lambda: admin_service.reset_password(db, user_id, data.new_password))
    activity_service.log_event(
        db,
        category="user",
        action="password_reset",
        title=f"Reset password for {updated.full_name}.",
        status="success",
        actor=admin,
    )
    return updated


@router.patch("/users/{user_id}/role", response_model=UserRead)
def update_role(user_id: int, data: RoleUpdate, db: Session = Depends(get_db), admin: User = Depends(admin_only)) -> Any:
    """Change someone's role."""
    old_role = handle_errors(lambda: admin_service.get_user_or_error(db, user_id)).role
    updated = handle_errors(lambda: admin_service.change_role(db, admin, user_id, data.role))
    if old_role != updated.role:
        activity_service.log_event(
            db,
            category="user",
            action="role_change",
            title=f'Role for {updated.full_name}: "{old_role}" → "{updated.role}".',
            status="success",
            actor=admin,
        )
    return updated

@router.get("/activity-logs", response_model=ActivityLogPage)
def read_activity_logs(
    search: str = "",
    category: str = "",
    status: str = "",
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=50),
    db: Session = Depends(get_db),
    admin: User = Depends(admin_only),
) -> Any:
    """Paginated activity timeline (admin only)."""
    return activity_service.list_logs(
        db, search=search, category=category, status=status, page=page, page_size=page_size
    )