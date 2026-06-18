'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Sparkles, Mail, User, ShieldAlert, Check } from 'lucide-react';

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    // If URL contains guest=true, trigger guest login automatically
    if (searchParams.get('guest') === 'true') {
      handleGuestLogin();
    }

    // Check for Google OAuth errors
    const oauthError = searchParams.get('error');
    if (oauthError) {
      if (oauthError === 'OAuthDenied') {
        setError('Access denied. Please approve Google authentication.');
      } else if (oauthError === 'ConfigError') {
        setError('Google Sign-In is not fully configured on the server. Make sure GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are in .env.');
      } else {
        setError(`Google Sign-In failed (${oauthError}). Please try again.`);
      }
    }
  }, [searchParams]);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, name, isGuest: false }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');

      setSuccess(true);
      setTimeout(() => {
        router.push('/dashboard');
        router.refresh();
      }, 1000);
    } catch (err: any) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  const handleGuestLogin = async () => {
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isGuest: true }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Guest session failed');

      setSuccess(true);
      setTimeout(() => {
        router.push('/dashboard');
        router.refresh();
      }, 1000);
    } catch (err: any) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    setLoading(true);
    setError('');
    router.push('/api/auth/google');
  };

  return (
    <div className="glass-card animate-slide-up" style={{
      width: '100%',
      maxWidth: '450px',
      padding: '40px',
      position: 'relative',
      zIndex: 10,
    }}>
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <div style={{
          display: 'inline-flex',
          background: 'var(--gradient-primary)',
          width: '48px',
          height: '48px',
          borderRadius: '12px',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#060813',
          fontWeight: 'bold',
          fontSize: '24px',
          marginBottom: '16px'
        }}>
          P
        </div>
        <h2 style={{ fontFamily: 'var(--font-outfit)', fontSize: '28px', marginBottom: '8px' }}>Welcome to PrepVoice</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Sign in to save your mock interview sessions and track progress.</p>
      </div>

      {error && (
        <div style={{
          background: 'rgba(244, 63, 94, 0.1)',
          border: '1px solid rgba(244, 63, 94, 0.2)',
          borderRadius: '8px',
          padding: '12px',
          fontSize: '13px',
          color: 'var(--accent-rose)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          marginBottom: '20px'
        }}>
          <ShieldAlert size={16} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}

      {success ? (
        <div style={{
          textAlign: 'center',
          padding: '20px 0',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '12px'
        }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            background: 'var(--accent-emerald)',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 15px rgba(16, 185, 129, 0.4)'
          }}>
            <Check size={20} />
          </div>
          <p style={{ fontWeight: 500, color: 'var(--accent-emerald)' }}>Session authorized successfully!</p>
          <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Redirecting to candidate dashboard...</p>
        </div>
      ) : (
        <>
          {/* Google Login Button */}
          <button
            onClick={handleGoogleLogin}
            className="btn btn-secondary"
            style={{ 
              width: '100%', 
              padding: '14px', 
              display: 'flex', 
              justifyContent: 'center', 
              alignItems: 'center', 
              gap: '10px',
              border: '1px solid rgba(255,255,255,0.08)',
              background: 'rgba(255,255,255,0.03)'
            }}
            disabled={loading}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            {loading ? 'Redirecting to Google...' : 'Continue with Google'}
          </button>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            margin: '20px 0',
            color: 'var(--text-muted)',
            fontSize: '12px'
          }}>
            <hr style={{ flex: 1, border: 'none', borderTop: '1px solid var(--border-color)' }} />
            <span style={{ padding: '0 12px' }}>OR</span>
            <hr style={{ flex: 1, border: 'none', borderTop: '1px solid var(--border-color)' }} />
          </div>

          <form onSubmit={handleEmailLogin} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 500 }}>Name (Optional)</label>
              <div style={{ position: 'relative' }}>
                <User size={16} style={{ position: 'absolute', left: '16px', top: '14px', color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  placeholder="Your Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="glass-input"
                  style={{ paddingLeft: '44px' }}
                  disabled={loading}
                />
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 500 }}>Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} style={{ position: 'absolute', left: '16px', top: '14px', color: 'var(--text-muted)' }} />
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="glass-input"
                  style={{ paddingLeft: '44px' }}
                  disabled={loading}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '14px', marginTop: '8px' }}
              disabled={loading}
            >
              {loading ? 'Authenticating...' : 'Sign In with Email'}
            </button>
          </form>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            margin: '20px 0',
            color: 'var(--text-muted)',
            fontSize: '12px'
          }}>
            <hr style={{ flex: 1, border: 'none', borderTop: '1px solid var(--border-color)' }} />
            <span style={{ padding: '0 12px' }}>OR</span>
            <hr style={{ flex: 1, border: 'none', borderTop: '1px solid var(--border-color)' }} />
          </div>

          <button
            onClick={handleGuestLogin}
            className="btn btn-secondary"
            style={{ width: '100%', padding: '14px', display: 'flex', justifyContent: 'center', gap: '8px' }}
            disabled={loading}
          >
            <Sparkles size={16} style={{ color: 'var(--accent-cyan)' }} />
            {loading ? 'Setting up Guest...' : 'Continue as Guest (No Email)'}
          </button>
        </>
      )}

      <div style={{ textAlign: 'center', marginTop: '24px' }}>
        <Link href="/" style={{ fontSize: '13px', color: 'var(--text-muted)', textDecoration: 'underline' }}>
          Back to Home
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Background elements */}
      <div className="glow-blur" style={{ top: '20%', left: '15%', background: 'var(--accent-violet)', width: '400px', height: '400px' }}></div>
      <div className="glow-blur" style={{ bottom: '20%', right: '15%', background: 'var(--accent-cyan)', width: '450px', height: '450px' }}></div>

      <Suspense fallback={
        <div style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Loading authentication configuration...</div>
      }>
        <LoginFormContent />
      </Suspense>
    </div>
  );
}
