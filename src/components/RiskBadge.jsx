import React from 'react';

const RiskBadge = ({ level }) => {
  const normalizedLevel = level?.toLowerCase() || 'low';
  
  const styles = {
    high: 'bg-red-500/10 text-red-400 border-red-500/20 shadow-[0_0_10px_rgba(239,68,68,0.2)]',
    medium: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    low: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
  };

  const selectedStyle = styles[normalizedLevel] || styles.low;

  return (
    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono tracking-wider font-semibold border uppercase ${selectedStyle}`}>
      {level}
    </span>
  );
};

export default RiskBadge;
