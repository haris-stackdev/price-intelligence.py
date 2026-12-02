from apscheduler.schedulers.asyncio import AsyncIOScheduler
from app.database.database import AsyncSessionLocal
from app.services.search_service import search_service
from app.services.alert_service import alert_service
from app.services.product_service import product_service
from app.core.logging import logger

scheduler = AsyncIOScheduler()


async def run_price_monitoring_job():
    """
    Scheduled job: Loads products with active alerts, runs fresh store searches, and checks alert conditions.
    """
    logger.info("Executing background price monitoring job...")
    async with AsyncSessionLocal() as db:
        products = await product_service.get_all_products(db)
        for prod in products:
            logger.info(f"Background refresh for product: '{prod.title}' (ID: {prod.id})")
            await search_service.execute_search(prod.title, db)
            await alert_service.evaluate_product_alerts(db, prod.id)
    logger.info("Background price monitoring job completed successfully.")


def start_scheduler():
    if not scheduler.running:
        # Schedule price monitoring job every 6 hours (configurable)
        scheduler.add_job(run_price_monitoring_job, 'interval', hours=6, id='price_monitor_job', replace_existing=True)
        scheduler.start()
        logger.info("APScheduler background price monitor started.")


def stop_scheduler():
    if scheduler.running:
        scheduler.shutdown()
        logger.info("APScheduler background price monitor stopped.")
