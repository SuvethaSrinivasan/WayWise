"""
WayWise AI / SafeRoute AI - Scikit-Learn Model Trainer
Generates a realistic synthetic dataset of route environmental conditions
and trains a Random Forest Regression model to predict composite Risk Scores (0-100).

NOTE: Accident history is EXCLUDED from feature set as per project requirements.
"""

import os
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.metrics import r2_score, mean_absolute_error
import joblib

def generate_synthetic_data(num_samples=1500, random_seed=42):
    """
    Generate synthetic telemetry data for route risk assessment.
    Features:
    - rainfall_mm_h: Rainfall intensity (0 - 120 mm/hr)
    - temp_c: Ambient temperature (15 - 45 C)
    - flood_risk_factor: Waterlogging susceptibility based on terrain & drainage (0 - 100)
    - traffic_density: Traffic congestion level (0 - 100)
    - road_condition_index: Road roughness, pothole, unpaved state (0 - 100, 100=worst)
    - climate_hazard_index: High wind, fog, low visibility, storm warning (0 - 100)
    - elevation_slope_deg: Terrain steepness (0 - 25 deg)
    """
    np.random.seed(random_seed)
    
    rainfall_mm_h = np.random.exponential(scale=15, size=num_samples)
    rainfall_mm_h = np.clip(rainfall_mm_h, 0, 120)
    
    temp_c = np.random.uniform(18, 42, size=num_samples)
    
    # Flood risk factor correlates heavily with high rainfall and low terrain slope
    slope_deg = np.random.uniform(0, 20, size=num_samples)
    drainage_quality = np.random.uniform(10, 90, size=num_samples)
    
    raw_flood = (rainfall_mm_h * 0.6) + (100 - drainage_quality) * 0.3 - (slope_deg * 1.5)
    flood_risk_factor = np.clip(raw_flood + np.random.normal(0, 5, num_samples), 0, 100)
    
    traffic_density = np.random.uniform(5, 95, size=num_samples)
    road_condition_index = np.random.uniform(5, 95, size=num_samples)
    climate_hazard_index = np.random.uniform(0, 80, size=num_samples)
    
    # Increase climate hazard if rain > 50 mm/h
    climate_hazard_index = np.where(rainfall_mm_h > 50, climate_hazard_index + 20, climate_hazard_index)
    climate_hazard_index = np.clip(climate_hazard_index, 0, 100)
    
    # Target Risk Score Calculation (Explainable Physics-based synthetic ground truth)
    # Weights: Flood (30%), Traffic (20%), Weather/Rain (20%), Road (15%), Climate Hazard (15%)
    weather_risk = np.clip((rainfall_mm_h / 120.0) * 100, 0, 100)
    
    target_risk = (
        0.30 * flood_risk_factor +
        0.20 * traffic_density +
        0.20 * weather_risk +
        0.15 * road_condition_index +
        0.15 * climate_hazard_index
    ) + np.random.normal(0, 2, num_samples) # Add realistic noise
    
    target_risk = np.clip(target_risk, 0, 100)
    
    df = pd.DataFrame({
        'rainfall_mm_h': np.round(rainfall_mm_h, 2),
        'temp_c': np.round(temp_c, 1),
        'flood_risk_factor': np.round(flood_risk_factor, 1),
        'traffic_density': np.round(traffic_density, 1),
        'road_condition_index': np.round(road_condition_index, 1),
        'climate_hazard_index': np.round(climate_hazard_index, 1),
        'slope_deg': np.round(slope_deg, 1),
        'risk_score': np.round(target_risk, 1)
    })
    
    return df

def train_and_save():
    print("Generating synthetic route safety dataset...")
    df = generate_synthetic_data()
    
    os.makedirs('data', exist_ok=True)
    os.makedirs('models', exist_ok=True)
    
    csv_path = os.path.join('data', 'synthetic_routes.csv')
    df.to_csv(csv_path, index=False)
    print(f"Saved synthetic dataset to {csv_path} ({len(df)} samples)")
    
    X = df[['rainfall_mm_h', 'temp_c', 'flood_risk_factor', 'traffic_density', 'road_condition_index', 'climate_hazard_index', 'slope_deg']]
    y = df['risk_score']
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)
    
    model = RandomForestRegressor(n_estimators=100, max_depth=10, random_state=42)
    model.fit(X_train_scaled, y_train)
    
    predictions = model.predict(X_test_scaled)
    r2 = r2_score(y_test, predictions)
    mae = mean_absolute_error(y_test, predictions)
    
    print(f"Model Training Complete!")
    print(f"R² Score: {r2:.4f}")
    print(f"Mean Absolute Error: {mae:.2f}")
    
    # Feature Importances
    importances = model.feature_importances_
    for col, imp in zip(X.columns, importances):
        print(f"  - {col}: {imp*100:.1f}%")
        
    model_path = os.path.join('models', 'model.pkl')
    scaler_path = os.path.join('models', 'scaler.pkl')
    
    joblib.dump(model, model_path)
    joblib.dump(scaler, scaler_path)
    print(f"Model saved to {model_path}")
    print(f"Scaler saved to {scaler_path}")

if __name__ == "__main__":
    train_and_save()
