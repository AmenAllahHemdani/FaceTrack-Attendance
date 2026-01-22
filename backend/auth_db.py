import sqlite3
from datetime import datetime
from pathlib import Path

AUTH_DB_PATH = Path(__file__).resolve().parent / "auth.db"


def get_auth_connection():
    conn = sqlite3.connect(AUTH_DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_auth_db():
    with get_auth_connection() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS auth_users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL,
                role TEXT NOT NULL,
                email TEXT,
                workspace_code TEXT,
                admin_id INTEGER,
                created_at TEXT NOT NULL
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS password_resets (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                code_hash TEXT NOT NULL,
                expires_at TEXT NOT NULL,
                used INTEGER NOT NULL DEFAULT 0,
                created_at TEXT NOT NULL
            )
            """
        )
        _ensure_column(conn, "auth_users", "email", "TEXT")
        _ensure_column(conn, "auth_users", "workspace_code", "TEXT")
        _ensure_column(conn, "auth_users", "admin_id", "INTEGER")
        conn.commit()


def _ensure_column(conn, table, column, col_type):
    existing = conn.execute(f"PRAGMA table_info({table})").fetchall()
    if any(row[1] == column for row in existing):
        return
    conn.execute(f"ALTER TABLE {table} ADD COLUMN {column} {col_type}")


def create_auth_user(username, password_hash, role, email=None, workspace_code=None, admin_id=None):
    with get_auth_connection() as conn:
        conn.execute(
            """
            INSERT INTO auth_users (username, password_hash, role, email, workspace_code, admin_id, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
                username,
                password_hash,
                role,
                email,
                workspace_code,
                admin_id,
                datetime.utcnow().isoformat(),
            ),
        )
        conn.commit()


def get_auth_user(username):
    with get_auth_connection() as conn:
        row = conn.execute(
            """
            SELECT id, username, password_hash, role, email, workspace_code, admin_id, created_at
            FROM auth_users WHERE username = ?
            """,
            (username,),
        ).fetchone()
    return row


def get_auth_user_by_identifier(identifier):
    with get_auth_connection() as conn:
        row = conn.execute(
            """
            SELECT id, username, password_hash, role, email, workspace_code, admin_id, created_at
            FROM auth_users
            WHERE username = ? OR lower(email) = lower(?)
            """,
            (identifier, identifier),
        ).fetchone()
    return row


def get_admin_by_code(workspace_code):
    with get_auth_connection() as conn:
        row = conn.execute(
            """
            SELECT id, username, password_hash, role, email, workspace_code, admin_id, created_at
            FROM auth_users WHERE workspace_code = ? AND role = 'admin'
            """,
            (workspace_code,),
        ).fetchone()
    return row


def update_auth_password(user_id, password_hash):
    with get_auth_connection() as conn:
        conn.execute(
            "UPDATE auth_users SET password_hash = ? WHERE id = ?",
            (password_hash, user_id),
        )
        conn.commit()


def update_auth_email(user_id, email):
    with get_auth_connection() as conn:
        conn.execute(
            "UPDATE auth_users SET email = ? WHERE id = ?",
            (email, user_id),
        )
        conn.commit()


def create_password_reset(user_id, code_hash, expires_at):
    with get_auth_connection() as conn:
        conn.execute(
            """
            INSERT INTO password_resets (user_id, code_hash, expires_at, used, created_at)
            VALUES (?, ?, ?, 0, ?)
            """,
            (user_id, code_hash, expires_at, datetime.utcnow().isoformat()),
        )
        conn.commit()


def get_latest_password_reset(user_id):
    with get_auth_connection() as conn:
        row = conn.execute(
            """
            SELECT id, user_id, code_hash, expires_at, used, created_at
            FROM password_resets
            WHERE user_id = ? AND used = 0
            ORDER BY id DESC
            LIMIT 1
            """,
            (user_id,),
        ).fetchone()
    return row


def mark_password_reset_used(reset_id):
    with get_auth_connection() as conn:
        conn.execute("UPDATE password_resets SET used = 1 WHERE id = ?", (reset_id,))
        conn.commit()
