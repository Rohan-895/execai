import React, { useState, useRef, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useSidebar } from '../context/SidebarContext';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Brain, BarChart2, FileText, Settings,
  Building2, ChevronLeft, MoreHorizontal, LogOut, User,
  RefreshCw, Zap,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

/* ─── Nav config ─────────────────────────────────── */
const NAV_ITEMS = [
  { name: 'Dashboard',    path: '/',               icon: LayoutDashboard, badge: null },
  { name: 'Intelligence', path: '/command-center',  icon: Brain,           badge: 'AI' },
  { name: 'Analytics',   path: '/analytics',       icon: BarChart2,       badge: 'alert' },
  { name: 'Reports',     path: '/reports',          icon: FileText,        badge: null },
];

const BOTTOM_ITEMS = [
  { name: 'Settings', path: '/settings', icon: Settings, badge: null },
];

/* ─── Tooltip (for collapsed state) ─────────────── */
function NavTooltip({ label, visible }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, x: -4 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -4 }}
          transition={{ duration: 0.12 }}
          style={{
            position: 'fixed',
            left: 76,
            background: '#1E2130',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: 8,
            padding: '6px 12px',
            fontSize: 13,
            color: '#F1F5F9',
            boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
            whiteSpace: 'nowrap',
            zIndex: 9999,
            pointerEvents: 'none',
          }}
        >
          {label}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ─── Single nav item ────────────────────────────── */
function NavItem({ item, collapsed, onClick }) {
  const [hovered, setHovered] = useState(false);
  const [tooltipY, setTooltipY] = useState(0);
  const ref = useRef(null);

  const handleMouseEnter = () => {
    setHovered(true);
    if (collapsed && ref.current) {
      const rect = ref.current.getBoundingClientRect();
      setTooltipY(rect.top + rect.height / 2 - 16);
    }
  };

  return (
    <NavLink
      to={item.path}
      end={item.path === '/'}
      onClick={onClick}
      ref={ref}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={() => setHovered(false)}
      style={{ textDecoration: 'none', display: 'block', margin: '1px 8px', position: 'relative' }}
    >
      {({ isActive }) => {
        const active = isActive;
        return (
          <>
            {/* Left accent bar */}
            {active && (
              <span style={{
                position: 'absolute',
                left: -8,
                top: '50%',
                transform: 'translateY(-50%)',
                width: 3,
                height: 24,
                background: 'var(--accent)',
                borderRadius: '0 3px 3px 0',
              }} />
            )}

            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              height: 44,
              padding: collapsed ? '0' : '0 10px',
              borderRadius: 10,
              justifyContent: collapsed ? 'center' : 'flex-start',
              background: active
                ? 'rgba(99,102,241,0.15)'
                : hovered
                  ? 'rgba(255,255,255,0.05)'
                  : 'transparent',
              transition: 'background 150ms ease',
              cursor: 'pointer',
              position: 'relative',
            }}>
              {/* Icon container */}
              <div style={{
                position: 'relative',
                width: 36,
                height: 36,
                borderRadius: 8,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                background: active
                  ? 'rgba(99,102,241,0.15)'
                  : hovered
                    ? 'rgba(99,102,241,0.1)'
                    : 'transparent',
                transition: 'background 150ms ease',
              }}>
                <item.icon style={{
                  width: 18,
                  height: 18,
                  color: active ? 'var(--accent)' : hovered ? '#A5B4FC' : '#4B5563',
                  transition: 'color 150ms ease',
                }} />

                {/* Analytics red alert dot */}
                {item.badge === 'alert' && (
                  <span style={{
                    position: 'absolute',
                    top: 4,
                    right: 4,
                    width: 7,
                    height: 7,
                    borderRadius: '50%',
                    background: '#EF4444',
                    border: '1.5px solid #0D0F18',
                  }} />
                )}
              </div>

              {/* Label */}
              <AnimatePresence initial={false}>
                {!collapsed && (
                  <motion.div
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: 'auto' }}
                    exit={{ opacity: 0, width: 0 }}
                    transition={{ duration: 0.2 }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      overflow: 'hidden',
                      whiteSpace: 'nowrap',
                      flex: 1,
                      minWidth: 0,
                    }}
                  >
                    <span style={{
                      fontSize: 14,
                      fontWeight: active ? 600 : 500,
                      color: active ? 'var(--text-primary)' : hovered ? 'var(--text-primary)' : 'var(--text-muted)',
                      transition: 'color 150ms ease',
                    }}>
                      {item.name}
                    </span>

                    {/* AI badge */}
                    {item.badge === 'AI' && (
                      <span style={{
                        fontSize: 9,
                        fontWeight: 700,
                        color: '#fff',
                        background: 'linear-gradient(135deg, var(--accent), #8B5CF6)',
                        padding: '2px 6px',
                        borderRadius: 20,
                        letterSpacing: '0.02em',
                        lineHeight: 1.4,
                      }}>
                        AI
                      </span>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Tooltip in collapsed mode */}
            {collapsed && (
              <div style={{ position: 'fixed', top: tooltipY, zIndex: 9999, pointerEvents: 'none' }}>
                <NavTooltip label={item.name} visible={hovered} />
              </div>
            )}
          </>
        );
      }}
    </NavLink>
  );
}

