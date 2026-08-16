"""
WayWise AI / SafeRoute AI - External Services Engine
Handles OpenWeather API, OSRM Routing, LibreTranslate, and SOS Emergency Dispatching.
Includes robust fallback mechanisms for full hackathon prototype resilience.
"""

import requests
import math
import random
import time
from app.config import OPENWEATHER_API_KEY, LIBRETRANSLATE_URL, OSRM_BASE_URL

# Fallback Translation Dictionaries for Hackathon Demo Reliability
LOCAL_TRANSLATIONS = {
    "ta": {
        "Heavy rain detected. Safer route recommended.": "கனமழை கண்டறியப்பட்டது. பாதுகாப்பான பாதை பரிந்துரைக்கப்படுகிறது.",
        "Flood/waterlogging risk reported on primary highway.": "முதன்மை நெடுஞ்சாலையில் வெள்ளம் / நீர் தேங்கும் அபாயம் உள்ளது.",
        "High traffic congestion detected on Express Route.": "விரைவுப் பாதையில் அதிக போக்குவரத்து நெரிசல் கண்டறியப்பட்டது.",
        "Unsafe road conditions reported. Drive carefully.": "பாதுகாப்பற்ற சாலை நிலைமைகள் அறிக்கை செய்யப்பட்டுள்ளன. கவனமாக ஓட்டவும்.",
        "Route risk increased due to worsening weather.": "மோசமடைந்து வரும் வானிலை காரணமாக பாதையின் அபாயம் அதிகரித்துள்ளது.",
        "Safer alternative route available.": "பாதுகாப்பான மாற்றுப் பாதை கிடைக்கிறது.",
        "Recommended Safest Route": "பரிந்துரைக்கப்பட்ட பாதுகாப்பான பாதை",
        "SOS Emergency Alert Dispatched!": "எஸ்.ஓ.எஸ் அவசர எச்சரிக்கை அனுப்பப்பட்டது!",
        "Low Risk": "குறைந்த ஆபத்து",
        "Medium Risk": "நடுத்தர ஆபத்து",
        "High Risk": "அதிக ஆபத்து"
    },
    "hi": {
        "Heavy rain detected. Safer route recommended.": "भारी बारिश का पता चला। सुरक्षित मार्ग की सिफारिश की गई।",
        "Flood/waterlogging risk reported on primary highway.": "प्राथमिक राजमार्ग पर बाढ़ / जलभराव का जोखिम बताया गया है।",
        "High traffic congestion detected on Express Route.": "एक्सप्रेस मार्ग पर भारी यातायात भीड़ का पता चला।",
        "Unsafe road conditions reported. Drive carefully.": "असुरक्षित सड़क स्थितियों की सूचना मिली। सावधानी से चलाएं।",
        "Route risk increased due to worsening weather.": "खराब मौसम के कारण मार्ग का जोखिम बढ़ गया।",
        "Safer alternative route available.": "सुरक्षित वैकल्पिक मार्ग उपलब्ध है।",
        "Recommended Safest Route": "अनुशंसित सबसे सुरक्षित मार्ग",
        "SOS Emergency Alert Dispatched!": "एसओएस आपातकालीन चेतावनी भेजी गई!",
        "Low Risk": "कम जोखिम",
        "Medium Risk": "मध्यम जोखिम",
        "High Risk": "उच्च जोखिम"
    }
}

