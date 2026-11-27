import pytest
from httpx import AsyncClient, ASGITransport
from app.main import app


@pytest.fixture
def client():
    transport = ASGITransport(app=app)
    return AsyncClient(transport=transport, base_url="http://test")


@pytest.mark.asyncio
async def test_health(client):
    resp = await client.get("/api/health")
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "healthy"


@pytest.mark.asyncio
async def test_capabilities(client):
    resp = await client.get("/api/capabilities")
    assert resp.status_code == 200
    data = resp.json()
    assert "messaging" in data["features"]
    assert data["requires_api_key"] is False


@pytest.mark.asyncio
async def test_profile_crud(client):
    resp = await client.get("/api/profile")
    assert resp.status_code == 200

    resp = await client.put("/api/profile", json={"pause_tolerance_ms": 5000})
    assert resp.status_code == 200
    assert resp.json()["pause_tolerance_ms"] == 5000

    resp = await client.delete("/api/profile")
    assert resp.status_code == 200


@pytest.mark.asyncio
async def test_contacts(client):
    resp = await client.get("/api/contacts")
    assert resp.status_code == 200
    contacts = resp.json()
    assert len(contacts) >= 6
    names = [c["name"] for c in contacts]
    assert "Mummy" in names
    assert "Papa" in names


@pytest.mark.asyncio
async def test_conversation_session(client):
    resp = await client.post("/api/conversation/session", json={"language": "hi-en"})
    assert resp.status_code == 200
    data = resp.json()
    assert "session_id" in data
    assert "greeting" in data


@pytest.mark.asyncio
async def test_conversation_turn(client):
    # Create session
    resp = await client.post("/api/conversation/session", json={"language": "hi-en"})
    session_id = resp.json()["session_id"]

    # Send message intent
    resp = await client.post("/api/conversation/turn", json={
        "session_id": session_id,
        "transcript": "mummy ko message bhejo ki main ghar aa raha hoon",
    })
    assert resp.status_code == 200
    data = resp.json()
    assert data["state"] in ("confirming", "clarifying")


@pytest.mark.asyncio
async def test_messages_empty(client):
    resp = await client.get("/api/messages")
    assert resp.status_code == 200


@pytest.mark.asyncio
async def test_form_templates(client):
    resp = await client.get("/api/forms/templates")
    assert resp.status_code == 200


@pytest.mark.asyncio
async def test_sample_bill(client):
    resp = await client.get("/api/documents/sample-bill")
    assert resp.status_code == 200
    data = resp.json()
    assert data["structured_data"]["amount_payable"] == 850


@pytest.mark.asyncio
async def test_document_query(client):
    resp = await client.post("/api/documents/sample-electricity-bill/query", json={
        "query": "kitna bill hai",
    })
    assert resp.status_code == 200
    assert "850" in resp.json()["answer"]
