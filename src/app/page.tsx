'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();
  const [tab, setTab] = useState<'user'|'admin'>('user');
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me').then(r => r.json()).then(d => {
      if (d.role === 'admin') router.replace('/admin');
      else if (d.id) router.replace('/dashboard');
    }).catch(() => {});
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const res = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, isAdmin: tab === 'admin' }) });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      router.push(tab === 'admin' ? '/admin' : '/dashboard');
    } catch { setError('Network error'); } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #0d1117 0%, #161b22 100%)', padding: '24px' }}>
      {/* Logo */}
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
          <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
            <rect width="40" height="40" rx="10" fill="#238636"/>
            <path d="M10 28 L20 12 L30 28" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
            <path d="M14 22 L26 22" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
          </svg>
          <span style={{ fontSize: '28px', fontWeight: '700', color: '#e6edf3', letterSpacing: '-0.5px' }}>DSA Practice</span>
        </div>
        <p style={{ color: '#8b949e', fontSize: '15px' }}>Daily problems · Code editor · Step visualizer</p>
      </div>

      <div className="card" style={{ width: '100%', maxWidth: '420px' }}>
        {/* Tabs */}
        <div style={{ display: 'flex', background: 'var(--surface3)', borderRadius: '8px', padding: '4px', marginBottom: '24px' }}>
          {(['user','admin'] as const).map(t => (
            <button key={t} onClick={() => { setTab(t); setError(''); }} style={{ flex: 1, padding: '8px', borderRadius: '6px', border: 'none', fontSize: '14px', fontWeight: '500', background: tab === t ? 'var(--surface2)' : 'transparent', color: tab === t ? 'var(--text)' : 'var(--text-muted)', transition: 'all 0.15s', cursor: 'pointer' }}>
              {t === 'user' ? '👤 User Login' : '🔐 Admin Login'}
            </button>
          ))}
        </div>

        <form onSubmit={handleLogin}>
          <div style={{ marginBottom: '16px' }}>
            <label className="label">Email</label>
            <input className="input" type="email" placeholder="your@email.com" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required />
          </div>
          <div style={{ marginBottom: '20px' }}>
            <label className="label">Password</label>
            <input className="input" type="password" placeholder="••••••••" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} required />
          </div>
          {error && <div style={{ background: 'rgba(248,81,73,0.1)', border: '1px solid var(--error)', borderRadius: '6px', padding: '10px 14px', color: 'var(--error)', fontSize: '13px', marginBottom: '16px' }}>{error}</div>}
          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '10px' }} disabled={loading}>
            {loading ? <span className="spinner" /> : `Sign In${tab === 'admin' ? ' as Admin' : ''}`}
          </button>
        </form>

        {tab === 'user' && (
          <p style={{ textAlign: 'center', marginTop: '16px', color: 'var(--text-muted)', fontSize: '14px' }}>
            No account? <a href="/register" style={{ color: 'var(--accent-hover)' }}>Register here</a>
          </p>
        )}
      </div>
    </div>
  );
}
