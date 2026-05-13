# Politikai Platform

A **Politikai Platform** egy kétnyelvű (magyar/angol) politikai transzparencia webalkalmazás. A platform célja, hogy a felhasználók nyomon követhessék a politikusok ígéreteit, szavazhassanak azok teljesüléséről, véleményezhessék a híreket, és részt vehessenek a közösségi moderációban.

---

## 🚀 Technológiai Stack

| Réteg | Technológia | Megjegyzés |
|---|---|---|
| **Frontend** | Angular 17+ | Standalone komponensek, Signals, Tailwind CSS |
| **Backend** | FastAPI | Python 3.10+, aszinkron architektúra |
| **Adatbázis** | PostgreSQL 16+ | SQLAlchemy 2.0 (async), Alembic migrációk |
| **Gyorsítótár** | Redis 7+ | Népszerűségi ranglisták és cache-elés |
| **Konténerizáció**| Docker | PostgreSQL, Redis és alkalmazás futtatása |

---

## 🛠️ Telepítés és Első Lépések (Minden egyben)

Az alábbi parancssorozat egyben tartalmazza a projekt letöltését, a környezeti változók beállítását, a Docker konténerek indítását, valamint a backend és a frontend konfigurálását és futtatását.

```bash
# 1. Projekt klónozása és belépés a mappába
git clone <github_repo_url>
cd politikai-platform

# 2. Környezeti változók létrehozása
cp env.example .env

# 3. Infrastruktúra (Adatbázis & Redis) indítása
docker-compose up -d

# 4. Backend konfigurálása és indítása a háttérben
cd backend
python -m venv venv
source venv/bin/activate  # Windows rendszeren: venv\Scripts\activate
pip install -r requirements.txt
alembic upgrade head
nohup uvicorn app.main:app --reload > backend.log 2>&1 &

# 5. Frontend konfigurálása és indítása
cd ../frontend
npm install
npm start
