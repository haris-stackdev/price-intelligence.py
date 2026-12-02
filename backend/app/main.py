from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.logging import logger
from app.database.database import init_db
from app.jobs.price_monitor import start_scheduler, stop_scheduler

from app.api.routes import health, search, products, alerts, stores, dashboard


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info(f"Starting {settings.APP_NAME} v{settings.VERSION} [{settings.APP_ENV}]")
    await init_db()
    logger.info("Database tables initialized successfully.")
    start_scheduler()
    yield
    logger.info(f"Stopping {settings.APP_NAME}")
    stop_scheduler()


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.VERSION,
    description="Competitor Price Intelligence & Price Comparison Platform API",
    lifespan=lifespan,
)

# Enable CORS for frontend Vite development server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(health.router, prefix="/api", tags=["Health"])
app.include_router(search.router, prefix="/api", tags=["Search"])
app.include_router(products.router, prefix="/api", tags=["Products"])
app.include_router(alerts.router, prefix="/api", tags=["Alerts"])
app.include_router(stores.router, prefix="/api", tags=["Stores"])
app.include_router(dashboard.router, prefix="/api", tags=["Dashboard"])

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host=settings.HOST, port=settings.PORT, reload=settings.DEBUG)
