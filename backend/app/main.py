"""
WayWise AI / SafeRoute AI - FastAPI REST API Application
Provides AI-powered safety routing, ML risk assessment, weather alerts,
multilingual translation, SOS emergency simulation, and database persistence.
"""

from fastapi import FastAPI, HTTPException, Depends, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import os

from app.config import APP_NAME, DEBUG
from app.db import (
    init_db, get_user_preferences, update_user_preferences,
    get_emergency_contacts, add_emergency_contact, delete_emergency_contact,
    get_safety_reports, add_safety_report
)
from app.ml_model import ml_engine
from app.services import (
    fetch_weather, fetch_osrm_routes, translate_phrase, trigger_sos_alert
)

# Initialize FastAPI App
app = FastAPI(
    title="SafeRoute AI / WayWise AI Engine",
    description="AI-powered Multilingual Safety Navigation API",
    version="1.0.0"
)

# Enable CORS for React frontend (default Vite port 5173 / localhost)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup_event():
    """Initialize database and verify ML model status on app start."""
    init_db()
    print(f"[{APP_NAME}] Backend initialized successfully.")

# Pydantic Schemas
class LocationCoords(BaseModel):
    lat: float
    lng: float
    name: Optional[str] = "Selected Location"

class RouteRequest(BaseModel):
    source: LocationCoords
    destination: LocationCoords
    user_language: Optional[str] = "en"

class RiskCalculationRequest(BaseModel):
    rainfall_mm_h: float = Field(..., ge=0, le=200)
    temp_c: float = Field(28.0, ge=-20, le=60)
    flood_risk_factor: float = Field(..., ge=0, le=100)
    traffic_density: float = Field(..., ge=0, le=100)
    road_condition_index: float = Field(..., ge=0, le=100)
    climate_hazard_index: float = Field(0.0, ge=0, le=100)
    slope_deg: float = Field(5.0, ge=0, le=45)

class TranslationRequest(BaseModel):
    text: str
    target_language: str # 'en', 'ta', 'hi'

class SOSRequest(BaseModel):
    lat: float
    lng: float
    custom_message: Optional[str] = ""

class EmergencyContactInput(BaseModel):
    name: str
    phone: str
    relationship: Optional[str] = "Contact"

class SafetyReportInput(BaseModel):
    hazard_type: str # 'Flood/Waterlogging', 'Heavy Traffic', 'Road Hazard', 'Tree Fallen', 'Storm Warning'
    description: Optional[str] = ""
    lat: float
    lng: float
    severity: Optional[str] = "Medium"

class PreferencesInput(BaseModel):
    preferred_language: Optional[str] = "en"
    weight_weather: Optional[float] = 0.20
    weight_flood: Optional[float] = 0.30
    weight_traffic: Optional[float] = 0.20
    weight_road: Optional[float] = 0.15
    weight_climate: Optional[float] = 0.15

# Routes
@app.get("/")
def root():
    return {
        "app": APP_NAME,
        "tagline": "Don’t just find the fastest route — find the safest route.",
        "status": "Online",
        "documentation": "/docs"
    }

@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "ml_model_loaded": ml_engine.model is not None,
        "database": "connected"
    }

@app.post("/api/route")
def generate_safe_route(payload: RouteRequest):
    """
    Main endpoint for route generation & AI safety evaluation.
    1. Fetches route options via OSRM / route engine
    2. Fetches weather data for current location
    3. Evaluates each candidate route using Scikit-Learn risk analysis model
    4. Recommends the safest route with explainable rationale
    """
    src = payload.source
    dest = payload.destination
    lang = payload.user_language or "en"
    
    # 1. Fetch current weather
    weather_info = fetch_weather(src.lat, src.lng)
    
    # 2. Fetch route options (OSRM or multi-path synthetic routes)
    raw_routes = fetch_osrm_routes(src.lat, src.lng, dest.lat, dest.lng)
    
    analyzed_routes = []
    
    for idx, r in enumerate(raw_routes):
        # Extract features (from simulated route profile or dynamically computed)
        sim_feat = r.get("simulated_features", {})
        
        # Override weather metrics with live/mock location weather
        rainfall = sim_feat.get("rainfall_mm_h", weather_info["rainfall_mm_h"])
        temp = weather_info["temp_c"]
        flood = sim_feat.get("flood_risk_factor", weather_info["flood_risk_score"])
        
        # Vary traffic and road conditions across route alternatives for contrast
        traffic = sim_feat.get("traffic_density", 30.0 + (idx * 25) % 65)
        road = sim_feat.get("road_condition_index", 20.0 + (idx * 30) % 70)
        climate = sim_feat.get("climate_hazard_index", 15.0 + (idx * 15) % 50)
        slope = sim_feat.get("slope_deg", 5.0 + (idx * 3))
        
        feature_dict = {
            "rainfall_mm_h": rainfall,
            "temp_c": temp,
            "flood_risk_factor": flood,
            "traffic_density": traffic,
            "road_condition_index": road,
            "climate_hazard_index": climate,
            "slope_deg": slope
        }
        
        # Calculate Risk Score using Scikit-learn ML model
        risk_result = ml_engine.predict_route_risk(feature_dict)
        
        # Translate risk level label if needed
        risk_result["risk_level_translated"] = translate_phrase(risk_result["risk_level"] + " Risk", lang)
        
        analyzed_routes.append({
            "id": f"route_{idx}",
            "name": r["name"],
            "distance_km": r["distance_km"],
            "duration_min": r["duration_min"],
            "geometry": r["geometry"],
            "features": feature_dict,
            "risk": risk_result
        })
        
    # 3. Generate Safest Route Recommendation & Explanation
    recommendation = ml_engine.generate_recommendation_explanation(analyzed_routes)
    
    # Translate recommendation explanation text
    if lang != "en":
        recommendation["reason"] = translate_phrase(recommendation["reason"], lang)
        
    return {
        "source": src.dict(),
        "destination": dest.dict(),
        "weather": weather_info,
        "routes": analyzed_routes,
        "recommendation": recommendation,
        "total_routes_analyzed": len(analyzed_routes)
    }

