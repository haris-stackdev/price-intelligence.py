from pydantic import BaseModel
from datetime import datetime


class PriceHistoryPoint(BaseModel):
    recorded_at: str
    date: str
    store_name: str
    store_code: str
    price: float
    shipping_cost: float
    landed_price: float
    currency: str
