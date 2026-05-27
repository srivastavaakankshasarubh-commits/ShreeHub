"""ShreeHub backend - JWT auth, products, cart, orders, Razorpay, Resend, object storage."""
import os
import uuid
import asyncio
import logging
from pathlib import Path
from datetime import datetime, timezone, timedelta
from typing import Optional, List

from dotenv import load_dotenv
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

import bcrypt
import jwt
import requests
import razorpay
import resend
from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, Depends, UploadFile, File, Header, Query
from fastapi.responses import Response as FastResponse
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, EmailStr, ConfigDict

# --- Logging ---
logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)

# --- Config ---
JWT_ALGORITHM = "HS256"
JWT_SECRET = os.environ["JWT_SECRET"]
APP_NAME = os.environ.get("APP_NAME", "shreehub")
STORAGE_URL = "https://integrations.emergentagent.com/objstore/api/v1/storage"
EMERGENT_KEY = os.environ.get("EMERGENT_LLM_KEY")

# --- Mongo ---
client = AsyncIOMotorClient(os.environ["MONGO_URL"])
db = client[os.environ["DB_NAME"]]

# --- Integrations ---
RAZORPAY_KEY_ID = os.environ.get("RAZORPAY_KEY_ID", "")
RAZORPAY_KEY_SECRET = os.environ.get("RAZORPAY_KEY_SECRET", "")
RESEND_API_KEY = os.environ.get("RESEND_API_KEY", "")
SENDER_EMAIL = os.environ.get("SENDER_EMAIL", "onboarding@resend.dev")
CONTACT_RECEIVER_EMAIL = os.environ.get("CONTACT_RECEIVER_EMAIL", "concierge@shreehub.com")

razorpay_client = None
if RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET and not RAZORPAY_KEY_ID.startswith("rzp_test_PLACEHOLDER"):
    razorpay_client = razorpay.Client(auth=(RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET))

if RESEND_API_KEY and not RESEND_API_KEY.startswith("re_PLACEHOLDER"):
    resend.api_key = RESEND_API_KEY

# ----------------------------------------------------------------------------
# Password hashing
# ----------------------------------------------------------------------------
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

def verify_password(plain: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))
    except Exception:
        return False

