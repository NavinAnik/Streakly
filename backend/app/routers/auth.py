from fastapi import APIRouter, Depends, HTTPException, status
from bson import ObjectId

from ..auth import hash_password, verify_password, create_access_token, get_current_user_id
from ..database import get_db
from ..schemas.user import UserCreate, UserResponse, Token, LoginRequest

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/register", response_model=UserResponse)
async def register(data: UserCreate):
    if not data.name or not data.email or not data.password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Name, email and password are required",
        )
    if len(data.password) < 6:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password must be at least 6 characters",
        )
    db = get_db()
    existing = await db.users.find_one({"email": data.email})
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User with this email already exists",
        )
    hashed = hash_password(data.password)
    from datetime import datetime, timezone

    now = datetime.now(timezone.utc)
    doc = {
        "name": data.name,
        "email": data.email,
        "password": hashed,
        "createdAt": now,
        "updatedAt": now,
    }
    result = await db.users.insert_one(doc)
    return UserResponse(
        id=str(result.inserted_id),
        name=data.name,
        email=data.email,
    )


@router.get("/me", response_model=UserResponse)
async def get_me(user_id: str = Depends(get_current_user_id)):
    db = get_db()
    user = await db.users.find_one({"_id": ObjectId(user_id)})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return UserResponse(id=str(user["_id"]), name=user["name"], email=user["email"])


@router.post("/login", response_model=Token)
async def login(data: LoginRequest):
    if not data.email or not data.password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email and password are required",
        )
    db = get_db()
    user = await db.users.find_one({"email": data.email})
    if not user or not verify_password(data.password, user["password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials",
        )
    token = create_access_token(str(user["_id"]))
    return Token(access_token=token, token_type="bearer")