def fetch_weather(lat: float, lng: float) -> dict:
    """Fetch current weather from OpenWeather API or return mock demo data."""
    if OPENWEATHER_API_KEY:
        try:
            url = f"https://api.openweathermap.org/data/2.5/weather?lat={lat}&lon={lng}&appid={OPENWEATHER_API_KEY}&units=metric"
            resp = requests.get(url, timeout=5)
            if resp.status_code == 200:
                data = resp.json()
                temp = data['main']['temp']
                condition = data['weather'][0]['main']
                description = data['weather'][0]['description']
                rain_mm = data.get('rain', {}).get('1h', 0.0)
                wind_speed = data.get('wind', {}).get('speed', 0.0)
                
                # Estimate flood risk from rainfall & weather
                flood_risk = min(100.0, rain_mm * 8.0 + (30.0 if condition in ['Thunderstorm', 'Rain', 'Drizzle'] else 5.0))
                
                warnings = []
                if flood_risk > 50:
                    warnings.append("High waterlogging risk in low-lying segments.")
                if condition == 'Thunderstorm' or rain_mm > 25:
                    warnings.append("Severe rain alert: Reduced visibility and slippery roads.")
                    
                return {
                    "source": "OpenWeather API",
                    "temp_c": round(temp, 1),
                    "condition": condition,
                    "description": description.title(),
                    "rainfall_mm_h": round(rain_mm, 1),
                    "wind_speed_ms": round(wind_speed, 1),
                    "humidity_percent": data['main'].get('humidity', 65),
                    "flood_risk_score": round(flood_risk, 1),
                    "warnings": warnings if warnings else ["Normal driving weather conditions."]
                }
        except Exception as e:
            print(f"[Weather API] Exception fetching live weather: {e}. Switching to demo fallback.")
            
    # Mock / Demo Weather Generator (Deterministic based on lat/lng so consistent for demo)
    pseudo_rain = round(abs(math.sin(lat * 10 + lng * 5)) * 45.0, 1)
    pseudo_temp = round(26.0 + (lat % 5), 1)
    
    if pseudo_rain > 30:
        cond = "Rain"
        desc = "Heavy Rainfall"
        flood_risk = min(100.0, 40.0 + pseudo_rain * 1.2)
        warns = ["Heavy rain detected. Risk of waterlogging on main roads."]
    elif pseudo_rain > 15:
        cond = "Drizzle"
        desc = "Light Showers"
        flood_risk = 25.0
        warns = ["Wet road surfaces reported."]
    else:
        cond = "Clear"
        desc = "Partly Cloudy"
        flood_risk = 10.0
        warns = ["Good weather conditions."]
        
    return {
        "source": "Demo Simulation Engine",
        "temp_c": pseudo_temp,
        "condition": cond,
        "description": desc,
        "rainfall_mm_h": pseudo_rain,
        "wind_speed_ms": 4.5,
        "humidity_percent": 75,
        "flood_risk_score": round(flood_risk, 1),
        "warnings": warns
    }

def fetch_osrm_routes(src_lat: float, src_lng: float, dest_lat: float, dest_lng: float) -> list:
    """Fetch routing geometries from OSRM or generate realistic multi-path routes for demonstration."""
    url = f"{OSRM_BASE_URL}/route/v1/driving/{src_lng},{src_lat};{dest_lng},{dest_lat}?overview=full&geometries=geojson&alternatives=true"
    
    routes_data = []
    try:
        resp = requests.get(url, timeout=5)
        if resp.status_code == 200:
            data = resp.json()
            if data.get('routes'):
                for idx, r in enumerate(data['routes']):
                    coords = [[p[1], p[0]] for p in r['geometry']['coordinates']]
                    dist_km = round(r['distance'] / 1000.0, 1)
                    duration_min = round(r['duration'] / 60.0, 1)
                    routes_data.append({
                        "name": f"Route {chr(65+idx)}" if idx > 0 else "Main Express Route",
                        "distance_km": dist_km,
                        "duration_min": duration_min,
                        "geometry": coords
                    })
    except Exception as e:
        print(f"[OSRM API] Exception fetching OSRM route: {e}")
        
    # If OSRM returns fewer than 2 routes or fails, synthesize distinct alternate routes (Expressway, Bypass, Inner Ring)
    if len(routes_data) < 2:
        routes_data = generate_synthetic_route_options(src_lat, src_lng, dest_lat, dest_lng)
        
    return routes_data

