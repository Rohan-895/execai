import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, BarChart2, Shield, Download, RotateCcw, CheckCircle2, Loader2 } from 'lucide-react';
import html2pdf from 'html2pdf.js';

const triggerCards = [
  {
    id: 'financial', title: 'Q3 Financial Analysis',
    desc: 'Revenue breakdown, cost analysis, and forward projections.',
    icon: BarChart2, iconColor: 'var(--accent)',
  },
  {
    id: 'security', title: 'Global Threat Vector',
    desc: 'Security posture assessment and breach risk analysis.',
    icon: Shield, iconColor: '#EF4444',
  },
  {
    id: 'market', title: 'Market Positioning',
    desc: 'Competitive landscape and strategic opportunity mapping.',
    icon: FileText, iconColor: '#22C55E',
  },
];

const sampleReport = `# Executive Summary: Global Threat Vector

## Overview
Recent analysis indicates a 34% increase in sophisticated cyber intrusion attempts across sector 7G. The quantum encryption shields have held, but sustained pressure suggests coordinated efforts by unknown actors.

## Key Findings
- **Vulnerability**: Legacy API endpoints in legacy databases.
- **Impact**: Potential data exfiltration of Q3 financial records.
- **Action**: Immediate deployment of neural net counter-measures.

## Strategic Recommendations
Deploy Alpha team to reinforce the Gateway API. Initiate rolling restarts of the Global DB to apply emergency patches. Maintain DEFCON 3 readiness until further notice.`.trim();

function TypewriterText({ text }) {
  const [displayed, setDisplayed] = React.useState('');
  React.useEffect(() => {
    let i = 0;
    setDisplayed('');
    const iv = setInterval(() => {
      setDisplayed(text.slice(0, i));
      i++;
      if (i > text.length) clearInterval(iv);
    }, 8);
    return () => clearInterval(iv);
  }, [text]);

  return (
    <div style={{ fontFamily: 'Inter, sans-serif', fontSize: 14, lineHeight: 1.7 }}>
      {displayed.split('\n').map((line, i) => {
        if (line.startsWith('# '))  return <h1 key={i} style={{ fontSize: 20, fontWeight: 700, color: '#F8FAFC', margin: '0 0 12px' }}>{line.slice(2)}</h1>;
        if (line.startsWith('## ')) return <h2 key={i} style={{ fontSize: 16, fontWeight: 600, color: '#F8FAFC', margin: '20px 0 8px' }}>{line.slice(3)}</h2>;
        if (line.startsWith('- '))  return <li key={i} style={{ color: '#94A3B8', margin: '4px 0 4px 16px' }}>{line.slice(2)}</li>;
        if (line.trim() === '')     return <div key={i} style={{ height: 8 }} />;
        return <p key={i} style={{ color: '#94A3B8', margin: '4px 0' }}>{line}</p>;
      })}
      <span style={{ display: 'inline-block', width: 2, height: 14, background: 'var(--accent)', animation: 'pulse 1s infinite', marginLeft: 2 }} />
    </div>
  );
}

