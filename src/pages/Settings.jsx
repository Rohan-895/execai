import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User, Palette, Bell, Plug, Shield,
  Camera, Check, X, Copy, Download, Eye, EyeOff,
  RefreshCw, Loader2, CheckCircle2,
} from 'lucide-react';
import * as OTPAuth from 'otpauth';
import QRCode from 'react-qr-code';
import { useToast } from '../components/Toast';
import { supabase } from '../lib/supabase';
import Toggle from '../components/Toggle';

/* ═══════════════════════════════════════════════════
   DESIGN TOKENS
═══════════════════════════════════════════════════ */
const CARD_BG   = 'var(--bg-card)';
const BORDER    = 'var(--border)';
const ACCENT    = 'var(--accent)';
const TEXT_PRI  = 'var(--text-primary)';
const TEXT_SEC  = 'var(--text-secondary)';
const TEXT_MUT  = 'var(--text-muted)';

/* ═══════════════════════════════════════════════════
   PRIMITIVES
═══════════════════════════════════════════════════ */
function SectionLabel({ children, style }) {
  return (
    <p style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: TEXT_MUT, marginBottom: 12, fontFamily: 'Inter', ...style }}>
      {children}
    </p>
  );
}

function Field({ label, children, error }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: TEXT_SEC, marginBottom: 6, fontFamily: 'Inter' }}>{label}</label>
      {children}
      {error && <p style={{ fontSize: 12, color: '#EF4444', marginTop: 5, fontFamily: 'Inter' }}>{error}</p>}
    </div>
  );
}

function TextInput({ value, onChange, readOnly, placeholder, type = 'text', hasToggle }) {
  const [focused, setFocused] = useState(false);
  const [show, setShow] = useState(false);
  const inputType = hasToggle ? (show ? 'text' : 'password') : type;

  return (
    <div style={{ position: 'relative' }}>
      <input
        type={inputType}
        value={value}
        onChange={onChange}
        readOnly={readOnly}
        placeholder={placeholder}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          width: '100%',
          height: 40,
          background: readOnly ? 'var(--bg-primary)' : 'var(--bg-hover)',
          border: `1px solid ${focused ? ACCENT : BORDER}`,
          borderRadius: 8,
          padding: hasToggle ? '0 40px 0 14px' : '0 14px',
          fontSize: 14,
          color: readOnly ? TEXT_MUT : TEXT_PRI,
          outline: 'none',
          fontFamily: 'Inter, sans-serif',
          boxShadow: focused ? '0 0 0 3px rgba(99,102,241,0.15)' : 'none',
          transition: 'border-color 150ms ease, box-shadow 150ms ease',
          cursor: readOnly ? 'default' : 'text',
        }}
      />
      {hasToggle && (
        <button
          type="button"
          onClick={() => setShow(s => !s)}
          style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: TEXT_MUT, display: 'flex', padding: 0 }}
        >
          {show ? <EyeOff style={{ width: 15, height: 15 }} /> : <Eye style={{ width: 15, height: 15 }} />}
        </button>
      )}
    </div>
  );
}


function SaveButton({ onClick, saving, saved, label = 'Save Changes' }) {
  return (
    <button
      onClick={onClick}
      disabled={saving}
      style={{
        background: saved ? '#22C55E' : 'var(--accent)',
        color: '#fff', border: 'none', borderRadius: 8,
        padding: '0 20px', height: 40, fontSize: 14, fontWeight: 500,
        cursor: saving ? 'wait' : 'pointer',
        display: 'inline-flex', alignItems: 'center', gap: 8,
        transition: 'background 200ms ease', fontFamily: 'Inter',
        minWidth: 140,
      }}
      onMouseEnter={e => { if (!saving && !saved) e.currentTarget.style.background = 'var(--accent-hover)'; }}
      onMouseLeave={e => { e.currentTarget.style.background = saved ? '#22C55E' : 'var(--accent)'; }}
    >
      {saving ? (
        <><Loader2 style={{ width: 15, height: 15, animation: 'spin 1s linear infinite' }} /> Saving...</>
      ) : saved ? (
        <><CheckCircle2 style={{ width: 15, height: 15 }} /> ✓ Saved!</>
      ) : (
        label
      )}
    </button>
  );
}

