import datetime
import socket
import ssl
import time


def check_tls_stdlib(hostname: str, port: int = 443) -> dict:
    t0 = time.perf_counter()
    ctx = ssl.create_default_context()
    with socket.create_connection((hostname, port), timeout=5.0) as sock:
        with ctx.wrap_socket(sock, server_hostname=hostname) as ssock:
            cert = ssock.getpeercert()
            tls_version = ssock.version()
            cipher = ssock.cipher()

    not_after_str = cert["notAfter"]
    expires_at = datetime.datetime.strptime(not_after_str, "%b %d %H:%M:%S %Y %Z").replace(
        tzinfo=datetime.timezone.utc
    )
    days_remaining = (expires_at - datetime.datetime.now(datetime.timezone.utc)).days
    sans = [val for kind, val in cert.get("subjectAltName", []) if kind == "DNS"]

    return {
        "engine": "stdlib ssl",
        "elapsed_ms": round((time.perf_counter() - t0) * 1000, 1),
        "tls_version": tls_version,
        "cipher": cipher[0] if cipher else None,
        "days_remaining": days_remaining,
        "sans_count": len(sans),
    }


def check_tls_sslyze(hostname: str, port: int = 443) -> dict:
    t0 = time.perf_counter()
    try:
        from sslyze import (
            Scanner,
            ServerNetworkLocation,
            ServerScanRequest,
            ScanCommand,
        )
    except ImportError as exc:
        return {"engine": "sslyze", "error": f"ImportError: {exc}"}

    location = ServerNetworkLocation(hostname=hostname, port=port)
    request = ServerScanRequest(
        server_location=location,
        scan_commands={
            ScanCommand.CERTIFICATE_INFO,
            ScanCommand.TLS_1_2_CIPHER_SUITES,
            ScanCommand.TLS_1_3_CIPHER_SUITES,
        },
    )
    scanner = Scanner()
    scanner.queue_scans([request])
    result = next(scanner.get_results())

    return {
        "engine": "sslyze",
        "elapsed_ms": round((time.perf_counter() - t0) * 1000, 1),
        "connectivity_status": str(result.connectivity_status),
        "scan_status": str(result.scan_status),
    }


if __name__ == "__main__":
    # Public read-only TLS handshake test (single handshake, no fuzzing)
    target = "example.com"
    print("Stdlib SSL:", check_tls_stdlib(target))
    print("SSLyze:    ", check_tls_sslyze(target))