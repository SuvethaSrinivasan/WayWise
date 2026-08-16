import React from 'react';
import { Cpu, X, Layers, Camera, Users, CloudRain, ShieldAlert, WifiOff } from 'lucide-react';

export default function ArchitectureView({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(10px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '640px', padding: '28px', maxHeight: '85vh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Cpu size={24} color="#38bdf8" />
            <div>
              <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.25rem', fontWeight: 800 }}>
                Future-Ready System Architecture
              </h2>
              <span style={{ fontSize: '0.72rem', color: '#38bdf8' }}>Hackathon Prototype to Smart-City Scale</span>
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>

        <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '20px', lineHeight: 1.4 }}>
          WayWise AI / SafeRoute AI is engineered with modular micro-services designed for seamless future extension into smart-city emergency infrastructures:
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
          {/* Module 1 */}
          <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', padding: '14px', borderRadius: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#38bdf8', fontWeight: 700, fontSize: '0.88rem', marginBottom: '6px' }}>
              <Camera size={18} />
              <span>Real-Time CV Hazard Sensing</span>
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.3 }}>
              Integration hooks for dashcam & smart CCTV computer vision models (YOLOv8) to auto-detect standing water and road obstacles.
            </p>
          </div>

          {/* Module 2 */}
          <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', padding: '14px', borderRadius: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#f59e0b', fontWeight: 700, fontSize: '0.88rem', marginBottom: '6px' }}>
              <Users size={18} />
              <span>Crowdsourced Hazard Fusion</span>
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.3 }}>
              Bayesian consensus filter aggregating live driver reports (waterlogging, fallen trees, traffic congestion) to dynamically adjust edge risk weights.
            </p>
          </div>

          {/* Module 3 */}
          <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', padding: '14px', borderRadius: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#10b981', fontWeight: 700, fontSize: '0.88rem', marginBottom: '6px' }}>
              <CloudRain size={18} />
              <span>Predictive Hydrological ML</span>
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.3 }}>
              Spatiotemporal Graph Neural Networks (GNNs) forecasting urban basin water accumulation 2 hours in advance of rainfall.
            </p>
          </div>

          {/* Module 4 */}
          <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', padding: '14px', borderRadius: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#a855f7', fontWeight: 700, fontSize: '0.88rem', marginBottom: '6px' }}>
              <WifiOff size={18} />
              <span>Offline PWA Navigation</span>
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.3 }}>
              Cached vector map tiles (Protobuf) & web-assembly Scikit-Learn risk inference engine operating without cellular connectivity.
            </p>
          </div>
        </div>

        <div style={{ marginTop: '20px', background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.3)', padding: '12px', borderRadius: '10px', fontSize: '0.78rem', color: '#93c5fd' }}>
          🏛️ <b>Government & Smart City Integration:</b> REST & MQTT webhooks for automated dispatching to National Disaster Response Forces (NDRF) & City Emergency Control Centers (112 API).
        </div>

        <div style={{ marginTop: '20px', textAlign: 'right' }}>
          <button onClick={onClose} className="btn-primary">Close Blueprint</button>
        </div>
      </div>
    </div>
  );
}
