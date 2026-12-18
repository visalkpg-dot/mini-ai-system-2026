
from datetime import datetime, timedelta

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Request,
    Response,
    status,
)
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.database import get_db
from app.models.user import User
from app.models.refresh_token import RefreshToken
from app.dependencies import get_current_user

from app.security import (
    hash_password,
    verify_password,
    create_access_token,
    create_refresh_token,
    hash_refresh_token,
    verify_google_token,
    ACCESS_TOKEN_EXPIRE_MINUTES,
    REFRESH_TOKEN_EXPIRE_DAYS,
    ACCESS_COOKIE_NAME,
    REFRESH_COOKIE_NAME,
    COOKIE_SECURE,
    COOKIE_SAMESITE,
)

from app.schemas.auth import (
    RegisterRequest,
    RegisterResponse,
    LoginRequest,
    LoginUserResponse,
    AuthResponse,
    LogoutResponse,
    UpdateProfileRequest,
    GoogleLoginRequest,
)


router = APIRouter(
    prefix="/api/auth",
    tags=["Authentication"]
)


ALLOWED_ORIGINS = {
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://mini-ai-system-frontend.vercel.app",
}


# CSRF Protection: Verify Origin
def verify_request_origin(request: Request):
    origin = request.headers.get("origin")

    if origin not in ALLOWED_ORIGINS:
        raise HTTPException(
            status_code=403,
            detail="Invalid request origin"
        )


# Set Authentication Cookies
def set_auth_cookies(
    response: Response,
    access_token: str,
    refresh_token: str
):
    response.set_cookie(
        key=ACCESS_COOKIE_NAME,
        value=access_token,
        max_age=ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        httponly=True,
        secure=COOKIE_SECURE,
        samesite=COOKIE_SAMESITE,
        path="/",
    )

    response.set_cookie(
        key=REFRESH_COOKIE_NAME,
        value=refresh_token,
        max_age=REFRESH_TOKEN_EXPIRE_DAYS * 24 * 60 * 60,
        httponly=True,
        secure=COOKIE_SECURE,
        samesite=COOKIE_SAMESITE,
        path="/",
    )


# Clear Authentication Cookies
def clear_auth_cookies(response: Response):
    response.delete_cookie(
        key=ACCESS_COOKIE_NAME,
        httponly=True,
        secure=COOKIE_SECURE,
        samesite=COOKIE_SAMESITE,
        path="/",
    )

    response.delete_cookie(
        key=REFRESH_COOKIE_NAME,
        httponly=True,
        secure=COOKIE_SECURE,
        samesite=COOKIE_SAMESITE,
        path="/",
    )


# Register
@router.post(
    "/register",
    response_model=RegisterResponse,
    status_code=status.HTTP_201_CREATED
)
def register(
    request: RegisterRequest,
    db: Session = Depends(get_db)
):
    existing_user = db.query(User).filter(
        User.email == request.email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )

    new_user = User(
        username=request.username,
        email=request.email,
        password_hash=hash_password(request.password)
    )

    try:
        db.add(new_user)
        db.commit()
        db.refresh(new_user)

        return new_user

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Failed to create account"
        )


# Login
@router.post(
    "/login",
    response_model=AuthResponse
)
def login(
    request: LoginRequest,
    response: Response,
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(
        User.email == request.email
    ).first()

    if not user or not verify_password(
        request.password,
        user.password_hash
    ):
        raise HTTPException(
            status_code=401,
            detail="Incorrect email or password"
        )

    if not user.is_active:
        raise HTTPException(
            status_code=403,
            detail="Account is inactive"
        )

    access_token = create_access_token(user.id)
    refresh_token = create_refresh_token()

    new_refresh_token = RefreshToken(
        user_id=user.id,
        token_hash=hash_refresh_token(refresh_token),
        expires_at=datetime.utcnow() + timedelta(
            days=REFRESH_TOKEN_EXPIRE_DAYS
        )
    )

    try:
        db.add(new_refresh_token)
        db.commit()

        set_auth_cookies(
            response,
            access_token,
            refresh_token
        )

        return {
            "message": "Login successful",
            "user": user
        }

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Failed to login"
        )



