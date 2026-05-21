import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

function animateCount(el, target, duration = 1200) {
  if (!el) return;
  const isFloat = target % 1 !== 0;
  const start = performance.now();
  function step(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 3);
    const val = target * ease;
    el.textContent = isFloat ? val.toFixed(1) : Math.round(val).toLocaleString();
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

export default function KPICard({ title, rawValue, displayValue, change, icon: Icon, iconColor, delay = 0 }) {
  const numRef = useRef(null);
  const isPositive = parseFloat(change) >= 0;

  useEffect(() => {
    const timer = setTimeout(() => {
      if (rawValue != null) animateCount(numRef.current, rawValue);
    }, delay * 120);
    return () => clearTimeout(timer);
  }, [rawValue, delay]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: delay * 0.08 }}
      className="card"
      style={{ padding: 24 }}
    >
      {/* Header row */}
      <div className="flex items-center justify-between mb-4">
        <span className="section-label">{title}</span>
        {Icon && (
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center"
            style={{ background: `${iconColor}18` }}
          >
            <Icon className="w-4 h-4" style={{ color: iconColor }} />
          </div>
        )}
      </div>

      {/* Value */}
      <p
        ref={numRef}
        className="font-bold"
        style={{ fontSize: 36, lineHeight: 1, letterSpacing: '-0.02em', color: 'var(--text-primary)' }}
      >
        {displayValue}
      </p>

      {/* Trend */}
      <div className="flex items-center gap-2 mt-3">
        <span className={isPositive ? 'badge-up' : 'badge-down'}>
          {isPositive ? '▲' : '▼'} {Math.abs(parseFloat(change))}%
        </span>
        <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>vs last month</span>
      </div>
    </motion.div>
  );
}
