import tempfile
from pathlib import Path

from fastapi.testclient import TestClient

import backend.app as api


def build_client():
    temp_dir = Path(tempfile.mkdtemp())
    db_path = temp_dir / "test.sqlite3"
    api.DATABASE_PATH = db_path
    api.MEDIA_DIRECTORY = temp_dir / "media"
    api.DATABASE_PATH.parent.mkdir(parents=True, exist_ok=True)
    api.MEDIA_DIRECTORY.mkdir(parents=True, exist_ok=True)
    api.initialize_database()
    return TestClient(api.app)


def test_register_and_login_user():
    client = build_client()
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Ana",
            "email": "ana@example.com",
            "password": "secret123",
            "role": "developer",
        },
    )
    assert response.status_code == 200, response.text
    payload = response.json()
    assert payload["email"] == "ana@example.com"

    login = client.post(
        "/api/auth/login",
        json={"email": "ana@example.com", "password": "secret123"},
    )
    assert login.status_code == 200, login.text
    assert login.json()["email"] == "ana@example.com"


def test_create_project_and_task():
    client = build_client()
    client.post(
        "/api/auth/register",
        json={
            "name": "Luis",
            "email": "luis@example.com",
            "password": "secret123",
            "role": "admin",
        },
    )

    login = client.post(
        "/api/auth/login",
        json={"email": "luis@example.com", "password": "secret123"},
    )
    assert login.status_code == 200
    cookie = login.cookies.get("admin_session")
    assert cookie

    project = client.post(
        "/api/projects",
        json={"name": "Landing nueva", "description": "Diseño y release"},
        cookies={"admin_session": cookie},
    )
    assert project.status_code == 200, project.text
    project_id = project.json()["id"]

    task = client.post(
        "/api/tasks",
        json={
            "project_id": project_id,
            "title": "Crear hero",
            "description": "Diseño del hero",
            "status": "todo",
            "priority": "high",
        },
        cookies={"admin_session": cookie},
    )
    assert task.status_code == 200, task.text
    assert task.json()["title"] == "Crear hero"


def test_register_ignores_requested_role():
    client = build_client()
    for index, requested in enumerate(["admin", "developer", "viewer", "owner", None]):
        body = {
            "name": f"User {index}",
            "email": f"user{index}@example.com",
            "password": "secret123",
        }
        if requested is not None:
            body["role"] = requested
        response = client.post("/api/auth/register", json=body)
        assert response.status_code == 200, response.text
        assert response.json()["role"] == "viewer"


def test_root_admin_is_protected_and_can_create_admin_user():
    client = build_client()
    api.ADMIN_EMAIL = "root@xonetr.local"
    api.ADMIN_PASSWORD = "RootPass123!"
    api.initialize_database()

    login = client.post(
        "/api/auth/login",
        json={"email": api.ADMIN_EMAIL, "password": api.ADMIN_PASSWORD},
    )
    assert login.status_code == 200, login.text
    cookie = login.cookies.get("admin_session")
    assert cookie

    create = client.post(
        "/api/users",
        json={
            "name": "Licencias",
            "email": "licencias@xonetr.local",
            "password": "secret123",
            "role": "admin",
        },
        cookies={"admin_session": cookie},
    )
    assert create.status_code == 200, create.text
    created = create.json()
    assert created["role"] == "admin"
    assert created["email"] == "licencias@xonetr.local"

    listing = client.get("/api/users", cookies={"admin_session": cookie})
    assert listing.status_code == 200, listing.text
    users = listing.json()
    root = next(user for user in users if user["email"] == api.ADMIN_EMAIL)
    assert root["is_root"] is True
    assert any(user["email"] == "licencias@xonetr.local" for user in users)

    root_demote = client.patch(
        f"/api/users/{root['id']}",
        json={"role": "viewer"},
        cookies={"admin_session": cookie},
    )
    assert root_demote.status_code == 403, root_demote.text

    root_delete = client.delete(f"/api/users/{root['id']}", cookies={"admin_session": cookie})
    assert root_delete.status_code == 403, root_delete.text


def test_publish_stores_changed_sections_and_author():
    client = build_client()
    login = client.post(
        "/api/auth/login",
        json={"email": api.ADMIN_EMAIL, "password": api.ADMIN_PASSWORD},
    )
    assert login.status_code == 200, login.text
    cookie = login.cookies.get("admin_session")
    assert cookie

    first = {"hero": {"title": "Primera"}, "faq": {"items": []}}
    second = {"hero": {"title": "Segunda"}, "faq": {"items": []}}
    for content in (first, second):
        saved = client.put("/api/content/draft", json=content, cookies={"admin_session": cookie})
        assert saved.status_code == 200, saved.text
        published = client.post("/api/content/publish", cookies={"admin_session": cookie})
        assert published.status_code == 200, published.text

    history = client.get("/api/content/versions", cookies={"admin_session": cookie})
    assert history.status_code == 200, history.text
    latest = history.json()[0]
    assert latest["summary"] == "Inicio"
    assert latest["changedSections"] == ["Inicio"]
    assert latest["authorName"] == "Administrador"
    assert latest["authorEmail"] == api.ADMIN_EMAIL


