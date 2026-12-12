"""Thin HTTP routers delegating purely to injected application services."""

from app.routers import gamification, health, lesson, me, path

__all__ = ["gamification", "health", "lesson", "me", "path"]
