from fastapi import APIRouter
from app.core.config import settings

router = APIRouter()


@router.get("/health")
async def get_health():
    return {
        "status": "healthy",
        "version": settings.VERSION,
        "app_name": settings.APP_NAME,
        "environment": settings.APP_ENV
    }
