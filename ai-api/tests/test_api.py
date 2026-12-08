"""Exercise the Translator API with the real rules engine."""
import pytest
from fastapi.testclient import TestClient

from app import engine, main
from tests.test_checks import MT103 as MT103_OLD_RULES, PACS008


@pytest.fixture
def client():
    main._engine_hits.clear()
    main._check_hits.clear()
    return TestClient(main.app)


def engine_declines(monkeypatch):
    def no(*a, **k):
        raise engine.Decline("test: not covered")
    monkeypatch.setattr(engine, "translate", no)


def test_health(client):
    assert client.get("/api/health").json()["ok"] is True


def test_health_accepts_head_for_uptime_monitors(client):
    response = client.head("/api/health")
    assert response.status_code == 200
    assert response.content == b""


def test_engine_translates_and_checks_values(client):
    j = client.post("/api/translate", json={"source": PACS008, "target": "MT103"}).json()
    assert j["ok"] and j["engine"] == "rules"
    assert j["outputType"] == "MT103" and j["validation"]["valid"] and j["fidelity"]["ok"]
    assert {"kind": "amount", "value": "400 USD"} in j["carried"]


def test_engine_rate_limit(client):
    codes = [client.post("/api/translate", json={"source": PACS008, "target": "MT103"}).status_code for _ in range(main.ENGINE_PER_MINUTE + 1)]
    assert set(codes[:-1]) == {200} and codes[-1] == 429


def test_unsupported_message_returns_reason(client, monkeypatch):
    engine_declines(monkeypatch)
    r = client.post("/api/translate", json={"source": PACS008, "target": "MT103"})
    assert r.status_code == 422 and "not covered" in r.json()["message"]


def test_fix_by_rule_then_translate_by_rule(client):
    bad = PACS008.replace("<NbOfTxs>1</NbOfTxs>", "<NbOfTxs>2</NbOfTxs>")
    j = client.post("/api/translate", json={"source": bad, "target": "MT103", "fix": True}).json()
    assert j["engine"] == "rules"
    assert j["fixed"][0]["after"] == "1" and "<NbOfTxs>1</NbOfTxs>" in j["repairedSource"]
    assert j["validation"]["valid"] and j["fidelity"]["ok"]


def test_fix_with_unresolved_structure_returns_clear_error(client):
    broken = MT103_OLD_RULES.replace(":32A:", ":32A:garbled")
    r = client.post("/api/translate", json={"source": broken, "target": "pacs.008", "fix": True})
    assert r.status_code == 422 and "Correct these issues" in r.json()["message"]


def test_only_the_direct_equivalent_is_accepted(client):
    r = client.post("/api/translate", json={"source": MT103_OLD_RULES, "target": "pain.001"})
    assert r.status_code == 422 and "pacs.008" in r.json()["message"]
    r = client.post("/api/translate", json={"source": ":20:X\n:79:hello there", "target": "pacs.002"})
    assert r.status_code == 422 and "no structured equivalent" in r.json()["message"]


def test_check_endpoint_finds_errors(client):
    bad = PACS008.replace("<NbOfTxs>1</NbOfTxs>", "<NbOfTxs>2</NbOfTxs>")
    j = client.post("/api/check", json={"source": bad}).json()
    assert j["sourceType"] == "pacs.008" and j["equivalent"] == "MT103" and j["version"] == "pacs.008.001.08"
    assert j["validation"]["valid"] is False and j["validation"]["findings"][0]["rule"] == "NbOfTxs"


def test_rejects_bad_input(client):
    assert client.post("/api/translate", json={"source": "hello", "target": "MT103"}).status_code == 422
    assert client.post("/api/translate", json={"source": PACS008, "target": "pacs.008"}).status_code == 422
    assert client.post("/api/translate", json={"source": PACS008, "target": "MT101"}).status_code == 422
    assert client.post("/api/translate", json={"source": PACS008, "target": "MT103", "sourceType": "MT101"}).status_code == 422
    assert client.post("/api/translate", json={"source": "x" * 20001, "target": "MT103"}).status_code == 422


def test_repair_by_rule(client):
    broken = PACS008.replace("<IntrBkSttlmDt>2026-06-27", "<IntrBkSttlmDt>2026-27-06")
    j = client.post("/api/repair", json={"source": broken, "rejectReason": "DT01"}).json()
    assert j["ok"] and j["engine"] == "rules"
    assert not j["validationBefore"]["valid"] and j["validation"]["valid"] and j["fidelity"]["ok"] and j["sameType"]


def test_repair_reports_broken_structure(client):
    broken = PACS008[: PACS008.index("</CdtTrfTxInf>")]
    j = client.post("/api/repair", json={"source": broken}).json()
    assert j["engine"] == "rules" and j["unresolved"] and not j["validation"]["valid"]


def test_fix_checks_the_result_against_the_fixed_message(client):
    bad = PACS008.replace("<NbOfTxs>1</NbOfTxs>", "<NbOfTxs>2</NbOfTxs>").replace("<IntrBkSttlmDt>2026-06-27", "<IntrBkSttlmDt>2026-27-06")
    j = client.post("/api/translate", json={"source": bad, "target": "MT103", "fix": True}).json()
    assert j["engine"] == "rules" and j["validation"]["valid"] and j["fidelity"]["ok"], j["validation"]


def test_several_transactions_are_split_by_the_engine(client):
    i, j = PACS008.index("<CdtTrfTxInf>"), PACS008.index("</CdtTrfTxInf>") + len("</CdtTrfTxInf>")
    tx = PACS008[i:j]
    two = PACS008.replace(tx, tx + tx.replace("400.00", "50.00")).replace("<NbOfTxs>1</NbOfTxs>", "<NbOfTxs>2</NbOfTxs>")
    j = client.post("/api/translate", json={"source": two, "target": "MT103"}).json()
    assert j["engine"] == "rules" and j["message"].count(":32A:") == 2
    assert j["validation"]["valid"] and j["fidelity"]["ok"], (j["validation"], j["fidelity"])
