import React from 'react';
import { CloudRain, Thermometer, Wind, Droplets, AlertTriangle } from 'lucide-react';
import { dictionary } from '../translations/dictionary';

export default function WeatherCard({ weather, language }) {
  const t = dictionary[language] || dictionary.en;

  if (!weather) return null;

  const floodRisk = weather.flood_risk_score || 0;
  const floodLevelClass = floodRisk > 60 ? 'badge-danger' : floodRisk > 30 ? 'badge-medium' : 'badge-safe';

  return (
    <div className="glass-panel" style={{ padding: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CloudRain size={20} color="#38bdf8" />
          <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '0.95rem', fontWeight: 700 }}>
            {t.weatherSafety}
          </h4>
        </div>
        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
          {weather.source}
        </span>
      </div>

      {/* Main Weather Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
        <div style={{ background: 'rgba(255, 255, 255, 0.04)', padding: '10px', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Thermometer size={20} color="#f59e0b" />
          <div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Temperature</div>
            <div style={{ fontSize: '1rem', fontWeight: 700 }}>{weather.temp_c}°C</div>
          </div>
        </div>

        <div style={{ background: 'rgba(255, 255, 255, 0.04)', padding: '10px', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Droplets size={20} color="#3b82f6" />
          <div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Rain Intensity</div>
            <div style={{ fontSize: '1rem', fontWeight: 700 }}>{weather.rainfall_mm_h} <span style={{ fontSize: '0.7rem' }}>mm/h</span></div>
          </div>
        </div>
      </div>

      {/* Flood Risk Gauge */}
      <div style={{ marginBottom: '12px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '4px' }}>
          <span>{t.floodRisk} Assessment:</span>
          <span className={floodLevelClass} style={{ fontSize: '0.65rem' }}>
            {floodRisk > 60 ? t.highRisk : floodRisk > 30 ? t.mediumRisk : t.lowRisk} ({floodRisk}%)
          </span>
        </div>
        <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', overflow: 'hidden' }}>
          <div
            style={{
              width: `${floodRisk}%`,
              height: '100%',
              background: floodRisk > 60 ? 'linear-gradient(90deg, #f59e0b, #ef4444)' : floodRisk > 30 ? '#f59e0b' : '#10b981',
              borderRadius: '4px',
              transition: 'width 0.5s ease'
            }}
          />
        </div>
      </div>

      {/* Weather Warnings */}
      {weather.warnings && weather.warnings.length > 0 && (
        <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '8px 12px', borderRadius: '8px', fontSize: '0.75rem', color: '#fca5a5' }}>
          {weather.warnings.map((w, idx) => (
            <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <AlertTriangle size={14} color="#ef4444" />
              <span>{w}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
