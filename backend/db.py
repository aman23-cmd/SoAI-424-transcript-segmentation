import hashlib
import json
import os
import sqlite3
from datetime import datetime, timezone

DB_PATH = "history.db"


def _hash_password(password: str, salt: str | None = None) -> str:
    if salt is None:
        salt = os.urandom(16).hex()
    dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 100_000)
    return f"{salt}${dk.hex()}"


def _verify_password(password: str, stored_hash: str) -> bool:
    try:
        salt, digest = stored_hash.split("$", 1)
    except ValueError:
        return False
    candidate = _hash_password(password, salt).split("$", 1)[1]
    return hashlib.compare_digest(candidate, digest)


def init_db():
    """Creates and migrates database tables at startup."""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            created_at TEXT NOT NULL
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS video_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            video_id TEXT NOT NULL,
            video_title TEXT,
            video_url TEXT NOT NULL,
            processed_at TEXT NOT NULL,
            total_segments INTEGER,
            mode TEXT DEFAULT 'semantic',
            FOREIGN KEY (user_id) REFERENCES users (id)
        )
    """)

    cursor.execute("PRAGMA table_info(video_history)")
    existing_columns = [row[1] for row in cursor.fetchall()]
    if "mode" not in existing_columns:
        cursor.execute("ALTER TABLE video_history ADD COLUMN mode TEXT DEFAULT 'semantic'")
    if "user_id" not in existing_columns:
        cursor.execute("ALTER TABLE video_history ADD COLUMN user_id INTEGER")
    if "video_title" not in existing_columns:
        cursor.execute("ALTER TABLE video_history ADD COLUMN video_title TEXT")

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS segments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            video_history_id INTEGER NOT NULL,
            start_time REAL,
            end_time REAL,
            transcript_text TEXT,
            notes TEXT,
            relevance_score REAL,
            FOREIGN KEY (video_history_id) REFERENCES video_history (id)
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS quiz_questions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            segment_id INTEGER NOT NULL,
            question TEXT,
            options TEXT,
            correct_answer TEXT,
            difficulty TEXT,
            FOREIGN KEY (segment_id) REFERENCES segments (id)
        )
    """)

    conn.commit()
    conn.close()


def create_user(name: str, email: str, password: str):
    clean_email = email.strip().lower()
    clean_name = name.strip()
    pw_hash = _hash_password(password)
    now_iso = datetime.now(timezone.utc).isoformat()

    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    try:
        cursor.execute(
            "INSERT INTO users (name, email, password_hash, created_at) VALUES (?, ?, ?, ?)",
            (clean_name, clean_email, pw_hash, now_iso),
        )
        conn.commit()
        user_id = cursor.lastrowid
        return {"id": user_id, "name": clean_name, "email": clean_email}
    except sqlite3.IntegrityError:
        return None
    finally:
        conn.close()


def authenticate_user(email: str, password: str):
    clean_email = email.strip().lower()
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute("SELECT id, name, email, password_hash FROM users WHERE email = ?", (clean_email,))
    row = cursor.fetchone()
    conn.close()

    if row is None or not _verify_password(password, row["password_hash"]):
        return None
    return {"id": row["id"], "name": row["name"], "email": row["email"]}


def get_user_by_id(user_id: int):
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute("SELECT id, name, email FROM users WHERE id = ?", (user_id,))
    row = cursor.fetchone()
    conn.close()
    return dict(row) if row else None


def save_processed_video(
    video_id: str,
    video_url: str,
    segments_data: list,
    mode: str = "semantic",
    user_id: int | None = None,
    video_title: str | None = None,
):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    clean_title = (video_title or "").strip() or video_id

    cursor.execute(
        """INSERT INTO video_history (user_id, video_id, video_title, video_url, processed_at, total_segments, mode)
           VALUES (?, ?, ?, ?, ?, ?, ?)""",
        (user_id, video_id, clean_title, video_url, datetime.now(timezone.utc).isoformat(), len(segments_data), mode),
    )
    video_history_id = cursor.lastrowid

    for seg in segments_data:
        cursor.execute(
            """INSERT INTO segments
               (video_history_id, start_time, end_time, transcript_text, notes, relevance_score)
               VALUES (?, ?, ?, ?, ?, ?)""",
            (
                video_history_id,
                seg.get("start_time"),
                seg.get("end_time"),
                seg.get("transcript_text"),
                seg.get("notes"),
                seg.get("relevance_score"),
            ),
        )
        segment_id = cursor.lastrowid

        for q in seg.get("questions", []):
            if "question" not in q:
                continue
            cursor.execute(
                """INSERT INTO quiz_questions
                   (segment_id, question, options, correct_answer, difficulty)
                   VALUES (?, ?, ?, ?, ?)""",
                (
                    segment_id,
                    q.get("question"),
                    json.dumps(q.get("options", [])),
                    q.get("correct_answer"),
                    q.get("difficulty"),
                ),
            )

    conn.commit()
    conn.close()
    return video_history_id


def get_all_history(user_id: int | None = None):
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()

    if user_id is not None:
        cursor.execute(
            "SELECT * FROM video_history WHERE user_id = ? ORDER BY processed_at DESC",
            (user_id,),
        )
    else:
        cursor.execute("SELECT * FROM video_history WHERE user_id IS NULL ORDER BY processed_at DESC")

    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]


def get_video_detail(video_history_id: int, user_id: int | None = None):
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()

    if user_id is not None:
        cursor.execute(
            "SELECT * FROM video_history WHERE id = ? AND user_id = ?",
            (video_history_id, user_id),
        )
    else:
        cursor.execute("SELECT * FROM video_history WHERE id = ?", (video_history_id,))

    video = cursor.fetchone()
    if video is None:
        conn.close()
        return None

    cursor.execute("SELECT * FROM segments WHERE video_history_id = ?", (video_history_id,))
    segments = cursor.fetchall()

    result_segments = []
    for seg in segments:
        seg_dict = dict(seg)
        cursor.execute("SELECT * FROM quiz_questions WHERE segment_id = ?", (seg["id"],))
        questions = cursor.fetchall()
        seg_dict["questions"] = [
            {
                "question": q["question"],
                "options": json.loads(q["options"]) if q["options"] else [],
                "correct_answer": q["correct_answer"],
                "difficulty": q["difficulty"],
            }
            for q in questions
        ]
        result_segments.append(seg_dict)

    conn.close()
    return {
        "video": dict(video),
        "segments": result_segments,
    }