/* ─── User popover ───────────────────────────────── */
function UserPopover({ onClose }) {
  const ref = useRef(null);
  const { signOut } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) onClose(); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [onClose]);

  const handleLogout = async () => {
    onClose();
    await signOut();
  };

  const handleProfile = () => {
    onClose();
    navigate('/settings');
  };

  const items = [
    { icon: User, label: 'Profile', action: handleProfile },
    { icon: RefreshCw, label: 'Switch Account', action: onClose },
    { icon: LogOut, label: 'Logout', action: handleLogout, danger: true },
  ];

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 6, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 6, scale: 0.97 }}
      transition={{ duration: 0.14 }}
      style={{
        position: 'absolute',
        bottom: '100%',
        left: 0,
        right: 0,
        marginBottom: 8,
        background: '#1E2130',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: 10,
        overflow: 'hidden',
        boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
        zIndex: 100,
      }}
    >
      {items.map((item, i) => (
        <button
          key={item.label}
          onClick={item.action}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '10px 14px',
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            fontFamily: 'Inter, sans-serif',
            fontSize: 13,
            color: item.danger ? '#EF4444' : 'var(--text-muted)',
            transition: 'background 150ms ease, color 150ms ease',
            borderTop: i > 0 ? '1px solid rgba(255,255,255,0.05)' : 'none',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background = item.danger ? 'rgba(239,68,68,0.08)' : 'rgba(124,58,237,0.1)';
            e.currentTarget.style.color = item.danger ? '#EF4444' : 'var(--text-primary)';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = 'transparent';
            e.currentTarget.style.color = item.danger ? '#EF4444' : 'var(--text-muted)';
          }}
        >
          <item.icon style={{ width: 14, height: 14 }} />
          {item.label}
        </button>
      ))}
    </motion.div>
  );
}

