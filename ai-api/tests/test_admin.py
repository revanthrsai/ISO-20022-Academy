import pytest
from fastapi.testclient import TestClient

from app import admin, main

KEY = "k" * 24


@pytest.fixture(autouse=True)
def env(monkeypatch):
    monkeypatch.setenv("ADMIN_KEY", KEY)
    admin._fails.clear()


@pytest.fixture
def client():
    return TestClient(main.app)


def test_needs_the_right_key(client):
    assert client.get("/api/admin/service").status_code == 401
    assert client.get("/api/admin/service", headers={"X-Admin-Key": "wrong"}).status_code == 401
    assert client.get("/api/admin/service", headers={"X-Admin-Key": KEY}).status_code == 200


def test_wrong_keys_lock_out(client):
    for _ in range(10):
        client.get("/api/admin/service", headers={"X-Admin-Key": "nope"})
    assert client.get("/api/admin/service", headers={"X-Admin-Key": KEY}).status_code == 429


def test_short_or_missing_key_means_not_set_up(client, monkeypatch):
    monkeypatch.setenv("ADMIN_KEY", "short")
    assert client.get("/api/admin/service", headers={"X-Admin-Key": "short"}).status_code == 503


def test_service_counts_rules_translations(client):
    from tests.test_checks import PACS008
    main._counts.clear()
    client.post("/api/translate", json={"source": PACS008, "target": "MT103"})
    j = client.get("/api/admin/service", headers={"X-Admin-Key": KEY}).json()
    assert j["translations"] == 1 and j["pairs"][0] == {"label": "pacs.008 → MT103", "count": 1}
