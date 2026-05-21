import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, Server, ChevronRight, Activity, X, Mail } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const riskStyles = {
  Low:      { bg: 'rgba(34,197,94,0.1)',  text: '#22C55E', dot: '#22C55E' },
  Medium:   { bg: 'rgba(245,158,11,0.1)', text: '#F59E0B', dot: '#F59E0B' },
  High:     { bg: 'rgba(239,68,68,0.1)',  text: '#EF4444', dot: '#EF4444' },
  Critical: { bg: 'rgba(239,68,68,0.12)', text: '#EF4444', dot: '#EF4444' },
};

const RiskBadge = ({ level }) => {
  const s = riskStyles[level] || riskStyles.Medium;
  return (
    <span style={{
      background: s.bg, color: s.text,
      display: 'inline-flex', alignItems: 'center', gap: 5,
      padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 500,
    }}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: s.dot }} />
      {level}
    </span>
  );
};

// Data will be mapped from props

const statusStyle = { Hot: '#22C55E', Warm: '#F59E0B', Cold: '#64748B' };

function generateEmail(lead) {
  const { name, score, status } = lead;
  let subject, body;
  
  if (status === 'Hot') {
    subject = `Exciting opportunity for ${name} — Let's connect`;
    body = `Hi ${name} team,\n\nI hope you're doing well. Given your impressive engagement and our analysis showing a lead score of ${score}/100, we believe there's a tremendous opportunity for us to collaborate.\n\nWe've seen exceptional results with clients in your space and would love to explore how we can drive similar outcomes for ${name}.\n\nWould you be available for a 20-minute call this week?\n\nBest regards,\nExecAI Team`;
  } else if (status === 'Warm') {
    subject = `Following up on our conversation — ${name}`;
    body = `Hi ${name} team,\n\nI wanted to follow up on our recent discussion. With a lead score of ${score}/100, we see strong potential alignment between our solutions and your needs.\n\nI'd love to share some recent case studies that are highly relevant to your industry.\n\nLooking forward to reconnecting!\n\nBest regards,\nExecAI Team`;
  } else {
    subject = `We'd love to reconnect, ${name}`;
    body = `Hi ${name} team,\n\nIt's been a while and I wanted to reach out to see how things are going.\n\nWe have some exciting new features and updates that I think could be valuable for your team.\n\nWould love to schedule a brief catch-up call at your convenience.\n\nBest regards,\nExecAI Team`;
  }
  return { subject, body };
}