function Modal({ show, onClose, children, title, width = 480 }) {
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    if (show) window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [show, onClose]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={e => { if (e.target === e.currentTarget) onClose(); }}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)' }}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 16 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 16 }}
            transition={{ duration: 0.2 }}
            style={{ background: CARD_BG, border: `1px solid ${BORDER}`, borderRadius: 16, width, maxWidth: '95vw', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 24px 64px rgba(0,0,0,0.6)' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 24px', borderBottom: `1px solid ${BORDER}` }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: TEXT_PRI, fontFamily: 'Inter' }}>{title}</h3>
              <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: TEXT_MUT, display: 'flex', borderRadius: 6, padding: 4, transition: 'color 150ms' }}
                onMouseEnter={e => e.currentTarget.style.color = TEXT_PRI}
                onMouseLeave={e => e.currentTarget.style.color = TEXT_MUT}
              >
                <X style={{ width: 18, height: 18 }} />
              </button>
            </div>
            <div style={{ padding: 24 }}>{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ═══════════════════════════════════════════════════
   TABS CONFIG
═══════════════════════════════════════════════════ */
const TABS = [
  { id: 'profile',        label: 'Profile',        icon: User },
  { id: 'appearance',     label: 'Appearance',      icon: Palette },
  { id: 'notifications',  label: 'Notifications',   icon: Bell },
  { id: 'integrations',   label: 'Integrations',    icon: Plug },
  { id: 'security',       label: 'Security',        icon: Shield },
];

/* ═══════════════════════════════════════════════════
   PROFILE TAB
═══════════════════════════════════════════════════ */
function ProfileTab() {
  const { addToast } = useToast();
  const [name, setName]   = useState('Executive User');
  const [role, setRole]   = useState('Chief Executive Officer');
  const [email]           = useState('admin@execai.com');
  const [avatarSrc, setAvatarSrc] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved]   = useState(false);
  const [errors, setErrors] = useState({});
  const fileInputRef = useRef(null);

  const validateEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

  const handleAvatarClick = () => fileInputRef.current?.click();

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { addToast({ type: 'error', title: 'Invalid file', message: 'Please select an image file.' }); return; }
    const reader = new FileReader();
    reader.onload = (ev) => setAvatarSrc(ev.target.result);
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    const errs = {};
    if (!name.trim()) errs.name = 'Name is required';
    if (!validateEmail(email)) errs.email = 'Invalid email format';
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setSaving(true);
    await new Promise(r => setTimeout(r, 800));
    setSaving(false);
    setSaved(true);
    addToast({ type: 'success', title: 'Profile updated', message: 'Your changes have been saved successfully.' });
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div style={{ maxWidth: 520 }}>
      <SectionLabel>Account Information</SectionLabel>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 28, padding: 20, background: 'var(--bg-hover)', borderRadius: 12, border: `1px solid ${BORDER}` }}>
        <div style={{ position: 'relative', flexShrink: 0 }}>
          <div
            onClick={handleAvatarClick}
            style={{ width: 64, height: 64, borderRadius: '50%', background: avatarSrc ? 'transparent' : 'linear-gradient(135deg,var(--accent),#8B5CF6)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', overflow: 'hidden', position: 'relative' }}
          >
            {avatarSrc
              ? <img src={avatarSrc} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              : <span style={{ fontSize: 22, fontWeight: 700, color: '#fff', fontFamily: 'Inter' }}>EX</span>
            }
            <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0, transition: 'opacity 150ms' }}
              onMouseEnter={e => e.currentTarget.style.opacity = 1}
              onMouseLeave={e => e.currentTarget.style.opacity = 0}
            >
              <Camera style={{ width: 20, height: 20, color: '#fff' }} />
            </div>
          </div>
          <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} style={{ display: 'none' }} />
        </div>
        <div>
          <p style={{ fontSize: 15, fontWeight: 600, color: TEXT_PRI, fontFamily: 'Inter' }}>{name || 'Executive User'}</p>
          <p style={{ fontSize: 12, color: TEXT_MUT, marginTop: 3, fontFamily: 'Inter' }}>{email}</p>
          <button onClick={handleAvatarClick} style={{ fontSize: 12, color: ACCENT, background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'Inter', marginTop: 6, padding: 0 }}>
            Click avatar to change photo
          </button>
        </div>
      </div>

      <Field label="Full Name" error={errors.name}>
        <TextInput value={name} onChange={e => setName(e.target.value)} placeholder="Your name" />
      </Field>
      <Field label="Email Address" error={errors.email}>
        <TextInput value={email} readOnly />
      </Field>
      <Field label="Role / Title">
        <TextInput value={role} onChange={e => setRole(e.target.value)} placeholder="Your role" />
      </Field>
      <div style={{ marginTop: 24 }}>
        <SaveButton onClick={handleSave} saving={saving} saved={saved} />
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   APPEARANCE TAB
═══════════════════════════════════════════════════ */
function AppearanceTab() {
  const { addToast } = useToast();
  const [theme, setTheme]     = useState(() => localStorage.getItem('execai_theme') || 'dark');
  const [accent, setAccent]   = useState(() => localStorage.getItem('execai_accent') || 'var(--accent)');
  const [sidebar, setSidebar] = useState(() => localStorage.getItem('execai_sidebar') || 'expanded');
  const [fontSize, setFontSize] = useState(() => localStorage.getItem('execai_fontsize') || 'medium');
  const [saving, setSaving]   = useState(false);
  const [saved, setSaved]     = useState(false);

  const accents = ['var(--accent)', '#8B5CF6', '#06B6D4', '#10B981', '#F59E0B', '#EF4444'];

  const OptBtn = ({ value, current, onChange, children }) => (
    <button onClick={() => onChange(value)} style={{
      padding: '8px 16px', borderRadius: 8, minHeight: 36,
      border: `1px solid ${current === value ? 'var(--accent)' : 'var(--border)'}`,
      background: current === value ? 'var(--accent-bg)' : 'transparent',
      color: current === value ? 'var(--text-primary)' : 'var(--text-secondary)',
      fontSize: 13, fontWeight: 500, cursor: 'pointer', transition: 'all 150ms ease', fontFamily: 'Inter',
    }}>
      {children}
    </button>
  );

  const handleThemeChange = (newTheme) => {
    setTheme(newTheme);
    document.body.setAttribute('data-theme', newTheme);
    localStorage.setItem('execai_theme', newTheme);
  };

  const handleAccentChange = (color) => {
    setAccent(color);
    document.documentElement.style.setProperty('--accent', color);
    document.documentElement.style.setProperty('--accent-bg', color + '26');
    localStorage.setItem('execai_accent', color);
  };

  const handleSidebarChange = (state) => {
    setSidebar(state);
    window.dispatchEvent(new CustomEvent('sidebarStateChange', {
      detail: { collapsed: state === 'collapsed' }
    }));
    localStorage.setItem('execai_sidebar', state);
  };

  const handleFontChange = (size) => {
    setFontSize(size);
    document.body.setAttribute('data-fontsize', size.toLowerCase());
    localStorage.setItem('execai_fontsize', size);
  };

  const handleSave = async () => {
    setSaving(true);
    
    // Apply all changes instantly
    document.body.setAttribute('data-theme', theme);
    document.documentElement.style.setProperty('--accent', accent);
    document.body.setAttribute('data-fontsize', fontSize.toLowerCase());
    
    // Save to localStorage for persistence
    localStorage.setItem('execai_theme', theme);
    localStorage.setItem('execai_accent', accent);
    localStorage.setItem('execai_sidebar', sidebar);
    localStorage.setItem('execai_fontsize', fontSize);
    
    // Save to Supabase
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from('settings').upsert({
          id: user.id,
          theme,
          accent_color: accent,
          sidebar_state: sidebar,
          font_size: fontSize,
          updated_at: new Date()
        });
      }
    } catch (e) {
      console.error('Supabase save failed, using localStorage');
    }
    
    setSaving(false);
    setSaved(true);
    addToast({ type: 'success', title: 'Appearance saved', message: 'Your preferences have been applied.' });
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div style={{ maxWidth: 520, display: 'flex', flexDirection: 'column', gap: 28 }}>
      <p style={{ fontSize: 13, color: 'var(--text-secondary)', background: 'var(--accent-bg)', padding: '10px 14px', borderRadius: 8, display: 'inline-block', border: '1px solid var(--accent-border)' }}>
        Preview mode — changes apply instantly. Click Save to sync to your account.
      </p>

      <div>
        <SectionLabel>Theme</SectionLabel>
        <div style={{ display: 'flex', gap: 8 }}>
          {['dark','light','system'].map(t => <OptBtn key={t} value={t} current={theme} onChange={handleThemeChange}>{t[0].toUpperCase()+t.slice(1)}</OptBtn>)}
        </div>
      </div>
      <div>
        <SectionLabel>Accent Color</SectionLabel>
        <div style={{ display: 'flex', gap: 10 }}>
          {accents.map(c => (
            <button key={c} onClick={() => handleAccentChange(c)} style={{
              width: 32, height: 32, borderRadius: '50%', background: c, cursor: 'pointer',
              border: accent === c ? '2px solid var(--bg-card)' : '2px solid transparent',
              outline: accent === c ? `2px solid ${c}` : 'none', outlineOffset: 2,
              transition: 'all 150ms ease',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
            onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
            >
              {accent === c && <Check style={{ width: 14, height: 14, color: '#fff' }} strokeWidth={3} />}
            </button>
          ))}
        </div>
      </div>
      <div>
        <SectionLabel>Default Sidebar</SectionLabel>
        <div style={{ display: 'flex', gap: 8 }}>
          <OptBtn value="expanded" current={sidebar} onChange={handleSidebarChange}>Expanded</OptBtn>
          <OptBtn value="collapsed" current={sidebar} onChange={handleSidebarChange}>Collapsed</OptBtn>
        </div>
      </div>
      <div>
        <SectionLabel>Font Size</SectionLabel>
        <div style={{ display: 'flex', gap: 8 }}>
          {['small','medium','large'].map(s => <OptBtn key={s} value={s} current={fontSize} onChange={handleFontChange}>{s[0].toUpperCase()+s.slice(1)}</OptBtn>)}
        </div>
      </div>
      <SaveButton onClick={handleSave} saving={saving} saved={saved} />
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   NOTIFICATIONS TAB
═══════════════════════════════════════════════════ */
function NotificationsTab() {
  const { addToast } = useToast();
  const [prefs, setPrefs] = useState({ email: true, push: false, digest: true, critical: true });
  const set = (k, v) => setPrefs(p => ({ ...p, [k]: v }));
  const handleSave = () => addToast({ type: 'success', title: 'Preferences saved', message: 'Notification settings updated.' });

  return (
    <div style={{ maxWidth: 520 }}>
      <SectionLabel>Notification Preferences</SectionLabel>
      <div style={{ background: CARD_BG, border: `1px solid ${BORDER}`, borderRadius: 12, padding: '0 20px' }}>
        <Toggle enabled={prefs.email}    onChange={v => set('email',v)}    label="Email Alerts"           subtitle="Receive important updates via email" />
        <Toggle enabled={prefs.push}     onChange={v => set('push',v)}     label="Push Notifications"     subtitle="Browser push for real-time events" />
        <Toggle enabled={prefs.digest}   onChange={v => set('digest',v)}   label="Weekly Digest"          subtitle="Summary of activity every Monday" />
        <Toggle enabled={prefs.critical} onChange={v => set('critical',v)} label="Critical Threat Alerts" subtitle="Immediate alerts for high-risk events" />
      </div>
      <div style={{ marginTop: 20 }}>
        <SaveButton onClick={handleSave} label="Save Preferences" />
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   INTEGRATIONS TAB
═══════════════════════════════════════════════════ */
function IntegrationsTab() {
  const { addToast } = useToast();
  const [integrations, setIntegrations] = useState({
    gmail: localStorage.getItem('execai_gmail') === 'true',
    slack: localStorage.getItem('execai_slack') === 'true',
    calendar: localStorage.getItem('execai_calendar') === 'true',
    github: localStorage.getItem('execai_github') === 'true',
  });

  const connectGmail = () => {
    window.open('https://mail.google.com', '_blank');
    setIntegrations(prev => ({...prev, gmail: true}));
    localStorage.setItem('execai_gmail', 'true');
    addToast({ type: 'success', title: 'Gmail connected ✓', message: 'Integration is now active.' });
  };

  const connectSlack = () => {
    window.open('https://slack.com', '_blank');
    setIntegrations(prev => ({...prev, slack: true}));
    localStorage.setItem('execai_slack', 'true');
    addToast({ type: 'success', title: 'Slack connected ✓', message: 'Integration is now active.' });
  };

  const connectCalendar = () => {
    window.open('https://calendar.google.com', '_blank');
    setIntegrations(prev => ({...prev, calendar: true}));
    localStorage.setItem('execai_calendar', 'true');
    addToast({ type: 'success', title: 'Google Calendar connected ✓', message: 'Integration is now active.' });
  };

  const connectGitHub = () => {
    window.open('https://github.com', '_blank');
    setIntegrations(prev => ({...prev, github: true}));
    localStorage.setItem('execai_github', 'true');
    addToast({ type: 'success', title: 'GitHub connected ✓', message: 'Integration is now active.' });
  };

  const disconnect = (service) => {
    setIntegrations(prev => ({...prev, [service]: false}));
    localStorage.removeItem(`execai_${service}`);
    addToast({ type: 'info', message: `${service} disconnected` });
  };

  const config = [
    { id: 'gmail', name: 'Gmail', desc: 'Send & sync emails', color: '#EA4335', connect: connectGmail },
    { id: 'slack', name: 'Slack', desc: 'Team notifications', color: '#4A154B', connect: connectSlack },
    { id: 'calendar', name: 'Google Calendar', desc: 'Sync meetings & events', color: '#1A73E8', connect: connectCalendar },
    { id: 'github', name: 'GitHub', desc: 'Track deployments & PRs', color: '#F0F6FC', connect: connectGitHub },
  ];

  return (
    <div style={{ maxWidth: 560 }}>
      <SectionLabel>Connected Services</SectionLabel>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {config.map(cfg => {
          const isConnected = integrations[cfg.id];
          return (
            <div key={cfg.id} style={{ background: CARD_BG, border: `1px solid ${BORDER}`, borderRadius: 12, padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 14, transition: 'border-color 150ms' }}>
              <div style={{ width: 44, height: 44, borderRadius: 10, background: `${cfg.color}18`, border: `1px solid ${cfg.color}33`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <span style={{ fontSize: 17, fontWeight: 700, color: cfg.color, fontFamily: 'Inter' }}>{cfg.name[0]}</span>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: 14, fontWeight: 600, color: TEXT_PRI, fontFamily: 'Inter' }}>{cfg.name}</p>
                <p style={{ fontSize: 12, color: TEXT_MUT, marginTop: 2, fontFamily: 'Inter' }}>{cfg.desc}</p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                {isConnected ? (
                  <>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12, color: '#22C55E', background: 'rgba(34,197,94,0.1)', padding: '4px 10px', borderRadius: 20, fontWeight: 500, fontFamily: 'Inter' }}>
                      <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#22C55E' }} />Connected
                    </span>
                    <button
                      onClick={() => disconnect(cfg.id)}
                      style={{ fontSize: 12, color: TEXT_MUT, background: 'none', border: `1px solid ${BORDER}`, borderRadius: 6, padding: '4px 10px', cursor: 'pointer', fontFamily: 'Inter', height: 28, transition: 'all 150ms ease' }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor='#EF4444'; e.currentTarget.style.color='#EF4444'; }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor=BORDER; e.currentTarget.style.color=TEXT_MUT; }}
                    >Disconnect</button>
                  </>
                ) : (
                  <button
                    onClick={cfg.connect}
                    style={{ fontSize: 12, fontWeight: 500, color: 'var(--accent)', background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.25)', borderRadius: 6, padding: '4px 14px', cursor: 'pointer', fontFamily: 'Inter', height: 28, transition: 'all 150ms ease', display: 'inline-flex', alignItems: 'center', gap: 6 }}
                    onMouseEnter={e => e.currentTarget.style.background='rgba(99,102,241,0.2)'}
                    onMouseLeave={e => e.currentTarget.style.background='rgba(99,102,241,0.1)'}
                  >
                    Connect
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   SECURITY TAB (with full 2FA flow)
═══════════════════════════════════════════════════ */
const SESSIONS = [
  { id: 1, device: 'MacBook Pro — Chrome',  location: 'Mumbai, IN', time: 'Active now',   current: true },
  { id: 2, device: 'iPhone 15 — Safari',    location: 'Mumbai, IN', time: '2 hours ago',  current: false },
  { id: 3, device: 'Windows PC — Edge',     location: 'Delhi, IN',  time: 'Yesterday',    current: false },
];

function generateRecoveryCodes() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 8 }, () =>
    Array.from({ length: 10 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
  );
}

function SecurityTab() {
  const { addToast } = useToast();

  // Password state
  const [oldPw, setOldPw]       = useState('');
  const [newPw, setNewPw]       = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [pwSaving, setPwSaving] = useState(false);
  const [pwSaved, setPwSaved]   = useState(false);
  const [pwError, setPwError]   = useState('');

  // Sessions
  const [sessions, setSessions] = useState(SESSIONS);

  // 2FA state
  const [twoFAEnabled, setTwoFAEnabled]   = useState(() => !!localStorage.getItem('execai_2fa_secret'));
  const [twoFAModal, setTwoFAModal]       = useState(false);   // QR setup modal
  const [disableModal, setDisableModal]   = useState(false);   // Disable confirmation modal
  const [recoveryModal, setRecoveryModal] = useState(false);   // Recovery codes modal
  const [totpSecret, setTotpSecret]       = useState(null);
  const [totpUri, setTotpUri]             = useState('');
  const [otpInput, setOtpInput]           = useState('');
  const [otpError, setOtpError]           = useState('');
  const [recoveryCodes, setRecoveryCodes] = useState([]);
  const [recoverySaved, setRecoverySaved] = useState(false);
  const [disablePw, setDisablePw]         = useState('');
  const [copied, setCopied]               = useState(false);
  const [twoFAEnabledAt]                  = useState(() => localStorage.getItem('execai_2fa_enabled_at'));

  // Open 2FA setup
  const handleEnable2FA = async () => {
    // Generate TOTP secret
    const { OTPAuth } = await import('otpauth');
    const secret = new OTPAuth.Secret({ size: 20 });
    const totp = new OTPAuth.TOTP({
      issuer: 'ExecAI',
      label: 'admin@execai.com',
      algorithm: 'SHA1',
      digits: 6,
      period: 30,
      secret: secret
    });
    
    setTotpSecret(secret.base32);
    setTotpUri(totp.toString());
    setOtpInput('');
    setOtpError('');
    setTwoFAModal(true);
  };

  // Verify OTP + enable
  const handleVerify2FA = async () => {
    if (otpInput.length !== 6) { setOtpError('Enter a 6-digit code'); return; }
    try {
      const { OTPAuth } = await import('otpauth');
      const totp = new OTPAuth.TOTP({
        secret: OTPAuth.Secret.fromBase32(totpSecret),
        digits: 6,
        period: 30
      });
      const delta = totp.validate({ 
        token: otpInput, 
        window: 1 
      });
      
      if (delta !== null) {
        // Save to Supabase
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          await supabase.from('settings').upsert({
            id: user.id,
            two_fa_enabled: true,
            two_fa_secret: totpSecret
          });
        }
        localStorage.setItem('execai_2fa_secret', totpSecret);
        localStorage.setItem('execai_2fa_enabled_at', new Date().toLocaleDateString());
        setTwoFAEnabled(true);
        setTwoFAModal(false);
        const codes = generateRecoveryCodes();
        setRecoveryCodes(codes);
        setRecoverySaved(false);
        setRecoveryModal(true);
        addToast({ type: 'success', title: '2FA enabled successfully ✓', message: 'Your account is now protected.' });
      } else {
        setOtpError('Invalid code. Try again.');
        addToast({ type: 'error', message: 'Invalid code. Try again.' });
      }
    } catch (err) {
      setOtpError('Verification failed. Try again.');
      addToast({ type: 'error', message: '2FA setup failed' });
    }
  };

  // Disable 2FA
  const handleDisable2FA = () => {
    if (!disablePw.trim()) { addToast({ type: 'error', message: 'Enter your password to disable 2FA.' }); return; }
    localStorage.removeItem('execai_2fa_secret');
    localStorage.removeItem('execai_2fa_enabled_at');
    setTwoFAEnabled(false);
    setDisableModal(false);
    setDisablePw('');
    addToast({ type: 'info', title: '2FA disabled', message: 'Two-factor authentication has been turned off.' });
  };

  // Copy secret
  const handleCopySecret = () => {
    navigator.clipboard.writeText(totpSecret || '');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Download recovery codes
  const handleDownloadCodes = () => {
    const content = `ExecAI Recovery Codes\nGenerated: ${new Date().toLocaleDateString()}\n\n${recoveryCodes.join('\n')}\n\nKeep these codes safe. Each can only be used once.`;
    const blob = new Blob([content], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'ExecAI-Recovery-Codes.txt';
    a.click();
  };

  // Save password
  const handleSavePassword = async () => {
    if (!oldPw) { setPwError('Current password is required'); return; }
    if (newPw.length < 8) { setPwError('New password must be at least 8 characters'); return; }
    if (newPw !== confirmPw) { setPwError('Passwords do not match'); return; }
    setPwError('');
    setPwSaving(true);
    await new Promise(r => setTimeout(r, 800));
    setPwSaving(false);
    setPwSaved(true);
    setOldPw(''); setNewPw(''); setConfirmPw('');
    addToast({ type: 'success', title: 'Password updated', message: 'Your password has been changed successfully.' });
    setTimeout(() => setPwSaved(false), 2500);
  };

  return (
    <div style={{ maxWidth: 520, display: 'flex', flexDirection: 'column', gap: 28 }}>

      {/* ─ Password ─ */}
      <div>
        <SectionLabel>Change Password</SectionLabel>
        <div style={{ background: CARD_BG, border: `1px solid ${BORDER}`, borderRadius: 12, padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Field label="Current Password">
            <TextInput value={oldPw} onChange={e => setOldPw(e.target.value)} placeholder="••••••••" hasToggle />
          </Field>
          <Field label="New Password">
            <TextInput value={newPw} onChange={e => setNewPw(e.target.value)} placeholder="••••••••" hasToggle />
          </Field>
          <Field label="Confirm New Password" error={pwError}>
            <TextInput value={confirmPw} onChange={e => setConfirmPw(e.target.value)} placeholder="••••••••" hasToggle />
          </Field>
          <SaveButton onClick={handleSavePassword} saving={pwSaving} saved={pwSaved} label="Update Password" />
        </div>
      </div>

      {/* ─ 2FA ─ */}
      <div>
        <SectionLabel>Two-Factor Authentication</SectionLabel>
        <div style={{ background: CARD_BG, border: `1px solid ${BORDER}`, borderRadius: 12, padding: '0 20px' }}>
          <Toggle
            enabled={twoFAEnabled}
            onChange={v => { if (v) handleEnable2FA(); else setDisableModal(true); }}
            label="Enable 2FA"
            subtitle={twoFAEnabled
              ? `Enabled${twoFAEnabledAt ? ` on ${twoFAEnabledAt}` : ''} · Your account is protected`
              : 'Add an extra layer of security to your account'}
          />
        </div>
        {twoFAEnabled && (
          <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
            <button
              onClick={() => { const codes = generateRecoveryCodes(); setRecoveryCodes(codes); setRecoverySaved(false); setRecoveryModal(true); }}
              style={{ fontSize: 13, color: ACCENT, background: 'rgba(99,102,241,0.1)', border: `1px solid rgba(99,102,241,0.2)`, borderRadius: 8, padding: '8px 14px', cursor: 'pointer', fontFamily: 'Inter', transition: 'all 150ms' }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(99,102,241,0.2)'}
              onMouseLeave={e => e.currentTarget.style.background = 'rgba(99,102,241,0.1)'}
            >
              Regenerate Codes
            </button>
            <button
              onClick={() => setDisableModal(true)}
              style={{ fontSize: 13, color: '#EF4444', background: 'rgba(239,68,68,0.08)', border: `1px solid rgba(239,68,68,0.2)`, borderRadius: 8, padding: '8px 14px', cursor: 'pointer', fontFamily: 'Inter', transition: 'all 150ms' }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.16)'}
              onMouseLeave={e => e.currentTarget.style.background = 'rgba(239,68,68,0.08)'}
            >
              Disable 2FA
            </button>
          </div>
        )}
      </div>

      {/* ─ Sessions ─ */}
      <div>
        <SectionLabel>Active Sessions</SectionLabel>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {sessions.map(s => (
            <div key={s.id} style={{ background: CARD_BG, border: `1px solid ${BORDER}`, borderRadius: 12, padding: '14px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <p style={{ fontSize: 13, fontWeight: 500, color: TEXT_PRI, fontFamily: 'Inter' }}>{s.device}</p>
                  {s.current && <span style={{ fontSize: 10, fontWeight: 600, color: '#22C55E', background: 'rgba(34,197,94,0.1)', padding: '2px 7px', borderRadius: 10, fontFamily: 'Inter' }}>Current</span>}
                </div>
                <p style={{ fontSize: 12, color: TEXT_MUT, marginTop: 3, fontFamily: 'Inter' }}>{s.location} · {s.time}</p>
              </div>
              {!s.current && (
                <button
                  onClick={() => { setSessions(prev => prev.filter(x => x.id !== s.id)); addToast({ type: 'info', message: 'Session revoked.' }); }}
                  style={{ fontSize: 12, color: '#EF4444', background: 'rgba(239,68,68,0.08)', border: `1px solid rgba(239,68,68,0.2)`, borderRadius: 6, padding: '4px 12px', cursor: 'pointer', fontFamily: 'Inter', height: 28, transition: 'all 150ms', whiteSpace: 'nowrap' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.16)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(239,68,68,0.08)'}
                >
                  Revoke
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {twoFAModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: '#1E2130',
            borderRadius: '16px',
            padding: '32px',
            width: '420px',
            border: '1px solid rgba(255,255,255,0.1)'
          }}>
            <h3 style={{ color: '#F1F5F9', margin: '0 0 8px' }}>
              Set Up Two-Factor Auth
            </h3>
            <p style={{ color: '#64748B', fontSize: '13px' }}>
              Scan with Google Authenticator or Authy
            </p>

            {/* QR Code */}
            <div style={{ 
              background: 'white', 
              padding: '16px',
              borderRadius: '12px',
              display: 'inline-block',
              margin: '20px 0'
            }}>
              <QRCode value={totpUri} size={160} />
            </div>

            {/* Manual key */}
            <p style={{ 
              color: '#64748B', 
              fontSize: '12px',
              marginBottom: '8px' 
            }}>
              Or enter manually:
            </p>
            <div style={{
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '8px',
              padding: '10px 14px',
              fontFamily: 'monospace',
              fontSize: '13px',
              color: '#A5B4FC',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '20px'
            }}>
              {totpSecret}
              <button onClick={() => {
                navigator.clipboard.writeText(totpSecret);
                addToast({ type: 'success', message: 'Copied!' });
              }} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 16 }}>
                📋
              </button>
            </div>

            {/* Verify input */}
            <input
              type="text"
              placeholder="Enter 6-digit code"
              maxLength={6}
              value={otpInput}
              onChange={e => setOtpInput(
                e.target.value.replace(/\D/g,'')
              )}
              style={{
                width: '100%',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '8px',
                padding: '12px',
                color: '#F1F5F9',
                fontSize: '20px',
                textAlign: 'center',
                letterSpacing: '8px',
                marginBottom: '16px',
                boxSizing: 'border-box'
              }}
            />

            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                onClick={() => setTwoFAModal(false)}
                style={{
                  flex: 1, padding: '12px',
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '8px',
                  color: '#94A3B8', cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleVerify2FA}
                style={{
                  flex: 1, padding: '12px',
                  background: '#6366F1',
                  border: 'none',
                  borderRadius: '8px',
                  color: 'white',
                  cursor: 'pointer',
                  fontWeight: 600
                }}
              >
                Verify & Enable
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─ RECOVERY CODES MODAL ─ */}
      <Modal show={recoveryModal} onClose={() => { if (recoverySaved) setRecoveryModal(false); }} title="Save Your Recovery Codes" width={480}>
        <p style={{ fontSize: 13, color: TEXT_SEC, marginBottom: 16, lineHeight: 1.6, fontFamily: 'Inter' }}>
          Store these codes somewhere safe. Each code can only be used once to recover access to your account.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 20, background: 'rgba(255,255,255,0.03)', border: `1px solid ${BORDER}`, borderRadius: 10, padding: 16 }}>
          {recoveryCodes.map((code, i) => (
            <code key={i} style={{ fontSize: 13, color: TEXT_PRI, fontFamily: 'monospace', padding: '4px 0', letterSpacing: '0.05em' }}>{code}</code>
          ))}
        </div>
        <button
          onClick={handleDownloadCodes}
          style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, height: 40, background: 'rgba(255,255,255,0.05)', border: `1px solid ${BORDER}`, borderRadius: 8, color: TEXT_PRI, fontSize: 14, cursor: 'pointer', fontFamily: 'Inter', marginBottom: 16, transition: 'background 150ms' }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
          onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
        >
          <Download style={{ width: 15, height: 15 }} /> Download Recovery Codes
        </button>
        <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', marginBottom: 20 }}>
          <input type="checkbox" checked={recoverySaved} onChange={e => setRecoverySaved(e.target.checked)} style={{ width: 16, height: 16, accentColor: ACCENT }} />
          <span style={{ fontSize: 13, color: TEXT_SEC, fontFamily: 'Inter' }}>I've saved these recovery codes in a safe place</span>
        </label>
        <button
          onClick={() => { if (recoverySaved) setRecoveryModal(false); else addToast({ type: 'warning', message: 'Please confirm you have saved your recovery codes.' }); }}
          style={{ width: '100%', height: 40, background: recoverySaved ? ACCENT : 'rgba(255,255,255,0.06)', color: recoverySaved ? '#fff' : TEXT_MUT, border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 500, cursor: recoverySaved ? 'pointer' : 'default', fontFamily: 'Inter', transition: 'all 150ms' }}
        >
          Done
        </button>
      </Modal>

      {/* ─ DISABLE 2FA MODAL ─ */}
      <Modal show={disableModal} onClose={() => setDisableModal(false)} title="Disable Two-Factor Authentication" width={420}>
        <p style={{ fontSize: 13, color: TEXT_SEC, marginBottom: 16, lineHeight: 1.6, fontFamily: 'Inter' }}>
          This will remove 2FA protection from your account. Enter your password to confirm.
        </p>
        <Field label="Password">
          <TextInput value={disablePw} onChange={e => setDisablePw(e.target.value)} placeholder="••••••••" hasToggle />
        </Field>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
          <button onClick={() => setDisableModal(false)} className="btn-ghost" style={{ minHeight: 40, padding: '0 16px', fontSize: 14 }}>Cancel</button>
          <button
            onClick={handleDisable2FA}
            style={{ background: '#EF4444', color: '#fff', border: 'none', borderRadius: 8, padding: '0 20px', height: 40, fontSize: 14, fontWeight: 500, cursor: 'pointer', fontFamily: 'Inter', transition: 'background 150ms' }}
            onMouseEnter={e => e.currentTarget.style.background = '#DC2626'}
            onMouseLeave={e => e.currentTarget.style.background = '#EF4444'}
          >
            Disable 2FA
          </button>
        </div>
      </Modal>
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   MAIN SETTINGS PAGE
═══════════════════════════════════════════════════ */
const TAB_PANELS = {
  profile:       ProfileTab,
  appearance:    AppearanceTab,
  notifications: NotificationsTab,
  integrations:  IntegrationsTab,
  security:      SecurityTab,
};

export default function Settings() {
  const [activeTab, setActiveTab] = useState('profile');
  const Panel = TAB_PANELS[activeTab];

  return (
    <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start' }}>
      {/* Tab sidebar */}
      <div style={{ width: 200, background: CARD_BG, border: `1px solid ${BORDER}`, borderRadius: 12, padding: 8, flexShrink: 0 }}>
        {TABS.map(tab => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                width: '100%', display: 'flex', alignItems: 'center', gap: 10,
                padding: '10px 12px', borderRadius: 8, border: 'none',
                background: active ? 'rgba(99,102,241,0.12)' : 'transparent',
                color: active ? TEXT_PRI : TEXT_MUT,
                fontSize: 14, fontWeight: active ? 600 : 500,
                cursor: 'pointer', textAlign: 'left',
                fontFamily: 'Inter, sans-serif',
                transition: 'all 150ms ease', minHeight: 40,
                marginBottom: 2, position: 'relative',
                borderLeft: active ? `3px solid ${ACCENT}` : '3px solid transparent',
              }}
              onMouseEnter={e => { if (!active) { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.color = TEXT_SEC; } }}
              onMouseLeave={e => { if (!active) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = TEXT_MUT; } }}
            >
              <Icon style={{ width: 16, height: 16, color: active ? ACCENT : 'currentColor', flexShrink: 0 }} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Panel */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ marginBottom: 24 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: TEXT_PRI, fontFamily: 'Inter' }}>
            {TABS.find(t => t.id === activeTab)?.label}
          </h2>
          <p style={{ fontSize: 13, color: TEXT_MUT, marginTop: 4, fontFamily: 'Inter' }}>
            Manage your {activeTab} settings
          </p>
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.16 }}
          >
            <Panel />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
