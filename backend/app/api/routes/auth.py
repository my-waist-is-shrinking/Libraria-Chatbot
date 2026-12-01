from typing import Any

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.config import settings
from app.repositories import user as user_repo
from app.services import email as email_service

from app.api.deps import get_current_user
from app.db.models import User
from app.db.session import get_db
from app.schemas.user import (
    ChangePasswordRequest,
    LoginRequest,
    RegisterRequest,
    TokenResponse,
    UpdateProfileRequest,
    UserCreate,
    UserRead,
    ForgotPasswordRequest,
    ResetPasswordRequest,
)
from app.services import activity as activity_service
from app.services import auth as auth_service

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/login", response_model=TokenResponse)
def login(data: LoginRequest, db: Session = Depends(get_db)) -> Any:
    """Log in with email + password. Returns a token and the user's info."""
    user = auth_service.authenticate(db, data.email, data.password)
    if user is None:
        activity_service.log_event_standalone(
            category="auth",
            action="login_failed",
            title=f'Failed login attempt for "{data.email.strip().lower()}".',
            status="failed",
            actor_label=data.email.strip().lower(),
        )
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Wrong email or password.")

    activity_service.log_event(
        db,
        category="auth",
        action="login",
        title=f"{user.full_name} signed in successfully.",
        status="success",
        actor=user,
    )
    token = auth_service.create_access_token(user)
    return {"access_token": token, "user": user}


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register(data: RegisterRequest, db: Session = Depends(get_db)) -> Any:
    """Student sign-up. Always makes a 'user' account, then logs them in right away."""
    if not data.full_name.strip() or not data.email.strip():
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Please fill in your name and email.")
    if len(data.password) < 8:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Password must be at least 8 characters.")
    try:
        # role is forced to "user" so nobody can sign up as admin
        user = auth_service.register_user(
            db, UserCreate(full_name=data.full_name, email=data.email, password=data.password, role="user")
        )
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(e))  # email already used
        activity_service.log_event(
        db,
        category="auth",
        action="register",
        title=f"{user.full_name} registered a new student account.",
        status="success",
        actor=user,
    )
    token = auth_service.create_access_token(user)
    return {"access_token": token, "user": user}


@router.get("/me", response_model=UserRead)
def read_me(user: User = Depends(get_current_user)) -> Any:
    """Who am I? Needs a token."""
    return user


@router.patch("/me", response_model=UserRead)
def update_me(
    data: UpdateProfileRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Any:
    """Update your own profile (your name)."""
    old_name = user.full_name
    try:
        updated = auth_service.update_profile(db, user, data.full_name)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    if old_name != updated.full_name:
        activity_service.log_event(
            db,
            category="auth",
            action="profile_update",
            title=f'Display name: "{old_name}" → "{updated.full_name}".',
            status="info",
            actor=updated,
        )
    return updated


@router.post("/change-password")
def change_password(
    data: ChangePasswordRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Any:
    """Change your own password. Needs your current password too."""
    try:
        auth_service.change_password(db, user, data.current_password, data.new_password)
    except ValueError as e:
        activity_service.log_event_standalone(
            category="auth",
            action="password_change_failed",
            title=f"Failed password change attempt: {e}",
            status="failed",
            actor=user,
        )
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    activity_service.log_event(
        db,
        category="auth",
        action="password_change",
        title=f"{user.full_name} changed their password.",
        status="success",
        actor=user,
    )
    return {"message": "Password changed."}


@router.post("/forgot-password")
def forgot_password(data: ForgotPasswordRequest, db: Session = Depends(get_db)) -> Any:
    """Send a password reset link if the email exists (always returns 200 to prevent email guessing)."""
    email = data.email.strip().lower()
    user = user_repo.get_by_email(db, email)
    if user is not None and user.is_active:
        token = auth_service.create_reset_token(user)
        reset_link = f"{settings.frontend_url.rstrip('/')}/reset-password?token={token}"
        email_service.send_reset_email(user.email, user.full_name, reset_link)
        activity_service.log_event(
            db,
            category="auth",
            action="password_reset_requested",
            title=f"{user.full_name} requested a password reset email.",
            status="info",
            actor=user,
        )
    return {"message": "If an account exists, a reset link has been sent."}

@router.post("/reset-password")
def reset_password(data: ResetPasswordRequest, db: Session = Depends(get_db)) -> Any:
    """Complete a password reset using the token from the email."""
    try:
        user = auth_service.reset_password_with_token(db, data.token, data.new_password)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    activity_service.log_event(
        db,
        category="auth",
        action="password_reset",
        title=f"{user.full_name} reset their password via email.",
        status="success",
        actor=user,
    )
    return {"message": "Password reset successful. You can now log in."}
