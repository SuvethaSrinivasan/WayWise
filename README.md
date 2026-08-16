# SafeRoute AI (WayWise AI) 🛡️🚗

> **"Don’t just find the fastest route — find the safest route."**

SafeRoute AI (WayWise AI) is an AI-powered, multilingual navigation system built for hackathons and smart-city applications. Unlike traditional mapping software that prioritizes raw speed or distance, SafeRoute AI evaluates weather conditions, rainfall intensity, flood/waterlogging susceptibility, traffic congestion, and road surface quality using a **Scikit-Learn Machine Learning Model** to recommend the **SAFEST** route.

---

## 🌟 Key Features

1. **AI Safety & Risk Analysis (Scikit-Learn ML)**:
   - Predicts composite Risk Scores (0-100) and classifies routes into **Low**, **Medium**, or **High** risk levels.
   - Evaluates: Weather Risk, Rainfall Intensity, Waterlogging/Flood Risk, Traffic Congestion, Road Surface Roughness, Climate Hazards, and Terrain Elevation.
   - *Strict Requirement*: **Accident history is completely excluded** from model features to ensure unbiased environmental risk computation.

2. **Interactive Leaflet Map & OSRM Routing**:
   - Fetches driving geometries using OpenStreetMap (OSRM).
   - Color-coded route rendering:
     - 🟢 **Glowing Green Line**: AI-Recommended Safest Route
     - 🟠 **Amber Line**: Moderate Risk Alternative
     - 🔴 **Red Dashed Line**: High-Risk / Waterlogged Route
   - Custom markers for Source, Destination, Live GPS position, and active Hazard alert zones.

3. **Safest Route Rationale & Explainable AI**:
   - Clearly displays why the recommended route was chosen:
     *Example:* `"Route B is recommended because it has significantly lower flood & waterlogging risk (12%) and lighter traffic congestion compared to Route A."`

4. **Weather & Flood Safety Intelligence**:
   - Integrates OpenWeather API (with instant mock fallback).
   - Displays ambient temperature, rainfall intensity (mm/h), wind speed, and dynamic flood risk gauges with safety alerts.

5. **Multilingual Support (English, Tamil, Hindi)**:
   - Instant language switching across **English**, **Tamil (தமிழ்)**, and **Hindi (हिंदी)**.
   - Integrates LibreTranslate API with embedded fallback dictionaries for zero-latency UI translations.

6. **Prominent SOS Emergency Dispatch**:
   - Instant GPS location lookup.
   - Emergency contact management (Police Control Room 112, Guardians).
   - Audio-visual 3-second countdown simulation broadcasting emergency rescue status and live coordinate pin.

7. **Real-time Safety Alert Ticker & Hazard Reporting**:
   - Ticker displaying live hazard notifications.
   - Crowdsourced reporting modal allowing drivers to report waterlogging, fallen trees, and road hazards.

8. **Future-Ready Smart City Architecture**:
   - Modals showcasing CV camera hazard hooks, Graph Neural Network flood models, offline PWA vector tiles, and government 112 emergency service interop.

---

## 🏗️ System Architecture

```
WayWise1/
├── backend/
│   ├── app/
│   │   ├── main.py             # FastAPI REST Server & CORS
│   │   ├── ml_model.py         # Scikit-Learn Model Loader & Explainable AI engine
│   │   ├── services.py         # OpenWeather, OSRM Routing, LibreTranslate & SOS simulation
│   │   ├── db.py               # SQLite database layer (preferences, contacts, reports)
│   │   └── config.py           # Environment settings & paths
│   ├── models/
│   │   ├── model.pkl           # Trained Random Forest Regressor
│   │   └── scaler.pkl          # Feature Standard Scaler
│   ├── train_model.py          # Synthetic dataset generator & model training script
│   ├── requirements.txt        # Backend dependencies
│   └── test_main.py            # Automated Pytest test suite
├── frontend/
│   ├── src/
│   │   ├── components/         # Header, MapView, RouteSearch, RouteComparison, WeatherCard, SOSModal, etc.
│   │   ├── services/api.js     # Axios API layer with offline fallback
│   │   ├── translations/       # English, Tamil, Hindi dictionaries
│   │   ├── App.jsx             # Main dashboard
│   │   └── index.css           # Glassmorphic dark theme CSS
│   ├── package.json            # React + Vite + Leaflet dependencies
│   └── vite.config.js          # Vite config & API proxy
└── README.md
```

---

## 🚀 Quick Start Guide

### Prerequisites
- **Node.js** (v16+)
- **Python** (v3.9+)

---

### Step 1: Set Up Backend

1. Navigate to the `backend/` directory:
   ```bash
   cd backend
   ```

2. Create a virtual environment (optional but recommended):
   ```bash
   python -m venv venv
   # On Windows:
   venv\Scripts\activate
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Train the ML Model (generates `models/model.pkl` & `models/scaler.pkl`):
   ```bash
   python train_model.py
   ```

5. Start the FastAPI backend server:
   ```bash
   python -m uvicorn app.main:app --reload --port 8000
   ```
   The backend API will run at `http://127.0.0.1:8000` (API documentation available at `http://127.0.0.1:8000/docs`).

---

### Step 2: Set Up Frontend

1. Open a new terminal and navigate to the `frontend/` directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the Vite development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to:
   ```
   http://localhost:5173
   ```

---

## 🔑 Environment Variables & API Keys

Copy `backend/.env.example` to `backend/.env` (optional):
```env
OPENWEATHER_API_KEY=your_openweather_key_here
LIBRETRANSLATE_URL=https://libretranslate.de
OSRM_BASE_URL=https://router.project-osrm.org
```

> **Note for Hackathon Judges**: All external API calls (OpenWeather, OSRM, LibreTranslate) include **automatic demo fallback engines**. The application will function seamlessly out-of-the-box even without API keys!

---

## 📡 Key REST API Endpoints

- `POST /api/route`: Evaluates source and destination coords, fetches candidate routes, runs ML risk model, and returns safest route rationale.
- `POST /api/risk-score`: Calculates risk score breakdown for custom input feature parameters.
- `GET /api/weather`: Returns live weather and waterlogging risk for lat/lng.
- `GET /api/alerts`: Returns real-time localized safety alerts.
- `POST /api/translate`: Translates text into English (`en`), Tamil (`ta`), or Hindi (`hi`).
- `POST /api/sos`: Triggers emergency location dispatch simulation.
- `GET/POST /api/user/contacts`: Emergency contacts CRUD.
- `GET/POST /api/user/reports`: Crowdsourced hazard report submission.

---

## 🧪 Running Automated Tests

Run backend test suite using `pytest`:
```bash
cd backend
pytest test_main.py
```

---

## 📜 License
Developed for Hackathon Prototype Demonstration.
# WayWise
# WayWise
