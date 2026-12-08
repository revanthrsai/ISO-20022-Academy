"""Owner-only translator usage shown on the status page."""
import hmac
import os
import time
from collections import defaultdict, deque
from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException, Request

router = APIRouter(prefix="/api/admin")
_fails: dict[str, deque] = defaultdict(deque)


def _client_ip(req: Request) -> str:
    fwd = req.headers.get("x-forwarded-for", "")
    return fwd.split(",")[0].strip() if fwd else (req.client.host if req.client else "unknown")


def require_owner(req: Request) -> None:
    """Constant-time key check; ten wrong keys in ten minutes locks that address out for a while."""
    expected = os.environ.get("ADMIN_KEY", "")
    if len(expected) < 16:
        raise HTTPException(503, "The dashboard isn't set up: add an ADMIN_KEY of at least 16 characters on Render.")
    ip, now = _client_ip(req), time.monotonic()
    q = _fails[ip]
    while q and now - q[0] > 600:
        q.popleft()
    if len(q) >= 10:
        raise HTTPException(429, "Too many wrong keys. Try again in a few minutes.")
    given = req.headers.get("x-admin-key", "")
    if not hmac.compare_digest(given.encode(), expected.encode()):
        q.append(now)
        raise HTTPException(401, "That key isn't right.")


@router.get("/service")
async def service(req: Request):
    require_owner(req)
    from . import main

    counts = dict(main._counts)
    pairs = sorted(((key[5:], count) for key, count in counts.items() if key.startswith("pair:")),
                   key=lambda pair: (-pair[1], pair[0]))
    return {
        "since": datetime.fromtimestamp(main._started_at, timezone.utc).isoformat(),
        "translations": counts.get("translations", 0),
        "checks": counts.get("checks", 0),
        "repairs": counts.get("repairs", 0),
        "declined": counts.get("declined", 0),
        "flagged": counts.get("flagged", 0),
        "pairs": [{"label": label, "count": count} for label, count in pairs],
    }
