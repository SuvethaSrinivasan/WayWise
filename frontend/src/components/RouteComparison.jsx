import React from 'react';
import { ShieldCheck, AlertCircle, Clock, MapPin, Gauge, Info } from 'lucide-react';
import { dictionary } from '../translations/dictionary';

export default function RouteComparison({ routes, recommendation, language }) {
  const t = dictionary[language] || dictionary.en;

  if (!routes || routes.length === 0) return null;

  const recIndex = recommendation ? recommendation.recommended_index : 0;
  const safestRoute = routes[recIndex] || routes[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* 1. Recommended Safest Route Banner */}
      <div
        className="glass-panel"
        style={{
          padding: '16px',
          background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(5, 150, 105, 0.25) 100%)',
          border: '1px solid rgba(16, 185, 129, 0.4)',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
          <ShieldCheck size={26} color="#34d399" />
          <div>
            <span className="badge-safe" style={{ fontSize: '0.7rem' }}>AI CHOICE</span>
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.1rem', fontWeight: 700, color: '#ecfdf5' }}>
              {t.recommendedRoute}
            </h3>
          </div>
        </div>

        <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#34d399', margin: '4px 0 8px 0' }}>
          {safestRoute.name}
        </h4>

        {/* Explainable Rationale */}
        <div style={{ background: 'rgba(0, 0, 0, 0.25)', padding: '10px 12px', borderRadius: '10px', borderLeft: '3px solid #10b981' }}>
          <p style={{ fontSize: '0.82rem', color: '#e2e8f0', lineHeight: 1.4 }}>
            💡 <b>Why selected:</b> {recommendation ? recommendation.reason : 'Selected for lowest risk profile across weather, flooding, and road parameters.'}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '16px', marginTop: '12px', fontSize: '0.82rem', color: '#cbd5e1' }}>
          <div><b>Distance:</b> {safestRoute.distance_km} km</div>
          <div><b>Est Time:</b> {safestRoute.duration_min} mins</div>
          <div><b>Risk Score:</b> <span style={{ color: '#34d399', fontWeight: 700 }}>{safestRoute.risk?.risk_score}/100</span></div>
        </div>
      </div>

      {/* 2. Route Comparison Cards */}
      <div className="glass-panel" style={{ padding: '16px' }}>
        <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '0.95rem', fontWeight: 700, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Gauge size={18} color="#38bdf8" />
          <span>{t.routeComparison}</span>
        </h4>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {routes.map((r, idx) => {
            const isSafest = idx === recIndex;
            const risk = r.risk || {};
            const breakdown = risk.breakdown || {};
            const badgeClass = risk.risk_level === 'Low' ? 'badge-safe' : risk.risk_level === 'Medium' ? 'badge-medium' : 'badge-danger';

            return (
              <div
                key={idx}
                style={{
                  padding: '12px',
                  borderRadius: '12px',
                  background: isSafest ? 'rgba(16, 185, 129, 0.08)' : 'rgba(255, 255, 255, 0.03)',
                  border: isSafest ? '1px solid rgba(16, 185, 129, 0.4)' : '1px solid var(--border-color)',
                  transition: 'all 0.2s'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.9rem', color: isSafest ? '#34d399' : '#f8fafc' }}>
                      {r.name}
                    </span>
                    {isSafest && <span className="badge-safe" style={{ fontSize: '0.65rem' }}>SAFEST</span>}
                  </div>
                  <span className={badgeClass}>
                    {risk.risk_level_translated || `${risk.risk_level} Risk`}
                  </span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
                  <div>📏 {t.distance}: <b style={{ color: '#f8fafc' }}>{r.distance_km} km</b></div>
                  <div>⏱️ {t.estTime}: <b style={{ color: '#f8fafc' }}>{r.duration_min} min</b></div>
                  <div>🛡️ {t.riskScore}: <b style={{ color: risk.color }}>{risk.risk_score}/100</b></div>
                </div>

                {/* Sub-factor Risk Breakdown */}
                <div style={{ background: 'rgba(0,0,0,0.2)', padding: '8px', borderRadius: '8px', fontSize: '0.72rem', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px' }}>
                  <div>🌊 Flood: <b style={{ color: breakdown.flood_risk > 50 ? '#ef4444' : '#10b981' }}>{breakdown.flood_risk}%</b></div>
                  <div>🚦 Traffic: <b style={{ color: breakdown.traffic_risk > 50 ? '#ef4444' : '#10b981' }}>{breakdown.traffic_risk}%</b></div>
                  <div>🛣️ Road: <b style={{ color: breakdown.road_condition_risk > 50 ? '#ef4444' : '#10b981' }}>{breakdown.road_condition_risk}%</b></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
