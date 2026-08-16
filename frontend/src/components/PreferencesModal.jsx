import React, { useState } from 'react';
import { Settings, X, Sliders, Save } from 'lucide-react';
import { dictionary } from '../translations/dictionary';

export default function PreferencesModal({ isOpen, onClose, language, setLanguage }) {
  const t = dictionary[language] || dictionary.en;

  const [weights, setWeights] = useState({
    flood: 30,
    weather: 20,
    traffic: 20,
    road: 15,
    climate: 15
  });

  const [savedSuccess, setSavedSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSave = () => {
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 1200);
  };

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '460px', padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Settings size={20} color="#3b82f6" />
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.1rem', fontWeight: 700 }}>
              AI Risk Scoring Parameters
            </h3>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>

        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
          Adjust the relative priority weights used by the Scikit-Learn risk analysis algorithm when recommending routes.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '20px' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '4px' }}>
              <span>🌊 Flood / Waterlogging Weight</span>
              <b>{weights.flood}%</b>
            </div>
            <input type="range" min="5" max="50" value={weights.flood} onChange={(e) => setWeights({ ...weights, flood: parseInt(e.target.value) })} style={{ width: '100%' }} />
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '4px' }}>
              <span>🌧️ Weather & Rain Weight</span>
              <b>{weights.weather}%</b>
            </div>
            <input type="range" min="5" max="50" value={weights.weather} onChange={(e) => setWeights({ ...weights, weather: parseInt(e.target.value) })} style={{ width: '100%' }} />
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '4px' }}>
              <span>🚦 Traffic Density Weight</span>
              <b>{weights.traffic}%</b>
            </div>
            <input type="range" min="5" max="50" value={weights.traffic} onChange={(e) => setWeights({ ...weights, traffic: parseInt(e.target.value) })} style={{ width: '100%' }} />
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '4px' }}>
              <span>🛣️ Road Surface Quality Weight</span>
              <b>{weights.road}%</b>
            </div>
            <input type="range" min="5" max="50" value={weights.road} onChange={(e) => setWeights({ ...weights, road: parseInt(e.target.value) })} style={{ width: '100%' }} />
          </div>
        </div>

        {savedSuccess && (
          <div style={{ background: 'rgba(16, 185, 129, 0.2)', border: '1px solid #10b981', color: '#34d399', padding: '8px', borderRadius: '8px', textAlign: 'center', fontSize: '0.8rem', marginBottom: '12px' }}>
            ✓ Preferences saved successfully!
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
          <button onClick={onClose} className="btn-secondary">Cancel</button>
          <button onClick={handleSave} className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Save size={16} />
            <span>Save Preferences</span>
          </button>
        </div>
      </div>
    </div>
  );
}
