"""ShreeHub backend API tests covering auth, products, orders, payments, contact."""
import os
import uuid
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://premium-playwear.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"

ADMIN_EMAIL = "admin@shreehub.com"
ADMIN_PASSWORD = "ShreeHub@2026"
CUSTOMER_EMAIL = "customer@shreehub.com"
CUSTOMER_PASSWORD = "Customer@2026"


# ------- Helpers / fixtures ---------------------------------------------------
def _login(email: str, password: str) -> requests.Session:
    s = requests.Session()
    r = s.post(f"{API}/auth/login", json={"email": email, "password": password}, timeout=20)
    assert r.status_code == 200, f"login failed: {r.status_code} {r.text}"
    # Capture cookie as Bearer fallback (in case session cookies don't propagate properly)
    token = s.cookies.get("access_token")
    if token:
        s.headers.update({"Authorization": f"Bearer {token}"})
    return s


@pytest.fixture(scope="session")
def admin_session() -> requests.Session:
    return _login(ADMIN_EMAIL, ADMIN_PASSWORD)


@pytest.fixture(scope="session")
def customer_session() -> requests.Session:
    return _login(CUSTOMER_EMAIL, CUSTOMER_PASSWORD)


@pytest.fixture(scope="session")
def anon_session() -> requests.Session:
    return requests.Session()


# ------- Health ---------------------------------------------------------------
class TestHealth:
    def test_root(self):
        r = requests.get(f"{API}/", timeout=15)
        assert r.status_code == 200
        data = r.json()
        assert data.get("status") == "ok"
        assert data.get("name") == "ShreeHub API"


# ------- Auth -----------------------------------------------------------------
class TestAuth:
    def test_register_new_user(self):
        email = f"test_{uuid.uuid4().hex[:8]}@example.com"
        s = requests.Session()
        r = s.post(f"{API}/auth/register",
                   json={"email": email, "password": "Pass1234!", "name": "Test New"}, timeout=20)
        assert r.status_code == 200, r.text
        body = r.json()
        assert body["email"] == email
        assert body["role"] == "customer"
        assert "id" in body
        # Cookie should be set
        assert "access_token" in s.cookies, "access_token cookie not set on register"

    def test_register_duplicate(self):
        r = requests.post(f"{API}/auth/register",
                          json={"email": ADMIN_EMAIL, "password": "irrelevant1", "name": "Dup"}, timeout=15)
        assert r.status_code == 400

    def test_login_admin(self):
        s = requests.Session()
        r = s.post(f"{API}/auth/login",
                   json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD}, timeout=20)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["email"] == ADMIN_EMAIL
        assert data["role"] == "admin"
        assert "access_token" in s.cookies

    def test_login_customer(self):
        s = requests.Session()
        r = s.post(f"{API}/auth/login",
                   json={"email": CUSTOMER_EMAIL, "password": CUSTOMER_PASSWORD}, timeout=20)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["email"] == CUSTOMER_EMAIL
        assert data["role"] == "customer"

    def test_login_invalid(self):
        r = requests.post(f"{API}/auth/login",
                          json={"email": ADMIN_EMAIL, "password": "wrongpass"}, timeout=15)
        assert r.status_code == 401

    def test_me_with_auth(self, customer_session):
        r = customer_session.get(f"{API}/auth/me", timeout=15)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["email"] == CUSTOMER_EMAIL
        assert data["role"] == "customer"

    def test_me_without_auth(self):
        r = requests.get(f"{API}/auth/me", timeout=15)
        assert r.status_code == 401

    def test_logout(self, customer_session):
        # Use a fresh session to keep the customer_session valid for subsequent tests
        s = _login(CUSTOMER_EMAIL, CUSTOMER_PASSWORD)
        r = s.post(f"{API}/auth/logout", timeout=15)
        assert r.status_code == 200
        assert r.json().get("ok") is True


# ------- Products -------------------------------------------------------------
class TestProducts:
    def test_list_products_has_seeds(self):
        r = requests.get(f"{API}/products", timeout=15)
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        assert len(data) >= 6, f"expected >=6 seeded products, got {len(data)}"
        # validate basic fields
        p = data[0]
        for k in ["id", "name", "price", "category", "color", "sizes"]:
            assert k in p, f"missing field {k}"
        # _id must not leak
        assert "_id" not in p

    def test_filter_by_category_and_color(self):
        r = requests.get(f"{API}/products", params={"category": "onesies", "color": "pink"}, timeout=15)
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        assert len(data) >= 1
        for p in data:
            assert p["category"] == "onesies"
            assert p["color"] == "pink"

    def test_get_single_product(self):
        items = requests.get(f"{API}/products", timeout=15).json()
        pid = items[0]["id"]
        r = requests.get(f"{API}/products/{pid}", timeout=15)
        assert r.status_code == 200
        assert r.json()["id"] == pid

    def test_get_missing_product(self):
        r = requests.get(f"{API}/products/{uuid.uuid4()}", timeout=15)
        assert r.status_code == 404

    def test_customer_cannot_create_product(self, customer_session):
        payload = {
            "name": "TEST_Forbidden", "description": "x", "price": 100, "category": "onesies",
            "color": "pink", "sizes": ["0-3M"], "stock": 1, "images": [],
        }
        r = customer_session.post(f"{API}/products", json=payload, timeout=15)
        assert r.status_code == 403

    def test_anon_cannot_create_product(self):
        r = requests.post(f"{API}/products", json={"name": "x", "description": "x", "price": 1,
                                                   "category": "x", "color": "x"}, timeout=15)
        assert r.status_code == 401

    def test_admin_crud_product(self, admin_session):
        payload = {
            "name": "TEST_Admin Onesie", "description": "test product", "price": 999.0,
            "compare_price": 1299.0, "category": "onesies", "color": "pink",
            "sizes": ["0-3M", "3-6M"], "stock": 10, "images": [], "age_range": "0-1 years",
            "featured": False, "is_active": True,
        }
        # CREATE
        r = admin_session.post(f"{API}/products", json=payload, timeout=15)
        assert r.status_code == 200, r.text
        prod = r.json()
        pid = prod["id"]
        assert prod["name"] == payload["name"]
        # GET verify persistence
        r2 = requests.get(f"{API}/products/{pid}", timeout=15)
        assert r2.status_code == 200
        assert r2.json()["price"] == 999.0
        # UPDATE
        r3 = admin_session.put(f"{API}/products/{pid}", json={"price": 1499.0, "stock": 5}, timeout=15)
        assert r3.status_code == 200
        assert r3.json()["price"] == 1499.0
        assert r3.json()["stock"] == 5
        # GET verify update
        r4 = requests.get(f"{API}/products/{pid}", timeout=15)
        assert r4.json()["price"] == 1499.0
        # DELETE
        r5 = admin_session.delete(f"{API}/products/{pid}", timeout=15)
        assert r5.status_code == 200
        # GET verify deletion
        r6 = requests.get(f"{API}/products/{pid}", timeout=15)
        assert r6.status_code == 404


