import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import {
  DollarSign, Briefcase, Users, CheckCircle,
  ArrowUpRight, TrendingUp, AlertTriangle, Target
} from 'lucide-react';
import KPICard from '../components/KPICard';

// Animated counter for KPI numbers
const AnimatedNumber = ({ value, prefix = '', suffix = '' }) => {
  const [display, setDisplay] = useState(0);
  
  React.useEffect(() => {
    const steps = 30;
    const increment = value / steps;
    let current = 0;
    
    const timer = setInterval(() => {
      current += increment;
      if (current >= value) {
        setDisplay(value);
        clearInterval(timer);
      } else {
        setDisplay(Math.floor(current));
      }
    }, 50);
    
    return () => clearInterval(timer);
  }, [value]);
  
  return (
    <span>{prefix}{display.toLocaleString()}{suffix}</span>
  );
};

/* ─── Data ────────────────────────────────────── */
const revenueData = [
  { month: 'Jun', revenue: 38 },
  { month: 'Jul', revenue: 42 },
  { month: 'Aug', revenue: 39 },
  { month: 'Sep', revenue: 47 },
  { month: 'Oct', revenue: 52 },
  { month: 'Nov', revenue: 49 },
  { month: 'Dec', revenue: 55 },
  { month: 'Jan', revenue: 58 },
  { month: 'Feb', revenue: 62 },
  { month: 'Mar', revenue: 67 },
  { month: 'Apr', revenue: 72 },
  { month: 'May', revenue: 78 },
];

const velocityData = [
  { name: 'Alpha',   progress: 65 },
  { name: 'Beta',    progress: 82 },
  { name: 'Gamma',   progress: 48 },
  { name: 'Delta',   progress: 71 },
  { name: 'Epsilon', progress: 55 },
];

const leadData = [
  { name: 'Hot',  value: 2, color: 'var(--accent)' },
  { name: 'Warm', value: 2, color: '#8B8CF8' },
  { name: 'Cold', value: 1, color: '#22263A' },
];

const activityFeed = [
  { id: 1, dot: '#EF4444', title: 'Project Alpha risk escalated to High',      sub: 'QA bottleneck detected',           time: '2m ago'  },
  { id: 2, dot: 'var(--accent)', title: 'New lead added — ABC Corp',                 sub: 'Estimated value $52,000',          time: '15m ago' },
  { id: 3, dot: '#22C55E', title: 'Revenue milestone reached',                 sub: 'Monthly target 90% complete',      time: '1h ago'  },
  { id: 4, dot: '#22C55E', title: 'Task completed — Design system',            sub: 'Project Beta',                     time: '2h ago'  },
  { id: 5, dot: '#F59E0B', title: 'Project Gamma delayed 15 days',             sub: 'Resource utilisation at 95%',      time: '3h ago'  },
  { id: 6, dot: 'var(--accent)', title: 'Q2 executive report generated',             sub: 'AI synthesis complete',            time: '4h ago'  },
];

/* ─── Custom Tooltip ──────────────────────────── */
const RevenueTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="card" style={{ padding: '10px 14px', minWidth: 120 }}>
      <p style={{ color: 'var(--text-muted)', fontSize: 11, marginBottom: 4 }}>{label}</p>
      <p style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: 14 }}>${payload[0].value}k</p>
    </div>
  );
};

const BarTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="card" style={{ padding: '10px 14px' }}>
      <p style={{ color: 'var(--text-muted)', fontSize: 11, marginBottom: 4 }}>{label}</p>
      <p style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: 14 }}>{payload[0].value}%</p>
    </div>
  );
};

/* ─── Custom bar label ────────────────────────── */
const BarLabel = ({ x, y, width, value }) => (
  <text
    x={x + width / 2}
    y={y - 6}
    fill="#94A3B8"
    textAnchor="middle"
    fontSize={11}
    fontFamily="Inter, sans-serif"
  >
    {value}%
  </text>
);

