'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface User { id: string; name: string; email: string; status: string; approvedDate?: string; }
interface Problem { id: string; dayNumber: number; title: string; difficulty: string; tags: string[]; }

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [problems, setProblems] = useState<Problem[]>([]);
  const [loading, setLoading] = useState(true);
  const [requesting, setRequesting] = useState(false);
  const [reqMsg, setReqMsg] = useState('');
  const [reqSent, setReqSent] = useState(false);
  const [reqError, setReqError] = useState('');
  const [showReqForm, setShowReqForm] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me').then(r => r.json()).then(d => {
      if (d.role === 'admin') { router.replace('/admin'); return; }
      if (!d.id) { router.replace('/'); return; }
      setUser(d);
    }).catch(() => router.replace('/'));
  }, [router]);

  useEffect(() => {
    if (!user) return;
    if (user.status === 'approved') {
      fetch('/api/problems').then(r => r.json()).then(d => setProblems(d.problems || [])).finally(() => setLoading(false));
    } else { setLoading(false); }
  }, [user]);

  const logout = async () => { await fetch('/api/auth/logout', { method: 'POST' }); router.push('/'); };
  const requestAccess = async () => {
    setRequesting(true); setReqError('');
    try {
      const res = await fetch('/api/access', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: reqMsg }) });
      const data = await res.json();
      if (!res.ok) { setReqError(data.error); } else { setReqSent(true); setShowReqForm(false); }
    } catch { setReqError('Network error'); } finally { setRequesting(false); }
  };

  const daysPassed = user?.approvedDate ? Math.floor((new Date().getTime() - new Date(user.approvedDate).setHours(0,0,0,0)) / 86400000) + 1 : 0;

  if (loading) return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><span className="spinner" /></div>;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      {/* Nav */}
      <nav style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', padding: '0 24px', height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 100 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <svg width="28" height="28" viewBox="0 0 40 40" fill="none"><rect width="40" height="40" rx="10" fill="#238636"/><path d="M10 28 L20 12 L30 28" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/><path d="M14 22 L26 22" stroke="white" strokeWidth="2.5" strokeLinecap="round"/></svg>
          <span style={{ fontWeight: '700', fontSize: '16px' }}>DSA Practice</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span style={{ fontSize: '14px', color: 'var(--text-muted)' }}>👋 {user?.name}</span>
          <button className="btn btn-ghost btn-sm" onClick={logout}>Sign out</button>
        </div>
      </nav>

      <div className="page-wrap" style={{ paddingTop: '32px', paddingBottom: '48px' }}>
        {/* Status banner */}
        {user?.status === 'pending' && (
          <div style={{ background: 'rgba(210,153,34,0.1)', border: '1px solid rgba(210,153,34,0.4)', borderRadius: 'var(--radius-lg)', padding: '20px 24px', marginBottom: '24px' }} className="fade-in">
            <h3 style={{ fontSize: '16px', fontWeight: '600', color: 'var(--warning)', marginBottom: '8px' }}>⏳ Access Pending</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '16px' }}>Your account is registered but you need admin approval to access problems. Send a request below.</p>
            {reqSent ? (
              <div style={{ color: 'var(--success)', fontSize: '14px', fontWeight: '500' }}>✅ Request sent! Admin will review and notify you by email.</div>
            ) : showReqForm ? (
              <div>
                <textarea className="input" placeholder="Optional: introduce yourself or explain why you want access..." value={reqMsg} onChange={e => setReqMsg(e.target.value)} rows={3} style={{ marginBottom: '10px', resize: 'vertical' }} />
                {reqError && <div style={{ color: 'var(--error)', fontSize: '13px', marginBottom: '8px' }}>{reqError}</div>}
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button className="btn btn-primary btn-sm" onClick={requestAccess} disabled={requesting}>{requesting ? <span className="spinner" style={{ width: 14, height: 14 }} /> : '📤 Send Request'}</button>
                  <button className="btn btn-ghost btn-sm" onClick={() => setShowReqForm(false)}>Cancel</button>
                </div>
              </div>
            ) : (
              <button className="btn btn-accent btn-sm" onClick={() => setShowReqForm(true)}>📤 Request Access</button>
            )}
          </div>
        )}

        {user?.status === 'rejected' && (
          <div style={{ background: 'rgba(248,81,73,0.1)', border: '1px solid rgba(248,81,73,0.3)', borderRadius: 'var(--radius-lg)', padding: '20px 24px', marginBottom: '24px' }} className="fade-in">
            <h3 style={{ fontSize: '16px', fontWeight: '600', color: 'var(--error)', marginBottom: '6px' }}>❌ Access Declined</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '12px' }}>Your access request was declined. You may try requesting again.</p>
            {reqSent ? (
              <div style={{ color: 'var(--success)', fontSize: '14px' }}>✅ New request sent!</div>
            ) : (
              <button className="btn btn-ghost btn-sm" onClick={() => setShowReqForm(true)}>🔄 Request Again</button>
            )}
            {showReqForm && (
              <div style={{ marginTop: '12px' }}>
                <textarea className="input" placeholder="Message to admin..." value={reqMsg} onChange={e => setReqMsg(e.target.value)} rows={3} style={{ marginBottom: '10px' }} />
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button className="btn btn-primary btn-sm" onClick={requestAccess} disabled={requesting}>{requesting ? <span className="spinner" style={{ width: 14, height: 14 }} /> : 'Send'}</button>
                  <button className="btn btn-ghost btn-sm" onClick={() => setShowReqForm(false)}>Cancel</button>
                </div>
              </div>
            )}
          </div>
        )}

        {user?.status === 'approved' && (
          <>
            {/* Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: '16px', marginBottom: '32px' }} className="fade-in">
              {[
                { label: 'Day Streak', value: `Day ${daysPassed}`, icon: '🔥', color: 'var(--warning)' },
                { label: 'Problems Unlocked', value: problems.length, icon: '🔓', color: 'var(--accent-hover)' },
                { label: 'Status', value: 'Active', icon: '✅', color: 'var(--success)' },
              ].map(s => (
                <div key={s.label} className="card" style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '28px', marginBottom: '6px' }}>{s.icon}</div>
                  <div style={{ fontSize: '22px', fontWeight: '700', color: s.color }}>{s.value}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>{s.label}</div>
                </div>
              ))}
            </div>

            {/* Problems list */}
            <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '16px' }}>Your Problems</h2>
            {problems.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', padding: '48px' }}>
                <div style={{ fontSize: '48px', marginBottom: '12px' }}>📭</div>
                <p style={{ color: 'var(--text-muted)' }}>No problems added yet. Check back tomorrow!</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '12px' }}>
                {problems.map(p => (
                  <div key={p.id} className="card" style={{ display: 'flex', alignItems: 'center', gap: '16px', cursor: 'pointer', transition: 'border-color 0.15s', padding: '16px 20px' }}
                    onClick={() => router.push(`/problem/${p.id}`)}
                    onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--accent)')}
                    onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}>
                    <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: 'var(--surface3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', fontWeight: '700', color: 'var(--text-muted)', flexShrink: 0 }}>
                      {p.dayNumber}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                        <span style={{ fontWeight: '600', fontSize: '15px' }}>Day {p.dayNumber}: {p.title}</span>
                        <span className={`badge badge-${p.difficulty.toLowerCase()}`}>{p.difficulty}</span>
                      </div>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        {p.tags.map(t => <span key={t} className="tag">{t}</span>)}
                      </div>
                    </div>
                    <div style={{ color: 'var(--text-faint)', fontSize: '20px' }}>›</div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
