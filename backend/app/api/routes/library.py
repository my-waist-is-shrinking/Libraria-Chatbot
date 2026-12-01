import shutil
from pathlib import Path
from typing import Any
from uuid import uuid4

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy.orm import Session
from fastapi import Query

from app.schemas.activity import ActivityLogPage
from app.api.deps import require_roles
from app.db.models import User
from app.db.session import get_db
from app.schemas.book import (
    BookCreate,
    BookImport,
    BookRead,
    BookUpdate,
    CourseCreate,
    CourseRead,
    CourseUpdate,
    ImportResult,
)
from app.services import library as library_service
from app.services import activity as activity_service

# Every door here is for librarians (admin is always allowed too, see require_roles)
router = APIRouter(prefix="/api/library", tags=["library"])
staff_only = require_roles("librarian")
LIBRARY_LOG_CATEGORIES = ("book", "course", "ai_index")


def handle_errors(action):
    """Run a library action and turn its errors into messages the app can show."""
    try:
        return action()
    except LookupError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))     # book/course doesn't exist
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))   # bad input / duplicate


# ---------- Books ----------

@router.get("/books", response_model=list[BookRead])
def read_books(db: Session = Depends(get_db), staff: User = Depends(staff_only)) -> Any:
    """List every book (with description and AI badge info)."""
    return library_service.list_books(db)


@router.post("/books", response_model=BookRead, status_code=status.HTTP_201_CREATED)
def create_book(data: BookCreate, db: Session = Depends(get_db), staff: User = Depends(staff_only)) -> Any:
    """Add a new book."""
    created = handle_errors(lambda: library_service.add_book(db, data))
    activity_service.log_event(
        db,
        category="book",
        action="book_create",
        title=f'Added book "{created.title}".',
        status="success",
        actor=staff,
    )
    return created


@router.post("/books/import", response_model=ImportResult)
def import_books(data: BookImport, db: Session = Depends(get_db), staff: User = Depends(staff_only)) -> Any:
    """Add many books at once from a CSV file (sent as text)."""
    result = handle_errors(lambda: library_service.import_csv(db, data.csv_text))
    parent = activity_service.log_event(
        db,
        category="book",
        action="csv_import",
        title="CSV Catalog Import",
        status="success",
        actor=staff,
    )
    activity_service.log_event(
        db,
        parent_id=parent.id,
        category="book",
        action="csv_import_summary",
        title=f"Imported {result['added']} book(s), skipped {result['skipped']} duplicate(s).",
        status="success",
        actor=staff,
        details={
            "checks": [
                {"label": f"{result['added']} new books added", "ok": True},
                {"label": f"{result['skipped']} duplicates skipped", "ok": True},
                {"label": f"{len(result['new_courses'])} new courses created", "ok": True},
            ]
        },
    )
    return result

BOOK_FIELD_LABELS = {
    "title": "Title",
    "author": "Author",
    "edition": "Edition",
    "publisher": "Publisher",
    "call_number": "Call number",
    "format": "Format",
    "description": "Description",
    "cover_image": "Cover image",
    "is_available": "Availability",
    "copies": "Copies",
}


def _fmt_val(field: str, val: Any) -> str:
    if field == "is_available":
        return "Available" if val else "Unavailable"
    if field == "cover_image":
        return "Set" if val else "None"
    if val is None or val == "":
        return "Empty"
    text = str(val)
    return text if len(text) <= 80 else f"{text[:77]}..."


@router.patch("/books/{book_id}", response_model=BookRead)
def update_book(book_id: int, data: BookUpdate, db: Session = Depends(get_db), staff: User = Depends(staff_only)) -> Any:
    """Edit a book (only the fields sent are changed)."""
    existing = handle_errors(lambda: library_service.get_book_or_error(db, book_id))
    sent = data.model_dump(exclude_unset=True)
    old_values = {k: getattr(existing, k) for k in sent if k in BOOK_FIELD_LABELS}
    old_courses = sorted(c.code for c in existing.courses)

    updated = handle_errors(lambda: library_service.edit_book(db, book_id, data))

    changes = []
    for field, old_val in old_values.items():
        new_val = getattr(updated, field)
        if old_val != new_val:
            label = BOOK_FIELD_LABELS[field]
            changes.append(f'{label}: "{_fmt_val(field, old_val)}" → "{_fmt_val(field, new_val)}"')

    if "course_ids" in sent:
        new_courses = sorted(c.code for c in updated.courses)
        if old_courses != new_courses:
            changes.append(
                f'Courses: "{", ".join(old_courses) or "None"}" → "{", ".join(new_courses) or "None"}"'
            )

    if changes:
        parent = activity_service.log_event(
            db,
            category="book",
            action="book_update",
            title=f'Updated book "{updated.title}"',
            status="info",
            actor=staff,
        )
        for line in changes:
            activity_service.log_event(
                db,
                parent_id=parent.id,
                category="book",
                action="book_field_change",
                title=f"{staff.full_name} changed {line}",
                status="success",
                actor=staff,
            )

    return updated


