import React, { useState, useEffect } from 'react';
import { AlertTriangle, X, Radio, Phone, UserPlus, CheckCircle2, MapPin, ShieldAlert } from 'lucide-react';
import { apiService } from '../services/api';
import { dictionary } from '../translations/dictionary';

export default function SOSModal({ isOpen, onClose, language, userLocation }) {
  const t = dictionary[language] || dictionary.en;

  const [contacts, setContacts] = useState([]);
  const [newContactName, setNewContactName] = useState('');
  const [newContactPhone, setNewContactPhone] = useState('');
  const [dispatchStatus, setDispatchStatus] = useState(null);
  const [countdown, setCountdown] = useState(null);

  useEffect(() => {
    if (isOpen) {
      loadContacts();
    }
  }, [isOpen]);

  const loadContacts = async () => {
    const data = await apiService.getContacts();
    setContacts(data);
  };

  const handleAddContact = async (e) => {
    e.preventDefault();
    if (!newContactName || !newContactPhone) return;
    const added = await apiService.addContact({ name: newContactName, phone: newContactPhone, relationship: 'Family' });
    setContacts([...contacts, added]);
    setNewContactName('');
    setNewContactPhone('');
  };

  const handleTriggerSOS = () => {
    setCountdown(3);
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          executeDispatch();
          return null;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const executeDispatch = async () => {
    const lat = userLocation ? userLocation.lat : 13.0827;
    const lng = userLocation ? userLocation.lng : 80.2707;
    const result = await apiService.triggerSOS(lat, lng, "EMERGENCY: WayWise SafeRoute User requires assistance!");
    setDispatchStatus(result);
  };

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        background: 'rgba(0, 0, 0, 0.8)',
        backdropFilter: 'blur(10px)',
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px'
      }}
    >
      <div
        className="glass-panel"
        style={{
          width: '100%',
          maxWidth: '520px',
          padding: '24px',
          background: 'linear-gradient(135deg, rgba(30, 20, 25, 0.95) 0%, rgba(15, 23, 42, 0.98) 100%)',
          border: '1px solid rgba(239, 68, 68, 0.5)',
          boxShadow: '0 0 40px rgba(239, 68, 68, 0.3)',
          maxHeight: '90vh',
          overflowY: 'auto'
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid rgba(239, 68, 68, 0.3)', paddingBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <AlertTriangle size={24} color="#ef4444" />
            <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.2rem', fontWeight: 800, color: '#fca5a5' }}>
              {t.emergencySOS}
            </h2>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>

        {/* SOS Active Dispatch Output */}
        {dispatchStatus ? (
          <div style={{ background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.4)', borderRadius: '12px', padding: '16px', marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#34d399', fontWeight: 700, fontSize: '1rem', marginBottom: '8px' }}>
              <CheckCircle2 size={20} />
              <span>{t.sosDispatchedTitle}</span>
            </div>
            <p style={{ fontSize: '0.82rem', color: '#e2e8f0', marginBottom: '10px' }}>
              {dispatchStatus.message}
            </p>
            <div style={{ background: 'rgba(0,0,0,0.3)', padding: '10px', borderRadius: '8px', fontSize: '0.78rem', color: '#cbd5e1', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <div>🆔 <b>Alert ID:</b> {dispatchStatus.alert_id}</div>
              <div>🕒 <b>Timestamp:</b> {dispatchStatus.timestamp}</div>
              <div>📍 <b>{t.liveCoordinates}:</b> {dispatchStatus.location.lat.toFixed(5)}, {dispatchStatus.location.lng.toFixed(5)}</div>
              <div>📲 <b>Simulated SMS Sent:</b> {dispatchStatus.simulated_sms_sent} contacts</div>
              <div>🚨 <b>Status:</b> <span style={{ color: '#34d399', fontWeight: 700 }}>{dispatchStatus.emergency_status}</span></div>
            </div>
          </div>
        ) : (
          <p style={{ fontSize: '0.82rem', color: '#cbd5e1', marginBottom: '16px', lineHeight: 1.4 }}>
            {t.sosDescription}
          </p>
        )}

        {/* Countdown Overlay */}
        {countdown !== null && (
          <div style={{ background: 'rgba(239, 68, 68, 0.2)', padding: '16px', borderRadius: '12px', textAlign: 'center', margin: '12px 0', border: '1px solid #ef4444' }}>
            <Radio size={32} color="#ef4444" style={{ animation: 'pulse-sos 1s infinite' }} />
            <h3 style={{ color: '#ef4444', fontSize: '1.5rem', fontWeight: 800, margin: '8px 0' }}>
              DISPATCHING IN {countdown}...
            </h3>
          </div>
        )}

        {/* Trigger Button */}
        {!dispatchStatus && countdown === null && (
          <button
            onClick={handleTriggerSOS}
            className="btn-sos"
            style={{ width: '100%', padding: '14px', fontSize: '1rem', justifyContent: 'center', marginBottom: '20px' }}
          >
            <ShieldAlert size={22} />
            <span>{t.sendSOSNow}</span>
          </button>
        )}

        {/* Emergency Contacts Manager */}
        <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
          <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#f8fafc', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Phone size={16} color="#3b82f6" />
            <span>{t.emergencyContacts}</span>
          </h4>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px' }}>
            {contacts.map((c, idx) => (
              <div key={idx} style={{ background: 'rgba(255, 255, 255, 0.05)', padding: '8px 12px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem' }}>
                <div>
                  <b style={{ color: '#f8fafc' }}>{c.name}</b> <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>({c.relationship})</span>
                  <div style={{ fontSize: '0.72rem', color: '#60a5fa' }}>{c.phone}</div>
                </div>
                <span className="badge-safe" style={{ fontSize: '0.6rem' }}>ACTIVE</span>
              </div>
            ))}
          </div>

          {/* Add Contact Form */}
          <form onSubmit={handleAddContact} style={{ display: 'flex', gap: '8px' }}>
            <input
              type="text"
              placeholder="Name"
              value={newContactName}
              onChange={(e) => setNewContactName(e.target.value)}
              style={{ flex: 1, padding: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', borderRadius: '6px', color: 'white', fontSize: '0.78rem' }}
            />
            <input
              type="text"
              placeholder="Phone number"
              value={newContactPhone}
              onChange={(e) => setNewContactPhone(e.target.value)}
              style={{ flex: 1, padding: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', borderRadius: '6px', color: 'white', fontSize: '0.78rem' }}
            />
            <button type="submit" className="btn-secondary" style={{ padding: '8px 12px', fontSize: '0.78rem' }}>
              <UserPlus size={14} />
            </button>
          </form>
        </div>

        <div style={{ marginTop: '20px', textAlign: 'right' }}>
          <button onClick={onClose} className="btn-secondary">
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
}
