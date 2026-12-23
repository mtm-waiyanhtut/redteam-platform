from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError, IntegrityError
from sqlalchemy.orm import Session

from app.db.models.core import User
from app.errors.catalog.core import CORE_DB_ERROR, CORE_NOT_FOUND, CORE_CONFLICT
from app.errors.exceptions import AppError


class UserRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def get_by_email(self, email: str) -> User | None:
        try:
            return self.db.scalar(select(User).where(User.email == email.lower().strip()))
        except SQLAlchemyError as exc:
            raise AppError(CORE_DB_ERROR, cause=exc) from exc

    def get_by_id(self, user_id: str) -> User:
        try:
            user = self.db.scalar(select(User).where(User.id == user_id))
        except SQLAlchemyError as exc:
            raise AppError(CORE_DB_ERROR, cause=exc) from exc
        if user is None:
            raise AppError(CORE_NOT_FOUND, details={"user_id": user_id})
        return user

    def create_user(self, *, email: str, password_hash: str, role: str = "user") -> User:
        user = User(
            email=email.lower().strip(),
            password_hash=password_hash,
            role=role,
            is_active=True,
        )
        try:
            self.db.add(user)
            self.db.commit()
            self.db.refresh(user)
            return user
        except IntegrityError as exc:
            self.db.rollback()
            raise AppError(CORE_CONFLICT, details={"email": email}, cause=exc) from exc
        except SQLAlchemyError as exc:
            self.db.rollback()
            raise AppError(CORE_DB_ERROR, cause=exc) from exc