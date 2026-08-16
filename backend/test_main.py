"""
WayWise AI / SafeRoute AI - Automated API & ML Unit Tests
"""

from fastapi.testclient import TestClient
from app.main import app
from app.ml_model import ml_engine

client = TestClient(app)

def test_root_endpoint():
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert "app" in data
    assert "tagline" in data

def test_health_check():
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"

def test_ml_risk_scoring():
    payload = {
        "rainfall_mm_h": 45.0,
        "temp_c": 28.0,
        "flood_risk_factor": 75.0,
        "traffic_density": 60.0,
        "road_condition_index": 50.0,
        "climate_hazard_index": 30.0,
        "slope_deg": 3.0
    }
    result = ml_engine.predict_route_risk(payload)
    assert "risk_score" in result
    assert "risk_level" in result
    assert result["risk_level"] in ["Low", "Medium", "High"]
    assert "breakdown" in result

def test_route_generation_endpoint():
    payload = {
        "source": {"lat": 13.0827, "lng": 80.2707, "name": "Chennai Central"},
        "destination": {"lat": 12.9815, "lng": 80.2180, "name": "Velachery Junction"},
        "user_language": "en"
    }
    response = client.post("/api/route", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "routes" in data
    assert len(data["routes"]) > 0
    assert "recommendation" in data
    assert "recommended_route_name" in data["recommendation"]

def test_multilingual_translation_endpoint():
    payload = {
        "text": "Heavy rain detected. Safer route recommended.",
        "target_language": "ta"
    }
    response = client.post("/api/translate", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "translated_text" in data
    assert data["translated_text"] != ""

def test_sos_dispatch_endpoint():
    payload = {
        "lat": 13.0827,
        "lng": 80.2707,
        "custom_message": "Test Emergency Dispatch"
    }
    response = client.post("/api/sos", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "DISPATCHED"
    assert "alert_id" in data
