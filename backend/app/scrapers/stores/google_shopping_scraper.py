import os
import datetime
from typing import List, Dict, Any, Optional
import httpx
from app.scrapers.base import BaseScraper
from app.core.logging import logger


class GoogleShoppingScraper(BaseScraper):
    """
    Official Google Shopping API Adapter (via SerpApi / ScraperAPI / Open Shopping API).
    Fetches live multi-retailer product offers and competitor pricing directly from Google Shopping.
    Activated when SERPAPI_API_KEY is defined in .env.
    """

    def __init__(self):
        super().__init__(
            store_name="Google Shopping",
            store_code="google_shopping_api",
            base_url="https://serpapi.com",
            is_enabled=True,
        )
        self.api_key = os.getenv("SERPAPI_API_KEY") or os.getenv("GOOGLE_SHOPPING_KEY")

    async def search_product(self, query: str) -> List[Dict[str, Any]]:
        if not self.api_key:
            logger.info("Google Shopping API: SERPAPI_API_KEY not configured. Skipping.")
            return []

        url = f"{self.base_url}/search.json"
        params = {
            "engine": "google_shopping",
            "q": query,
            "api_key": self.api_key,
            "num": 10,
        }

        results = []
        try:
            async with httpx.AsyncClient(timeout=12.0) as client:
                response = await client.get(url, params=params)
                if response.status_code == 200:
                    data = response.json()
                    shopping_results = data.get("shopping_results", [])
                    for item in shopping_results:
                        price_val = float(item.get("extracted_price", 0.0))
                        orig_price_val = float(item.get("extracted_old_price", 0.0)) if item.get("extracted_old_price") else None
                        
                        shipping_val = 0.0
                        if "free" not in str(item.get("shipping", "")).lower():
                            # Extract shipping if present
                            import re
                            s_match = re.search(r"(\d+(\.\d+)?)", str(item.get("shipping", "")))
                            if s_match:
                                shipping_val = float(s_match.group(1))

                        raw_data = {
                            "title": item.get("title", ""),
                            "seller_name": item.get("source", "Google Shopping Merchant"),
                            "store_name": item.get("source", "Google Shopping"),
                            "price": price_val,
                            "original_price": orig_price_val,
                            "currency": "USD",
                            "shipping_cost": shipping_val,
                            "rating": item.get("rating"),
                            "review_count": item.get("reviews"),
                            "image_url": item.get("thumbnail"),
                            "product_url": item.get("product_link") or item.get("link", ""),
                            "stock_status": "in_stock",
                        }
                        results.append(self.normalize_result(raw_data))
                else:
                    logger.warning(f"Google Shopping API returned HTTP {response.status_code}")
        except Exception as e:
            logger.error(f"Google Shopping API error: {e}")
            raise e

        return results

    async def get_product_details(self, url: str) -> Optional[Dict[str, Any]]:
        return None

    def normalize_result(self, raw_result: Dict[str, Any]) -> Dict[str, Any]:
        price = float(raw_result.get("price", 0.0))
        orig_price = float(raw_result.get("original_price")) if raw_result.get("original_price") else None
        
        discount_pct = 0.0
        if orig_price and orig_price > price:
            discount_pct = round(((orig_price - price) / orig_price) * 100.0, 1)

        shipping = float(raw_result.get("shipping_cost", 0.0))
        taxes = 0.0

        store_name = raw_result.get("store_name", self.store_name)
        seller_name = raw_result.get("seller_name", store_name)

        return {
            "store_name": store_name,
            "store_code": self.store_code,
            "seller_name": seller_name,
            "title": raw_result.get("title", ""),
            "brand": raw_result.get("brand"),
            "model": raw_result.get("model"),
            "price": price,
            "original_price": orig_price,
            "discount_percent": discount_pct,
            "currency": raw_result.get("currency", "USD"),
            "shipping_cost": shipping,
            "taxes": taxes,
            "landed_price": price + shipping + taxes,
            "stock_status": raw_result.get("stock_status", "in_stock"),
            "rating": raw_result.get("rating"),
            "review_count": raw_result.get("review_count"),
            "image_url": raw_result.get("image_url"),
            "product_url": raw_result.get("product_url", ""),
            "sku": raw_result.get("sku"),
            "mpn": raw_result.get("mpn"),
            "upc": raw_result.get("upc"),
            "storage": raw_result.get("storage"),
            "retrieved_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        }
