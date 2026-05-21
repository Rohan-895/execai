import React, { useState, useEffect } from 'react';
import { Copy, CheckCheck } from 'lucide-react';

export default function AIResponseCard({ response, timestamp }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(response).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const renderLine = (line, i) => {
    if (line.startsWith('## ')) return <h2 key={i} style={{ fontSize: 15, fontWeight: 600, color: '#F8FAFC', margin: '16px 0 8px' }}>{line.slice(3)}</h2>;
    if (line.startsWith('# '))  return <h1 key={i} style={{ fontSize: 17, fontWeight: 700, color: '#F8FAFC', margin: '0 0 12px' }}>{line.slice(2)}</h1>;
    if (line.startsWith('### ')) return <h3 key={i} style={{ fontSize: 14, fontWeight: 600, color: '#F8FAFC', margin: '12px 0 6px' }}>{line.slice(4)}</h3>;
    if (line.startsWith('- ')) return (
      <div key={i} style={{ display: 'flex', gap: 8, margin: '4px 0' }}>
        <span style={{ color: 'var(--accent)', flexShrink: 0, marginTop: 2 }}>▸</span>
        <span style={{ fontSize: 14, color: '#94A3B8', lineHeight: 1.6 }}
          dangerouslySetInnerHTML={{ __html: line.slice(2).replace(/\*\*(.*?)\*\*/g, '<strong style="color:#F8FAFC">$1</strong>') }}
        />
      </div>
    );
    if (line.trim() === '') return <div key={i} style={{ height: 6 }} />;
    return (
      <p key={i} style={{ fontSize: 14, color: '#94A3B8', lineHeight: 1.6, margin: '4px 0' }}
        dangerouslySetInnerHTML={{ __html: line.replace(/\*\*(.*?)\*\*/g, '<strong style="color:#F8FAFC">$1</strong>') }}
      />
    );
  };

  return (
    <div
      className="card"
      style={{ padding: 20, borderLeft: '2px solid var(--accent)' }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, paddingBottom: 12, borderBottom: '1px solid #22263A' }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          AI Response
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 11, color: '#64748B' }}>{timestamp}</span>
          <button
            onClick={handleCopy}
            style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: copied ? '#22C55E' : '#64748B', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'Inter', transition: 'color 0.15s' }}
          >
            {copied ? <CheckCheck className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      </div>
      <div>{response.split('\n').map(renderLine)}</div>
    </div>
  );
}
