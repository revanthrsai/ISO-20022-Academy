"""Rules-based translation, repair, validation, and service health."""
from __future__ import annotations

import os
import time
from collections import defaultdict, deque

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from . import checks, engine, formats, mappings
from .models import RepairRequest, TranslateRequest
from .admin import router as admin_router

ALLOWED_ORIGINS = [o.strip() for o in os.environ.get(
    "ALLOWED_ORIGINS",
    "https://iso20022academy.in,https://www.iso20022academy.in,http://localhost:5500,http://127.0.0.1:5500,http://localhost:3000",
).split(",") if o.strip()]
app = FastAPI(title="ISO 20022 Academy Translator", docs_url=None, redoc_url=None, openapi_url=None)
app.add_middleware(CORSMiddleware, allow_origins=ALLOWED_ORIGINS, allow_methods=["GET", "POST"], allow_headers=["Content-Type", "X-Admin-Key"])


def _client_ip(req: Request) -> str:
    fwd = req.headers.get("x-forwarded-for", "")
    return fwd.split(",")[0].strip() if fwd else (req.client.host if req.client else "unknown")


app.include_router(admin_router)


@app.exception_handler(HTTPException)
async def _http_err(_req, exc: HTTPException):
    return JSONResponse({"ok": False, "message": exc.detail}, status_code=exc.status_code)


_started_at = time.time()
_counts: dict[str, int] = defaultdict(int)


@app.api_route("/api/health", methods=["GET", "HEAD"])
async def health():
    return {"ok": True, "service": "translator", "engine": "rules", "pairs": len(engine.TRANSLATORS)}


def _source_type(text: str, given: str | None) -> dict:
    det = checks.detect(text)
    if not det["std"]:
        raise HTTPException(422, "This doesn't look like an ISO 20022 or SWIFT MT message.")
    if given and given in formats.FORMATS and formats.FORMATS[given]["std"] != det["std"]:
        raise HTTPException(422, f"The message is {'ISO 20022 XML' if det['std'] == 'MX' else 'SWIFT MT'}, but Source is set to {given}.")
    return {**det, "code": given if given in formats.FORMATS else det["code"]}


_check_hits: dict[str, deque] = defaultdict(deque)
_engine_hits: dict[str, deque] = defaultdict(deque)
ENGINE_PER_MINUTE = int(os.environ.get("ENGINE_PER_MINUTE", "30"))


def _cheap_admit(req: Request, store: dict, limit: int, what: str) -> None:
    """Limit the number of requests per minute."""
    ip, now = _client_ip(req), time.monotonic()
    q = store[ip]
    while q and now - q[0] > 60:
        q.popleft()
    if len(q) >= limit:
        raise HTTPException(429, f"Too many {what} in a minute. Wait a moment and try again.")
    q.append(now)


@app.post("/api/check")
async def check(body: RepairRequest, req: Request):
    """Validate a message without changing it."""
    _cheap_admit(req, _check_hits, 30, "checks")
    det = checks.detect(body.source)
    v = checks.validate(body.source)
    if det["std"] == "MT":
        hdr = mappings.header_findings(body.source)
        if hdr:
            v["findings"] = v["findings"] + hdr
            v["valid"] = False
    _counts["checks"] += 1
    code = det["code"]
    return {"ok": True, "sourceType": code, "version": det.get("version"),
            "equivalent": formats.FORMATS.get(code or "", {}).get("equivalent"), "validation": v}


def _review(source: str, src: str, target: str, message: str, declared: list[str], original: str | None = None,
            parts: list | None = None) -> tuple[dict, dict]:
    """Review the translation: validation, the pair's rules, value comparison.

    `source` is what was translated (the fixed message, when fixing); values are compared with the
    visitor's `original`, with the declared fixes allowed.
    """
    validation = checks.validate(message)
    if parts and len(parts) > 1:  # one MT per transaction: each is checked against its own piece of the source
        rule_findings = [{**f, "where": f"Message {i + 1} {f.get('where', '')}".strip()}
                         for i, (piece, msg) in enumerate(parts) for f in mappings.pair_findings(src, target, piece, msg)]
    else:
        rule_findings = mappings.pair_findings(src, target, source, message)
    if rule_findings:
        validation["findings"] = validation["findings"] + rule_findings
        validation["valid"] = False
    return validation, checks.compare_values(original or source, message, declared=declared)


