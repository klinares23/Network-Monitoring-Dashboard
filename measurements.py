import sqlite3
from contextlib import closing, contextmanager


@contextmanager
def open_measurements():
    with closing(sqlite3.connect("measurements.db")) as db, db:
        db.execute("""
            CREATE TABLE IF NOT EXISTS measurements (
                recorded_at TEXT DEFAULT CURRENT_TIMESTAMP,
                packet_loss REAL,
                average_rtt REAL
            )
        """)
        yield db
