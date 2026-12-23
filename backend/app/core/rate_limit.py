from __future__ import annotations

import time
from typing import cast

import redis


class RedisRateLimiter:
    def __init__(self, redis_url: str, *, enabled: bool = True) -> None:
        self.enabled = enabled
        self._client: redis.Redis | None = (
            redis.Redis.from_url(redis_url, decode_responses=True) if enabled else None
        )

    def allow(self, key: str, *, limit: int, window_seconds: int = 60) -> tuple[bool, int]:
        if not self.enabled or self._client is None:
            return True, limit

        bucket = int(time.time() // window_seconds)
        redis_key = f"rl:{key}:{bucket}"
        pipe = self._client.pipeline()
        pipe.incr(redis_key)
        pipe.expire(redis_key, window_seconds + 1)
        count, _ = cast(tuple[int, bool], pipe.execute())
        remaining = max(0, limit - int(count))
        return int(count) <= limit, remaining

    def close(self) -> None:
        if self._client is not None:
            self._client.close()