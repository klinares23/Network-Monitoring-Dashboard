# Network Monitoring Dashboard

A local full-stack dashboard for tracking ICMP reachability, packet loss, and round-trip time to Cloudflare's public DNS address, `1.1.1.1`. It also summarizes packet captures exported from Wireshark or another capture tool.

## Features

- Run four ICMP echo requests per sampling round and store the loss percentage, average round-trip time (RTT), and UTC timestamp in SQLite.
- See the latest round's reachability status and chart RTT and packet loss across the 20 most recent rounds. The dashboard refreshes every five seconds and supports manual refresh.
- Upload a `.pcap` or `.pcapng` file to see the packet count, IPv4 ICMP packet count, and elapsed time between the first and last packets.

## Stack and data flow

| Layer | Technologies | Role |
| --- | --- | --- |
| Collector | Python, system `ping` | Runs four probes, writes the summary to SQLite, and waits five seconds before starting the next round. |
| Storage | SQLite, Python `sqlite3` | Stores timestamped measurements in a local `measurements.db` file. |
| API | Flask, Scapy | Returns recent measurements and summarizes uploaded captures. |
| Dashboard | React, JavaScript, Chart.js, CSS | Displays the latest status, trend charts, and capture upload form. |
| Frontend tooling | Vite, npm, Oxlint | Runs the dev server, forwards `/api` requests to Flask, builds assets, and lints the JavaScript. |

`monitor.py` and `app.py` share the database via `measurements.py`. The React client calls `GET /api/measurements` for the latest 20 rows, newest first. It sends captures to `POST /api/trace` as multipart form data in the `trace` field. Flask passes the temporary upload to `analyze_trace.py` and returns the summary as JSON.

## Run locally

Use macOS or Linux with Python 3.9 or later, Node.js 22.12 or later and npm, and a system `ping` command. The collector needs permission to send ICMP traffic. Scapy reads the capture files directly, so Wireshark is optional.

From the project root, install the dependencies.

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
npm --prefix dashboard ci
```

Start these three processes in separate terminals, each from the project root.

| Process | Command |
| --- | --- |
| Flask API | `.venv/bin/python -m flask --app app run --port 8000` |
| Measurement collector | `.venv/bin/python monitor.py` |
| Vite dev server | `npm --prefix dashboard run dev` |

Open [the dashboard](http://localhost:5173). The dashboard shows an empty state until the collector saves its first round. If the network blocks ICMP, the selected host may show no replies even when other traffic works. Stop the processes with Ctrl+C.

To summarize a capture from the command line, pass its path to the analyzer.

```sh
.venv/bin/python analyze_trace.py /path/to/capture.pcapng
```

## Frontend checks

```sh
npm --prefix dashboard run lint
npm --prefix dashboard run build
```

The build writes static files to `dashboard/dist/`. A deployed frontend would need the Flask API available at the same origin under `/api`.

## Data and operating scope

The dashboard measures reachability from the collector's machine to one host. It is designed for local development and uses unauthenticated API routes. Use captures you have permission to inspect. The database and capture files stay local and are excluded from Git. Flask removes the temporary copy after a capture request.
