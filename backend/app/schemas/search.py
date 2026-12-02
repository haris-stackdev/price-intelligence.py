from pydantic import BaseModel, Field
from typing import List, Optional, Any


class SearchRequest(BaseModel):
    query: str = Field(..., min_length=2, max_length=200, json_schema_extra={"example": "iPhone 15 128GB"})


class StoreSearchStat(BaseModel):
    store_name: str
    store_code: str
    success: bool
    offers_count: int
    latency_ms: float
    error: Optional[str] = None
    status_message: Optional[str] = None


class SearchOfferResponse(BaseModel):
    store_name: str
    store_code: str
    seller_name: Optional[str] = None
    title: str
    price: float
    original_price: Optional[float] = None
    discount_percent: Optional[float] = 0.0
    currency: str
    shipping_cost: float
    taxes: float
    landed_price: float
    stock_status: str
    rating: Optional[float] = None
    review_count: Optional[int] = None
    image_url: Optional[str] = None
    product_url: str
    match_confidence: float
    match_type: str
    is_best_deal: bool = False
    retrieved_at: Optional[str] = None


class MatchedProductGroup(BaseModel):
    product_id: Optional[int] = None
    title: str
    brand: Optional[str] = None
    model: Optional[str] = None
    image_url: Optional[str] = None
    lowest_landed_price: float
    highest_landed_price: float
    average_landed_price: float
    median_landed_price: float
    price_difference: float
    savings_percentage: float
    cheapest_store: str
    offers_count: int
    last_updated: Optional[str] = None
    offers: List[SearchOfferResponse]


class SearchResponse(BaseModel):
    query: str
    total_products_found: int
    stores_searched: int
    successful_stores: int
    failed_stores: int
    execution_time_ms: float
    store_stats: List[StoreSearchStat]
    products: List[MatchedProductGroup]
    timestamp: str
