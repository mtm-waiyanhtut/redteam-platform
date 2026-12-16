import asyncio
import ipaddress
import socket
import time
from urllib.parse import urlparse
import httpx


class ScopeViolationError(Exception):
    pass


class RateLimiter:
    """Simple per-host minimum-interval rate limiter."""

    def __init__(self, requests_per_second: float = 5.0):
        self.min_interval = 1.0 / requests_per_second
        self._last_call: dict[str, float] = {}
        self._locks: dict[str, asyncio.Lock] = {}

    async def wait(self, host: str) -> None:
        lock = self._locks.setdefault(host, asyncio.Lock())
        async with lock:
            now = time.monotonic()
            elapsed = now - self._last_call.get(host, 0.0)
            if elapsed < self.min_interval:
                await asyncio.sleep(self.min_interval - elapsed)
            self._last_call[host] = time.monotonic()


def resolve_and_validate_host(
    hostname: str,
    port: int,
    allow_private: bool = False,
) -> str:
    """Resolve DNS once, validate IP ranges, and return the pinned IP string."""
    try:
        addr_infos = socket.getaddrinfo(hostname, port, type=socket.SOCK_STREAM)
    except socket.gaierror as exc:
        raise ScopeViolationError(f"DNS resolution failed for {hostname}: {exc}") from exc

    if not addr_infos:
        raise ScopeViolationError(f"No A/AAAA records found for {hostname}")

    sockaddr = addr_infos[0][4]
    pinned_ip = str(sockaddr[0])
    ip_obj = ipaddress.ip_address(pinned_ip)

    if not allow_private and (
        ip_obj.is_private
        or ip_obj.is_loopback
        or ip_obj.is_link_local
        or ip_obj.is_reserved
        or ip_obj.is_multicast
    ):
        raise ScopeViolationError(
            f"Blocked non-public IP {pinned_ip} resolved from {hostname}"
        )

    return pinned_ip


async def pinned_get(
    client: httpx.AsyncClient,
    limiter: RateLimiter,
    url: str,
    allow_private: bool = False,
) -> httpx.Response:
    parsed = urlparse(url)
    hostname = parsed.hostname or ""
    port = parsed.port or (443 if parsed.scheme == "https" else 80)

    # 1. Resolve & validate IP before any socket opens
    pinned_ip = resolve_and_validate_host(hostname, port, allow_private=allow_private)

    # 2. Enforce per-host rate limit
    await limiter.wait(hostname)

    # 3. Pin connection to resolved IP while preserving original Host header (and SNI for TLS)
    netloc = f"[{pinned_ip}]:{port}" if ":" in pinned_ip else f"{pinned_ip}:{port}"
    pinned_url = parsed._replace(netloc=netloc).geturl()

    headers = {"Host": parsed.netloc}
    extensions = {"sni_hostname": hostname} if parsed.scheme == "https" else {}

    return await client.get(
        pinned_url,
        headers=headers,
        extensions=extensions,
        follow_redirects=False,  # Inspect 3xx manually so redirects can't escape scope
    )


async def main() -> None:
    limiter = RateLimiter(requests_per_second=4.0)

    async with httpx.AsyncClient(timeout=httpx.Timeout(5.0)) as client:
        # Test A: Production safety rule (must block localhost/private IPs)
        try:
            await pinned_get(client, limiter, "http://localhost:3000/", allow_private=False)
            print("[FAIL] Private IP was not blocked!")
        except ScopeViolationError as e:
            print(f"[PASS] Production guard blocked target: {e}")

        # Test B: Lab mode (allow_private=True) against local targets + timing check
        targets = [
            "http://localhost:3000/",
            "http://localhost:3000/rest/admin/application-version",
            "http://localhost:8081/dvwa/login.php",
        ]
        start = time.perf_counter()
        for t in targets:
            try:
                resp = await pinned_get(client, limiter, t, allow_private=True)
                print(f"[OK] {t} -> HTTP {resp.status_code} ({len(resp.content)} bytes)")
            except Exception as e:
                print(f"[WARN] {t} unreachable (is start_targets.ps1 running?): {e}")
        elapsed = time.perf_counter() - start
        print(f"Total elapsed with 4 req/s limiter: {elapsed:.2f}s")


if __name__ == "__main__":
    asyncio.run(main())