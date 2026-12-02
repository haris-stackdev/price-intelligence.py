from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class StoreStatusResponse(BaseModel):
    id: int
    name: str
    code: str
    base_url: str
    is_enabled: bool
    status: str
    success_rate: float
    avg_response_ms: float
    total_requests: int
    failure_count: int
    last_checked_at: Optional[datetime] = None


class StoreToggleRequest(BaseModel):
    is_enabled: bool
