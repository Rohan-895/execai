import React, { useState, useCallback, Suspense, lazy, useEffect } from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import { useSidebar } from './context/SidebarContext';
import { useAuth } from './context/AuthContext';
import { useAppData } from './hooks/useAppData';
import { supabase } from './lib/supabase';

const Dashboard     = lazy(() => import('./pages/Dashboard'));
const CommandCenter = lazy(() => import('./pages/CommandCenter'));
const Analytics     = lazy(() => import('./pages/Analytics'));
const Reports       = lazy(() => import('./pages/Reports'));
const Settings      = lazy(() => import('./pages/Settings'));
const AuthCallback  = lazy(() => import('./pages/AuthCallback'));
const Login         = lazy(() => import('./pages/Login'));

const pageTitles = {
  '/':               'Dashboard',
  '/command-center': 'AI Intelligence',
  '/analytics':      'Analytics & Risk',
  '/reports':        'Reports',
  '/settings':       'Settings',
};

function PageFallback() {
  return (
    <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
      {[1, 2, 3].map(i => (
        <div key={i} className="card" style={{ height: 100, opacity: 0.3 }} />
      ))}
    </div>
  );
}

function ProtectedRoute({ children }) {
  const { session, loading } = useAuth();
  if (loading) return (
    <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#13151F' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ width: 40, height: 40, border: '3px solid rgba(99,102,241,0.2)', borderTopColor: '#6366F1', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 16px' }} />
        <p style={{ color: '#94A3B8', fontSize: 14, fontFamily: 'Inter, sans-serif' }}>Loading ExecAI...</p>
      </div>
    </div>
  );
  if (!session) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  const location = useLocation();
  const { collapsed } = useSidebar();
  const { session } = useAuth();
  const { projects: allProjects, leads, settings, loading: dataLoading } = useAppData();
  const [filteredProjects, setFilteredProjects] = useState([]);
  const [showBanner, setShowBanner] = useState(true);

  useEffect(() => {
    setFilteredProjects(allProjects);
  }, [allProjects]);

  // Simulates real-time business activity
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const { data: projects } = await supabase.from('projects').select('*');
        if (!projects?.length) return;
        
        const active = projects.filter(p => p.completion < 100 && p.status === 'active');
        if (!active.length) return;
        
        const randomProject = active[Math.floor(Math.random() * active.length)];
        const increment = Math.random() * 0.5;
        const newCompletion = Math.min(100, randomProject.completion + increment);
        
        await supabase
          .from('projects')
          .update({ 
            completion: parseFloat(newCompletion.toFixed(1)),
            updated_at: new Date()
          })
          .eq('id', randomProject.id);
      } catch (err) {}
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  // Simulates new activity log entries
  useEffect(() => {
    const activityMessages = [
      { name: 'Project Alpha', action: 'Risk level reviewed' },
      { name: 'Gateway API', action: 'Security patch deployed' },
      { name: 'Acme Corp lead', action: 'Follow-up email sent' },
      { name: 'Project Beta', action: 'Milestone completed' },
      { name: 'Neural Net 7', action: 'Performance optimized' },
      { name: 'Project Gamma', action: 'Sprint planning updated' },
      { name: 'Wayne Enterprises', action: 'Proposal accepted' },
      { name: 'Project Delta', action: 'Code review completed' },
    ];
    
    const interval = setInterval(async () => {
      try {
        const random = activityMessages[Math.floor(Math.random() * activityMessages.length)];
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          await supabase.from('activity_log').insert({
            user_id: user.id,
            entity_type: 'system',
            entity_name: random.name,
            action: random.action,
            new_value: 'auto-generated'
          });
        }
      } catch (err) {}
    }, 45000);
    return () => clearInterval(interval);
  }, []);

  const currentPage = location.pathname;
  const pageTitle = pageTitles[currentPage] || 'Dashboard';

  useEffect(() => {
    const savedTheme = localStorage.getItem('execai_theme') || 'dark';
    document.body.setAttribute('data-theme', savedTheme);

    const savedAccent = localStorage.getItem('execai_accent') || 'var(--accent)';
    document.documentElement.style.setProperty('--accent', savedAccent);
    document.documentElement.style.setProperty('--accent-bg', savedAccent + '26');

    const savedFont = localStorage.getItem('execai_fontsize') || 'medium';
    document.body.setAttribute('data-fontsize', savedFont.toLowerCase());
  }, []);

  const handleFilterProjects = useCallback((filterFn) => {
    if (filterFn === null) {
      setFilteredProjects(allProjects);
    } else if (typeof filterFn === 'function') {
      setFilteredProjects(allProjects.filter(filterFn));
    } else if (typeof filterFn === 'string') {
      if (filterFn === 'high-risk')        setFilteredProjects(allProjects.filter(p => p.risk === 'High'));
      else if (filterFn === 'medium-risk') setFilteredProjects(allProjects.filter(p => p.risk === 'Medium'));
      else if (filterFn === 'low-risk')    setFilteredProjects(allProjects.filter(p => p.risk === 'Low'));
      else                                  setFilteredProjects(allProjects);
    }
  }, []);

  // If on login or auth callback, render standalone
  if (currentPage === '/login' || currentPage.startsWith('/auth/')) {
    return (
      <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/auth/callback" element={<AuthCallback />} />
        </Routes>
      </Suspense>
    );
  }

  return (
    <ProtectedRoute>
      <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-primary)' }}>
        {/* Sidebar — self-manages its own collapsed/expanded width (240 or 68px) */}
        <Sidebar />

        {/* Main content — uses a left margin that matches max sidebar width.
            We use a CSS transition here so it slides smoothly when sidebar collapses. */}
        <div
          style={{
            flex: 1,
            marginLeft: collapsed ? 68 : 240,
            display: 'flex',
            flexDirection: 'column',
            minHeight: '100vh',
            minWidth: 0,
            transition: 'margin-left 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          }}
        >
          <Navbar title={pageTitle} />

          <main style={{ display: 'flex', flexDirection: 'column', flex: 1, padding: 24, overflowY: 'auto', minHeight: 0 }}>
            {showBanner && (
              <div style={{
                background: 'rgba(99,102,241,0.1)',
                border: '1px solid rgba(99,102,241,0.2)',
                borderRadius: '8px',
                padding: '8px 16px',
                fontSize: '12px',
                color: '#94A3B8',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '16px'
              }}>
                <span style={{color: '#6366F1'}}>●</span>
                Demo Mode — Data auto-refreshes every 30s to simulate live business activity
                <button onClick={() => setShowBanner(false)}
                  style={{marginLeft: 'auto', color: '#4B5563', cursor: 'pointer', background: 'none', border: 'none'}}>
                  ✕
                </button>
              </div>
            )}
            
            <Suspense fallback={<PageFallback />}>
              <Routes>
                <Route path="/" element={
                  <Dashboard
                    projects={allProjects}
                    filteredProjects={filteredProjects}
                    leads={leads}
                    tasks={[]} // To be fetched from DB later if needed
                    monthlyRevenue={[]} // To be fetched from DB later
                    kpiData={{}}
                  />
                } />
                <Route path="/command-center" element={
                  <CommandCenter
                    projects={allProjects}
                    leads={leads}
                    tasks={[]}
                    monthlyRevenue={[]}
                    onFilterProjects={handleFilterProjects}
                  />
                } />
                <Route path="/analytics" element={
                  <Analytics
                    projects={allProjects}
                    filteredProjects={filteredProjects}
                    leads={leads}
                  />
                } />
                <Route path="/reports" element={
                  <Reports
                    projects={allProjects}
                    leads={leads}
                    tasks={[]}
                    monthlyRevenue={[]}
                  />
                } />
                <Route path="/settings" element={<Settings />} />
              </Routes>
            </Suspense>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
