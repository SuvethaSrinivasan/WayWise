import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import RouteSearch from './components/RouteSearch';
import MapView from './components/MapView';
import RouteComparison from './components/RouteComparison';
import WeatherCard from './components/WeatherCard';
import SafetyAlerts from './components/SafetyAlerts';
import SOSModal from './components/SOSModal';
import PreferencesModal from './components/PreferencesModal';
import SafetyReportModal from './components/SafetyReportModal';
import ArchitectureView from './components/ArchitectureView';

import { apiService } from './services/api';
import { AlertCircle } from 'lucide-react';

export default function App() {
  // Global State
  const [language, setLanguage] = useState('en');
  const [demoMode, setDemoMode] = useState(true);

  const [source, setSource] = useState({ lat: 13.0827, lng: 80.2707, name: "Chennai Central Station" });
  const [destination, setDestination] = useState({ lat: 12.9815, lng: 80.2180, name: "Velachery Junction" });
  const [userLocation, setUserLocation] = useState({ lat: 13.0827, lng: 80.2707 });

  const [routesData, setRoutesData] = useState(null);
  const [weather, setWeather] = useState(null);
  const [alerts, setAlerts] = useState(null);
  const [loading, setLoading] = useState(false);

  // Modals state
  const [isSOSOpen, setIsSOSOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [isArchOpen, setIsArchOpen] = useState(false);

  // Initial load
  useEffect(() => {
    // Attempt browser GPS location
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        },
        () => console.log("Using default location coordinates.")
      );
    }

    // Trigger initial search
    handleSearch(source, destination);
    fetchInitialAlerts();
  }, [language]);

  const fetchInitialAlerts = async () => {
    const data = await apiService.getAlerts(language);
    setAlerts(data);
  };

  const handleSearch = async (src, dest) => {
    setLoading(true);
    setSource(src);
    setDestination(dest);

    // 1. Fetch routes and ML risk analysis
    const result = await apiService.getRoutes(src, dest, language);
    setRoutesData(result);
    if (result.weather) {
      setWeather(result.weather);
    } else {
      const wData = await apiService.getWeather(src.lat, src.lng);
      setWeather(wData);
    }

    setLoading(false);
  };

  return (
    <div className="app-container">
      {/* 1. Header Navigation */}
      <Header
        language={language}
        setLanguage={setLanguage}
        onOpenSOS={() => setIsSOSOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenArchitecture={() => setIsArchOpen(true)}
        demoMode={demoMode}
        setDemoMode={setDemoMode}
      />

      {/* 2. Main Dashboard Layout */}
      <div className="main-content">
        {/* Left Sidebar Control Panel */}
        <div className="sidebar-panel">
          {/* Real-Time Safety Alert Ticker */}
          <SafetyAlerts alerts={alerts} language={language} />

          {/* Route Inputs & Demo Presets */}
          <RouteSearch
            language={language}
            onSearch={handleSearch}
            loading={loading}
          />

          {/* Weather & Flood Safety Intelligence Card */}
          <WeatherCard weather={weather} language={language} />

          {/* AI Recommended Safest Route & Comparison Grid */}
          <RouteComparison
            routes={routesData?.routes}
            recommendation={routesData?.recommendation}
            language={language}
          />

          {/* Crowdsourced Hazard Report Trigger */}
          <button
            onClick={() => setIsReportOpen(true)}
            className="btn-secondary"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              padding: '10px',
              marginTop: '4px',
              fontSize: '0.82rem'
            }}
          >
            <AlertCircle size={16} color="#f59e0b" />
            <span>Report Road Hazard / Waterlogging</span>
          </button>
        </div>

        {/* Right Interactive Leaflet Map */}
        <MapView
          source={source}
          destination={destination}
          routes={routesData?.routes}
          recommendation={routesData?.recommendation}
          userLocation={userLocation}
        />
      </div>

      {/* 3. Interactive Modals */}
      <SOSModal
        isOpen={isSOSOpen}
        onClose={() => setIsSOSOpen(false)}
        language={language}
        userLocation={userLocation}
      />

      <PreferencesModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        language={language}
        setLanguage={setLanguage}
      />

      <SafetyReportModal
        isOpen={isReportOpen}
        onClose={() => setIsReportOpen(false)}
        userLocation={userLocation}
      />

      <ArchitectureView
        isOpen={isArchOpen}
        onClose={() => setIsArchOpen(false)}
      />
    </div>
  );
}