@router.delete("/books/{book_id}")
def delete_book(book_id: int, db: Session = Depends(get_db), staff: User = Depends(staff_only)) -> Any:
    """Remove a book for good."""
    book = handle_errors(lambda: library_service.get_book_or_error(db, book_id))
    title = book.title
    handle_errors(lambda: library_service.delete_book(db, book_id))
    activity_service.log_event(
        db,
        category="book",
        action="book_delete",
        title=f'Deleted book "{title}".',
        status="failed",
        actor=staff,
    )
    return {"message": "Book deleted."}


# ---------- Courses ----------

@router.get("/courses", response_model=list[CourseRead])
def read_courses(db: Session = Depends(get_db), staff: User = Depends(staff_only)) -> Any:
    """List every course."""
    return library_service.list_courses(db)


@router.post("/courses", response_model=CourseRead, status_code=status.HTTP_201_CREATED)
def create_course(data: CourseCreate, db: Session = Depends(get_db), staff: User = Depends(staff_only)) -> Any:
    """Add a new course."""
    created = handle_errors(lambda: library_service.add_course(db, data))
    activity_service.log_event(
        db,
        category="course",
        action="course_create",
        title=f'Added course "{created.code} - {created.name}".',
        status="success",
        actor=staff,
    )
    return created


@router.patch("/courses/{course_id}", response_model=CourseRead)
def update_course(course_id: int, data: CourseUpdate, db: Session = Depends(get_db), staff: User = Depends(staff_only)) -> Any:
    """Rename a course."""
    existing = handle_errors(lambda: library_service.get_course_or_error(db, course_id))
    old_code, old_name = existing.code, existing.name

    updated = handle_errors(lambda: library_service.edit_course(db, course_id, data))

    changes = []
    if old_code != updated.code:
        changes.append(f'Code: "{old_code}" → "{updated.code}"')
    if old_name != updated.name:
        changes.append(f'Name: "{old_name}" → "{updated.name}"')

    if changes:
        parent = activity_service.log_event(
            db,
            category="course",
            action="course_update",
            title=f'Updated course "{updated.code}"',
            status="info",
            actor=staff,
        )
        for line in changes:
            activity_service.log_event(
                db,
                parent_id=parent.id,
                category="course",
                action="course_field_change",
                title=f"{staff.full_name} changed {line}",
                status="success",
                actor=staff,
            )

    return updated


@router.delete("/courses/{course_id}")
def delete_course(course_id: int, db: Session = Depends(get_db), staff: User = Depends(staff_only)) -> Any:
    """Remove a course (its books stay)."""
    course = handle_errors(lambda: library_service.get_course_or_error(db, course_id))
    label = f"{course.code} - {course.name}"
    handle_errors(lambda: library_service.delete_course(db, course_id))
    activity_service.log_event(
        db,
        category="course",
        action="course_delete",
        title=f'Deleted course "{label}".',
        status="failed",
        actor=staff,
    )
    return {"message": "Course deleted."}


# ---------- Cover Upload ----------

@router.post("/upload-cover")
def upload_cover(
    file: UploadFile = File(...),
    staff: User = Depends(staff_only),
) -> Any:
    """Save an uploaded book cover image to uploads/covers and return its URL."""
    # Validate extension
    allowed = {".jpg", ".jpeg", ".png", ".webp"}
    ext = Path(file.filename or "").suffix.lower()
    if ext not in allowed:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported image format. Please use {', '.join(allowed)}.",
        )

    # Save to disk with unique name
    unique_name = f"{uuid4().hex}{ext}"
    dest = Path("uploads/covers") / unique_name
    with open(dest, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    return {"url": f"http://localhost:8000/uploads/covers/{unique_name}"}


# ---------- AI index ----------

@router.post("/ai-index")
def update_ai_index(db: Session = Depends(get_db), staff: User = Depends(staff_only)) -> Any:
    """The "Update AI index" button: embed every book that has the badge."""
    try:
        count = library_service.update_ai_index(db)
    except Exception:
        activity_service.log_event_standalone(
            category="ai_index",
            action="ai_reindex_failed",
            title="AI index update failed (Ollama unreachable).",
            status="failed",
            actor=staff,
        )
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Couldn't reach the AI. Make sure Ollama is running, then try again.",
        )

    activity_service.log_event(
        db,
        category="ai_index",
        action="ai_reindex",
        title=f"AI index updated ({count} book(s)).",
        status="success",
        actor=staff,
    )
    return {"updated": count, "message": f"AI index updated: {count} book(s)."}

# ---- Activity logs ----
@router.get("/activity-logs", response_model=ActivityLogPage)
def read_library_activity_logs(
    search: str = "",
    category: str = "",
    status: str = "",
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=50),
    db: Session = Depends(get_db),
    staff: User = Depends(staff_only),
) -> Any:
    """Paginated catalog/course/AI activity timeline for librarians and admins."""
    return activity_service.list_logs(
        db,
        search=search,
        category=category,
        status=status,
        allowed_categories=LIBRARY_LOG_CATEGORIES,
        page=page,
        page_size=page_size,
    )