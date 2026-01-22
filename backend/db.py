import sqlite3
from pathlib import Path

DB_PATH = Path(__file__).resolve().parent / "face_id.db"


def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with get_connection() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                password_hash TEXT,
                admin_id INTEGER,
                auth_user_id INTEGER,
                auth_username TEXT,
                status TEXT NOT NULL,
                schedule_start TEXT,
                schedule_end TEXT,
                penalty_per_minute REAL,
                early_penalty_per_minute REAL,
                job TEXT,
                image BLOB,
                encoding BLOB NOT NULL,
                created_at TEXT NOT NULL
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS jobs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                admin_id INTEGER,
                UNIQUE(name, admin_id)
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS audit_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                event TEXT NOT NULL,
                user_id INTEGER,
                admin_id INTEGER,
                detail TEXT,
                created_at TEXT NOT NULL
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS attendance (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                admin_id INTEGER,
                event_type TEXT NOT NULL,
                image BLOB,
                created_at TEXT NOT NULL
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS attendance_settings (
                id INTEGER PRIMARY KEY CHECK (id = 1),
                grace_minutes INTEGER NOT NULL,
                penalty_per_minute REAL NOT NULL,
                early_penalty_per_minute REAL NOT NULL
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS attendance_adjustments (
                user_id INTEGER PRIMARY KEY,
                late_minutes INTEGER NOT NULL,
                overtime_minutes INTEGER NOT NULL,
                early_leave_minutes INTEGER NOT NULL,
                penalty_total REAL NOT NULL
            )
            """
        )
        _ensure_column(conn, "attendance", "event_type", "TEXT")
        _ensure_column(conn, "users", "password_hash", "TEXT")
        _ensure_column(conn, "users", "admin_id", "INTEGER")
        _ensure_column(conn, "users", "auth_user_id", "INTEGER")
        _ensure_column(conn, "users", "auth_username", "TEXT")
        _ensure_column(conn, "users", "status", "TEXT")
        _ensure_column(conn, "users", "schedule_start", "TEXT")
        _ensure_column(conn, "users", "schedule_end", "TEXT")
        _ensure_column(conn, "users", "penalty_per_minute", "REAL")
        _ensure_column(conn, "users", "early_penalty_per_minute", "REAL")
        _ensure_column(conn, "users", "job", "TEXT")
        _ensure_column(conn, "users", "image", "BLOB")
        _ensure_column(conn, "attendance_settings", "early_penalty_per_minute", "REAL")
        _ensure_column(conn, "jobs", "admin_id", "INTEGER")
        _ensure_column(conn, "attendance", "admin_id", "INTEGER")
        _ensure_column(conn, "audit_logs", "admin_id", "INTEGER")
        _migrate_jobs_table(conn)
        conn.execute("UPDATE users SET status = 'active' WHERE status IS NULL")
        conn.execute("UPDATE users SET schedule_start = '09:00' WHERE schedule_start IS NULL")
        conn.execute("UPDATE users SET schedule_end = '17:00' WHERE schedule_end IS NULL")
        conn.execute("UPDATE attendance_settings SET early_penalty_per_minute = 1.0 WHERE early_penalty_per_minute IS NULL")
        _seed_attendance_settings(conn)
        _seed_jobs(conn)
        conn.commit()


def _ensure_column(conn, table, column, col_type):
    existing = conn.execute(f"PRAGMA table_info({table})").fetchall()
    if any(row[1] == column for row in existing):
        return
    conn.execute(f"ALTER TABLE {table} ADD COLUMN {column} {col_type}")


def _seed_jobs(conn):
    existing = conn.execute("SELECT COUNT(*) FROM jobs WHERE admin_id IS NULL").fetchone()[0]
    if existing:
        return
    jobs = [
        "Software Engineer",
        "Frontend Developer",
        "Backend Engineer",
        "Full Stack Developer",
        "QA Engineer",
        "DevOps Engineer",
        "Data Scientist",
        "Product Manager",
        "UI/UX Designer",
        "IT Support"
    ]
    conn.executemany("INSERT INTO jobs (name, admin_id) VALUES (?, NULL)", [(job,) for job in jobs])


def seed_jobs_for_admin(admin_id):
    with get_connection() as conn:
        existing = conn.execute(
            "SELECT COUNT(*) FROM jobs WHERE admin_id = ?",
            (admin_id,),
        ).fetchone()[0]
        if existing:
            return
        jobs = [
            "Software Engineer",
            "Frontend Developer",
            "Backend Engineer",
            "Full Stack Developer",
            "QA Engineer",
            "DevOps Engineer",
            "Data Scientist",
            "Product Manager",
            "UI/UX Designer",
            "IT Support"
        ]
        conn.executemany(
            "INSERT OR IGNORE INTO jobs (name, admin_id) VALUES (?, ?)",
            [(job, admin_id) for job in jobs],
        )
        conn.commit()


def _migrate_jobs_table(conn):
    indexes = conn.execute("PRAGMA index_list(jobs)").fetchall()
    has_composite_unique = False
    for index in indexes:
        if not index[2]:
            continue
        info = conn.execute(f"PRAGMA index_info({index[1]})").fetchall()
        columns = [row[2] for row in info]
        if columns == ["name", "admin_id"]:
            has_composite_unique = True
            break
    if has_composite_unique:
        return
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS jobs_new (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            admin_id INTEGER,
            UNIQUE(name, admin_id)
        )
        """
    )
    conn.execute(
        "INSERT INTO jobs_new (id, name, admin_id) SELECT id, name, admin_id FROM jobs"
    )
    conn.execute("DROP TABLE jobs")
    conn.execute("ALTER TABLE jobs_new RENAME TO jobs")


def _seed_attendance_settings(conn):
    row = conn.execute("SELECT id FROM attendance_settings WHERE id = 1").fetchone()
    if row:
        return
    conn.execute(
        "INSERT INTO attendance_settings (id, grace_minutes, penalty_per_minute, early_penalty_per_minute) VALUES (1, ?, ?, ?)",
        (5, 1.0, 1.0),
    )
