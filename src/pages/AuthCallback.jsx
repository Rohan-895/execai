import React, { useEffect } from 'react';
import { Loader2 } from 'lucide-react';

/**
 * Handles OAuth redirect callbacks.
 * Reads token from URL hash (implicit grant) or query params,
 * stores in localStorage, and notifies the opener window.
 */
export default function AuthCallback() {
  useEffect(() => {
    // Parse token from URL hash (Google implicit flow: #access_token=...)
    const hash = Object.fromEntries(
      window.location.hash.replace('#', '').split('&').map(p => p.split('='))
    );
    // Parse state from query params or hash
    const params = new URLSearchParams(window.location.search);
    const service = hash.state || params.get('state') || 'unknown';
    const token   = hash.access_token || params.get('code') || null;

    const KEY_MAP = {
      gmail:    'execai_gmail_token',
      slack:    'execai_slack_token',
      calendar: 'execai_calendar_token',
      github:   'execai_github_token',
    };

    if (token && KEY_MAP[service]) {
      localStorage.setItem(KEY_MAP[service], token);

      // Notify opener window (popup flow)
      if (window.opener) {
        window.opener.postMessage({ type: 'OAUTH_SUCCESS', service, token }, window.location.origin);
        window.close();
        return;
      }

      // Redirect flow (GitHub) — go back to settings
      window.location.href = '/settings';
    } else {
      // No token — redirect back
      setTimeout(() => { window.location.href = '/settings'; }, 2000);
    }
  }, []);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#13151F', fontFamily: 'Inter' }}>
      <Loader2 style={{ width: 40, height: 40, color: 'var(--accent)', animation: 'spin 1s linear infinite', marginBottom: 16 }} />
      <p style={{ color: '#94A3B8', fontSize: 15 }}>Completing authentication...</p>
    </div>
  );
}
