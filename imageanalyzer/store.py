import os
import sqlite3
import hashlib
from datetime import datetime


class AnalysisStore:
    def __init__(self, db_path: str = "./data/analysis.db"):
        os.makedirs(os.path.dirname(db_path) or ".", exist_ok=True)
        self.conn = sqlite3.connect(db_path)
        self.conn.row_factory = sqlite3.Row
        self._init()

    def _init(self):
        self.conn.executescript("""
            CREATE TABLE IF NOT EXISTS analyses (
                id TEXT PRIMARY KEY, filename TEXT, file_hash TEXT,
                file_size INTEGER, mime_type TEXT, width INTEGER, height INTEGER,
                description TEXT, objects TEXT, extracted_text TEXT, colors TEXT,
                created_at TEXT
            );
        """)
        self.conn.commit()

    def save(self, analysis_id: str, filename: str, file_hash: str, file_size: int, mime: str, w: int, h: int, desc: str, objs: str, text: str, colors: str):
        self.conn.execute(
            "INSERT INTO analyses VALUES (?,?,?,?,?,?,?,?,?,?,?,?)",
            (analysis_id, filename, file_hash, file_size, mime, w, h, desc, objs, text, colors, datetime.utcnow().isoformat()),
        )
        self.conn.commit()

    def get_recent(self, limit: int = 20) -> list:
        return [dict(r) for r in self.conn.execute("SELECT * FROM analyses ORDER BY created_at DESC LIMIT ?", (limit,)).fetchall()]

    def get_stats(self) -> dict:
        total = self.conn.execute("SELECT COUNT(*) FROM analyses").fetchone()[0]
        total_size = self.conn.execute("SELECT COALESCE(SUM(file_size),0) FROM analyses").fetchone()[0]
        return {"total_analyses": total, "total_size_mb": round(total_size / 1048576, 1)}

    def close(self):
        self.conn.close()
