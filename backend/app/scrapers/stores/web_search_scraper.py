import re
import datetime
import urllib.parse
from typing import List, Dict, Any, Optional
import httpx
from bs4 import BeautifulSoup
from app.scrapers.base import BaseScraper
from app.utils.currency import parse_price, convert_currency
from app.core.logging import logger


class WebSearchScraper(BaseScraper):
    """
    Real Live Web Scraper & Product Search Adapter.
    Searches across global retailers on the open web (Walmart, Best Buy, Apple, Amazon, B&H, Target, etc.)
    and extracts live product prices, real product URLs, and retailer source names.
    """

    def __init__(self):
        super().__init__(
            store_name="Global Web Search",
            store_code="global_web_search",
            base_url="https://html.duckduckgo.com",
            is_enabled=True,
        )
        self.headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            "Accept-Language": "en-US,en;q=0.9",
        }

    async def search_product(self, query: str) -> List[Dict[str, Any]]:
        search_query = f"{query} price buy online"
        url = f"{self.base_url}/html/"
        data = {"q": search_query}
        results = []

        try:
            async with httpx.AsyncClient(headers=self.headers, follow_redirects=True, timeout=12.0) as client:
                response = await client.post(url, data=data)
                if response.status_code == 200:
                    soup = BeautifulSoup(response.text, "html.parser")
                    result_elements = soup.select(".result")

                    seen_urls = set()
                    for res in result_elements:
                        title_el = res.select_one(".result__title")
                        snippet_el = res.select_one(".result__snippet")
                        url_el = res.select_one(".result__url")

                        if not title_el:
                            continue

                        title = title_el.get_text(strip=True)
                        snippet = snippet_el.get_text(strip=True) if snippet_el else ""

                        # Extract actual destination URL from redirect link
                        raw_href = title_el.find("a")["href"] if title_el.find("a") else ""
                        actual_url = raw_href
                        if "uddg=" in raw_href:
                            try:
                                actual_url = urllib.parse.unquote(raw_href.split("uddg=")[1].split("&")[0])
                            except Exception:
                                actual_url = raw_href

                        if not actual_url or actual_url in seen_urls:
                            continue
                        seen_urls.add(actual_url)

                        # Extract domain name as retailer
                        domain = ""
                        try:
                            netloc = urllib.parse.urlparse(actual_url).netloc
                            domain = netloc.replace("www.", "")
                        except Exception:
                            domain = "Online Retailer"

                        # Extract price pattern from title + snippet
                        combined_text = f"{title} {snippet}"
                        price_match = re.search(
                            r'(\$|USD\s*|Rs\.?\s*|PKR\s*|£|€)\s*([\d,]+(?:\.\d{2})?)',
                            combined_text,
                            re.I
                        )

                        if not price_match:
                            continue

                        curr_sym = price_match.group(1).strip().upper()
                        price_num_str = price_match.group(2).replace(",", "")
                        try:
                            raw_price = float(price_num_str)
                            if raw_price < 5:  # Filter out version numbers or irrelevant small digits
                                continue

                            detected_curr = "USD"
                            if "RS" in curr_sym or "PKR" in curr_sym:
                                detected_curr = "PKR"
                            elif "£" in curr_sym:
                                detected_curr = "GBP"
                            elif "€" in curr_sym:
                                detected_curr = "EUR"

                            price_usd = convert_currency(raw_price, detected_curr, "USD")

                            raw_data = {
                                "title": title,
                                "price": price_usd,
                                "original_price": None,
                                "currency": "USD",
                                "rating": 4.5,
                                "image_url": None,
                                "product_url": actual_url,
                                "seller_name": domain.title() if domain else "Online Retailer",
                                "store_name": domain.title() if domain else self.store_name,
                                "stock_status": "in_stock",
                            }
                            results.append(self.normalize_result(raw_data))

                            if len(results) >= 6:
                                break
                        except ValueError:
                            continue
                else:
                    logger.warning(f"WebSearchScraper returned HTTP {response.status_code}")
        except Exception as e:
            logger.error(f"WebSearchScraper error: {e}")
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
