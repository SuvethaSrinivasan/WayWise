"""
WayWise AI / SafeRoute AI - ML Model Engine
Loads trained Scikit-Learn model and scaler, provides risk scoring,
classification (Low/Medium/High), factor breakdown, and explainable AI insights.
"""

import os
import joblib
import numpy as np
from app.config import MODEL_PATH, SCALER_PATH

class SafetyRiskModel:
    def __init__(self):
        self.model = None
        self.scaler = None
        self.load_model()
        
    def load_model(self):
        try:
            if not os.path.exists(MODEL_PATH) or not os.path.exists(SCALER_PATH):
                print(f"[ML Model] Model files missing. Auto-training Scikit-Learn RandomForest model...")
                from train_model import train_and_save
                train_and_save()
                
            if os.path.exists(MODEL_PATH) and os.path.exists(SCALER_PATH):
                self.model = joblib.load(MODEL_PATH)
                self.scaler = joblib.load(SCALER_PATH)
                print(f"[ML Model] Successfully loaded Scikit-Learn model from {MODEL_PATH}")
        except Exception as e:
            print(f"[ML Model] Error loading/training model: {e}. Using heuristic risk scoring.")
            self.model = None
            self.scaler = None
            
    def predict_route_risk(self, route_features: dict) -> dict:
        """
        Calculate route risk using ML model or fallback explainable weights.
        Expected features in route_features:
        - rainfall_mm_h (float 0-120)
        - temp_c (float 15-45)
        - flood_risk_factor (float 0-100)
        - traffic_density (float 0-100)
        - road_condition_index (float 0-100, 100=worst)
        - climate_hazard_index (float 0-100)
        - slope_deg (float 0-25)
        """
        rainfall = float(route_features.get('rainfall_mm_h', 10.0))
        temp = float(route_features.get('temp_c', 28.0))
        flood = float(route_features.get('flood_risk_factor', 20.0))
        traffic = float(route_features.get('traffic_density', 30.0))
        road = float(route_features.get('road_condition_index', 25.0))
        climate = float(route_features.get('climate_hazard_index', 15.0))
        slope = float(route_features.get('slope_deg', 5.0))
        
        # Calculate sub-factor risk metrics (0 - 100 scale)
        weather_risk = min(100.0, (rainfall / 100.0) * 80.0 + (10.0 if temp > 40 or temp < 5 else 0.0))
        flood_risk = min(100.0, max(0.0, flood))
        traffic_risk = min(100.0, max(0.0, traffic))
        road_risk = min(100.0, max(0.0, road))
        climate_risk = min(100.0, max(0.0, climate))
        
        feature_vector = np.array([[rainfall, temp, flood, traffic, road, climate, slope]])
        
        if self.model is not None and self.scaler is not None:
            try:
                scaled_vector = self.scaler.transform(feature_vector)
                raw_score = float(self.model.predict(scaled_vector)[0])
                risk_score = round(max(0.0, min(100.0, raw_score)), 1)
            except Exception as e:
                print(f"[ML Model] Prediction fallback due to error: {e}")
                risk_score = round(0.30 * flood_risk + 0.20 * traffic_risk + 0.20 * weather_risk + 0.15 * road_risk + 0.15 * climate_risk, 1)
        else:
            # Fallback physics & weighted heuristic score
            risk_score = round(0.30 * flood_risk + 0.20 * traffic_risk + 0.20 * weather_risk + 0.15 * road_risk + 0.15 * climate_risk, 1)
            
        # Risk level classification
        if risk_score <= 35.0:
            risk_level = "Low"
            status_color = "#10b981" # Emerald Green
        elif risk_score <= 65.0:
            risk_level = "Medium"
            status_color = "#f59e0b" # Amber/Orange
        else:
            risk_level = "High"
            status_color = "#ef4444" # Red
            
        return {
            "risk_score": risk_score,
            "risk_level": risk_level,
            "color": status_color,
            "breakdown": {
                "weather_risk": round(weather_risk, 1),
                "flood_risk": round(flood_risk, 1),
                "traffic_risk": round(traffic_risk, 1),
                "road_condition_risk": round(road_risk, 1),
                "climate_hazard_risk": round(climate_risk, 1)
            }
        }

    def generate_recommendation_explanation(self, routes_analysis: list) -> dict:
        """
        Identify the safest route and generate a clear natural language explanation.
        """
        if not routes_analysis:
            return {"recommended_index": 0, "reason": "No routes available for analysis."}
            
        # Sort routes by lowest risk score
        sorted_routes = sorted(enumerate(routes_analysis), key=lambda x: x[1]['risk']['risk_score'])
        safest_index, safest_route = sorted_routes[0]
        
        # If there are multiple routes, construct comparative reason
        if len(routes_analysis) > 1:
            second_index, second_route = sorted_routes[1]
            safest_breakdown = safest_route['risk']['breakdown']
            second_breakdown = second_route['risk']['breakdown']
            
            diffs = []
            if second_breakdown['flood_risk'] - safest_breakdown['flood_risk'] >= 10:
                diffs.append("significantly lower flood & waterlogging risk")
            if second_breakdown['traffic_risk'] - safest_breakdown['traffic_risk'] >= 10:
                diffs.append("lighter traffic congestion")
            if second_breakdown['road_condition_risk'] - safest_breakdown['road_condition_risk'] >= 10:
                diffs.append("better road surface quality")
            if second_breakdown['weather_risk'] - safest_breakdown['weather_risk'] >= 10:
                diffs.append("safer weather conditions")
                
            if diffs:
                reason = f"{safest_route['name']} is recommended because it has {', and '.join(diffs)}."
            else:
                reason = f"{safest_route['name']} is recommended as it presents the lowest overall risk score ({safest_route['risk']['risk_score']}/100)."
        else:
            reason = f"{safest_route['name']} recommended with a safety score of {safest_route['risk']['risk_score']}/100."
            
        return {
            "recommended_index": safest_index,
            "recommended_route_name": safest_route['name'],
            "reason": reason
        }

# Global singleton model instance
ml_engine = SafetyRiskModel()
