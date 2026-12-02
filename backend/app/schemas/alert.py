from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime


class AlertCreateRequest(BaseModel):
    product_id: int
    target_price: float = Field(..., gt=0)
    notify_email: str
    currency: str = "USD"


class AlertUpdateRequest(BaseModel):
    status: str  # active, paused, cancelled


class AlertResponse(BaseModel):
    id: int
    product_id: int
    product_title: Optional[str] = None
    target_price: float
    currency: str
    notify_email: str
    status: str
    created_at: datetime
    triggered_at: Optional[datetime] = None
