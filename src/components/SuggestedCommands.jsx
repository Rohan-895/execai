import React from 'react';
import { motion } from 'framer-motion';

export default function SuggestedCommands({ commands, onSelect }) {
  return (
    <div>
      <p style={{ fontSize: 11, color: '#64748B', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>
        Suggestions
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {commands.map((cmd, i) => (
          <motion.button
            key={cmd}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            onClick={() => onSelect(cmd)}
            style={{
              background: '#1A1D27',
              border: '1px solid #22263A',
              borderRadius: 8,
              padding: '7px 14px',
              fontSize: 13,
              color: '#94A3B8',
              cursor: 'pointer',
              fontFamily: 'Inter, sans-serif',
              transition: 'all 0.15s',
              minHeight: 36,
            }}
            onMouseEnter={e => {
              e.currentTarget.style.borderColor = 'var(--accent)';
              e.currentTarget.style.color = '#F8FAFC';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.borderColor = '#22263A';
              e.currentTarget.style.color = '#94A3B8';
            }}
          >
            {cmd}
          </motion.button>
        ))}
      </div>
    </div>
  );
}