/* ─── Main Sidebar ───────────────────────────────── */
export default function Sidebar() {
  const { collapsed, setCollapsed } = useSidebar();
  const [showPopover, setShowPopover] = useState(false);

  const sidebarWidth = collapsed ? 68 : 240;

  return (
    <motion.aside
      className="sidebar"
      animate={{ width: sidebarWidth }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        height: '100vh',
        zIndex: 40,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        background: 'linear-gradient(180deg, #13151F 0%, #0D0F18 100%)',
        borderRight: '1px solid rgba(255,255,255,0.06)',
        boxShadow: 'inset -1px 0 0 rgba(99,102,241,0.1), 2px 0 20px rgba(0,0,0,0.3)',
        flexShrink: 0,
      }}
    >
      {/* ── Logo ─────────────────────────────────── */}
      <div style={{
        height: 64,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 12px',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        flexShrink: 0,
        overflow: 'hidden',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
          {/* Logo icon */}
          <div style={{
            width: 32,
            height: 32,
            borderRadius: 10,
            background: 'linear-gradient(135deg, var(--accent), #8B5CF6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}>
            <Zap style={{ width: 16, height: 16, color: '#fff' }} strokeWidth={2.5} />
          </div>

          <AnimatePresence initial={false}>
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.2 }}
                style={{
                  fontSize: 17,
                  fontWeight: 700,
                  color: 'var(--text-primary)',
                  letterSpacing: '-0.3px',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  fontFamily: 'Inter, sans-serif',
                }}
              >
                ExecAI
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        {/* Collapse toggle */}
        <AnimatePresence initial={false}>
          {!collapsed && (
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCollapsed(true)}
              style={{
                width: 28,
                height: 28,
                borderRadius: 7,
                border: 'none',
                background: 'transparent',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#4B5563',
                flexShrink: 0,
                transition: 'background 150ms ease, color 150ms ease',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = '#94A3B8'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#4B5563'; }}
            >
              <ChevronLeft style={{ width: 15, height: 15 }} />
            </motion.button>
          )}
        </AnimatePresence>

        {/* Expand button when collapsed */}
        {collapsed && (
          <button
            onClick={() => setCollapsed(false)}
            style={{
              position: 'absolute',
              bottom: -14,
              left: '50%',
              transform: 'translateX(-50%)',
              width: 24,
              height: 24,
              borderRadius: '50%',
              border: '1px solid rgba(255,255,255,0.1)',
              background: '#1E2130',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--accent)',
              zIndex: 10,
              boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
            }}
          >
            <ChevronLeft style={{ width: 12, height: 12, transform: 'rotate(180deg)' }} />
          </button>
        )}
      </div>

      {/* ── Workspace pill ───────────────────────── */}
      <div style={{
        margin: '8px 10px',
        padding: collapsed ? '8px 0' : '8px 10px',
        background: 'rgba(99,102,241,0.08)',
        border: '1px solid rgba(99,102,241,0.2)',
        borderRadius: 8,
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        justifyContent: collapsed ? 'center' : 'flex-start',
        overflow: 'hidden',
        flexShrink: 0,
      }}>
        <Building2 style={{ width: 14, height: 14, color: 'var(--accent)', flexShrink: 0 }} />
        <AnimatePresence initial={false}>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 'auto' }}
              exit={{ opacity: 0, width: 0 }}
              transition={{ duration: 0.2 }}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flex: 1,
                overflow: 'hidden',
                gap: 6,
                whiteSpace: 'nowrap',
              }}
            >
              <span style={{ fontSize: 13, color: '#94A3B8', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                NexusCorp
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#22C55E' }} />
                <span style={{ fontSize: 11, color: '#22C55E', fontWeight: 500 }}>Active</span>
              </span>
            </motion.div>
          )}
        </AnimatePresence>
        {collapsed && (
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#22C55E', flexShrink: 0 }} />
        )}
      </div>

      {/* ── Nav section label ────────────────────── */}
      <AnimatePresence initial={false}>
        {!collapsed && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            style={{
              fontSize: 10,
              fontWeight: 600,
              letterSpacing: '0.1em',
              color: '#3F4558',
              padding: '14px 16px 5px',
              flexShrink: 0,
              fontFamily: 'Inter, sans-serif',
            }}
          >
            MAIN MENU
          </motion.p>
        )}
      </AnimatePresence>

      {/* ── Navigation items (main) ──────────────── */}
      <nav style={{ display: 'flex', flexDirection: 'column', gap: 1, flexShrink: 0 }}>
        {NAV_ITEMS.map(item => (
          <NavItem key={item.name} item={item} collapsed={collapsed} />
        ))}
      </nav>

      {/* ── Divider ──────────────────────────────── */}
      <div style={{
        height: 1,
        background: 'rgba(255,255,255,0.06)',
        margin: '8px 14px',
        flexShrink: 0,
      }} />

      {/* ── Settings ─────────────────────────────── */}
      <nav style={{ display: 'flex', flexDirection: 'column', gap: 1, flexShrink: 0 }}>
        {BOTTOM_ITEMS.map(item => (
          <NavItem key={item.name} item={item} collapsed={collapsed} />
        ))}
      </nav>

      {/* ── Bottom user section (pinned) ─────────── */}
      <div style={{
        marginTop: 'auto',
        borderTop: '1px solid rgba(255,255,255,0.06)',
        padding: 12,
        flexShrink: 0,
        position: 'relative',
      }}>
        {/* Popover */}
        <AnimatePresence>
          {showPopover && <UserPopover onClose={() => setShowPopover(false)} />}
        </AnimatePresence>

        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          cursor: 'pointer',
          borderRadius: 8,
          padding: collapsed ? '4px 0' : '4px 6px',
          transition: 'background 150ms ease',
          justifyContent: collapsed ? 'center' : 'flex-start',
        }}
          onMouseEnter={e => { if (!collapsed) e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; }}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
        >
          {/* Avatar */}
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <div style={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--accent), #8B5CF6)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 13,
              fontWeight: 600,
              color: '#fff',
            }}>
              EX
            </div>
            {/* Online dot */}
            <span style={{
              position: 'absolute',
              bottom: 0,
              right: 0,
              width: 10,
              height: 10,
              borderRadius: '50%',
              background: '#22C55E',
              border: '2px solid #0D0F18',
            }} />
          </div>

          {/* User info */}
          <AnimatePresence initial={false}>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.2 }}
                style={{ flex: 1, minWidth: 0, overflow: 'hidden' }}
              >
                <p style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: 'var(--text-primary)',
                  lineHeight: 1.3,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  fontFamily: 'Inter, sans-serif',
                }}>
                  Executive User
                </p>
                <p style={{
                  fontSize: 11,
                  color: '#4B5563',
                  lineHeight: 1.3,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  fontFamily: 'Inter, sans-serif',
                }}>
                  admin@execai.com
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* 3-dot menu */}
          <AnimatePresence initial={false}>
            {!collapsed && (
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={(e) => { e.stopPropagation(); setShowPopover(p => !p); }}
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 6,
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#4B5563',
                  flexShrink: 0,
                  transition: 'background 150ms ease, color 150ms ease',
                }}
                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = '#94A3B8'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#4B5563'; }}
              >
                <MoreHorizontal style={{ width: 15, height: 15 }} />
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.aside>
  );
}