def generate_synthetic_route_options(src_lat, src_lng, dest_lat, dest_lng):
    """Generate 3 realistic alternative route options with varying waypoints, distances, and safety profiles."""
    # Direct Distance calculation
    dlat = dest_lat - src_lat
    dlng = dest_lng - src_lng
    direct_dist = math.sqrt(dlat**2 + dlng**2) * 111.0 # ~km
    
    base_dist = max(2.5, round(direct_dist, 1))
    base_time = max(5.0, round(base_dist * 2.2, 1)) # ~ 2.2 min per km
    
    # Direct straight-ish line with 5 waypoints
    coords_a = []
    for i in range(7):
        t = i / 6.0
        lat = src_lat + t * dlat + (math.sin(t * math.pi) * 0.005)
        lng = src_lng + t * dlng - (math.sin(t * math.pi) * 0.003)
        coords_a.append([round(lat, 6), round(lng, 6)])
        
    # Route B: North/West Bypass (longer distance, but avoids flood lowlands & heavy traffic)
    coords_b = []
    for i in range(7):
        t = i / 6.0
        lat = src_lat + t * dlat + (math.sin(t * math.pi) * 0.025) # Detour arc
        lng = src_lng + t * dlng + (math.sin(t * math.pi) * 0.018)
        coords_b.append([round(lat, 6), round(lng, 6)])
        
    # Route C: South/East Industrial Arterial
    coords_c = []
    for i in range(7):
        t = i / 6.0
        lat = src_lat + t * dlat - (math.sin(t * math.pi) * 0.022)
        lng = src_lng + t * dlng - (math.sin(t * math.pi) * 0.020)
        coords_c.append([round(lat, 6), round(lng, 6)])
        
    return [
        {
            "name": "Route A (Direct Highway)",
            "distance_km": round(base_dist, 1),
            "duration_min": round(base_time, 1),
            "geometry": coords_a,
            "simulated_features": {
                "rainfall_mm_h": 45.0,
                "flood_risk_factor": 75.0,
                "traffic_density": 70.0,
                "road_condition_index": 55.0,
                "climate_hazard_index": 40.0,
                "slope_deg": 2.0
            }
        },
        {
            "name": "Route B (Elevated Green Bypass - SAFEST)",
            "distance_km": round(base_dist * 1.15, 1),
            "duration_min": round(base_time * 1.10, 1),
            "geometry": coords_b,
            "simulated_features": {
                "rainfall_mm_h": 12.0,
                "flood_risk_factor": 15.0,
                "traffic_density": 25.0,
                "road_condition_index": 20.0,
                "climate_hazard_index": 15.0,
                "slope_deg": 12.0
            }
        },
        {
            "name": "Route C (Suburban Ring Road)",
            "distance_km": round(base_dist * 1.25, 1),
            "duration_min": round(base_time * 1.20, 1),
            "geometry": coords_c,
            "simulated_features": {
                "rainfall_mm_h": 25.0,
                "flood_risk_factor": 40.0,
                "traffic_density": 45.0,
                "road_condition_index": 35.0,
                "climate_hazard_index": 25.0,
                "slope_deg": 6.0
            }
        }
    ]

def translate_phrase(text: str, target_lang: str) -> str:
    """Translate text using LibreTranslate API or dictionary fallback."""
    if target_lang == "en" or not text:
        return text
        
    # Check dictionary fallback first for instant zero-latency responses
    if target_lang in LOCAL_TRANSLATIONS and text in LOCAL_TRANSLATIONS[target_lang]:
        return LOCAL_TRANSLATIONS[target_lang][text]
        
    try:
        resp = requests.post(
            f"{LIBRETRANSLATE_URL}/translate",
            json={"q": text, "source": "en", "target": target_lang, "format": "text"},
            headers={"Content-Type": "application/json"},
            timeout=3
        )
        if resp.status_code == 200:
            result = resp.json().get('translatedText')
            if result:
                return result
    except Exception as e:
        print(f"[LibreTranslate] API call failed: {e}. Using fallback.")
        
    # If not found in dictionary, return text as is
    return text

def trigger_sos_alert(lat: float, lng: float, contacts: list, message: str = "") -> dict:
    """Simulate sending an emergency alert with GPS location."""
    alert_id = f"SOS-{int(time.time())}"
    timestamp = time.strftime("%Y-%m-%d %H:%M:%S")
    
    contact_names = [c['name'] for c in contacts] if contacts else ["Emergency Command Center"]
    
    return {
        "status": "DISPATCHED",
        "alert_id": alert_id,
        "timestamp": timestamp,
        "location": {
            "lat": lat,
            "lng": lng,
            "maps_url": f"https://www.openstreetmap.org/?mlat={lat}&mlon={lng}#map=16/{lat}/{lng}"
        },
        "notified_contacts": contact_names,
        "message": message or "CRITICAL: SOS Emergency Triggered! Live location transmitted to emergency responders.",
        "simulated_sms_sent": len(contact_names),
        "emergency_status": "Active Rescue Mode - Authorities Notified"
    }
