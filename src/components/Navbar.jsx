import React, { useState, useRef, useEffect } from 'react';
import { Search, Bell, ChevronDown, Command, FileText, LayoutDashboard, Brain, BarChart2, Settings, User, LogOut } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

/* ─── Search index ─────────────────────────────────── */
const PAGE_ICONS = {
  '/':         LayoutDashboard,
  '/command-center': Brain,
  '/analytics': BarChart2,
  '/reports':  FileText,
  '/settings': Settings,
};

const SEARCH_INDEX = [
  { title: 'Dashboard',                  path: '/',               keywords: ['revenue', 'projects', 'leads', 'tasks', 'kpi', 'home'] },
  { title: 'AI Intelligence',            path: '/command-center', keywords: ['ai', 'chat', 'analysis', 'insights', 'groq', 'llama'] },
  { title: 'Analytics & Risk',           path: '/analytics',      keywords: ['risk', 'leads', 'infrastructure', 'matrix', 'threat'] },
  { title: 'Reports',                    path: '/reports',        keywords: ['pdf', 'financial', 'q3', 'briefing', 'download'] },
  { title: 'Settings — Profile',         path: '/settings',       keywords: ['name', 'email', 'avatar', 'profile', 'account'] },
  { title: 'Settings — Appearance',      path: '/settings',       keywords: ['theme', 'dark', 'color', 'font', 'accent', 'sidebar'] },
  { title: 'Settings — Integrations',    path: '/settings',       keywords: ['gmail', 'slack', 'github', 'calendar', 'connect', 'oauth'] },
  { title: 'Settings — Security',        path: '/settings',       keywords: ['password', '2fa', 'sessions', 'two factor', 'security'] },
  { title: 'Total Revenue $2.4M',        path: '/',               keywords: ['revenue', 'money', '2.4m', 'mrr', 'financial'] },
  { title: 'Project Alpha — High Risk',  path: '/analytics',      keywords: ['alpha', 'risk', 'qa', 'project', 'high risk'] },
  { title: 'Gateway API — Critical',     path: '/analytics',      keywords: ['gateway', 'attack', 'critical', 'infrastructure'] },
  { title: 'Lead: Acme Corp (Hot 92)',   path: '/analytics',      keywords: ['acme', 'lead', 'hot', 'score'] },
  { title: 'Lead: Global Tech (Warm)',   path: '/analytics',      keywords: ['global tech', 'warm', 'lead'] },
  { title: 'Task Completion 84%',        path: '/',               keywords: ['task', 'completion', '84', 'velocity'] },
];

