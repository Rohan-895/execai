import React, { useState, useEffect } from 'react';
import { Zap } from 'lucide-react';

const steps = [
  '⚡ Scanning data streams...',
  '⚡ Correlating anomalies...',
  '⚡ Running predictive models...',
  '⚡ Synthesizing recommendations...',
  '✅ Analysis complete',
];

export default function ThinkingState() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timers = steps.map((_, i) =>
      setTimeout(() => setStep(i), i * 800)
    );
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div
      className="card"
      style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 16 }}
    >
      <div style={{ position: 'relative', flexShrink: 0, width: 36, height: 36 }}>
        <div style={{
          position: 'absolute', inset: 0, borderRadius: '50%',
          border: '2px solid transparent', borderTopColor: 'var(--accent)',
          animation: 'spin 1s linear infinite',
        }} />
        <div style={{
          position: 'absolute', inset: 6, borderRadius: '50%',
          background: 'rgba(99,102,241,0.15)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Zap className="w-3 h-3" style={{ color: 'var(--accent)' }} />
        </div>
      </div>
      <p style={{ fontSize: 13, color: '#94A3B8', fontFamily: 'Inter' }}>
        {steps[step]}
      </p>
    </div>
  );
}
