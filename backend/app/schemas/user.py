from pydantic import BaseModel, EmailStr, ConfigDict
from typing import Optional
from datetime import datetime

class UserBase(BaseModel):
    email: EmailStr
    full_name: str

class UserRegisterRequest(UserBase):
    password: str

class UserLoginRequest(BaseModel):
    email: EmailStr
    password: str

class UserResponse(UserBase):
    id: int
    is_active: bool
    is_admin: bool = False
    created_at: datetime
    
    model_config = ConfigDict(from_attributes=True)

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse

class AdminUserSummary(BaseModel):
    id: int
    email: str
    full_name: str
    is_active: bool
    is_admin: bool
    created_at: datetime
    completed_topics: int
    total_topics: int
    overall_percentage: float
    completed_days: int
    total_actual_hours: float

    model_config = ConfigDict(from_attributes=True)

class AdminDayProgress(BaseModel):
    day_number: int
    title: str
    week_number: int
    category: str
    completed_topics: int
    total_topics: int
    completion_percentage: float
    actual_hours: float
    status: str

class AdminUserDetail(BaseModel):
    user: AdminUserSummary
    days: list[AdminDayProgress]

class AdminStats(BaseModel):
    total_users: int
    total_active_users: int
    platform_completion_percentage: float
    total_topics_completed: int
    total_topics: int