# ------- Orders ---------------------------------------------------------------
class TestOrders:
    @pytest.fixture(scope="class")
    def order_payload(self):
        items = requests.get(f"{API}/products", timeout=15).json()
        prod = items[0]
        return {
            "items": [{"product_id": prod["id"], "size": prod["sizes"][0], "quantity": 2}],
            "shipping_address": {
                "name": "Test Buyer", "phone": "+919999999999",
                "line1": "1 Test St", "line2": "", "city": "Mumbai",
                "state": "MH", "pincode": "400001", "country": "India",
            },
            "payment_method": "razorpay",
        }, prod

    def test_create_order_auth_required(self, order_payload):
        payload, _ = order_payload
        r = requests.post(f"{API}/orders", json=payload, timeout=15)
        assert r.status_code == 401

    def test_create_order_customer(self, customer_session, order_payload):
        payload, prod = order_payload
        r = customer_session.post(f"{API}/orders", json=payload, timeout=20)
        assert r.status_code == 200, r.text
        order = r.json()
        assert order["status"] == "pending"
        assert order["payment_status"] == "unpaid"
        expected_total = float(prod["price"]) * 2
        assert order["subtotal"] == expected_total
        assert order["total"] == expected_total + order["shipping"]
        assert order["items"][0]["quantity"] == 2
        assert order["items"][0]["unit_price"] == float(prod["price"])
        # cache for later tests
        pytest.shreehub_order_id = order["id"]

    def test_my_orders(self, customer_session):
        r = customer_session.get(f"{API}/orders/mine", timeout=15)
        assert r.status_code == 200
        orders = r.json()
        assert isinstance(orders, list)
        assert len(orders) >= 1
        assert any(o["id"] == getattr(pytest, "shreehub_order_id", None) for o in orders)

    def test_customer_cannot_list_all_orders(self, customer_session):
        r = customer_session.get(f"{API}/orders", timeout=15)
        assert r.status_code == 403

    def test_admin_can_list_all_orders(self, admin_session):
        r = admin_session.get(f"{API}/orders", timeout=15)
        assert r.status_code == 200
        assert isinstance(r.json(), list)

    def test_admin_update_order_status(self, admin_session, customer_session):
        oid = getattr(pytest, "shreehub_order_id", None)
        assert oid, "order id missing"
        r = admin_session.patch(f"{API}/orders/{oid}/status", json={"status": "shipped"}, timeout=15)
        assert r.status_code == 200
        # verify via customer GET
        r2 = customer_session.get(f"{API}/orders/{oid}", timeout=15)
        assert r2.status_code == 200
        assert r2.json()["status"] == "shipped"

    def test_customer_cannot_update_status(self, customer_session):
        oid = getattr(pytest, "shreehub_order_id", None)
        r = customer_session.patch(f"{API}/orders/{oid}/status", json={"status": "delivered"}, timeout=15)
        assert r.status_code == 403


# ------- Payments -------------------------------------------------------------
class TestPayments:
    def test_razorpay_placeholder_503(self, customer_session):
        r = customer_session.post(f"{API}/payments/razorpay/order", json={"amount": 100.0}, timeout=15)
        assert r.status_code == 503, f"expected 503 due to placeholder keys, got {r.status_code} {r.text}"

    def test_razorpay_requires_auth(self):
        r = requests.post(f"{API}/payments/razorpay/order", json={"amount": 100.0}, timeout=15)
        assert r.status_code == 401


# ------- Contact --------------------------------------------------------------
class TestContact:
    def test_contact_public_endpoint(self):
        r = requests.post(f"{API}/contact", json={
            "name": "TEST_Visitor", "email": "test_visitor@example.com",
            "subject": "Hello", "message": "Test message from backend test suite",
        }, timeout=15)
        assert r.status_code == 200, r.text
        assert r.json().get("ok") is True

    def test_contact_validation(self):
        r = requests.post(f"{API}/contact", json={"name": "x"}, timeout=15)
        assert r.status_code == 422