def test_media_keeps_original_and_edit_metadata():
    client = build_client()
    login = client.post("/api/auth/login", json={"email": api.ADMIN_EMAIL, "password": api.ADMIN_PASSWORD})
    cookie = login.cookies.get("admin_session")
    assert cookie

    edit = {"crop": {"crop": {"x": 1, "y": 2}, "zoom": 1.2, "rotation": 90, "flipH": False, "flipV": True, "aspect": 1, "area": {"x": 10, "y": 20, "width": 300, "height": 300}}, "width": 512, "height": 512, "size": 6, "mime": "image/webp"}
    uploaded = client.post(
        "/api/media",
        files={"file": ("editada.webp", b"edited", "image/webp"), "original": ("original.jpg", b"original", "image/jpeg")},
        data={"edit": api.json.dumps(edit)},
        cookies={"admin_session": cookie},
    )
    assert uploaded.status_code == 200, uploaded.text
    payload = uploaded.json()
    assert payload["original"].endswith("/original")
    assert client.get(payload["original"]).content == b"original"

    listing = client.get("/api/media", cookies={"admin_session": cookie}).json()
    assert listing[0]["originalUrl"] == payload["original"]
    assert listing[0]["edit"] == edit

    gif = client.post(
        "/api/media",
        files={"file": ("animacion.gif", b"GIF89a", "image/gif")},
        cookies={"admin_session": cookie},
    )
    assert gif.status_code == 200, gif.text


def test_contact_form_submissions_flow():
    client = build_client()
    submitted = client.post(
        "/api/forms/contact",
        json={"name": "Ana", "email": "ana@example.com", "message": "Hola, quiero una web."},
    )
    assert submitted.status_code == 200, submitted.text

    # El honeypot ignora en silencio los envíos automáticos.
    honeypot = client.post(
        "/api/forms/contact",
        json={"name": "Bot", "email": "bot@example.com", "message": "spam", "company": "Bot SA"},
    )
    assert honeypot.status_code == 200, honeypot.text

    assert client.get("/api/forms").status_code == 401

    login = client.post(
        "/api/auth/login",
        json={"email": api.ADMIN_EMAIL, "password": api.ADMIN_PASSWORD},
    )
    assert login.status_code == 200, login.text
    cookie = login.cookies.get("admin_session")
    assert cookie

    listing = client.get("/api/forms", cookies={"admin_session": cookie})
    assert listing.status_code == 200, listing.text
    items = listing.json()
    assert len(items) == 1
    item = items[0]
    assert item["name"] == "Ana"
    assert item["read"] is False

    patched = client.patch(
        f"/api/forms/{item['id']}",
        json={"read": True},
        cookies={"admin_session": cookie},
    )
    assert patched.status_code == 200, patched.text
    assert patched.json()["read"] is True

    deleted = client.delete(f"/api/forms/{item['id']}", cookies={"admin_session": cookie})
    assert deleted.status_code == 200, deleted.text
    assert client.get("/api/forms", cookies={"admin_session": cookie}).json() == []


def test_non_root_employee_can_create_employee_accounts():
    client = build_client()
    login = client.post(
        "/api/auth/login",
        json={"email": api.ADMIN_EMAIL, "password": api.ADMIN_PASSWORD},
    )
    assert login.status_code == 200, login.text
    root_cookie = login.cookies.get("admin_session")
    assert root_cookie

    first = client.post(
        "/api/users",
        json={"name": "Empleado Uno", "email": "empleado1@xonetr.local", "password": "secret123"},
        cookies={"admin_session": root_cookie},
    )
    assert first.status_code == 200, first.text
    assert first.json()["role"] == "admin"
    assert first.json()["is_root"] is False

    employee_login = client.post(
        "/api/auth/login",
        json={"email": "empleado1@xonetr.local", "password": "secret123"},
    )
    assert employee_login.status_code == 200, employee_login.text
    employee_cookie = employee_login.cookies.get("admin_session")
    assert employee_cookie

    second = client.post(
        "/api/users",
        json={"name": "Empleado Dos", "email": "empleado2@xonetr.local", "password": "secret123"},
        cookies={"admin_session": employee_cookie},
    )
    assert second.status_code == 200, second.text
    assert second.json()["role"] == "admin"


def test_analytics_summary_returns_real_daily_series():
    client = build_client()
    for _ in range(3):
        visit = client.post(
            "/api/analytics/visit",
            json={"event_type": "page_view", "path": "/", "session_id": "sesion-1"},
        )
        assert visit.status_code == 200, visit.text

    login = client.post(
        "/api/auth/login",
        json={"email": api.ADMIN_EMAIL, "password": api.ADMIN_PASSWORD},
    )
    assert login.status_code == 200, login.text
    cookie = login.cookies.get("admin_session")
    assert cookie

    saved = client.put("/api/content/draft", json={"hero": {"title": "Hola"}}, cookies={"admin_session": cookie})
    assert saved.status_code == 200, saved.text
    published = client.post("/api/content/publish", cookies={"admin_session": cookie})
    assert published.status_code == 200, published.text

    summary = client.get("/api/analytics/summary?range_days=7", cookies={"admin_session": cookie})
    assert summary.status_code == 200, summary.text
    data = summary.json()

    assert data["total_visits"] == 3
    assert len(data["visits_series"]) == 7
    assert data["visits_series"][-1]["total"] == 3
    assert len(data["published_series"]) >= 1
    assert sum(point["total"] for point in data["published_series"]) == 1
    assert len(data["time_since_publish_series"]) == 7
    assert data["time_since_publish_series"][-1]["hours"] is not None
