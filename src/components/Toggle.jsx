import React from 'react';

const Toggle = ({ enabled, onChange, label, subtitle }) => {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '16px',
      background: 'rgba(255,255,255,0.03)',
      borderRadius: '10px',
      border: '1px solid rgba(255,255,255,0.06)'
    }}>
      <div>
        <p style={{ 
          color: '#F1F5F9', 
          fontSize: '14px',
          fontWeight: 500,
          margin: 0 
        }}>
          {label}
        </p>
        {subtitle && (
          <p style={{ 
            color: '#64748B', 
            fontSize: '12px',
            margin: '2px 0 0' 
          }}>
            {subtitle}
          </p>
        )}
      </div>

      {/* Toggle switch */}
      <button
        onClick={() => onChange(!enabled)}
        style={{
          width: '48px',
          height: '26px',
          borderRadius: '13px',
          background: enabled 
            ? '#6366F1' 
            : 'rgba(255,255,255,0.1)',
          border: 'none',
          cursor: 'pointer',
          position: 'relative',
          transition: 'background 200ms ease',
          flexShrink: 0
        }}
      >
        <div style={{
          width: '20px',
          height: '20px',
          borderRadius: '50%',
          background: 'white',
          position: 'absolute',
          top: '3px',
          left: enabled ? '25px' : '3px',
          transition: 'left 200ms ease',
          boxShadow: '0 1px 3px rgba(0,0,0,0.3)'
        }} />
      </button>
    </div>
  );
};

export default Toggle;
