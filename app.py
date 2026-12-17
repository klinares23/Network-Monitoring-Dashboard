import sqlite3
from tempfile import NamedTemporaryFile

from flask import Flask, jsonify, request
from scapy.error import Scapy_Exception

from analyze_trace import summarize_trace
from measurements import open_measurements

app = Flask(__name__)


@app.get("/api/measurements")
def get_measurements():
    with open_measurements() as db:
        db.row_factory = sqlite3.Row
        rows = db.execute("""
            SELECT recorded_at, packet_loss, average_rtt
            FROM measurements
            ORDER BY recorded_at DESC, rowid DESC
            LIMIT 20
        """).fetchall()

    return jsonify([dict(row) for row in rows])


@app.post("/api/trace")
def upload_trace():
    uploaded_file = request.files.get("trace")
    if uploaded_file is None or not uploaded_file.filename:
        return jsonify({"error": "Choose a capture file to upload."}), 400

    try:
        with NamedTemporaryFile() as temp_file:
            uploaded_file.save(temp_file.name)
            stats = summarize_trace(temp_file.name)
    except (Scapy_Exception, OSError, EOFError, ValueError):
        return jsonify({"error": "Could not read this capture file."}), 400

    return jsonify(stats)