export default function Analytics({ projects = [], filteredProjects = [], leads = [] }) {
  const [alertDismissed, setAlertDismissed] = useState(false);
  const [emailLoading, setEmailLoading] = useState(null);
  const navigate = useNavigate();

  const capitalize = s => s && typeof s === 'string' ? s.charAt(0).toUpperCase() + s.slice(1) : s;

  // Map projects to infrastructure risk matrix format
  const riskData = (filteredProjects.length > 0 ? filteredProjects : projects).map(p => ({
    system: p.name,
    status: p.status === 'active' ? 'Active' : capitalize(p.status) || 'Active',
    load: Math.round(p.progress || 0),
    risk: capitalize(p.risk_level),
    team: p.manager || 'Unassigned'
  })).sort((a, b) => b.load - a.load).slice(0, 5);

  // Map leads
  const mappedLeads = leads.map(l => ({
    name: l.company_name,
    score: l.lead_score || 0,
    status: capitalize(l.status)
  })).sort((a, b) => b.score - a.score).slice(0, 6);

  const handleContact = (lead) => {
    setEmailLoading(lead.name);
    setTimeout(() => {
      const { subject, body } = generateEmail(lead);
      const slug = lead.name.toLowerCase().replace(/[^a-z0-9]/g, '');
      const to = `contact@${slug}.com`;
      const url = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      window.open(url, '_blank');
      setEmailLoading(null);
    }, 1000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

      {/* Critical alert banner */}
      <AnimatePresence>
        {!alertDismissed && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, height: 0, marginBottom: 0 }}
            className="card"
            style={{
              padding: '14px 20px',
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              borderLeft: '3px solid #EF4444',
              background: 'rgba(239,68,68,0.05)',
            }}
          >
            <div style={{ position: 'relative', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ position: 'absolute', width: 16, height: 16, borderRadius: '50%', background: '#EF4444', opacity: 0.3, animation: 'ping 1.5s infinite' }} />
              <span style={{ position: 'relative', display: 'block', width: 8, height: 8, borderRadius: '50%', background: '#EF4444' }} />
            </div>
            <ShieldAlert style={{ width: 15, height: 15, color: '#EF4444', flexShrink: 0 }} />
            <p style={{ color: '#EF4444', fontWeight: 600, fontSize: 14 }}>Critical Threat Alert</p>
            <p style={{ color: 'var(--text-secondary)', fontSize: 13, flex: 1 }}>System breach detected in Sector 7G — immediate action required</p>
            <button
              onClick={() => setAlertDismissed(true)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', width: 28, height: 28, borderRadius: 6, transition: 'all 150ms ease', flexShrink: 0 }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.1)'; e.currentTarget.style.color = '#EF4444'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = 'var(--text-muted)'; }}
            >
              <X style={{ width: 14, height: 14 }} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Risk matrix */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card"
        style={{ padding: 24 }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Server style={{ width: 16, height: 16, color: 'var(--text-muted)' }} />
            <h3 style={{ fontWeight: 600, fontSize: 15, color: 'var(--text-primary)' }}>Infrastructure Risk Matrix</h3>
          </div>
          <button
            className="btn-ghost"
            style={{ padding: '6px 12px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4, minHeight: 32 }}
          >
            View all <ChevronRight style={{ width: 13, height: 13 }} />
          </button>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                {['System', 'Status', 'Load', 'Risk', 'Team'].map(h => (
                  <th key={h} className="section-label" style={{ padding: '0 0 12px', textAlign: 'left', fontWeight: 600 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {riskData.map((row, i) => (
                <motion.tr
                  key={row.system}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.15 + i * 0.06 }}
                  style={{ borderBottom: '1px solid var(--border)', transition: 'background 150ms ease' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={{ padding: '14px 0', color: 'var(--text-primary)', fontWeight: 500 }}>{row.system}</td>
                  <td style={{ padding: '14px 0', color: 'var(--text-secondary)' }}>{row.status}</td>
                  <td style={{ padding: '14px 0', width: 200 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ flex: 1, height: 4, borderRadius: 4, background: 'var(--border)', overflow: 'hidden' }}>
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${row.load}%` }}
                          transition={{ duration: 1, delay: 0.3 + i * 0.08 }}
                          style={{
                            height: '100%',
                            borderRadius: 4,
                            background: row.load > 90 ? '#EF4444' : row.load > 70 ? '#F59E0B' : '#22C55E',
                          }}
                        />
                      </div>
                      <span style={{ fontSize: 12, color: 'var(--text-secondary)', minWidth: 32 }}>{row.load}%</span>
                    </div>
                  </td>
                  <td style={{ padding: '14px 0' }}><RiskBadge level={row.risk} /></td>
                  <td style={{ padding: '14px 0', color: 'var(--text-secondary)' }}>{row.team}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Lead engagement */}
      <div>
        <p className="section-label" style={{ marginBottom: 16 }}>Lead Engagement</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24 }}>
          {mappedLeads.map((lead, i) => (
            <motion.div
              key={lead.name}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 + i * 0.07 }}
              className="card"
              style={{ padding: 24, cursor: 'pointer', transition: 'border-color 150ms ease' }}
              onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent)'}
              onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <h4 style={{ fontWeight: 600, fontSize: 15, color: 'var(--text-primary)' }}>{lead.name}</h4>
                <span style={{
                  background: `${statusStyle[lead.status]}18`,
                  color: statusStyle[lead.status],
                  padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 500,
                }}>
                  {lead.status}
                </span>
              </div>

              <div style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Lead Score</span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{lead.score}/100</span>
                </div>
                <div style={{ height: 4, borderRadius: 4, background: 'var(--border)', overflow: 'hidden' }}>
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${lead.score}%` }}
                    transition={{ duration: 1, delay: 0.4 + i * 0.1 }}
                    style={{ height: '100%', borderRadius: 4, background: 'var(--accent)' }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 12, borderTop: '1px solid var(--border)' }}>
                <button
                  onClick={() => navigate('/reports')}
                  style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'Inter', transition: 'color 150ms ease' }}
                  onMouseEnter={e => e.currentTarget.style.color = 'var(--text-secondary)'}
                  onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
                >
                  <Activity style={{ width: 13, height: 13 }} /> View Activity
                </button>
                <button
                  onClick={() => handleContact(lead)}
                  disabled={emailLoading === lead.name}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 5,
                    fontSize: 12, color: emailLoading === lead.name ? 'var(--text-muted)' : 'var(--accent)',
                    background: 'none', border: 'none', cursor: emailLoading === lead.name ? 'wait' : 'pointer',
                    fontFamily: 'Inter', fontWeight: 500, transition: 'color 150ms ease',
                  }}
                  onMouseEnter={e => { if (!emailLoading) e.currentTarget.style.color = 'var(--accent-hover, #818CF8)'; }}
                  onMouseLeave={e => { if (!emailLoading) e.currentTarget.style.color = 'var(--accent)'; }}
                >
                  {emailLoading === lead.name ? (
                    <>Generating email...</>
                  ) : (
                    <><Mail style={{ width: 13, height: 13 }} /> Contact <ChevronRight style={{ width: 12, height: 12 }} /></>
                  )}
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
