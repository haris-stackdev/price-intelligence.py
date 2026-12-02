import asyncio
import time
import datetime
from typing import Dict, Any, List, Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.scrapers.registry import registry
from app.services.matching_service import matching_service
from app.utils.normalization import normalize_title
from app.database.models import Store, Product, Offer, PriceRecord, SearchQuery, StockStatus, StoreStatus
from app.core.logging import logger


class SearchService:
    async def execute_search(self, query: str, db: AsyncSession) -> Dict[str, Any]:
        start_time = time.time()
        scrapers = registry.get_enabled_scrapers()

        store_stats = []
        all_raw_offers = []
        now_iso = datetime.datetime.now(datetime.timezone.utc).isoformat()

        # Helper function to run single scraper with latency tracking & exception handling
        async def run_single_scraper(scraper):
            s_start = time.time()
            try:
                offers = await scraper.search_product(query)
                latency_ms = round((time.time() - s_start) * 1000, 2)
                
                status_msg = "OK"
                if len(offers) == 0:
                    status_msg = "Product not found"
                    
                return {
                    "store_code": scraper.store_code,
                    "store_name": scraper.store_name,
                    "success": True if len(offers) > 0 else True,
                    "offers": offers,
                    "latency_ms": latency_ms,
                    "error": None,
                    "status_message": status_msg
                }
            except Exception as e:
                latency_ms = round((time.time() - s_start) * 1000, 2)
                logger.error(f"Live Scraper '{scraper.store_name}' failed: {e}")
                
                err_str = str(e)
                if "timeout" in err_str.lower():
                    status_msg = "Source temporarily unavailable (Timeout)"
                elif "403" in err_str or "blocked" in err_str.lower():
                    status_msg = "Unable to retrieve data from this source (Access blocked)"
                else:
                    status_msg = f"Unable to retrieve data from this source"

                return {
                    "store_code": scraper.store_code,
                    "store_name": scraper.store_name,
                    "success": False,
                    "offers": [],
                    "latency_ms": latency_ms,
                    "error": err_str,
                    "status_message": status_msg
                }

        # Run scrapers concurrently via asyncio.gather
        results = await asyncio.gather(*[run_single_scraper(s) for s in scrapers], return_exceptions=True)

        successful_stores = 0
        failed_stores = 0

        for res in results:
            if isinstance(res, dict):
                has_offers = len(res["offers"]) > 0
                store_stats.append({
                    "store_name": res["store_name"],
                    "store_code": res["store_code"],
                    "success": res["success"] and has_offers,
                    "offers_count": len(res["offers"]),
                    "latency_ms": res["latency_ms"],
                    "error": res["error"],
                    "status_message": res["status_message"]
                })
                if res["success"] and has_offers:
                    successful_stores += 1
                    all_raw_offers.extend(res["offers"])
                else:
                    failed_stores += 1

        # Group raw offers into matched products using Matching Engine
        matched_groups: List[Dict[str, Any]] = []

        for offer in all_raw_offers:
            placed = False
            for group in matched_groups:
                representative = group["offers"][0]
                is_match, confidence, match_type, reason = matching_service.compare_products(representative, offer)

                if is_match:
                    offer["match_confidence"] = confidence
                    offer["match_type"] = match_type
                    group["offers"].append(offer)
                    placed = True
                    break

            if not placed:
                offer["match_confidence"] = 1.00
                offer["match_type"] = "EXACT_IDENTIFIER"
                matched_groups.append({
                    "title": offer["title"],
                    "brand": offer.get("brand"),
                    "model": offer.get("model"),
                    "image_url": offer.get("image_url"),
                    "offers": [offer]
                })

        # Process price intelligence & comparison per group
        products_data = []

        for group in matched_groups:
            offers = group["offers"]
            # Sort offers strictly by landed price ascending (cheapest first)
            offers.sort(key=lambda x: x["landed_price"])

            landed_prices = [o["landed_price"] for o in offers]
            min_landed = min(landed_prices) if landed_prices else 0.0
            max_landed = max(landed_prices) if landed_prices else 0.0
            avg_landed = round(sum(landed_prices) / len(landed_prices), 2) if landed_prices else 0.0

            sorted_prices = sorted(landed_prices)
            n = len(sorted_prices)
            median_landed = round((sorted_prices[n//2] + sorted_prices[(n-1)//2]) / 2.0, 2) if n > 0 else 0.0

            price_diff = round(max_landed - min_landed, 2)
            pct_savings = round(((max_landed - min_landed) / max_landed * 100.0), 2) if max_landed > 0 else 0.0

            # Mark best deal offer
            for idx, off in enumerate(offers):
                off["is_best_deal"] = (idx == 0)
                if not off.get("retrieved_at"):
                    off["retrieved_at"] = now_iso

            # Find best product image
            first_image = next((o.get("image_url") for o in offers if o.get("image_url")), None)

            # Persist to database if db session provided
            product_db_id = await self._persist_product_and_offers(db, group, offers)

            products_data.append({
                "product_id": product_db_id,
                "title": group["title"],
                "brand": group.get("brand"),
                "model": group.get("model"),
                "image_url": first_image,
                "lowest_landed_price": min_landed,
                "highest_landed_price": max_landed,
                "average_landed_price": avg_landed,
                "median_landed_price": median_landed,
                "price_difference": price_diff,
                "savings_percentage": pct_savings,
                "cheapest_store": offers[0]["store_name"] if offers else "N/A",
                "offers_count": len(offers),
                "last_updated": now_iso,
                "offers": offers
            })

        # Sort product groups so groups with the most offers appear first
        products_data.sort(key=lambda x: (x["offers_count"], -x["lowest_landed_price"]), reverse=True)

        execution_time_ms = round((time.time() - start_time) * 1000, 2)

        # Record search query in database
        sq = SearchQuery(
            query_text=query,
            normalized_query=normalize_title(query),
            results_count=len(products_data),
            execution_time_ms=execution_time_ms
        )
        db.add(sq)
        await db.commit()

        return {
            "query": query,
            "total_products_found": len(products_data),
            "stores_searched": len(scrapers),
            "successful_stores": successful_stores,
            "failed_stores": failed_stores,
            "execution_time_ms": execution_time_ms,
            "store_stats": store_stats,
            "products": products_data,
            "timestamp": now_iso
        }

    async def _persist_product_and_offers(self, db: AsyncSession, group: Dict[str, Any], offers: List[Dict[str, Any]]) -> int:
        norm_t = normalize_title(group["title"])
        stmt = select(Product).where(Product.normalized_title == norm_t)
        res = await db.execute(stmt)
        product = res.scalars().first()

        first_img = next((o.get("image_url") for o in offers if o.get("image_url")), None)

        if not product:
            product = Product(
                title=group["title"],
                normalized_title=norm_t,
                brand=group.get("brand"),
                model=group.get("model"),
                image_url=first_img
            )
            db.add(product)
            await db.flush()
        elif first_img and not product.image_url:
            product.image_url = first_img

        for off in offers:
            # Ensure Store exists in DB
            store_stmt = select(Store).where(Store.code == off["store_code"])
            store_res = await db.execute(store_stmt)
            store = store_res.scalars().first()

            if not store:
                store = Store(
                    name=off["store_name"],
                    code=off["store_code"],
                    base_url=off.get("product_url") or f"https://www.{off['store_code']}.com",
                    is_enabled=True,
                    status=StoreStatus.ONLINE
                )
                db.add(store)
                await db.flush()

            # Ensure Offer exists in DB
            offer_stmt = select(Offer).where(
                Offer.product_id == product.id,
                Offer.store_id == store.id
            )
            offer_res = await db.execute(offer_stmt)
            existing_offer = offer_res.scalars().first()

            stock_enum = StockStatus.IN_STOCK if off.get("stock_status") == "in_stock" else StockStatus.OUT_OF_STOCK

            if existing_offer:
                existing_offer.current_price = off["price"]
                existing_offer.shipping_cost = off.get("shipping_cost", 0.0)
                existing_offer.taxes = off.get("taxes", 0.0)
                existing_offer.landed_price = off["landed_price"]
                existing_offer.stock_status = stock_enum
                existing_offer.rating = off.get("rating")
                existing_offer.review_count = off.get("review_count")
                existing_offer.match_confidence = off.get("match_confidence", 1.0)
                existing_offer.product_url = off.get("product_url", existing_offer.product_url)
                if off.get("image_url"):
                    existing_offer.image_url = off.get("image_url")
                target_offer = existing_offer
            else:
                target_offer = Offer(
                    product_id=product.id,
                    store_id=store.id,
                    title=off["title"],
                    product_url=off["product_url"],
                    image_url=off.get("image_url"),
                    current_price=off["price"],
                    shipping_cost=off.get("shipping_cost", 0.0),
                    taxes=off.get("taxes", 0.0),
                    landed_price=off["landed_price"],
                    currency=off.get("currency", "USD"),
                    stock_status=stock_enum,
                    rating=off.get("rating"),
                    review_count=off.get("review_count"),
                    match_confidence=off.get("match_confidence", 1.0)
                )
                db.add(target_offer)
                await db.flush()

            # Add PriceRecord historical observation
            price_rec = PriceRecord(
                offer_id=target_offer.id,
                price=off["price"],
                shipping_cost=off.get("shipping_cost", 0.0),
                landed_price=off["landed_price"],
                currency=off.get("currency", "USD"),
                stock_status=stock_enum
            )
            db.add(price_rec)

        await db.commit()
        return product.id


search_service = SearchService()
