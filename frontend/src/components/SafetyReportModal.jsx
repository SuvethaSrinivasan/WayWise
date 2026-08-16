import React, { useState } from 'react';
import { AlertCircle, X, Send } from 'lucide-react';
import { apiService } from '../services/api';

export default function SafetyReportModal({ isOpen, onClose, userLocation }) {
  const [hazardType, setHazardType] = useState('Flood/Waterlogging');
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState('High');
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const lat = userLocation ? userLocation.lat : 13.0827;
    const lng = userLocation ? userLocation.lng : 80.2707;
    await apiService.sendSafetyReport({
      hazard_type: hazardType,
      description,
      lat,
      lng,
      severity
    });
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      onClose();
    }, 1200);
  };

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '440px', padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertCircle size={20} color="#f59e0b" />
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.05rem', fontWeight: 700 }}>
              Report Road Hazard
            </h3>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>

        {submitted ? (
          <div style={{ background: 'rgba(16, 185, 129, 0.2)', border: '1px solid #10b981', color: '#34d399', padding: '16px', borderRadius: '10px', textAlign: 'center', fontSize: '0.85rem' }}>
            ✓ Safety report submitted! Thank you for contributing to community safety.
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>
                HAZARD TYPE
              </label>
              <select
                value={hazardType}
                onChange={(e) => setHazardType(e.target.value)}
                style={{ width: '100%', padding: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', borderRadius: '8px', color: 'white', fontSize: '0.82rem' }}
              >
                <option value="Flood/Waterlogging" style={{ background: '#1e293b' }}>Flood / Waterlogging Zone</option>
                <option value="Heavy Traffic" style={{ background: '#1e293b' }}>Heavy Traffic Gridlock</option>
                <option value="Road Hazard" style={{ background: '#1e293b' }}>Potholes / Unpaved Road</option>
                <option value="Tree Fallen" style={{ background: '#1e293b' }}>Fallen Tree / Debris</option>
                <option value="Storm Warning" style={{ background: '#1e293b' }}>Low Visibility / Storm</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>
                SEVERITY LEVEL
              </label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
                style={{ width: '100%', padding: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', borderRadius: '8px', color: 'white', fontSize: '0.82rem' }}
              >
                <option value="Low" style={{ background: '#1e293b' }}>Low (Caution needed)</option>
                <option value="Medium" style={{ background: '#1e293b' }}>Medium (Delays expected)</option>
                <option value="High" style={{ background: '#1e293b' }}>High (Impassable / Danger)</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>
                DESCRIPTION / NOTES
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Specify location details or landmark..."
                rows={3}
                style={{ width: '100%', padding: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', borderRadius: '8px', color: 'white', fontSize: '0.82rem', resize: 'none' }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
              <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
              <button type="submit" className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Send size={16} />
                <span>Submit Report</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
