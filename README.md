# Competitor Price Intelligence & Price Comparison Platform

A production-quality, modular price intelligence platform that searches multiple stores simultaneously, normalizes prices (including **total landed cost** = product + shipping + taxes), applies a multi-stage product matching engine with spec conflict guardrails, stores price history, and displays everything through a modern React dashboard.

---

## Architecture Overview

```
React Frontend (Vite + TypeScript + Tailwind + Recharts)
        │ REST API (/api/...)
        ▼
FastAPI Backend
        │
   ┌────┼────────────┐
   ▼    ▼            ▼
Search  Product   Alert
Service Service   Service
   │         │       │
   ▼         ▼       ▼
Scraper  Matching  APScheduler
Registry Engine    (6hr cycle)
   │
   ├── MockStoreA (Electronics Hub)
   ├── MockStoreB (TechWarehouse)
   ├── MockStoreC (GlobalGadgets)
   └── PublicAPIStore (dummyjson.com)
        │
        ▼
  SQLAlchemy ORM
  SQLite / PostgreSQL
```

---

## Key Features

- **Concurrent Store Searches** — `asyncio.gather` queries all stores in parallel; one failure never blocks results from other stores
- **Landed Price Intelligence** — Compares by total landed cost (price + shipping + taxes), not just headline price
- **Multi-Stage Product Matching**:
  1. Exact global identifier match (SKU, UPC, MPN)
  2. Spec conflict rejection guard (128GB vs 512GB, RTX 4060 vs RTX 4060 Ti, etc.)
  3. RapidFuzz title similarity scoring (≥90% Strong, 80–89% Possible, <80% Rejected)
- **Match Confidence Badges** — Each offer shows confidence percentage and match type
- **Price History Tracking** — Every search observation stored; Recharts multi-store line chart with 7d/30d/90d/1y/All filters
- **Price Alerts** — Set target landed prices; APScheduler background job checks every 6 hours
- **Store Health Metrics** — Success rates, average response times, enable/disable per store
- **Resilient Architecture** — Individual store timeouts and errors never crash the overall request

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend API | Python 3.14, FastAPI, Uvicorn |
| ORM / Database | SQLAlchemy (async), aiosqlite (SQLite default) |
| Data Validation | Pydantic v2 |
| Fuzzy Matching | RapidFuzz |
| HTTP Client | httpx (async) |
| Scheduler | APScheduler 3.x |
| Frontend | React 18, Vite, TypeScript |
| Styling | Tailwind CSS 3, Inter font |
| Charts | Recharts |
| API Client | Axios |

---

## Project Structure

```
python Scrapping tool/
├── backend/
│   ├── app/
│   │   ├── main.py                  ← FastAPI app + lifespan
│   │   ├── api/routes/              ← health, search, products, alerts, stores, dashboard
│   │   ├── core/                    ← config.py, logging.py
│   │   ├── database/                ← database.py, models.py
│   │   ├── scrapers/
│   │   │   ├── base.py              ← BaseScraper abstract interface
│   │   │   ├── registry.py          ← ScraperRegistry
│   │   │   └── stores/
│   │   │       ├── mock_store_a.py  ← Electronics Hub (mock)
│   │   │       ├── mock_store_b.py  ← TechWarehouse (mock)
│   │   │       ├── mock_store_c.py  ← GlobalGadgets (mock)
│   │   │       └── public_api_store.py ← dummyjson.com API
│   │   ├── services/                ← search, product, matching, alert
│   │   ├── utils/                   ← normalization.py, currency.py
│   │   └── jobs/                    ← price_monitor.py (APScheduler)
│   ├── tests/
│   ├── requirements.txt
│   └── .env.example
└── frontend/
    └── src/
        ├── pages/  Dashboard, Search, Products, History, Alerts, Stores
        ├── components/  Sidebar, StatCard, ComparisonTable, PriceHistoryChart
        ├── services/api.ts
        └── types/index.ts
```

---

## Installation & Setup

### Backend

```bash
cd backend

# Windows
python -m venv .venv
.venv\Scripts\activate

# macOS / Linux
python -m venv .venv
source .venv/bin/activate

pip install -r requirements.txt
```

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Start the API server:

```bash
uvicorn app.main:app --reload --port 8000
```

The API will be available at **http://127.0.0.1:8000**.  
Interactive docs: **http://127.0.0.1:8000/docs**

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The dashboard will be available at **http://localhost:3000**.

---

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `DATABASE_URL` | `sqlite+aiosqlite:///./price_intelligence.db` | Database connection string |
| `REQUEST_TIMEOUT` | `10.0` | Per-store HTTP timeout (seconds) |
| `SCRAPER_DELAY` | `1.0` | Delay between store requests (seconds) |
| `ENABLE_MOCK_STORES` | `True` | Enable mock store adapters |
| `SECRET_KEY` | — | App secret key (change in production) |

---

## Running Tests

```bash
cd backend
.venv\Scripts\activate  # Windows
pytest                   # Runs all 12 tests
```

Test coverage includes:
- Title normalization edge cases
- Storage / GPU spec conflict rejection
- RapidFuzz similarity scoring
- Identifier exact matching
- API endpoint integration tests (health, search, stores, dashboard)

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/stores` | List store registry & health stats |
| PATCH | `/api/stores/{code}` | Enable / disable a store |
| POST | `/api/search` | Search all enabled stores concurrently |
| GET | `/api/products` | List all tracked products |
| GET | `/api/products/{id}` | Product detail with offers |
| GET | `/api/products/{id}/history` | Price history for Recharts |
| POST | `/api/products/{id}/refresh` | Re-scrape product prices now |
| GET | `/api/alerts` | List price alerts |
| POST | `/api/alerts` | Create a new price alert |
| PATCH | `/api/alerts/{id}` | Update alert status |
| DELETE | `/api/alerts/{id}` | Delete an alert |
| GET | `/api/dashboard/stats` | Dashboard summary statistics |

---

## Adding a New Store

1. Create `backend/app/scrapers/stores/my_store.py`
2. Implement `BaseScraper` with `search_product()`, `get_product_details()`, `normalize_result()`
3. Register it in `backend/app/scrapers/registry.py` inside `init_default_scrapers()`

That's it — no other files need changing.

---

## Legal & Ethical Scraping

- All current scrapers use **mock data** or permitted public APIs (dummyjson.com)
- Before adding a real store scraper, review its `robots.txt` and Terms of Service
- Always set respectful request delays and timeouts
- Never bypass authentication or rate limit mechanisms
- Prefer official affiliate APIs or public product feeds

---

## Known Limitations

- Database defaults to SQLite; switch to PostgreSQL by updating `DATABASE_URL`
- No user authentication yet (all alerts are anonymous)
- Currency conversion uses static exchange rates (no live feed yet)
- Email notifications are logged only (no SMTP sender wired yet)
- `httpx2` upgrade pending for `starlette.testclient` compatibility

---

## Future Improvements

- [ ] PostgreSQL + Alembic migrations
- [ ] Redis caching for search results
- [ ] Celery workers for production scheduling
- [ ] Email / Telegram / WhatsApp notifications
- [ ] User authentication & personal watchlists
- [ ] AI-powered product matching
- [ ] Affiliate link integration
- [ ] Price drop forecasting
- [ ] Barcode / image-based product search
- [ ] Mobile app