def _new_errors(validation: dict, source: str) -> list[dict]:
    """Errors in a result that the source didn't already have (a bad IBAN copied faithfully isn't the engine's fault)."""
    src_vals = {(f["rule"], f.get("value")) for f in checks.validate(source)["findings"] if f["severity"] == "error"}
    return [f for f in validation["findings"] if f["severity"] == "error" and (f["rule"], f.get("value")) not in src_vals]


@app.post("/api/translate")
async def translate(body: TranslateRequest, req: Request):
    det = _source_type(body.source, body.sourceType)
    src = det["code"]
    if src not in formats.FORMATS:
        raise HTTPException(422, f"{src or 'This message type'} isn't supported by the Translator yet.")
    equivalent = formats.FORMATS[src]["equivalent"]
    if not equivalent:
        raise HTTPException(422, f"{src} is free text and has no structured equivalent to translate into.")
    if body.target != equivalent:
        raise HTTPException(422, f"{src} translates to {equivalent}, its direct equivalent.")
    _cheap_admit(req, _engine_hits, ENGINE_PER_MINUTE, "translations")
    t0 = time.monotonic()

    source, fixed, unresolved = body.source, [], []
    if body.fix:
        repaired = engine.repair(body.source)
        source, fixed, unresolved = repaired["message"], repaired["changes"], repaired["unresolved"]
        if repaired["requires_manual_repair"]:
            _counts["declined"] += 1
            issues = "; ".join(item["issue"] for item in unresolved[:3])
            raise HTTPException(422, f"Correct these issues before translating: {issues}")

    try:
        output = engine.translate(source, src, body.target)
    except engine.Decline as exc:
        _counts["declined"] += 1
        raise HTTPException(422, f"Translation unavailable: {exc}") from exc

    declared = [f["value"] for f in output.filled] + [change["after"] for change in fixed]
    validation, fidelity = _review(
        source, src, body.target, output.message, declared, original=body.source, parts=output.parts
    )
    _counts["translations"] += 1
    _counts[f"pair:{src} → {body.target}"] += 1
    if _new_errors(validation, source) or not fidelity["ok"]:
        _counts["flagged"] += 1
    return {
        "ok": True, "kind": "translate", "engine": "rules",
        "sourceType": src, "targetType": body.target, "outputType": checks.detect(output.message)["code"],
        "direct": formats.is_direct(src, body.target),
        "message": output.message, "filled": output.filled, "dropped": output.dropped, "notes": " ".join(output.notes),
        "fixed": fixed, "unresolved": unresolved, "repairedSource": source if fixed else None,
        "carried": fidelity.get("carried", []), "validation": validation, "fidelity": fidelity,
        "ms": int((time.monotonic() - t0) * 1000),
    }


@app.post("/api/repair")
async def repair(body: RepairRequest, req: Request):
    det = _source_type(body.source, body.sourceType)
    _cheap_admit(req, _engine_hits, ENGINE_PER_MINUTE, "repairs")
    before = checks.validate(body.source)
    t0 = time.monotonic()
    r = engine.repair(body.source)
    after = checks.validate(r["message"])
    if after.get("std") == "MT":
        hdr = mappings.header_findings(r["message"])
        if hdr:
            after["findings"] = after["findings"] + hdr
            after["valid"] = False
    declared = [c["after"] for c in r["changes"]] + [c["before"] for c in r["changes"]]
    fidelity = checks.compare_values(body.source, r["message"], declared=declared)
    change_count = len(r["changes"])
    summary = f"{change_count} {'fix' if change_count == 1 else 'fixes'} by rule." if change_count else "Nothing could be fixed by rule."
    _counts["repairs"] += 1
    return {
        "ok": True, "kind": "repair", "engine": "rules", "sourceType": det["code"],
        "message": r["message"], "changes": r["changes"], "unresolved": r["unresolved"],
        "summary": summary,
        "sameType": checks.detect(r["message"])["code"] in (None, det["code"]),
        "validationBefore": before, "validation": after, "fidelity": fidelity,
        "ms": int((time.monotonic() - t0) * 1000),
    }