export default function Reports() {
  const [status, setStatus] = useState('idle');
  const [activeCard, setActiveCard] = useState(null);
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);
  const pdfRef = useRef(null);

  const handleGenerate = (card) => {
    setActiveCard(card);
    setStatus('thinking');
    setExportSuccess(false);
    setTimeout(() => setStatus('done'), 3500);
  };

  const handlePdfExport = async () => {
    if (!activeCard || isExporting) return;
    setIsExporting(true);
    
    try {
      const element = pdfRef.current;
      const dateStr = new Date().toISOString().split('T')[0];
      const filenameTitle = activeCard.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const filename = `report-${filenameTitle}-${dateStr}.pdf`;

      const opt = {
        margin: [20, 20, 30, 20],
        filename: filename,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, letterRendering: true },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
      };

      await html2pdf().from(element).set(opt).save();
      
      setExportSuccess(true);
      setTimeout(() => setExportSuccess(false), 3000);
    } catch (error) {
      console.error('PDF generation failed', error);
      // Fallback or Toast error here
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div>
        <h2 style={{ fontSize: 18, fontWeight: 700, color: '#F8FAFC', marginBottom: 6 }}>Intelligence Reports</h2>
        <p style={{ fontSize: 14, color: '#64748B' }}>Generate AI-synthesized briefings on critical operations.</p>
      </div>

      <AnimatePresence mode="wait">
        {status === 'idle' && (
          <motion.div
            key="grid"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24 }}
          >
            {triggerCards.map((card, i) => (
              <motion.div
                key={card.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                className="card"
                style={{ padding: 24, cursor: 'pointer', transition: 'border-color 0.15s' }}
                onClick={() => handleGenerate(card)}
                onMouseEnter={e => e.currentTarget.style.borderColor = card.iconColor}
                onMouseLeave={e => e.currentTarget.style.borderColor = '#22263A'}
              >
                <div
                  style={{
                    width: 44, height: 44, borderRadius: 10,
                    background: `${card.iconColor}15`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    marginBottom: 16,
                  }}
                >
                  <card.icon className="w-5 h-5" style={{ color: card.iconColor }} />
                </div>
                <h3 style={{ fontSize: 15, fontWeight: 600, color: '#F8FAFC', marginBottom: 8 }}>{card.title}</h3>
                <p style={{ fontSize: 13, color: '#64748B', lineHeight: 1.6, marginBottom: 20 }}>{card.desc}</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: card.iconColor, fontWeight: 500 }}>
                  Initiate Sequence →
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}

        {status === 'thinking' && (
          <motion.div
            key="thinking"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 320, gap: 20 }}
          >
            <div style={{ position: 'relative', width: 80, height: 80 }}>
              <div style={{
                position: 'absolute', inset: 0, borderRadius: '50%',
                border: '2px solid transparent', borderTopColor: 'var(--accent)',
                animation: 'spin 1s linear infinite',
              }} />
              <div style={{
                position: 'absolute', inset: 8, borderRadius: '50%',
                border: '2px solid transparent', borderRightColor: '#22C55E',
                animation: 'spin 1.5s linear infinite reverse',
              }} />
              <div style={{
                position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {activeCard && <activeCard.icon className="w-6 h-6" style={{ color: activeCard.iconColor }} />}
              </div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <p style={{ fontSize: 16, fontWeight: 600, color: '#F8FAFC', marginBottom: 6 }}>Synthesizing Intelligence</p>
              <p style={{ fontSize: 13, color: '#64748B' }}>Parsing global data streams...</p>
            </div>
          </motion.div>
        )}

        {status === 'done' && (
          <motion.div
            key="report"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="card"
            style={{ padding: 24 }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, paddingBottom: 20, borderBottom: '1px solid var(--border)' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                  <CheckCircle2 className="w-4 h-4" style={{ color: '#22C55E' }} />
                  <span style={{ fontSize: 12, color: '#22C55E', fontWeight: 500 }}>Report generated successfully</span>
                </div>
                <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)' }}>{activeCard?.title}</h2>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button onClick={() => setStatus('idle')} className="btn-ghost" style={{ gap: 6 }}>
                  <RotateCcw className="w-4 h-4" /> New Report
                </button>
                <button 
                  onClick={handlePdfExport}
                  disabled={isExporting}
                  className="btn-primary" 
                  style={{ 
                    gap: 6, 
                    position: 'relative', 
                    overflow: 'hidden',
                    background: exportSuccess ? '#22C55E' : 'var(--accent)',
                    opacity: isExporting ? 0.7 : 1,
                    cursor: isExporting ? 'not-allowed' : 'pointer',
                    boxShadow: '0 4px 15px rgba(79, 70, 229, 0.3)',
                    transition: 'all 0.3s ease'
                  }}
                >
                  {isExporting ? (
                    <><Loader2 className="w-4 h-4" style={{ animation: 'spin 1s linear infinite' }} /> Generating...</>
                  ) : exportSuccess ? (
                    <><CheckCircle2 className="w-4 h-4" /> Downloaded</>
                  ) : (
                    <><Download className="w-4 h-4" /> Download PDF</>
                  )}
                </button>
              </div>
            </div>
            <TypewriterText text={sampleReport} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Hidden PDF Template ── */}
      <div style={{ position: 'absolute', left: '-9999px', top: '-9999px', width: '800px' }}>
        <div ref={pdfRef} style={{ padding: '40px', fontFamily: 'Helvetica, Arial, sans-serif', color: '#1E293B', background: '#FFFFFF' }}>
          {/* Header */}
          <div style={{ borderBottom: '2px solid #4F46E5', paddingBottom: 20, marginBottom: 30 }}>
            <h1 style={{ fontSize: 28, fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.02em' }}>
              ExecAI Intelligence Report
            </h1>
            <p style={{ fontSize: 14, color: '#64748B', marginTop: 8 }}>
              Subject: {activeCard?.title}
            </p>
          </div>
          
          {/* Content */}
          <div style={{ fontSize: 12, lineHeight: 1.8, color: '#334155' }}>
            {sampleReport.split('\n').map((line, i) => {
              if (line.startsWith('# '))  return <h1 key={i} style={{ fontSize: 22, fontWeight: 700, color: '#0F172A', margin: '30px 0 16px', borderBottom: '1px solid #E2E8F0', paddingBottom: 8 }}>{line.slice(2)}</h1>;
              if (line.startsWith('## ')) return <h2 key={i} style={{ fontSize: 18, fontWeight: 600, color: '#0F172A', margin: '24px 0 12px' }}>{line.slice(3)}</h2>;
              if (line.startsWith('- '))  return <li key={i} style={{ margin: '8px 0 8px 20px', paddingLeft: 8, color: '#334155' }} dangerouslySetInnerHTML={{ __html: line.slice(2).replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />;
              if (line.trim() === '')     return <div key={i} style={{ height: 16 }} />;
              return <p key={i} style={{ margin: '8px 0' }} dangerouslySetInnerHTML={{ __html: line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />;
            })}
          </div>
          
          {/* Footer */}
          <div style={{ marginTop: 60, paddingTop: 20, borderTop: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <p style={{ fontSize: 10, color: '#94A3B8', fontWeight: 600, textTransform: 'uppercase' }}>Generated by ExecAI</p>
            <p style={{ fontSize: 10, color: '#94A3B8' }}>{new Date().toLocaleString()}</p>
          </div>
          <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%) rotate(-45deg)', opacity: 0.03, fontSize: 120, fontWeight: 900, color: '#0F172A', pointerEvents: 'none', whiteSpace: 'nowrap', zIndex: -1 }}>
            CONFIDENTIAL
          </div>
        </div>
      </div>
    </div>
  );
}
