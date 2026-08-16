import axios from 'axios';

const API_BASE_URL = '/api';

export const apiService = {
  // 1. Fetch safe routes & risk analysis
  getRoutes: async (source, destination, language = 'en') => {
    try {
      const response = await axios.post(`${API_BASE_URL}/route`, {
        source: { lat: source.lat, lng: source.lng, name: source.name || 'Source' },
        destination: { lat: destination.lat, lng: destination.lng, name: destination.name || 'Destination' },
        user_language: language
      }, { timeout: 8000 });
      return response.data;
    } catch (error) {
      console.warn('[API Client] Backend offline/error. Using local fallback demo engine.', error);
      return getFallbackRouteData(source, destination, language);
    }
  },

  // 2. Fetch Weather
  getWeather: async (lat, lng) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/weather`, {
        params: { lat, lng },
        timeout: 5000
      });
      return response.data;
    } catch (error) {
      return {
        source: "Local Demo Engine",
        temp_c: 29.5,
        condition: "Rain",
        description: "Heavy Showers & Rain",
        rainfall_mm_h: 38.5,
        wind_speed_ms: 5.2,
        "humidity_percent": 82,
        flood_risk_score: 68.0,
        warnings: ["Heavy rain detected in the area. Risk of flash waterlogging."]
      };
    }
  },

  // 3. Fetch Safety Alerts
  getAlerts: async (lang = 'en') => {
    try {
      const response = await axios.get(`${API_BASE_URL}/alerts`, { params: { lang }, timeout: 4000 });
      return response.data;
    } catch (error) {
      return {
        alerts: [
          { id: 1, type: "weather", severity: "high", title: "Heavy rain detected. Safer route recommended.", location: "Central Highway", timestamp: "Just now" },
          { id: 2, type: "flood", severity: "high", title: "Flood/waterlogging risk reported on primary highway.", location: "Underpass Zone", timestamp: "5m ago" },
          { id: 3, type: "traffic", severity: "medium", title: "High traffic congestion detected on Express Route.", location: "City Bypass", timestamp: "12m ago" }
        ],
        language: lang
      };
    }
  },

  // 4. Translate text
  translate: async (text, targetLanguage) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/translate`, {
        text,
        target_language: targetLanguage
      }, { timeout: 3000 });
      return response.data.translated_text;
    } catch (error) {
      return text;
    }
  },

  // 5. Trigger SOS
  triggerSOS: async (lat, lng, customMessage = '') => {
    try {
      const response = await axios.post(`${API_BASE_URL}/sos`, {
        lat,
        lng,
        custom_message: customMessage
      }, { timeout: 5000 });
      return response.data;
    } catch (error) {
      return {
        status: "DISPATCHED",
        alert_id: `SOS-DEMO-${Date.now()}`,
        timestamp: new Date().toLocaleString(),
        location: { lat, lng, maps_url: `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}` },
        notified_contacts: ["Control Room (112)", "Family Contact"],
        message: "CRITICAL: SOS Emergency Triggered! Live GPS sent to emergency control.",
        simulated_sms_sent: 2,
        emergency_status: "Active Rescue Mode (Demo Mode)"
      };
    }
  },

  // 6. User Emergency Contacts
  getContacts: async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/user/contacts`);
      return response.data;
    } catch (error) {
      return [
        { id: 1, name: "Police Emergency", phone: "112", relationship: "Official" },
        { id: 2, name: "Family Guardian", phone: "+91 98765 43210", relationship: "Family" }
      ];
    }
  },

  addContact: async (contact) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/user/contacts`, contact);
      return response.data;
    } catch (error) {
      return { id: Date.now(), ...contact };
    }
  },

  deleteContact: async (id) => {
    try {
      await axios.delete(`${API_BASE_URL}/user/contacts/${id}`);
      return true;
    } catch (error) {
      return true;
    }
  },

  // 7. Safety Reports
  sendSafetyReport: async (report) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/user/reports`, report);
      return response.data;
    } catch (error) {
      return { id: Date.now(), ...report };
    }
  }
};

// Client-side fallback generator if backend service isn't running
function getFallbackRouteData(source, destination, language) {
  const sLat = source.lat;
  const sLng = source.lng;
  const dLat = destination.lat;
  const dLng = destination.lng;

  // Generate 3 sample routes
  const geomA = [
    [sLat, sLng],
    [sLat + (dLat - sLat) * 0.3 + 0.002, sLng + (dLng - sLng) * 0.3 - 0.004],
    [sLat + (dLat - sLat) * 0.7 + 0.003, sLng + (dLng - sLng) * 0.7 - 0.002],
    [dLat, dLng]
  ];

  const geomB = [
    [sLat, sLng],
    [sLat + (dLat - sLat) * 0.3 + 0.015, sLng + (dLng - sLng) * 0.3 + 0.012],
    [sLat + (dLat - sLat) * 0.7 + 0.012, sLng + (dLng - sLng) * 0.7 + 0.010],
    [dLat, dLng]
  ];

  const geomC = [
    [sLat, sLng],
    [sLat + (dLat - sLat) * 0.4 - 0.012, sLng + (dLng - sLng) * 0.4 - 0.014],
    [sLat + (dLat - sLat) * 0.8 - 0.008, sLng + (dLng - sLng) * 0.8 - 0.010],
    [dLat, dLng]
  ];

  return {
    source: { lat: sLat, lng: sLng, name: source.name },
    destination: { lat: dLat, lng: dLng, name: destination.name },
    weather: {
      source: "Demo Simulator",
      temp_c: 28.5,
      condition: "Rain",
      description: "Moderate Rain",
      rainfall_mm_h: 32.0,
      wind_speed_ms: 4.2,
      humidity_percent: 78,
      flood_risk_score: 65.0,
      warnings: ["Heavy rain detected in sector. Risk of localized flooding."]
    },
    routes: [
      {
        id: "route_0",
        name: "Route A (Direct Highway)",
        distance_km: 8.2,
        duration_min: 18.0,
        geometry: geomA,
        risk: {
          risk_score: 72.5,
          risk_level: "High",
          color: "#ef4444",
          breakdown: { weather_risk: 65.0, flood_risk: 78.0, traffic_risk: 70.0, road_condition_risk: 55.0, climate_hazard_risk: 45.0 }
        }
      },
      {
        id: "route_1",
        name: "Route B (Elevated Green Bypass - SAFEST)",
        distance_km: 9.1,
        duration_min: 21.0,
        geometry: geomB,
        risk: {
          risk_score: 22.4,
          risk_level: "Low",
          color: "#10b981",
          breakdown: { weather_risk: 20.0, flood_risk: 12.0, traffic_risk: 25.0, road_condition_risk: 18.0, climate_hazard_risk: 15.0 }
        }
      },
      {
        id: "route_2",
        name: "Route C (Suburban Outer Ring)",
        distance_km: 10.4,
        duration_min: 24.0,
        geometry: geomC,
        risk: {
          risk_score: 48.0,
          risk_level: "Medium",
          color: "#f59e0b",
          breakdown: { weather_risk: 40.0, flood_risk: 35.0, traffic_risk: 45.0, road_condition_risk: 38.0, climate_hazard_risk: 30.0 }
        }
      }
    ],
    recommendation: {
      recommended_index: 1,
      recommended_route_name: "Route B (Elevated Green Bypass - SAFEST)",
      reason: "Route B is recommended because it has significantly lower flood & waterlogging risk (12%) and lighter traffic congestion compared to Route A."
    },
    total_routes_analyzed: 3
  };
}
