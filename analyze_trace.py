import argparse

from scapy.all import ICMP, rdpcap


def summarize_trace(source):
    packets = rdpcap(source)
    icmp_count = 0

    for packet in packets:
        if packet.haslayer(ICMP):
            icmp_count += 1

    duration = 0.0
    if len(packets) > 0:
        duration = float(packets[-1].time - packets[0].time)

    return {
        "total_packets": len(packets),
        "icmp_packets": icmp_count,
        "duration_seconds": round(duration, 3),
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Summarize a packet capture.")
    parser.add_argument("capture", help="path to a .pcap or .pcapng file")
    args = parser.parse_args()
    print(summarize_trace(args.capture))
