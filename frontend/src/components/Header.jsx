import React from 'react';
import { Shield, AlertTriangle, Languages, Settings, Cpu, ToggleLeft, ToggleRight } from 'lucide-react';
import { dictionary } from '../translations/dictionary';

export default function Header({ language, setLanguage, onOpenSOS, onOpenSettings, onOpenArchitecture, demoMode, setDemoMode }) {
  const t = dictionary[language] || dictionary.en;

  return (
    <header className="glass-nav" style={{ padding: '12px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', zIndex: 100 }}>
      {/* Brand & Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
        <div style={{
          width: '44px',
          height: '44px',
          borderRadius: '12px',
          background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 0 15px rgba(16, 185, 129, 0.4)'
        }}>
          <Shield size={26} color="#ffffff" />
        </div>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.4rem', fontWeight: 800, color: '#f8fafc', letterSpacing: '-0.5px' }}>
              {t.title}
            </h1>
            <span style={{ fontSize: '0.7rem', padding: '2px 8px', borderRadius: '6px', background: 'rgba(59, 130, 246, 0.2)', color: '#60a5fa', border: '1px solid rgba(59, 130, 246, 0.3)', fontWeight: 600 }}>
              v1.0 ML
            </span>
          </div>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 400 }}>
            {t.tagline}
          </p>
        </div>
      </div>

      {/* Actions & Language Selector */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {/* Demo Mode Toggle */}
        <button
          onClick={() => setDemoMode(!demoMode)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            background: demoMode ? 'rgba(16, 185, 129, 0.15)' : 'rgba(255, 255, 255, 0.05)',
            border: demoMode ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid var(--border-color)',
            color: demoMode ? '#34d399' : 'var(--text-muted)',
            padding: '6px 12px',
            borderRadius: '10px',
            cursor: 'pointer',
            fontSize: '0.8rem',
            fontWeight: 600
          }}
          title="Toggle Demo Mode with Pre-configured Scenarios"
        >
          {demoMode ? <ToggleRight size={18} color="#34d399" /> : <ToggleLeft size={18} />}
          <span>{t.demoMode}</span>
        </button>

        {/* Future Architecture Modal Button */}
        <button
          onClick={onOpenArchitecture}
          className="btn-secondary"
          style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem' }}
          title="View Future-Ready Architecture Blueprint"
        >
          <Cpu size={16} color="#38bdf8" />
          <span>{t.futureTech}</span>
        </button>

        {/* Language Selector */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(255, 255, 255, 0.05)', padding: '4px 10px', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
          <Languages size={16} color="#94a3b8" />
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            style={{
              background: 'transparent',
              color: 'var(--text-main)',
              border: 'none',
              fontSize: '0.82rem',
              fontWeight: 600,
              cursor: 'pointer',
              outline: 'none'
            }}
          >
            <option value="en" style={{ background: '#1e293b' }}>English</option>
            <option value="ta" style={{ background: '#1e293b' }}>தமிழ் (Tamil)</option>
            <option value="hi" style={{ background: '#1e293b' }}>हिंदी (Hindi)</option>
          </select>
        </div>

        {/* Settings Button */}
        <button
          onClick={onOpenSettings}
          className="btn-secondary"
          style={{ padding: '8px 10px' }}
          title="Preferences & Safety Weights"
        >
          <Settings size={18} />
        </button>

        {/* Prominent SOS Button */}
        <button
          onClick={onOpenSOS}
          className="btn-sos"
        >
          <AlertTriangle size={18} />
          <span>{t.sosTrigger}</span>
        </button>
      </div>
    </header>
  );
}