/* ─── Component ───────────────────────────────── */
export default function Dashboard({ projects = [], leads = [], tasks = [], monthlyRevenue = [] }) {
  const [activeIndex, setActiveIndex] = useState(null);
  const [highlightedProjects, setHighlightedProjects] = useState([]);
  const [revenueHighlighted, setRevenueHighlighted] = useState(false);
  const [revenueRange, setRevenueRange] = useState('All');
  const navigate = useNavigate();

  // AI UI Control Listener
  React.useEffect(() => {
    const handler = (e) => {
      const { action, data } = e.detail;
      
      if (action === 'highlightRisks') {
        setHighlightedProjects(data.projects);
        document.querySelector('.risk-section')?.scrollIntoView({ behavior: 'smooth' });
      }
      if (action === 'focusProjects') {
        document.querySelector('.project-velocity')?.scrollIntoView({ behavior: 'smooth' });
      }
      if (action === 'focusLeads') {
        document.querySelector('.lead-distribution')?.scrollIntoView({ behavior: 'smooth' });
      }
      if (action === 'highlightRevenue') {
        setRevenueHighlighted(true);
        setTimeout(() => setRevenueHighlighted(false), 3000);
      }
    };
    window.addEventListener('aiUIControl', handler);
    return () => window.removeEventListener('aiUIControl', handler);
  }, []);

  const totalLeads = leads.length || 5;
  const hotLeads = leads.filter(l => l.status === 'Hot').length || 2;

  const kpis = [
    {
      title: 'Total Revenue',
      rawValue: 2400000,
      displayValue: <AnimatedNumber value={2400000} prefix="$" />,
      change: '14.5',
      icon: DollarSign,
      iconColor: 'var(--accent)',
    },
    {
      title: 'Active Projects',
      rawValue: projects.length || 5,
      displayValue: <AnimatedNumber value={projects.length || 5} />,
      change: '5.2',
      icon: Briefcase,
      iconColor: '#22C55E',
    },
    {
      title: 'Total Leads',
      rawValue: totalLeads,
      displayValue: <AnimatedNumber value={totalLeads} />,
      change: '-2.1',
      icon: Users,
      iconColor: '#F59E0B',
    },
    {
      title: 'Task Completion',
      rawValue: 84,
      displayValue: <AnimatedNumber value={84} suffix="%" />,
      change: '8.4',
      icon: CheckCircle,
      iconColor: '#22C55E',
    },
  ];

  let src = monthlyRevenue.length > 0
    ? monthlyRevenue.map(d => ({ month: d.month, revenue: Math.round(d.revenue / 1000) }))
    : revenueData;
  if (revenueRange === '6M') src = src.slice(-6);
  if (revenueRange === '1Y') src = src.slice(-12);

  const dynamicVelocityData = projects.length > 0 
    ? projects.slice(0, 5).map(p => ({ 
        name: p.name.split(' ')[1] || p.name.substring(0, 5), 
        progress: Math.round(p.progress || 0) 
      })) 
    : velocityData;

  const dynamicLeadData = leads.length > 0 
    ? [
        { name: 'Hot', value: leads.filter(l => l.status === 'Hot').length, color: 'var(--accent)' },
        { name: 'Warm', value: leads.filter(l => l.status === 'Warm').length, color: '#8B8CF8' },
        { name: 'Cold', value: leads.filter(l => l.status === 'Cold').length, color: '#22263A' },
      ]
    : leadData;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

      {/* ── KPI Row ────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 24 }}>
        {kpis.map((kpi, i) => (
          <KPICard key={kpi.title} {...kpi} delay={i} />
        ))}
      </div>

      {/* ── Revenue Chart (full width) ─────────── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.15 }}
        className={`card revenue-card ${revenueHighlighted ? 'highlighted' : ''}`}
        style={{ padding: 24 }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <div>
            <p className="section-label" style={{ marginBottom: 4 }}>Revenue</p>
            <p style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1 }}>$78k <span style={{ fontSize: 13, fontWeight: 400, color: '#22C55E' }}>↑ 14.5% this month</span></p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {['6M', '1Y', 'All'].map(r => (
              <button 
                key={r} 
                className="btn-ghost" 
                onClick={() => setRevenueRange(r)}
                style={{ 
                  padding: '6px 12px', minHeight: 32, fontSize: 12,
                  background: revenueRange === r ? 'rgba(99,102,241,0.15)' : 'transparent',
                  color: revenueRange === r ? 'var(--accent)' : 'var(--text-secondary)'
                }}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <div style={{ height: 220, position: 'relative', display: 'block' }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={src} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366F1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
              <XAxis dataKey="month" tickLine={false} axisLine={{ stroke: 'rgba(255,255,255,0.08)' }} tick={{ fill: '#64748B', fontSize: 12 }} />
              <YAxis tickLine={false} axisLine={false} tickFormatter={v => `$${v}k`} tick={{ fill: '#64748B', fontSize: 12 }} />
              <Tooltip 
                contentStyle={{ background: '#1E2130', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#F1F5F9' }}
                labelStyle={{ color: '#94A3B8' }}
                cursor={{ stroke: 'rgba(255,255,255,0.1)' }}
                content={<RevenueTooltip />} 
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#6366F1"
                strokeWidth={2}
                fill="url(#revGrad)"
                activeDot={{ r: 5, fill: '#6366F1', stroke: '#1E2130', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* ── Bottom 3-col row ───────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 24 }}>

        {/* Project Velocity */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.2 }}
          className="card project-velocity risk-section"
          style={{ padding: 24, ...(highlightedProjects.length ? { border: '1px solid rgba(239, 68, 68, 0.6)', boxShadow: '0 0 20px rgba(239, 68, 68, 0.2)' } : {}) }}
        >
          <p className="section-label" style={{ marginBottom: 16 }}>Project Velocity</p>
          <div style={{ height: 240, position: 'relative', display: 'block' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dynamicVelocityData} margin={{ top: 20, right: 4, left: -30, bottom: 0 }} barSize={28}>
                <CartesianGrid vertical={false} stroke="#22263A" />
                <XAxis dataKey="name" interval={0} tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: '#64748B', fontFamily: 'Inter' }} />
                <YAxis domain={[0, 100]} tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#64748B', fontFamily: 'Inter' }} />
                <Tooltip content={<BarTooltip />} cursor={{ fill: 'rgba(99,102,241,0.05)' }} />
                <Bar 
                  dataKey="progress" 
                  fill="#6366F1"
                  radius={[4,4,0,0]}
                  label={{ 
                    position: 'top', 
                    fill: '#94A3B8',
                    fontSize: 12 
                  }}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Lead Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.25 }}
          className="card lead-distribution"
          style={{ padding: 24 }}
        >
          <p className="section-label" style={{ marginBottom: 16 }}>Lead Distribution</p>

          <div style={{ height: 240, position: 'relative' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                <Pie
                  data={dynamicLeadData}
                  cx="50%" cy="50%"
                  innerRadius={60} outerRadius={85}
                  stroke="rgba(255,255,255,0.05)"
                  strokeWidth={2}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {dynamicLeadData.map((entry, index) => (
                    <Cell key={index} fill={['#6366F1', '#22C55E', '#94A3B8'][index % 3]} />
                  ))}
                </Pie>
                <Tooltip cursor={{fill: 'transparent'}} />
                <Legend wrapperStyle={{ color: '#94A3B8' }} />
              </PieChart>
            </ResponsiveContainer>
            {/* Center label — absolutely centered over the donut */}
            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center', pointerEvents: 'none' }}>
              <p style={{ fontSize: 28, fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1 }}>{totalLeads}</p>
              <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>Total Leads</p>
            </div>
          </div>

          {/* Legend */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 16 }}>
            {dynamicLeadData.map((d) => {
              const pct = Math.round((d.value / totalLeads) * 100);
              return (
                <div key={d.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: d.color, flexShrink: 0 }} />
                    <span style={{ fontSize: 13, color: '#94A3B8' }}>{d.name}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 13, color: 'var(--text-primary)', fontWeight: 500 }}>{d.value}</span>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)', minWidth: 32, textAlign: 'right' }}>{pct}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Activity Feed */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.3 }}
          className="card"
          style={{ padding: 24, display: 'flex', flexDirection: 'column' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <p className="section-label">Recent Activity</p>
            <button onClick={() => navigate('/reports')} className="btn-ghost" style={{ fontSize: 12, padding: '4px 8px' }}>View all &rarr;</button>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', paddingRight: 4, display: 'flex', flexDirection: 'column', gap: 16 }}>
            {activityFeed.map((item, i) => (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  gap: 12,
                  paddingTop: i === 0 ? 0 : 12,
                  paddingBottom: 12,
                  borderBottom: i < activityFeed.length - 1 ? '1px solid var(--border)' : 'none',
                }}
              >
                {/* Dot + line */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: item.dot, marginTop: 4, flexShrink: 0 }} />
                  {i < activityFeed.length - 1 && (
                    <div style={{ width: 1, flex: 1, background: 'var(--border)', marginTop: 4 }} />
                  )}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: 13, color: 'var(--text-primary)', fontWeight: 500, lineHeight: 1.4 }}>{item.title}</p>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{item.sub}</p>
                  <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{item.time}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

      </div>
    </div>
  );
}
