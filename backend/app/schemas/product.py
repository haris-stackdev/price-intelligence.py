from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime


class OfferSchema(BaseModel):
    id: int
    store_id: int
    store_name: str
    title: str
    product_url: str
    image_url: Optional[str] = None
    current_price: float
    shipping_cost: float
    taxes: float
    landed_price: float
    currency: str
    stock_status: str
    rating: Optional[float] = None
    review_count: Optional[int] = None
    match_confidence: float
    updated_at: datetime


class ProductDetailResponse(BaseModel):
    id: int
    title: str
    normalized_title: str
    brand: Optional[str] = None
    model: Optional[str] = None
    category: Optional[str] = None
    image_url: Optional[str] = None
    offers: List[OfferSchema]
    created_at: datetime
