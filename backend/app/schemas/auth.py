
from datetime import datetime

from pydantic import (
    BaseModel,
    EmailStr,
    Field,
    ConfigDict
)


# Register
class RegisterRequest(BaseModel):
    username: str = Field(
        min_length=3,
        max_length=100
    )
    email: EmailStr
    password: str = Field(
        min_length=8,
        max_length=128
    )


class RegisterResponse(BaseModel):
    id: int
    username: str
    email: EmailStr
    is_active: bool
    created_at: datetime | None = None

    model_config = ConfigDict(from_attributes=True)


# Login
class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(
        min_length=8,
        max_length=128
    )


class LoginUserResponse(BaseModel):
    id: int
    username: str
    email: EmailStr
    is_active: bool

    model_config = ConfigDict(from_attributes=True)


# Authentication Response
class AuthResponse(BaseModel):
    message: str
    user: LoginUserResponse


# Logout Response
class LogoutResponse(BaseModel):
    message: str


# Update Profile
class UpdateProfileRequest(BaseModel):
    username: str | None = Field(
        default=None,
        min_length=3,
        max_length=100
    )

    email: EmailStr | None = None

# Google Login
class GoogleLoginRequest(BaseModel):
    credential: str = Field(
        min_length=1,
        max_length=5000
    )