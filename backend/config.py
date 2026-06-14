"""Application configuration objects.

Configuration is environment-driven. ``FLASK_ENV`` selects the active config
(development / testing / production). Environment variables are loaded from:

  1. ``.env``                  (base values, shared)
  2. ``.env.<FLASK_ENV>``      (per-environment overrides, takes precedence)

Database strategy:
  - Development / Testing -> SQLite (no external service required)
  - Production            -> PostgreSQL via ``DATABASE_URL``
"""
import os
from datetime import timedelta

from dotenv import load_dotenv

basedir = os.path.abspath(os.path.dirname(__file__))

# Load the base .env first, then layer environment-specific overrides on top.
load_dotenv(os.path.join(basedir, ".env"))
_active_env = os.getenv("FLASK_ENV", "development").lower()
load_dotenv(os.path.join(basedir, f".env.{_active_env}"), override=True)

DEFAULT_SQLITE_URI = "sqlite:///" + os.path.join(basedir, "choreplay.db")


def _normalize_db_url(url: str) -> str:
    """Normalise a database URL.

    - Render (and some providers) expose ``postgres://`` which SQLAlchemy no
      longer accepts; rewrite it to ``postgresql://``.
    - Pin the driver to psycopg 3 (``postgresql+psycopg://``) so a plain
      ``postgresql://`` URL does not fall back to the (unbuilt) psycopg2.
    - SQLite and other URLs pass through unchanged.
    """
    if not url:
        return url
    if url.startswith("postgres://"):
        url = url.replace("postgres://", "postgresql://", 1)
    if url.startswith("postgresql://"):
        url = url.replace("postgresql://", "postgresql+psycopg://", 1)
    # Resolve a relative SQLite path against this directory so the database
    # file is predictable (backend/<name>.db) regardless of the working dir
    # or Flask-SQLAlchemy's instance folder.
    if url.startswith("sqlite:///") and not url.startswith("sqlite:////"):
        rel = url[len("sqlite:///"):]
        if rel and rel != ":memory:":
            url = "sqlite:///" + os.path.join(basedir, rel)
    return url


class BaseConfig:
    SECRET_KEY = os.getenv("SECRET_KEY", "dev-secret-key")

    # SQLAlchemy (subclasses set SQLALCHEMY_DATABASE_URI)
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_ENGINE_OPTIONS = {"pool_pre_ping": True}

    # JWT
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "dev-jwt-secret-key")
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(minutes=int(os.getenv("JWT_ACCESS_TOKEN_MINUTES", 60)))
    JWT_REFRESH_TOKEN_EXPIRES = timedelta(days=int(os.getenv("JWT_REFRESH_TOKEN_DAYS", 30)))
    JWT_BLOCKLIST_ENABLED = True
    JWT_BLOCKLIST_TOKEN_CHECKS = ["access", "refresh"]

    # Uploads
    UPLOAD_FOLDER = os.getenv("UPLOAD_FOLDER", os.path.join(basedir, "uploads", "proofs"))
    MAX_CONTENT_LENGTH = int(os.getenv("MAX_CONTENT_LENGTH_MB", 5)) * 1024 * 1024
    ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg", "gif", "webp"}

    # CORS
    CORS_ORIGINS = os.getenv("CORS_ORIGINS", "*")

    # RESTX / Swagger
    RESTX_MASK_SWAGGER = False
    ERROR_INCLUDE_MESSAGE = False


class DevelopmentConfig(BaseConfig):
    DEBUG = True
    # SQLite by default; honour DATABASE_URL if explicitly provided.
    SQLALCHEMY_DATABASE_URI = _normalize_db_url(os.getenv("DATABASE_URL")) or DEFAULT_SQLITE_URI


class TestingConfig(BaseConfig):
    TESTING = True
    SQLALCHEMY_DATABASE_URI = os.getenv("TEST_DATABASE_URL", "sqlite:///:memory:")
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(minutes=15)


class ProductionConfig(BaseConfig):
    DEBUG = False
    # PostgreSQL is expected in production; falls back to SQLite only if unset.
    SQLALCHEMY_DATABASE_URI = _normalize_db_url(os.getenv("DATABASE_URL")) or DEFAULT_SQLITE_URI


config_by_name = {
    "development": DevelopmentConfig,
    "testing": TestingConfig,
    "production": ProductionConfig,
}


def get_config():
    return config_by_name.get(_active_env, DevelopmentConfig)
