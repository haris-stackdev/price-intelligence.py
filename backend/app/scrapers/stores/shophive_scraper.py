import re
import datetime
from typing import List, Dict, Any, Optional
import httpx
from bs4 import BeautifulSoup
from app.scrapers.base import BaseScraper
from app.utils.currency import convert_currency
from app.core.logging import logger


class ShophiveScraper(BaseScraper):
    """
    Real Scraper for Shophive (https://www.shophive.com)
    Specialized consumer tech, Apple products, laptops, and gadget retail store.
    """

    def __init__(self):
        super().__init__(
            store_name="Shophive",
            store_code="shophive",
            base_url="https://www.shophive.com",
            is_enabled=True,
        )
        self.headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            "Accept-Language": "en-US,en;q=0.9",
        }

    async def search_product(self, query: str) -> List[Dict[str, Any]]:
        url = f"{self.base_url}/catalogsearch/result/"
        params = {"q": query}
        results = []

        try:
            async with httpx.AsyncClient(headers=self.headers, follow_redirects=True, timeout=12.0) as client:
                response = await client.get(url, params=params)
                if response.status_code == 200:
                    soup = BeautifulSoup(response.text, "html.parser")
                    items = soup.select(".product-item, .item.product")
                    
                    seen_urls = set()
                    for item in items:
                        title_el = item.select_one(".product-item-name a, .product-item-link")
                        price_el = item.select_one(".price")
                        old_price_el = item.select_one(".old-price .price")
                        img_el = item.select_one(".product-image-photo, img")

                        if not title_el or not price_el:
                            continue

                        title = title_el.get_text(strip=True)
                        link = title_el.get("href", "")
                        if not title or not link or link in seen_urls:
                            continue
                        seen_urls.add(link)

                        price_raw = price_el.get_text(strip=True)
                        price_numeric_str = re.sub(r"[^\d.]", "", price_raw.replace(",", ""))
                        if not price_numeric_str:
                            continue
                        price_pkr = float(price_numeric_str)

                        orig_price_pkr = None
                        if old_price_el:
                            orig_str = re.sub(r"[^\d.]", "", old_price_el.get_text().replace(",", ""))
                            if orig_str:
                                try:
                                    orig_price_pkr = float(orig_str)
                                except ValueError:
                                    pass

                        price_usd = convert_currency(price_pkr, "PKR", "USD")
                        orig_price_usd = convert_currency(orig_price_pkr, "PKR", "USD") if orig_price_pkr else None

                        img_src = img_el.get("src") if img_el else None

                        raw_data = {
                            "title": title,
                            "price": price_usd,
                            "original_price": orig_price_usd,
                            "currency": "USD",
                            "price_pkr": price_pkr,
                            "rating": 4.6,
                            "image_url": img_src,
                            "product_url": link,
                            "seller_name": "Shophive Official",
                            "stock_status": "in_stock",
                        }
                        results.append(self.normalize_result(raw_data))

                        if len(results) >= 8:
                            break
                else:
                    logger.warning(f"Shophive returned HTTP {response.status_code}")
        except Exception as e:
            logger.error(f"Shophive scraping error: {e}")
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

        shipping = 0.0
        taxes = 0.0

        return {
            "store_name": self.store_name,
            "store_code": self.store_code,
            "seller_name": raw_result.get("seller_name", self.store_name),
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
