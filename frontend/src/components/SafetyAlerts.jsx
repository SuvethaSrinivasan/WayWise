import React, { useState, useEffect } from 'react';
import { Bell, AlertOctagon, AlertTriangle, ShieldAlert } from 'lucide-react';
import { dictionary } from '../translations/dictionary';

export default function SafetyAlerts({ alerts, language }) {
  const t = dictionary[language] || dictionary.en;
  const alertList = alerts && alerts.alerts ? alerts.alerts : [];

  const [currentIndex, setCurrentIndex] = useState(0);

  // Auto rotate ticker every 5 seconds
  useEffect(() => {
    if (alertList.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % alertList.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [alertList.length]);

  if (alertList.length === 0) return null;

  const currentAlert = alertList[currentIndex];

  return (
    <div className="glass-panel" style={{ padding: '12px 16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Bell size={16} color="#ef4444" />
          <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '0.85rem', fontWeight: 700, color: '#f8fafc' }}>
            {t.safetyAlerts}
          </h4>
        </div>
        <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
          {currentIndex + 1} / {alertList.length}
        </span>
      </div>

      <div className="ticker-alert">
        <AlertOctagon size={16} color="#ef4444" style={{ flexShrink: 0 }} />
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, fontSize: '0.8rem', color: '#fca5a5' }}>
            {currentAlert.title}
          </div>
          <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
            📍 {currentAlert.location} • {currentAlert.timestamp}
          </div>
        </div>
      </div>
    </div>
  );
}
