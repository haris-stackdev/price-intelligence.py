from typing import Dict, List, Optional
from app.scrapers.base import BaseScraper
from app.core.logging import logger


class ScraperRegistry:
    def __init__(self):
        self._scrapers: Dict[str, BaseScraper] = {}

    def register(self, scraper: BaseScraper):
        logger.info(f"Registering real store scraper: {scraper.store_name} ({scraper.store_code})")
        self._scrapers[scraper.store_code] = scraper

    def get_scraper(self, store_code: str) -> Optional[BaseScraper]:
        return self._scrapers.get(store_code)

    def get_all_scrapers(self) -> List[BaseScraper]:
        return list(self._scrapers.values())

    def get_enabled_scrapers(self) -> List[BaseScraper]:
        return [s for s in self._scrapers.values() if s.is_enabled]

    def set_enabled(self, store_code: str, enabled: bool):
        if store_code in self._scrapers:
            self._scrapers[store_code].is_enabled = enabled
            logger.info(f"Store '{store_code}' enabled status set to: {enabled}")


registry = ScraperRegistry()


def init_default_scrapers():
    from app.scrapers.stores.priceoye_scraper import PriceOyeScraper
    from app.scrapers.stores.shophive_scraper import ShophiveScraper
    from app.scrapers.stores.web_search_scraper import WebSearchScraper
    from app.scrapers.stores.google_shopping_scraper import GoogleShoppingScraper

    # Register live production scrapers and API adapters
    registry.register(PriceOyeScraper())
    registry.register(ShophiveScraper())
    registry.register(WebSearchScraper())
    registry.register(GoogleShoppingScraper())


# Automatically load real production scrapers
init_default_scrapers()
