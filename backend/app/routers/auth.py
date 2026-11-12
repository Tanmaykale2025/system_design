from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.user import User
from app.models.user_settings import UserSettings
from app.schemas.user import UserRegisterRequest, UserLoginRequest, UserResponse, TokenResponse
from app.core.security import hash_password, verify_password, create_access_token
from app.core.auth import get_required_user, DEMO_USER_EMAIL, DEMO_USER_PASSWORD, get_or_create_demo_user
from app.core.logging import logger

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register(req: UserRegisterRequest, db: Session = Depends(get_db)):
    # Check if email is already taken
    existing = db.query(User).filter(User.email == req.email.lower().strip()).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email address already exists"
        )
    
    if len(req.password) < 6:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password must be at least 6 characters long"
        )

    # Create new user
    new_user = User(
        email=req.email.lower().strip(),
        full_name=req.full_name.strip(),
        hashed_password=hash_password(req.password),
        is_active=True
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    # Create default user settings for this user
    user_settings = UserSettings(
        user_id=new_user.id,
        reminders_enabled=True,
        reminder_time="20:00",
        timezone="Asia/Kolkata",
        notify_incomplete=True,
        notify_missed=True,
        notify_weekly=True
    )
    db.add(user_settings)
    db.commit()

    # Generate JWT access token
    access_token = create_access_token(data={"sub": str(new_user.id), "email": new_user.email})

    logger.info(f"Registered new user: {new_user.email} (id={new_user.id})")
    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        user=UserResponse.model_validate(new_user)
    )

@router.post("/login", response_model=TokenResponse)
def login(req: UserLoginRequest, db: Session = Depends(get_db)):
    email_clean = req.email.lower().strip()
    
    # Ensure demo user exists if demo login is requested
    if email_clean == DEMO_USER_EMAIL:
        get_or_create_demo_user(db)

    user = db.query(User).filter(User.email == email_clean).first()
    if not user or not verify_password(req.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account has been deactivated"
        )

    access_token = create_access_token(data={"sub": str(user.id), "email": user.email})
    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        user=UserResponse.model_validate(user)
    )

@router.get("/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_required_user)):
    return UserResponse.model_validate(current_user)

@router.get("/demo-credentials")
def get_demo_credentials():
    return {
        "email": DEMO_USER_EMAIL,
        "password": DEMO_USER_PASSWORD,
        "description": "Default test account with pre-seeded progress"
    }
