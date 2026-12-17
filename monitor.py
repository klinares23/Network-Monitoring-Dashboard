import os
import subprocess
import time

from measurements import open_measurements


def parse_ping(output):
    packet_loss = None
    average_rtt = None

    for line in output.splitlines():
        if "% packet loss" in line:
            packet_loss = float(line.partition("% packet loss")[0].split()[-1])

        if "min/avg/max/" in line:
            timings = line.partition("=")[2].strip()
            average_rtt = float(timings.split("/")[1])

    return packet_loss, average_rtt


def main():
    command = ["ping", "-c", "4", "1.1.1.1"]
    env = {**os.environ, "LC_ALL": "C"}

    while True:
        result = subprocess.run(command, capture_output=True, text=True, env=env)
        packet_loss, average_rtt = parse_ping(result.stdout)

        with open_measurements() as db:
            db.execute(
                "INSERT INTO measurements (packet_loss, average_rtt) VALUES (?, ?)",
                (packet_loss, average_rtt),
            )

        print("Packet loss (%):", packet_loss, flush=True)
        print("Average RTT (ms):", average_rtt, flush=True)
        time.sleep(5)


if __name__ == "__main__":
    try:
        main()
    except FileNotFoundError as error:
        raise SystemExit("Install the ping utility and try again.") from error
    except KeyboardInterrupt:
        pass