# Google Login
@router.post(
    "/google",
    response_model=AuthResponse
)
def google_login(
    request: Request,
    response: Response,
    google_request: GoogleLoginRequest,
    db: Session = Depends(get_db)
):
    verify_request_origin(request)

    # Verify Google ID Token
    try:
        google_user = verify_google_token(
            google_request.credential
        )

    except ValueError:
        raise HTTPException(
            status_code=401,
            detail="Invalid Google authentication"
        )

    # Get verified Google information
    google_id = google_user["sub"]
    email = google_user["email"].strip().lower()

    username = (
        google_user.get("name")
        or email.split("@")[0]
    )[:100]

    # Find existing Google account
    user = db.query(User).filter(
        User.google_id == google_id
    ).first()

    # Create new account if not found
    if not user:

        # Prevent automatic linking with existing accounts
        existing_user = db.query(User).filter(
            User.email == email
        ).first()

        if existing_user:
            raise HTTPException(
                status_code=409,
                detail=(
                    "This email already has an account. "
                    "Please login using your existing method."
                )
            )

        user = User(
            username=username,
            email=email,
            google_id=google_id,
            password_hash=None
        )

        try:
            db.add(user)
            db.flush()

        except IntegrityError:
            db.rollback()
            raise HTTPException(
                status_code=409,
                detail="Google account already registered"
            )

    # Check account status
    if not user.is_active:
        db.rollback()
        raise HTTPException(
            status_code=403,
            detail="Account is inactive"
        )

    # Create authentication tokens
    access_token = create_access_token(user.id)
    refresh_token = create_refresh_token()

    new_refresh_token = RefreshToken(
        user_id=user.id,
        token_hash=hash_refresh_token(refresh_token),
        expires_at=datetime.utcnow() + timedelta(
            days=REFRESH_TOKEN_EXPIRE_DAYS
        )
    )

    try:
        db.add(new_refresh_token)
        db.commit()
        db.refresh(user)

        # Set HttpOnly Cookies
        set_auth_cookies(
            response,
            access_token,
            refresh_token
        )

        return {
            "message": "Google login successful",
            "user": user
        }

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Failed to login with Google"
        )



# Refresh Access Token
@router.post(
    "/refresh",
    response_model=AuthResponse
)
def refresh_access_token(
    request: Request,
    response: Response,
    db: Session = Depends(get_db)
):
    verify_request_origin(request)

    refresh_token = request.cookies.get(
        REFRESH_COOKIE_NAME
    )

    if not refresh_token:
        raise HTTPException(
            status_code=401,
            detail="Refresh token not found"
        )

    token_hash = hash_refresh_token(refresh_token)

    stored_token = db.query(RefreshToken).filter(
        RefreshToken.token_hash == token_hash
    ).first()

    if not stored_token:
        raise HTTPException(
            status_code=401,
            detail="Invalid refresh token"
        )

    if stored_token.revoked_at is not None:
        raise HTTPException(
            status_code=401,
            detail="Refresh token has been revoked"
        )

    if stored_token.expires_at <= datetime.utcnow():
        raise HTTPException(
            status_code=401,
            detail="Refresh token has expired"
        )

    user = db.query(User).filter(
        User.id == stored_token.user_id
    ).first()

    if not user or not user.is_active:
        raise HTTPException(
            status_code=401,
            detail="User not found or inactive"
        )

    new_access_token = create_access_token(user.id)
    new_refresh_token = create_refresh_token()

    try:
        stored_token.revoked_at = datetime.utcnow()

        new_token_record = RefreshToken(
            user_id=user.id,
            token_hash=hash_refresh_token(new_refresh_token),
            expires_at=datetime.utcnow() + timedelta(
                days=REFRESH_TOKEN_EXPIRE_DAYS
            )
        )

        db.add(new_token_record)
        db.commit()

        set_auth_cookies(
            response,
            new_access_token,
            new_refresh_token
        )

        return {
            "message": "Token refreshed successfully",
            "user": user
        }

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Failed to refresh token"
        )


# Logout
@router.post(
    "/logout",
    response_model=LogoutResponse
)
def logout(
    request: Request,
    response: Response,
    db: Session = Depends(get_db)
):
    verify_request_origin(request)

    refresh_token = request.cookies.get(
        REFRESH_COOKIE_NAME
    )

    if refresh_token:
        token_hash = hash_refresh_token(refresh_token)

        stored_token = db.query(RefreshToken).filter(
            RefreshToken.token_hash == token_hash
        ).first()

        if stored_token and stored_token.revoked_at is None:
            try:
                stored_token.revoked_at = datetime.utcnow()
                db.commit()

            except Exception:
                db.rollback()
                raise HTTPException(
                    status_code=500,
                    detail="Failed to logout"
                )

    clear_auth_cookies(response)

    return {
        "message": "Logout successful"
    }


# Get Current User
@router.get(
    "/me",
    response_model=LoginUserResponse
)
def get_me(
    current_user: User = Depends(get_current_user)
):
    return current_user


# Update Profile
@router.put(
    "/me",
    response_model=LoginUserResponse
)
def update_profile(
    request: Request,
    profile: UpdateProfileRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    verify_request_origin(request)

    update_data = profile.model_dump(
        exclude_unset=True
    )

    if not update_data:
        raise HTTPException(
            status_code=400,
            detail="No profile information provided"
        )

    for field, value in update_data.items():
        if value is None:
            raise HTTPException(
                status_code=400,
                detail=f"{field} cannot be null"
            )

    if "email" in update_data:
        existing_email = db.query(User).filter(
            User.email == update_data["email"],
            User.id != current_user.id
        ).first()

        if existing_email:
            raise HTTPException(
                status_code=409,
                detail="Email already registered"
            )

    try:
        for field, value in update_data.items():
            setattr(current_user, field, value)

        db.commit()
        db.refresh(current_user)

        return current_user

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Failed to update profile"
        )