/* ─── Component ─────────────────────────────────────── */
export default function Navbar({ title }) {
  const [time, setTime] = useState(new Date());
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showResults, setShowResults] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);
  const menuRef = useRef(null);
  const navigate = useNavigate();

  const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

  /* Clock */
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  /* Global keyboard shortcut */
  useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
      if (e.key === 'Escape') {
        setShowResults(false);
        setSearchQuery('');
        inputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  /* Click-outside to close */
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target) && e.target !== inputRef.current) {
        setShowResults(false);
      }
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  /* Search filter */
  const handleSearch = (query) => {
    setSearchQuery(query);
    setFocusedIndex(-1);
    if (query.trim().length < 2) {
      setShowResults(false);
      setSearchResults([]);
      return;
    }
    const q = query.toLowerCase().trim();
    const filtered = SEARCH_INDEX.filter(item =>
      item.title.toLowerCase().includes(q) ||
      item.keywords.some(k => k.toLowerCase().includes(q))
    );
    setSearchResults(filtered);
    setShowResults(true);
  };

  /* Navigate to result */
  const handleSelect = (item) => {
    setShowResults(false);
    setSearchQuery('');
    navigate(item.path);
    inputRef.current?.blur();
  };

  /* Keyboard navigation in dropdown */
  const handleKeyDown = (e) => {
    if (!showResults) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setFocusedIndex(i => Math.min(i + 1, searchResults.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setFocusedIndex(i => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && focusedIndex >= 0) {
      e.preventDefault();
      handleSelect(searchResults[focusedIndex]);
    }
  };

  /* Highlight matching text */
  const highlight = (text, query) => {
    if (!query) return text;
    const idx = text.toLowerCase().indexOf(query.toLowerCase());
    if (idx === -1) return text;
    return (
      <>
        {text.slice(0, idx)}
        <span style={{ color: 'var(--accent)', fontWeight: 600 }}>{text.slice(idx, idx + query.length)}</span>
        {text.slice(idx + query.length)}
      </>
    );
  };

  const fmt = d => d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  const fmtDate = d => d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

  return (
    <motion.header
      className="topbar"
      initial={{ y: -8, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.3 }}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 24px',
        height: 60,
        flexShrink: 0,
        background: '#1E2130',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        gap: 16,
        position: 'relative',
        zIndex: 30,
      }}
    >
      {/* Left: page title */}
      <h1 style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', minWidth: 100, fontFamily: 'Inter' }}>
        {title || 'Dashboard'}
      </h1>

      {/* Center: search */}
      <div style={{ position: 'relative', width: 480, maxWidth: '100%' }}>
        {/* Search icon */}
        <motion.div
          animate={{ scale: showResults ? 1.1 : 1 }}
          style={{
            position: 'absolute', left: 14, top: '50%',
            transform: 'translateY(-50%)',
            pointerEvents: 'none', zIndex: 1,
          }}
        >
          <Search style={{ width: 15, height: 15, color: showResults ? 'var(--accent)' : '#64748B', transition: 'color 150ms ease' }} />
        </motion.div>

        <input
          ref={inputRef}
          id="global-search"
          type="text"
          value={searchQuery}
          placeholder="Search anything..."
          autoComplete="off"
          onChange={e => handleSearch(e.target.value)}
          onFocus={() => { if (searchQuery.length >= 2) setShowResults(true); }}
          onKeyDown={handleKeyDown}
          style={{
            width: '100%',
            height: 40,
            background: 'rgba(255,255,255,0.05)',
            border: `1px solid ${showResults ? 'var(--accent)' : 'rgba(255,255,255,0.1)'}`,
            borderRadius: 10,
            padding: '0 80px 0 42px',
            fontSize: 14,
            color: 'var(--text-primary)',
            outline: 'none',
            fontFamily: 'Inter, sans-serif',
            boxShadow: showResults ? '0 0 0 3px rgba(99,102,241,0.15)' : 'none',
            transition: 'border-color 150ms ease, box-shadow 150ms ease',
          }}
        />

        {/* Ctrl+K badge */}
        <div style={{
          position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
          display: 'flex', alignItems: 'center', gap: 3,
          padding: '2px 7px',
          background: 'rgba(255,255,255,0.05)',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: 6,
          pointerEvents: 'none',
          opacity: searchQuery ? 0 : 1,
          transition: 'opacity 150ms ease',
        }}>
          {isMac
            ? <Command style={{ width: 10, height: 10, color: '#64748B' }} />
            : <span style={{ fontSize: 10, color: '#64748B', fontFamily: 'Inter', fontWeight: 500 }}>Ctrl</span>
          }
          <span style={{ fontSize: 10, color: '#64748B', fontFamily: 'Inter', fontWeight: 500 }}>K</span>
        </div>

        {/* Search dropdown */}
        <AnimatePresence>
          {showResults && (
            <motion.div
              ref={dropdownRef}
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.15 }}
              style={{
                position: 'absolute',
                top: '100%',
                left: 0,
                right: 0,
                marginTop: 6,
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: 12,
                boxShadow: 'var(--card-shadow-hover, 0 8px 32px rgba(0,0,0,0.4))',
                maxHeight: 320,
                overflowY: 'auto',
                zIndex: 9999,
              }}
            >
              {searchResults.length === 0 ? (
                <div style={{ padding: '20px 16px', textAlign: 'center', color: '#64748B', fontSize: 13, fontFamily: 'Inter' }}>
                  No results for <em style={{ color: '#94A3B8' }}>"{searchQuery}"</em>
                </div>
              ) : (
                <>
                  <div style={{ padding: '8px 12px 4px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <span style={{ fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#4B5563', fontFamily: 'Inter' }}>
                      {searchResults.length} result{searchResults.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                  {searchResults.map((item, i) => {
                    const Icon = PAGE_ICONS[item.path] || FileText;
                    const isFocused = focusedIndex === i;
                    return (
                      <button
                        key={`${item.title}-${i}`}
                        onClick={() => handleSelect(item)}
                        onMouseEnter={() => setFocusedIndex(i)}
                        style={{
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 12,
                          height: 44,
                          padding: '0 16px',
                          background: isFocused ? 'rgba(99,102,241,0.1)' : 'transparent',
                          border: 'none',
                          cursor: 'pointer',
                          fontFamily: 'Inter, sans-serif',
                          textAlign: 'left',
                          transition: 'background 100ms ease',
                        }}
                      >
                        <Icon style={{ width: 14, height: 14, color: isFocused ? 'var(--accent)' : 'var(--text-muted)', flexShrink: 0, transition: 'color 100ms' }} />
                        <span style={{ flex: 1, fontSize: 14, color: 'var(--text-primary)', lineHeight: 1 }}>
                          {highlight(item.title, searchQuery)}
                        </span>
                        <span style={{ fontSize: 11, color: '#4B5563', fontFamily: 'mono' }}>{item.path}</span>
                      </button>
                    );
                  })}
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Right: time + bell + avatar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexShrink: 0 }}>
        <div style={{ textAlign: 'right' }}>
          <p className="topbar-time" style={{ fontSize: 10, color: 'var(--text-muted)', lineHeight: 1.2, fontFamily: 'Inter' }}>{fmtDate(time)}</p>
          <p className="topbar-time" style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-primary)', lineHeight: 1.2, fontFamily: 'Inter' }}>{fmt(time)}</p>
        </div>

        <button
          style={{ position: 'relative', width: 36, height: 36, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', transition: 'background 150ms, color 150ms' }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.color = 'var(--text-primary)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-muted)'; }}
        >
          <Bell className="topbar-icon" style={{ width: 16, height: 16 }} />
          <span style={{ position: 'absolute', top: 7, right: 7, width: 7, height: 7, borderRadius: '50%', background: '#EF4444', border: '1.5px solid var(--bg-primary)' }} />
        </button>

        <div className="relative" ref={menuRef}>
          <button 
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-white/5 transition-all"
            style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'transparent', border: 'none', cursor: 'pointer', borderRadius: 8, padding: '4px 8px', transition: 'background 150ms' }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold"
                 style={{ width: 30, height: 30, borderRadius: '50%', background: 'linear-gradient(135deg,var(--accent),#8B5CF6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 11, fontWeight: 600 }}>
              EX
            </div>
            <ChevronDown style={{ width: 13, height: 13, color: '#64748B', transition: 'transform 150ms', transform: showUserMenu ? 'rotate(180deg)' : 'rotate(0)' }} />
          </button>

          <AnimatePresence>
            {showUserMenu && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                style={{
                  position: 'absolute',
                  right: 0,
                  top: 44,
                  width: 224,
                  background: 'var(--bg-card)',
                  borderRadius: 12,
                  border: '1px solid var(--border)',
                  boxShadow: 'var(--card-shadow-hover, 0 12px 40px rgba(0,0,0,0.4))',
                  padding: '8px 0',
                  zIndex: 50,
                }}
              >
                {/* User info */}
                <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)' }}>
                  <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', fontFamily: 'Inter', margin: 0 }}>Executive User</p>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'Inter', margin: '2px 0 0' }}>admin@execai.com</p>
                </div>

                {/* Menu items */}
                <button onClick={() => { setShowUserMenu(false); navigate('/settings'); }}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '10px 16px', fontSize: 13, color: 'var(--text-secondary)', background: 'transparent', border: 'none', cursor: 'pointer', transition: 'all 150ms', fontFamily: 'Inter', marginTop: 4 }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(124,58,237,0.05)'; e.currentTarget.style.color = 'var(--accent)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
                >
                  <User style={{ width: 15, height: 15 }} /> Profile
                </button>

                <button onClick={() => { setShowUserMenu(false); navigate('/settings'); }}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '10px 16px', fontSize: 13, color: 'var(--text-secondary)', background: 'transparent', border: 'none', cursor: 'pointer', transition: 'all 150ms', fontFamily: 'Inter' }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(124,58,237,0.05)'; e.currentTarget.style.color = 'var(--accent)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
                >
                  <Settings style={{ width: 15, height: 15 }} /> Settings
                </button>

                <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', marginTop: 4, paddingTop: 4 }}>
                  <button onClick={async () => { await supabase.auth.signOut(); setShowUserMenu(false); navigate('/login'); }}
                    style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '10px 16px', fontSize: 13, color: '#F87171', background: 'transparent', border: 'none', cursor: 'pointer', transition: 'all 150ms', fontFamily: 'Inter' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.1)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <LogOut style={{ width: 15, height: 15 }} /> Sign Out
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.header>
  );
}
