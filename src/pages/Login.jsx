import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Eye, EyeOff, Loader2, Sparkles, ChevronRight } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useToast } from '../components/Toast';

export default function Login() {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [mode, setMode] = useState('signin'); // 'signin' | 'signup' | 'forgot'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSignIn = async (e) => {
    e.preventDefault();
    if (!email || !password) { addToast({ type: 'error', message: 'Fill in all fields.' }); return; }
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) addToast({ type: 'error', title: 'Sign in failed', message: error.message });
    else navigate('/');
    setLoading(false);
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    if (!email || !password || !fullName) { addToast({ type: 'error', message: 'Fill in all fields.' }); return; }
    if (password.length < 6) { addToast({ type: 'error', message: 'Password must be at least 6 characters.' }); return; }
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email, password,
      options: { data: { full_name: fullName } },
    });
    if (error) addToast({ type: 'error', title: 'Sign up failed', message: error.message });
    else {
      addToast({ type: 'success', title: 'Account created!', message: 'Check your email to confirm.', duration: 5000 });
      setMode('signin');
    }
    setLoading(false);
  };

  const handleForgot = async (e) => {
    e.preventDefault();
    if (!email) { addToast({ type: 'error', message: 'Enter your email address.' }); return; }
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + '/reset-password',
    });
    if (error) addToast({ type: 'error', message: error.message });
    else addToast({ type: 'success', title: 'Reset link sent', message: 'Check your email inbox.', duration: 5000 });
    setLoading(false);
  };

  const inputStyle = (focused) => ({
    width: '100%', height: 48, borderRadius: 12,
    background: 'rgba(255,255,255,0.03)',
    border: `1px solid ${focused ? 'var(--accent)' : 'rgba(255,255,255,0.08)'}`,
    padding: '0 16px',
    fontSize: 15, color: '#F1F5F9', outline: 'none',
    fontFamily: 'Inter, sans-serif',
    boxShadow: focused ? '0 0 0 4px rgba(99,102,241,0.15)' : 'none',
    transition: 'border-color 200ms ease, box-shadow 200ms ease, background 200ms ease',
  });

  return (
    <div style={{
      minHeight: '100vh', 
      background: '#090A10', // Deep dark aesthetic
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      fontFamily: 'Inter, sans-serif',
      position: 'relative',
      overflow: 'hidden'
    }}>
      
      {/* ─── Animated Background Effects ─── */}
      <motion.div 
        animate={{ scale: [1, 1.2, 1], rotate: [0, 90, 0] }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        style={{ position: 'absolute', top: '-10%', left: '-10%', width: '60vw', height: '60vw', borderRadius: '50%', background: 'radial-gradient(circle, rgba(99,102,241,0.08) 0%, rgba(99,102,241,0) 70%)', filter: 'blur(80px)', pointerEvents: 'none' }} 
      />
      <motion.div 
        animate={{ scale: [1, 1.5, 1], rotate: [0, -90, 0] }}
        transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
        style={{ position: 'absolute', bottom: '-20%', right: '-10%', width: '50vw', height: '50vw', borderRadius: '50%', background: 'radial-gradient(circle, rgba(139,92,246,0.08) 0%, rgba(139,92,246,0) 70%)', filter: 'blur(80px)', pointerEvents: 'none' }} 
      />

      {/* ─── Glassmorphism Container ─── */}
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        style={{
          width: 440, 
          background: 'rgba(30, 33, 48, 0.4)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: 24, 
          padding: 48,
          boxShadow: '0 32px 80px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.1)',
          position: 'relative', 
          zIndex: 1,
        }}
      >
        {/* Logo */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 40 }}>
          <motion.div 
            whileHover={{ scale: 1.05, rotate: 5 }}
            transition={{ type: 'spring', stiffness: 300 }}
            style={{
              width: 56, height: 56, borderRadius: 16,
              background: 'linear-gradient(135deg, var(--accent), #8B5CF6)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              marginBottom: 20,
              boxShadow: '0 12px 32px rgba(99,102,241,0.4), inset 0 2px 0 rgba(255,255,255,0.2)',
              position: 'relative'
            }}
          >
            <Zap style={{ width: 28, height: 28, color: '#fff' }} strokeWidth={2.5} />
            <Sparkles style={{ position: 'absolute', top: -6, right: -6, color: '#FCD34D', width: 14, height: 14 }} />
          </motion.div>
          <h1 style={{ fontSize: 28, fontWeight: 700, color: '#F8FAFC', letterSpacing: '-0.5px', marginBottom: 6 }}>ExecAI</h1>
          <p style={{ fontSize: 14, color: '#94A3B8', textAlign: 'center' }}>Enterprise Command Center</p>
        </div>

        {/* Mode tabs (signin / signup) */}
        {mode !== 'forgot' && (
          <div style={{ display: 'flex', marginBottom: 32, background: 'rgba(0,0,0,0.2)', borderRadius: 10, padding: 4, border: '1px solid rgba(255,255,255,0.05)' }}>
            {['signin', 'signup'].map(m => (
              <button
                key={m}
                onClick={() => setMode(m)}
                style={{
                  flex: 1, height: 40, borderRadius: 8, border: 'none',
                  background: mode === m ? 'rgba(255,255,255,0.1)' : 'transparent',
                  color: mode === m ? '#fff' : '#64748B',
                  fontSize: 14, fontWeight: 600, cursor: 'pointer',
                  transition: 'all 200ms ease', fontFamily: 'Inter',
                  boxShadow: mode === m ? '0 4px 12px rgba(0,0,0,0.2)' : 'none',
                }}
              >
                {m === 'signin' ? 'Sign In' : 'Sign Up'}
              </button>
            ))}
          </div>
        )}

        {/* Form */}
        <AnimatePresence mode="wait">
          <motion.form 
            key={mode}
            initial={{ opacity: 0, x: mode === 'signup' ? 20 : -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: mode === 'signup' ? -20 : 20 }}
            transition={{ duration: 0.2 }}
            onSubmit={mode === 'signin' ? handleSignIn : mode === 'signup' ? handleSignUp : handleForgot}
          >
            {mode === 'forgot' && (
              <div style={{ textAlign: 'center', marginBottom: 32 }}>
                <h2 style={{ fontSize: 18, fontWeight: 600, color: '#F8FAFC', marginBottom: 8 }}>Reset Password</h2>
                <p style={{ fontSize: 14, color: '#94A3B8' }}>Enter your email and we'll send a recovery link.</p>
              </div>
            )}

            {mode === 'signup' && (
              <div style={{ marginBottom: 20 }}>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#cbd5e1', marginBottom: 8 }}>Full Name</label>
                <InputField value={fullName} onChange={setFullName} placeholder="e.g. Jane Doe" inputStyle={inputStyle} />
              </div>
            )}

            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#cbd5e1', marginBottom: 8 }}>Email Address</label>
              <InputField value={email} onChange={setEmail} placeholder="admin@execai.com" type="email" inputStyle={inputStyle} />
            </div>

            {mode !== 'forgot' && (
              <div style={{ marginBottom: 28 }}>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#cbd5e1', marginBottom: 8 }}>Password</label>
                <div style={{ position: 'relative' }}>
                  <InputField value={password} onChange={setPassword} placeholder="••••••••" type={showPw ? 'text' : 'password'} inputStyle={inputStyle} padRight />
                  <button
                    type="button"
                    onClick={() => setShowPw(s => !s)}
                    style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8', display: 'flex', padding: 4, borderRadius: '50%' }}
                  >
                    {showPw ? <EyeOff style={{ width: 18, height: 18 }} /> : <Eye style={{ width: 18, height: 18 }} />}
                  </button>
                </div>
                {mode === 'signin' && (
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
                    <button
                      type="button"
                      onClick={() => setMode('forgot')}
                      style={{ background: 'none', border: 'none', color: 'var(--accent)', fontSize: 13, fontWeight: 500, cursor: 'pointer', fontFamily: 'Inter' }}
                    >
                      Forgot password?
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Submit */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={loading}
              style={{
                width: '100%', height: 48, borderRadius: 12, border: 'none',
                background: loading ? '#4F52C9' : 'linear-gradient(135deg, var(--accent), #8B5CF6)',
                color: '#fff', fontSize: 15, fontWeight: 600, cursor: loading ? 'wait' : 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                fontFamily: 'Inter', transition: 'opacity 200ms',
                boxShadow: '0 8px 24px rgba(99,102,241,0.4)',
                marginTop: mode === 'forgot' ? 32 : 0
              }}
            >
              {loading && <Loader2 style={{ width: 18, height: 18, animation: 'spin 1s linear infinite' }} />}
              {!loading && (mode === 'signin' ? 'Sign In' : mode === 'signup' ? 'Create Account' : 'Send Reset Link')}
              {!loading && <ChevronRight style={{ width: 18, height: 18 }} />}
            </motion.button>

            {/* Back to sign in from forgot */}
            {mode === 'forgot' && (
              <button
                type="button"
                onClick={() => setMode('signin')}
                style={{ width: '100%', textAlign: 'center', background: 'none', border: 'none', color: '#94A3B8', fontSize: 14, cursor: 'pointer', marginTop: 24, fontFamily: 'Inter', fontWeight: 500 }}
              >
                ← Back to Sign In
              </button>
            )}
          </motion.form>
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

/* ─── Reusable input ─── */
function InputField({ value, onChange, placeholder, type = 'text', inputStyle, padRight }) {
  const [focused, setFocused] = useState(false);
  return (
    <input
      type={type}
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={{ ...inputStyle(focused), ...(padRight ? { paddingRight: 46 } : {}) }}
    />
  );
}
