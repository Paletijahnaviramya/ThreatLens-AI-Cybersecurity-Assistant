import sqlite3
from pathlib import Path

DB_PATH = Path(__file__).resolve().parent.parent / "threatlens.db"

def connect():
    con = sqlite3.connect(DB_PATH)
    con.row_factory = sqlite3.Row
    return con

def init_db():
    with connect() as con:
        con.execute("""
            CREATE TABLE IF NOT EXISTS scans (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                scan_type TEXT NOT NULL,
                subject TEXT NOT NULL,
                risk_score INTEGER NOT NULL,
                risk_level TEXT NOT NULL,
                verdict TEXT NOT NULL,
                explanation TEXT NOT NULL,
                recommendations TEXT NOT NULL,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
        """)
        con.commit()

def save_scan(scan_type, subject, result):
    with connect() as con:
        cur = con.execute(
            """INSERT INTO scans
            (scan_type, subject, risk_score, risk_level, verdict, explanation, recommendations)
            VALUES (?, ?, ?, ?, ?, ?, ?)""",
            (scan_type, subject[:500], result["risk_score"], result["risk_level"],
             result["verdict"], result["explanation"], "\n".join(result["recommendations"]))
        )
        con.commit()
        return cur.lastrowid

def get_history(limit=50):
    with connect() as con:
        rows = con.execute(
            "SELECT * FROM scans ORDER BY id DESC LIMIT ?", (min(max(limit, 1), 200),)
        ).fetchall()
        return [dict(r) for r in rows]

def get_stats():
    with connect() as con:
        total = con.execute("SELECT COUNT(*) FROM scans").fetchone()[0]
        high = con.execute("SELECT COUNT(*) FROM scans WHERE risk_level IN ('High','Critical')").fetchone()[0]
        avg = con.execute("SELECT COALESCE(ROUND(AVG(risk_score)),0) FROM scans").fetchone()[0]
        by_type = con.execute(
            "SELECT scan_type, COUNT(*) AS count FROM scans GROUP BY scan_type"
        ).fetchall()
        return {"total_scans": total, "high_risk_scans": high, "average_risk": avg,
                "by_type": [dict(x) for x in by_type]}