# ----------------------------------------------------------------------------
# JWT helpers
# ----------------------------------------------------------------------------
def create_access_token(user_id: str, email: str, role: str) -> str:
    payload = {
        "sub": user_id, "email": email, "role": role,
        "exp": datetime.now(timezone.utc) + timedelta(hours=12),
        "type": "access",
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def create_refresh_token(user_id: str) -> str:
    payload = {
        "sub": user_id,
        "exp": datetime.now(timezone.utc) + timedelta(days=7),
        "type": "refresh",
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def set_auth_cookies(response: Response, access: str, refresh: str):
    response.set_cookie("access_token", access, httponly=True, secure=True, samesite="none", max_age=43200, path="/")
    response.set_cookie("refresh_token", refresh, httponly=True, secure=True, samesite="none", max_age=604800, path="/")

def clear_auth_cookies(response: Response):
    response.delete_cookie("access_token", path="/")
    response.delete_cookie("refresh_token", path="/")

async def get_current_user(request: Request) -> dict:
    token = request.cookies.get("access_token")
    if not token:
        auth = request.headers.get("Authorization", "")
        if auth.startswith("Bearer "):
            token = auth[7:]
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user = await db.users.find_one({"id": payload["sub"]}, {"_id": 0, "password_hash": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def require_admin(user: dict = Depends(get_current_user)) -> dict:
    if user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin only")
    return user

# ----------------------------------------------------------------------------
# Object storage
# ----------------------------------------------------------------------------
storage_key = None
def init_storage():
    global storage_key
    if storage_key:
        return storage_key
    try:
        resp = requests.post(f"{STORAGE_URL}/init", json={"emergent_key": EMERGENT_KEY}, timeout=30)
        resp.raise_for_status()
        storage_key = resp.json()["storage_key"]
        return storage_key
    except Exception as e:
        logger.error(f"Storage init failed: {e}")
        return None

def put_object(path: str, data: bytes, content_type: str) -> dict:
    key = init_storage()
    if not key:
        raise HTTPException(status_code=500, detail="Storage unavailable")
    resp = requests.put(
        f"{STORAGE_URL}/objects/{path}",
        headers={"X-Storage-Key": key, "Content-Type": content_type},
        data=data, timeout=120,
    )
    resp.raise_for_status()
    return resp.json()

def get_object(path: str):
    key = init_storage()
    if not key:
        raise HTTPException(status_code=500, detail="Storage unavailable")
    resp = requests.get(
        f"{STORAGE_URL}/objects/{path}",
        headers={"X-Storage-Key": key}, timeout=60,
    )
    resp.raise_for_status()
    return resp.content, resp.headers.get("Content-Type", "application/octet-stream")

# ----------------------------------------------------------------------------
# Email
# ----------------------------------------------------------------------------
async def send_email(to: str, subject: str, html: str) -> bool:
    if not RESEND_API_KEY or RESEND_API_KEY.startswith("re_PLACEHOLDER"):
        logger.info(f"[EMAIL MOCK] To={to} | Subject={subject}")
        return True
    try:
        params = {"from": SENDER_EMAIL, "to": [to], "subject": subject, "html": html}
        await asyncio.to_thread(resend.Emails.send, params)
        return True
    except Exception as e:
        logger.error(f"Email send failed: {e}")
        return False

# ----------------------------------------------------------------------------
# Models
# ----------------------------------------------------------------------------
class UserPublic(BaseModel):
    id: str
    email: EmailStr
    name: str
    role: str
    phone: Optional[str] = None
    created_at: Optional[str] = None

class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6)
    name: str = Field(min_length=1)
    phone: Optional[str] = None

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class ProductCreate(BaseModel):
    name: str
    description: str
    price: float  # in INR
    compare_price: Optional[float] = None
    category: str  # onesies, sets, rompers, accessories
    color: str  # pink, seafoam, cream, etc.
    sizes: List[str] = []
    stock: int = 0
    images: List[str] = []  # storage paths or URLs
    age_range: str = "0-2 years"
    featured: bool = False
    is_active: bool = True

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    compare_price: Optional[float] = None
    category: Optional[str] = None
    color: Optional[str] = None
    sizes: Optional[List[str]] = None
    stock: Optional[int] = None
    images: Optional[List[str]] = None
    age_range: Optional[str] = None
    featured: Optional[bool] = None
    is_active: Optional[bool] = None

class CartItem(BaseModel):
    product_id: str
    size: str
    quantity: int = 1

class ShippingAddress(BaseModel):
    name: str
    phone: str
    line1: str
    line2: Optional[str] = ""
    city: str
    state: str
    pincode: str
    country: str = "India"

class OrderCreate(BaseModel):
    items: List[CartItem]
    shipping_address: ShippingAddress
    payment_method: str = "razorpay"  # razorpay | cod | whatsapp

class RazorpayOrderRequest(BaseModel):
    amount: float  # in INR rupees

class RazorpayVerify(BaseModel):
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str
    order_id: str  # our internal order id

class ContactMessage(BaseModel):
    name: str
    email: EmailStr
    subject: str = "General Inquiry"
    message: str

class OrderStatusUpdate(BaseModel):
    status: str  # pending, paid, shipped, delivered, cancelled

# ----------------------------------------------------------------------------
# FastAPI app
# ----------------------------------------------------------------------------
app = FastAPI(title="ShreeHub API")
api_router = APIRouter(prefix="/api")

# ====================== AUTH ======================
@api_router.post("/auth/register", response_model=UserPublic)
async def register(body: RegisterRequest, response: Response):
    email = body.email.lower()
    if await db.users.find_one({"email": email}):
        raise HTTPException(status_code=400, detail="Email already registered")
    user_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    user_doc = {
        "id": user_id, "email": email, "name": body.name,
        "phone": body.phone or "", "password_hash": hash_password(body.password),
        "role": "customer", "created_at": now,
    }
    await db.users.insert_one(user_doc)
    access = create_access_token(user_id, email, "customer")
    refresh = create_refresh_token(user_id)
    set_auth_cookies(response, access, refresh)
    # Welcome email
    asyncio.create_task(send_email(
        email, "Welcome to ShreeHub",
        f"<h2>Hello {body.name}!</h2><p>Welcome to ShreeHub — smart styles for tiny trendsetters.</p>"
    ))
    return UserPublic(id=user_id, email=email, name=body.name, role="customer", phone=body.phone, created_at=now)

@api_router.post("/auth/login", response_model=UserPublic)
async def login(body: LoginRequest, response: Response):
    email = body.email.lower()
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(body.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    access = create_access_token(user["id"], user["email"], user["role"])
    refresh = create_refresh_token(user["id"])
    set_auth_cookies(response, access, refresh)
    return UserPublic(
        id=user["id"], email=user["email"], name=user["name"],
        role=user["role"], phone=user.get("phone", ""), created_at=user.get("created_at"),
    )

@api_router.post("/auth/logout")
async def logout(response: Response):
    clear_auth_cookies(response)
    return {"ok": True}

@api_router.get("/auth/me", response_model=UserPublic)
async def me(user: dict = Depends(get_current_user)):
    return UserPublic(
        id=user["id"], email=user["email"], name=user["name"],
        role=user["role"], phone=user.get("phone", ""), created_at=user.get("created_at"),
    )

@api_router.post("/auth/refresh")
async def refresh_token_endpoint(request: Request, response: Response):
    refresh = request.cookies.get("refresh_token")
    if not refresh:
        raise HTTPException(status_code=401, detail="No refresh token")
    try:
        payload = jwt.decode(refresh, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "refresh":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user = await db.users.find_one({"id": payload["sub"]}, {"_id": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        access = create_access_token(user["id"], user["email"], user["role"])
        response.set_cookie("access_token", access, httponly=True, secure=True, samesite="none", max_age=43200, path="/")
        return {"ok": True}
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid refresh token")

# ====================== PRODUCTS ======================
@api_router.get("/products")
async def list_products(category: Optional[str] = None, color: Optional[str] = None,
                        featured: Optional[bool] = None, q: Optional[str] = None,
                        limit: int = 100):
    query = {"is_active": True}
    if category: query["category"] = category
    if color: query["color"] = color
    if featured is not None: query["featured"] = featured
    if q: query["name"] = {"$regex": q, "$options": "i"}
    docs = await db.products.find(query, {"_id": 0}).limit(limit).to_list(limit)
    return docs

@api_router.get("/products/{product_id}")
async def get_product(product_id: str):
    doc = await db.products.find_one({"id": product_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Product not found")
    return doc

@api_router.post("/products")
async def create_product(body: ProductCreate, admin: dict = Depends(require_admin)):
    pid = str(uuid.uuid4())
    doc = body.model_dump()
    doc["id"] = pid
    doc["created_at"] = datetime.now(timezone.utc).isoformat()
    await db.products.insert_one(doc)
    doc.pop("_id", None)
    return doc

@api_router.put("/products/{product_id}")
async def update_product(product_id: str, body: ProductUpdate, admin: dict = Depends(require_admin)):
    updates = {k: v for k, v in body.model_dump().items() if v is not None}
    if not updates:
        raise HTTPException(status_code=400, detail="No fields to update")
    result = await db.products.update_one({"id": product_id}, {"$set": updates})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    doc = await db.products.find_one({"id": product_id}, {"_id": 0})
    return doc

@api_router.delete("/products/{product_id}")
async def delete_product(product_id: str, admin: dict = Depends(require_admin)):
    result = await db.products.delete_one({"id": product_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    return {"ok": True}

# ====================== UPLOAD ======================
@api_router.post("/upload")
async def upload_file(file: UploadFile = File(...), admin: dict = Depends(require_admin)):
    ext = file.filename.split(".")[-1].lower() if "." in file.filename else "bin"
    path = f"{APP_NAME}/products/{uuid.uuid4()}.{ext}"
    data = await file.read()
    result = put_object(path, data, file.content_type or "application/octet-stream")
    await db.files.insert_one({
        "id": str(uuid.uuid4()),
        "storage_path": result["path"],
        "original_filename": file.filename,
        "content_type": file.content_type,
        "size": result.get("size", len(data)),
        "is_deleted": False,
        "created_at": datetime.now(timezone.utc).isoformat(),
    })
    return {"path": result["path"], "url": f"/api/files/{result['path']}"}

@api_router.get("/files/{path:path}")
async def download_file(path: str):
    record = await db.files.find_one({"storage_path": path, "is_deleted": False})
    if not record:
        raise HTTPException(status_code=404, detail="File not found")
    data, content_type = get_object(path)
    return FastResponse(content=data, media_type=record.get("content_type", content_type))

# ====================== ORDERS ======================
async def _calculate_order_total(items: List[CartItem]) -> dict:
    enriched_items = []
    subtotal = 0.0
    for item in items:
        product = await db.products.find_one({"id": item.product_id}, {"_id": 0})
        if not product:
            raise HTTPException(status_code=400, detail=f"Product {item.product_id} not found")
        line_total = float(product["price"]) * item.quantity
        subtotal += line_total
        enriched_items.append({
            "product_id": item.product_id,
            "name": product["name"],
            "image": (product.get("images") or [None])[0],
            "size": item.size,
            "quantity": item.quantity,
            "unit_price": float(product["price"]),
            "line_total": line_total,
        })
    shipping = 0.0  # complimentary
    total = subtotal + shipping
    return {"items": enriched_items, "subtotal": subtotal, "shipping": shipping, "total": total}

@api_router.post("/orders")
async def create_order(body: OrderCreate, user: dict = Depends(get_current_user)):
    calc = await _calculate_order_total(body.items)
    order_id = str(uuid.uuid4())
    order_doc = {
        "id": order_id,
        "user_id": user["id"],
        "user_email": user["email"],
        "items": calc["items"],
        "subtotal": calc["subtotal"],
        "shipping": calc["shipping"],
        "total": calc["total"],
        "shipping_address": body.shipping_address.model_dump(),
        "payment_method": body.payment_method,
        "status": "pending",  # pending -> paid -> shipped -> delivered
        "payment_status": "unpaid",
        "razorpay_order_id": None,
        "razorpay_payment_id": None,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.orders.insert_one(order_doc)
    order_doc.pop("_id", None)
    return order_doc

@api_router.get("/orders/mine")
async def my_orders(user: dict = Depends(get_current_user)):
    docs = await db.orders.find({"user_id": user["id"]}, {"_id": 0}).sort("created_at", -1).to_list(200)
    return docs

@api_router.get("/orders/{order_id}")
async def get_order(order_id: str, user: dict = Depends(get_current_user)):
    doc = await db.orders.find_one({"id": order_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Order not found")
    if doc["user_id"] != user["id"] and user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Forbidden")
    return doc

@api_router.get("/orders")
async def list_all_orders(admin: dict = Depends(require_admin)):
    docs = await db.orders.find({}, {"_id": 0}).sort("created_at", -1).to_list(500)
    return docs

@api_router.patch("/orders/{order_id}/status")
async def update_order_status(order_id: str, body: OrderStatusUpdate, admin: dict = Depends(require_admin)):
    result = await db.orders.update_one({"id": order_id}, {"$set": {"status": body.status}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Order not found")
    return {"ok": True}

# ====================== RAZORPAY ======================
@api_router.post("/payments/razorpay/order")
async def razorpay_create_order(body: RazorpayOrderRequest, user: dict = Depends(get_current_user)):
    if not razorpay_client:
        raise HTTPException(status_code=503, detail="Razorpay not configured. Please add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to backend/.env")
    try:
        rp_order = razorpay_client.order.create({
            "amount": int(body.amount * 100),  # paise
            "currency": "INR",
            "payment_capture": 1,
        })
        return {"razorpay_order_id": rp_order["id"], "amount": rp_order["amount"], "currency": "INR", "key_id": RAZORPAY_KEY_ID}
    except Exception as e:
        logger.error(f"Razorpay order create failed: {e}")
        raise HTTPException(status_code=500, detail="Failed to create Razorpay order")

@api_router.post("/payments/razorpay/verify")
async def razorpay_verify(body: RazorpayVerify, user: dict = Depends(get_current_user)):
    if not razorpay_client:
        raise HTTPException(status_code=503, detail="Razorpay not configured")
    try:
        razorpay_client.utility.verify_payment_signature({
            "razorpay_order_id": body.razorpay_order_id,
            "razorpay_payment_id": body.razorpay_payment_id,
            "razorpay_signature": body.razorpay_signature,
        })
    except Exception:
        raise HTTPException(status_code=400, detail="Signature verification failed")
    await db.orders.update_one(
        {"id": body.order_id, "user_id": user["id"]},
        {"$set": {
            "status": "paid",
            "payment_status": "paid",
            "razorpay_order_id": body.razorpay_order_id,
            "razorpay_payment_id": body.razorpay_payment_id,
        }},
    )
    order = await db.orders.find_one({"id": body.order_id}, {"_id": 0})
    if order:
        asyncio.create_task(send_email(
            order["user_email"], "Your ShreeHub Order Confirmation",
            f"<h2>Order Confirmed</h2><p>Thank you for your purchase! Order #{body.order_id[:8]} totaling ₹{order['total']:.2f} has been received.</p>"
        ))
    return {"ok": True, "order_id": body.order_id}

# ====================== CONTACT ======================
@api_router.post("/contact")
async def contact(body: ContactMessage):
    doc = body.model_dump()
    doc["id"] = str(uuid.uuid4())
    doc["created_at"] = datetime.now(timezone.utc).isoformat()
    await db.contact_messages.insert_one(doc)
    html = f"""
    <h3>New ShreeHub Inquiry</h3>
    <p><b>Name:</b> {body.name}</p>
    <p><b>Email:</b> {body.email}</p>
    <p><b>Subject:</b> {body.subject}</p>
    <p><b>Message:</b><br/>{body.message}</p>
    """
    await send_email(CONTACT_RECEIVER_EMAIL, f"[ShreeHub] {body.subject}", html)
    return {"ok": True}

# ====================== HEALTH ======================
@api_router.get("/")
async def root():
    return {"name": "ShreeHub API", "status": "ok"}

# ----------------------------------------------------------------------------
# Startup
# ----------------------------------------------------------------------------
async def seed_admin():
    email = os.environ.get("ADMIN_EMAIL", "admin@shreehub.com").lower()
    password = os.environ.get("ADMIN_PASSWORD", "ShreeHub@2026")
    existing = await db.users.find_one({"email": email})
    if not existing:
        await db.users.insert_one({
            "id": str(uuid.uuid4()), "email": email, "name": "ShreeHub Admin",
            "phone": "", "password_hash": hash_password(password), "role": "admin",
            "created_at": datetime.now(timezone.utc).isoformat(),
        })
        logger.info(f"Seeded admin {email}")
    elif not verify_password(password, existing["password_hash"]):
        await db.users.update_one({"email": email}, {"$set": {"password_hash": hash_password(password)}})
        logger.info(f"Updated admin password for {email}")
    # Seed test customer
    cust_email = "customer@shreehub.com"
    if not await db.users.find_one({"email": cust_email}):
        await db.users.insert_one({
            "id": str(uuid.uuid4()), "email": cust_email, "name": "Test Customer",
            "phone": "+919999999999", "password_hash": hash_password("Customer@2026"),
            "role": "customer", "created_at": datetime.now(timezone.utc).isoformat(),
        })

async def seed_products():
    if await db.products.count_documents({}) > 0:
        return
    samples = [
        {
            "name": "Soft Pink Organic Onesie", "description": "Ultra-soft organic cotton onesie in our signature pink. Hypoallergenic, tagless, and breathable for all-day comfort.",
            "price": 1299.0, "compare_price": 1599.0, "category": "onesies", "color": "pink",
            "sizes": ["0-3M", "3-6M", "6-12M", "12-18M"], "stock": 40,
            "images": ["https://static.prod-images.emergentagent.com/jobs/62d93c1e-0ce7-4206-ba60-882de7dbcfc7/images/81daea3a8fa92f3308038ed74792e050fe0f4fced8f6d303b84338b6bf82f2e3.png"],
            "age_range": "0-2 years", "featured": True, "is_active": True,
        },
        {
            "name": "Seafoam T-Shirt & Shorts Set", "description": "Coordinated tee and shorts set in refreshing seafoam green. Flat-lock seams, zero irritation. The everyday essential reimagined.",
            "price": 1799.0, "compare_price": 2199.0, "category": "sets", "color": "seafoam",
            "sizes": ["6-12M", "12-18M", "18-24M", "2-3Y", "3-4Y"], "stock": 32,
            "images": ["https://static.prod-images.emergentagent.com/jobs/62d93c1e-0ce7-4206-ba60-882de7dbcfc7/images/7c908f4429c7d2d578ff403d2596ab8cf0dad9a3129bd82e94922880f6b58281.png"],
            "age_range": "0-5 years", "featured": True, "is_active": True,
        },
        {
            "name": "Cream Knit Romper", "description": "A heritage cream knit romper crafted from the finest organic cotton. Timeless, soft, and perfect for milestone moments.",
            "price": 2299.0, "compare_price": None, "category": "rompers", "color": "cream",
            "sizes": ["0-3M", "3-6M", "6-12M"], "stock": 18,
            "images": ["https://static.prod-images.emergentagent.com/jobs/62d93c1e-0ce7-4206-ba60-882de7dbcfc7/images/374a3bb7e12c3fc6fa4d2325eea43585d25204470a78215ebb54de434dc3a5e4.png"],
            "age_range": "0-2 years", "featured": True, "is_active": True,
        },
        {
            "name": "Newborn Essential Gift Bundle", "description": "A curated gift bundle of 3 essentials in pink and seafoam — onesie, bib, and booties. Wrapped in eco-conscious packaging.",
            "price": 2999.0, "compare_price": 3499.0, "category": "bundles", "color": "pink",
            "sizes": ["0-3M", "3-6M"], "stock": 25,
            "images": ["https://static.prod-images.emergentagent.com/jobs/62d93c1e-0ce7-4206-ba60-882de7dbcfc7/images/00859b9ab1ddf4d03b183f34250e5d84946597bd411dcbe9436ef0343cfa7068.png"],
            "age_range": "0-1 years", "featured": True, "is_active": True,
        },
        {
            "name": "Seafoam Knit Romper", "description": "Soft knit romper in cool seafoam green. Tagless interior with snap closures for effortless changes.",
            "price": 2099.0, "compare_price": None, "category": "rompers", "color": "seafoam",
            "sizes": ["3-6M", "6-12M", "12-18M"], "stock": 22,
            "images": ["https://static.prod-images.emergentagent.com/jobs/62d93c1e-0ce7-4206-ba60-882de7dbcfc7/images/7c908f4429c7d2d578ff403d2596ab8cf0dad9a3129bd82e94922880f6b58281.png"],
            "age_range": "0-2 years", "featured": False, "is_active": True,
        },
        {
            "name": "Pink Two-Piece Lounge Set", "description": "Loungewear two-piece set in playful pink. Designed for movement, made for naps.",
            "price": 1899.0, "compare_price": 2199.0, "category": "sets", "color": "pink",
            "sizes": ["12-18M", "18-24M", "2-3Y", "3-4Y", "4-5Y"], "stock": 30,
            "images": ["https://static.prod-images.emergentagent.com/jobs/62d93c1e-0ce7-4206-ba60-882de7dbcfc7/images/81daea3a8fa92f3308038ed74792e050fe0f4fced8f6d303b84338b6bf82f2e3.png"],
            "age_range": "1-5 years", "featured": False, "is_active": True,
        },
    ]
    for s in samples:
        s["id"] = str(uuid.uuid4())
        s["created_at"] = datetime.now(timezone.utc).isoformat()
        await db.products.insert_one(s)
    logger.info(f"Seeded {len(samples)} products")

@app.on_event("startup")
async def startup():
    await db.users.create_index("email", unique=True)
    await db.products.create_index("id", unique=True)
    await db.orders.create_index("id", unique=True)
    await db.orders.create_index("user_id")
    init_storage()
    await seed_admin()
    await seed_products()

@app.on_event("shutdown")
async def shutdown():
    client.close()

app.include_router(api_router)

# CORS: support same-origin (via ingress) AND cross-origin (with credentials) using a regex
# that allows any https origin. allow_credentials=True is required for cookies.
app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=".*",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
