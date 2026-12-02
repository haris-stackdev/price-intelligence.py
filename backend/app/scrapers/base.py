from abc import ABC, abstractmethod
from typing import List, Dict, Any, Optional


class BaseScraper(ABC):
    """
    Abstract Base Scraper Class.
    All store-specific scrapers must implement this interface.
    """

    def __init__(self, store_name: str, store_code: str, base_url: str, is_enabled: bool = True):
        self.store_name = store_name
        self.store_code = store_code
        self.base_url = base_url
        self.is_enabled = is_enabled

    @abstractmethod
    async def search_product(self, query: str) -> List[Dict[str, Any]]:
        """
        Search store for matching products.
        Returns a list of raw product offer dictionaries.
        """
        pass

    @abstractmethod
    async def get_product_details(self, url: str) -> Optional[Dict[str, Any]]:
        """
        Fetch details for a specific product page URL.
        """
        pass

    @abstractmethod
    def normalize_result(self, raw_result: Dict[str, Any]) -> Dict[str, Any]:
        """
        Standardize raw result dict into standardized offer schema format:
        {
            "store_name": str,
            "store_code": str,
            "title": str,
            "brand": Optional[str],
            "model": Optional[str],
            "price": float,
            "currency": str,
            "shipping_cost": float,
            "taxes": float,
            "landed_price": float,
            "stock_status": str,  # 'in_stock', 'out_of_stock', 'pre_order'
            "rating": Optional[float],
            "review_count": Optional[int],
            "image_url": Optional[str],
            "product_url": str,
            "sku": Optional[str],
            "mpn": Optional[str],
            "upc": Optional[str],
        }
        """
        pass
