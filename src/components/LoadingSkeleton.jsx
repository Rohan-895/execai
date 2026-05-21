import React from 'react';

const LoadingSkeleton = ({ rows = 3, className = "" }) => {
  return (
    <div className={`glass-card-static rounded-2xl p-6 animate-pulse ${className}`}>
      <div className="flex gap-4 items-center mb-6">
        <div className="skeleton w-12 h-12 rounded-full"></div>
        <div className="space-y-2">
          <div className="skeleton h-4 w-32 rounded"></div>
          <div className="skeleton h-3 w-24 rounded"></div>
        </div>
      </div>
      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, i) => (
          <div 
            key={i} 
            className="skeleton h-4 rounded w-full"
            style={{ opacity: 1 - (i * 0.15) }}
          ></div>
        ))}
      </div>
    </div>
  );
};

export default LoadingSkeleton;
