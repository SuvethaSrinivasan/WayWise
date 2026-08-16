import React, { useState } from 'react';
import { MapPin, Navigation, Compass, Search, Sparkles } from 'lucide-react';
import { dictionary } from '../translations/dictionary';

// Pre-configured Demo Scenarios for instant hackathon evaluation
const DEMO_PRESETS = [
  {
    name: "Chennai (Flood Warning)",
    source: { lat: 13.0827, lng: 80.2707, name: "Chennai Central Railway Station" },
    destination: { lat: 12.9815, lng: 80.2180, name: "Velachery Junction (Lowland)" }
  },
  {
    name: "Mumbai (Monsoon Bypass)",
    source: { lat: 19.0760, lng: 72.8777, name: "Bandra Kurla Complex (BKC)" },
    destination: { lat: 19.1176, lng: 72.8481, name: "Andheri East Highway" }
  },
  {
    name: "Bengaluru (Traffic & Rain)",
    source: { lat: 12.9716, lng: 77.5946, name: "MG Road Metro" },
    destination: { lat: 12.9352, lng: 77.6245, name: "Koramangala 5th Block" }
  },
  {
    name: "Delhi (Smog & Weather)",
    source: { lat: 28.6139, lng: 77.2090, name: "Connaught Place" },
    destination: { lat: 28.5355, lng: 77.3910, name: "Noida Sector 62" }
  }
];

export default function RouteSearch({ language, onSearch, loading }) {
  const t = dictionary[language] || dictionary.en;

  const [srcText, setSrcText] = useState("Chennai Central Station");
  const [srcCoords, setSrcCoords] = useState({ lat: 13.0827, lng: 80.2707 });
  
  const [destText, setDestText] = useState("Velachery Main Junction");
  const [destCoords, setDestCoords] = useState({ lat: 12.9815, lng: 80.2180 });

  const [gpsLoading, setGpsLoading] = useState(false);

  // Handle GPS location lookup
  const handleUseGPS = () => {
    if ("geolocation" in navigator) {
      setGpsLoading(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          setSrcCoords({ lat, lng });
          setSrcText(`GPS Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`);
          setGpsLoading(false);
        },
        (error) => {
          console.warn("GPS error:", error);
          alert("Unable to fetch exact GPS location. Defaulting to current demo pin.");
          setGpsLoading(false);
        }
      );
    } else {
      alert("Geolocation is not supported by your browser.");
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch(
      { lat: srcCoords.lat, lng: srcCoords.lng, name: srcText },
      { lat: destCoords.lat, lng: destCoords.lng, name: destText }
    );
  };

  const handleSelectPreset = (preset) => {
    setSrcText(preset.source.name);
    setSrcCoords({ lat: preset.source.lat, lng: preset.source.lng });
    setDestText(preset.destination.name);
    setDestCoords({ lat: preset.destination.lat, lng: preset.destination.lng });

    onSearch(
      { lat: preset.source.lat, lng: preset.source.lng, name: preset.source.name },
      { lat: preset.destination.lat, lng: preset.destination.lng, name: preset.destination.name }
    );
  };

  return (
    <div className="glass-panel" style={{ padding: '18px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
        <Navigation size={20} color="#10b981" />
        <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.05rem', fontWeight: 700 }}>
          Route Planner
        </h3>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {/* Source Input */}
        <div>
          <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, display: 'block', marginBottom: '4px' }}>
            START LOCATION (SOURCE)
          </label>
          <div style={{ position: 'relative' }}>
            <MapPin size={16} color="#10b981" style={{ position: 'absolute', left: '12px', top: '12px' }} />
            <input
              type="text"
              value={srcText}
              onChange={(e) => setSrcText(e.target.value)}
              placeholder={t.sourcePlaceholder}
              style={{
                width: '100%',
                padding: '10px 12px 10px 36px',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid var(--border-color)',
                borderRadius: '10px',
                color: 'white',
                fontSize: '0.85rem',
                outline: 'none'
              }}
            />
          </div>
        </div>

        {/* GPS Button */}
        <button
          type="button"
          onClick={handleUseGPS}
          disabled={gpsLoading}
          style={{
            background: 'rgba(59, 130, 246, 0.12)',
            border: '1px solid rgba(59, 130, 246, 0.3)',
            color: '#60a5fa',
            borderRadius: '8px',
            padding: '6px 12px',
            fontSize: '0.78rem',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            alignSelf: 'flex-start'
          }}
        >
          <Compass size={14} />
          <span>{gpsLoading ? 'Locating...' : t.currentLocation}</span>
        </button>

        {/* Destination Input */}
        <div>
          <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, display: 'block', marginBottom: '4px' }}>
            DESTINATION
          </label>
          <div style={{ position: 'relative' }}>
            <MapPin size={16} color="#ef4444" style={{ position: 'absolute', left: '12px', top: '12px' }} />
            <input
              type="text"
              value={destText}
              onChange={(e) => setDestText(e.target.value)}
              placeholder={t.destPlaceholder}
              style={{
                width: '100%',
                padding: '10px 12px 10px 36px',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid var(--border-color)',
                borderRadius: '10px',
                color: 'white',
                fontSize: '0.85rem',
                outline: 'none'
              }}
            />
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="btn-primary"
          style={{
            marginTop: '6px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            padding: '12px'
          }}
        >
          {loading ? (
            <span>Analyzing Route Safety...</span>
          ) : (
            <>
              <Sparkles size={18} />
              <span>{t.findSafestRoute}</span>
            </>
          )}
        </button>
      </form>

      {/* Preset Demo Buttons */}
      <div style={{ marginTop: '16px', borderTop: '1px solid var(--border-color)', paddingTop: '12px' }}>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '8px' }}>
          {t.demoLocations}
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {DEMO_PRESETS.map((p, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSelectPreset(p)}
              style={{
                background: 'rgba(255, 255, 255, 0.06)',
                border: '1px solid var(--border-color)',
                color: '#cbd5e1',
                borderRadius: '6px',
                padding: '4px 10px',
                fontSize: '0.72rem',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