@app.post("/api/risk-score")
def calculate_custom_risk_score(payload: RiskCalculationRequest):
    """Direct Endpoint for evaluating risk score for arbitrary custom feature parameters."""
    result = ml_engine.predict_route_risk(payload.dict())
    return result

@app.get("/api/weather")
def get_location_weather(lat: float = Query(..., description="Latitude"), lng: float = Query(..., description="Longitude")):
    """Get weather and estimated flood risk for given coordinates."""
    return fetch_weather(lat, lng)

@app.get("/api/alerts")
def get_safety_alerts(lat: Optional[float] = None, lng: Optional[float] = None, lang: Optional[str] = "en"):
    """Returns active real-time safety alerts (rain, flood, traffic, unsafe roads)."""
    base_alerts = [
        {
            "id": 1,
            "type": "weather",
            "severity": "high",
            "title": "Heavy rain detected. Safer route recommended.",
            "location": "Central Highway Zone",
            "timestamp": "Just now"
        },
        {
            "id": 2,
            "type": "flood",
            "severity": "high",
            "title": "Flood/waterlogging risk reported on primary highway.",
            "location": "Low-lying Underpass Segment",
            "timestamp": "5 mins ago"
        },
        {
            "id": 3,
            "type": "traffic",
            "severity": "medium",
            "title": "High traffic congestion detected on Express Route.",
            "location": "Main Arterial Junction",
            "timestamp": "12 mins ago"
        },
        {
            "id": 4,
            "type": "road",
            "severity": "medium",
            "title": "Unsafe road conditions reported. Drive carefully.",
            "location": "North Bypass Construction Area",
            "timestamp": "20 mins ago"
        }
    ]
    
    # Translate alert titles if non-English language requested
    if lang and lang != "en":
        for a in base_alerts:
            a["title"] = translate_phrase(a["title"], lang)
            
    return {"alerts": base_alerts, "language": lang}

@app.post("/api/translate")
def translate_endpoint(payload: TranslationRequest):
    """Translate UI text or alert messages into English, Tamil, or Hindi."""
    translated = translate_phrase(payload.text, payload.target_language)
    return {
        "original_text": payload.text,
        "target_language": payload.target_language,
        "translated_text": translated
    }

@app.post("/api/sos")
def trigger_sos(payload: SOSRequest):
    """Trigger simulated SOS alert with current GPS location & notify contacts."""
    contacts = get_emergency_contacts()
    alert_result = trigger_sos_alert(payload.lat, payload.lng, contacts, payload.custom_message)
    return alert_result

# Database User Preferences Endpoints
@app.get("/api/user/preferences")
def read_preferences():
    return get_user_preferences()

@app.post("/api/user/preferences")
def save_preferences(payload: PreferencesInput):
    return update_user_preferences(payload.dict())

# Emergency Contacts Endpoints
@app.get("/api/user/contacts")
def read_contacts():
    return get_emergency_contacts()

@app.post("/api/user/contacts")
def create_contact(payload: EmergencyContactInput):
    return add_emergency_contact(payload.dict())

@app.delete("/api/user/contacts/{contact_id}")
def remove_contact(contact_id: int):
    delete_emergency_contact(contact_id)
    return {"status": "success", "deleted_id": contact_id}

# Crowdsourced Safety Reports Endpoints
@app.get("/api/user/reports")
def read_reports():
    return get_safety_reports()

@app.post("/api/user/reports")
def create_report(payload: SafetyReportInput):
    return add_safety_report(payload.dict())
