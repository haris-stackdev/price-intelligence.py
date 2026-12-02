import pytest
import asyncio
from fastapi.testclient import TestClient
from app.main import app
from app.database.database import init_db


@pytest.fixture(autouse=True)
def setup_db():
    asyncio.run(init_db())


def test_health_endpoint():
    with TestClient(app) as client:
        response = client.get("/api/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "healthy"
        assert "version" in data


def test_stores_endpoint():
    with TestClient(app) as client:
        response = client.get("/api/stores")
        assert response.status_code == 200
        stores = response.json()
        assert len(stores) >= 3
        store_codes = [s["code"] for s in stores]
        assert "priceoye" in store_codes
        assert "shophive" in store_codes
        assert "global_web_search" in store_codes


def test_search_endpoint_real():
    with TestClient(app) as client:
        response = client.post("/api/search", json={"query": "iPhone 15"})
        assert response.status_code == 200
        data = response.json()
        assert data["query"] == "iPhone 15"
        assert "stores_searched" in data
        assert "execution_time_ms" in data
        assert "store_stats" in data
        assert "products" in data
        assert "timestamp" in data

        # Validate that if products are returned, they have verified live fields
        if data["products"]:
            first_product = data["products"][0]
            assert "lowest_landed_price" in first_product
            assert "highest_landed_price" in first_product
            assert "cheapest_store" in first_product
            assert first_product["lowest_landed_price"] <= first_product["highest_landed_price"]
            assert len(first_product["offers"]) > 0
            
            offer = first_product["offers"][0]
            assert "product_url" in offer
            assert offer["product_url"].startswith("http")
            assert "retrieved_at" in offer


def test_dashboard_stats_endpoint():
    with TestClient(app) as client:
        response = client.get("/api/dashboard/stats")
        assert response.status_code == 200
        data = response.json()
        assert "tracked_products" in data
        assert "active_alerts" in data
        assert "enabled_stores_count" in data
