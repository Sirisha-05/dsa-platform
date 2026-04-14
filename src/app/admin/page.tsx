'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface Request { id: string; userName: string; userEmail: string; message: string; status: string; requestedAt: string; }
interface User { id: string; name: string; email: string; status: string; joinedDate: string; approvedDate?: string; }
interface Problem { id: string; dayNumber: number; title: string; difficulty: string; tags: string[]; createdAt: string; }

export default function AdminDashboard() {
  const router = useRouter();
  const [tab, setTab] = useState<'requests'|'users'|'problems'>('requests');
  const [requests, setRequests] = useState<Request[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [problems, setProblems] = useState<Problem[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string|null>(null);
  const [toast, setToast] = useState('');

  useEffect(() => {
    fetch('/api/auth/me').then(r => r.json()).then(d => {
      if (d.role !== 'admin') router.replace('/');
    }).catch(() => router.replace('/'));
  }, [router]);

  const fetchAll = async () => {
    setLoading(true);
    const [rRes, uRes, pRes] = await Promise.all([
      fetch('/api/admin/requests').then(r => r.json()),
      fetch('/api/admin/users').then(r => r.json()),
      fetch('/api/admin/problems').then(r => r.json()),
    ]);
    setRequests(rRes.requests || []);
    setUsers(uRes.users || []);
    setProblems(pRes.problems || []);
    setLoading(false);
  };

  useEffect(() => { fetchAll(); }, []);

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 2500); };

  const handleRequest = async (id: string, action: 'approve'|'reject') => {
    setActionLoading(id + action);
    const res = await fetch(`/api/admin/requests/${id}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action }) });
    const data = await res.json();
    showToast(data.message || 'Done');
    await fetchAll();
    setActionLoading(null);
  };

  const deleteProblem = async (id: string) => {
    if (!confirm('Delete this problem?')) return;
    await fetch(`/api/problems/${id}`, { method: 'DELETE' });
    showToast('Problem deleted');
    fetchAll();
  };

  const logout = async () => { await fetch('/api/auth/logout', { method: 'POST' }); router.push('/'); };

  const pending = requests.filter(r => r.status === 'pending');
  const approved = users.filter(u => u.status === 'approved');

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      {/* Toast */}
      {toast && (
        <div style={{ position: 'fixed', top: '20px', right: '20px', background: 'var(--success)', color: '#fff', padding: '10px 20px', borderRadius: '8px', fontWeight: '600', fontSize: '14px', zIndex: 9999, boxShadow: '0 4px 16px rgba(0,0,0,0.4)' }} className="fade-in">{toast}</div>
      )}

      {/* Nav */}
      <nav style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', padding: '0 24px', height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 100 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <svg width="28" height="28" viewBox="0 0 40 40" fill="none"><rect width="40" height="40" rx="10" fill="#238636"/><path d="M10 28 L20 12 L30 28" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/><path d="M14 22 L26 22" stroke="white" strokeWidth="2.5" strokeLinecap="round"/></svg>
          <span style={{ fontWeight: '700', fontSize: '16px' }}>DSA Practice</span>
          <span style={{ background: 'rgba(210,153,34,0.15)', color: 'var(--warning)', border: '1px solid rgba(210,153,34,0.3)', padding: '2px 8px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' }}>ADMIN</span>
        </div>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <button className="btn btn-primary btn-sm" onClick={() => router.push('/admin/problems')}>+ Add Problem</button>
          <button className="btn btn-ghost btn-sm" onClick={logout}>Sign out</button>
        </div>
      </nav>

      <div className="page-wrap" style={{ paddingTop: '28px', paddingBottom: '48px' }}>
        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: '14px', marginBottom: '28px' }}>
          {[
            { label: 'Pending Requests', value: pending.length, icon: '⏳', color: 'var(--warning)', alert: pending.length > 0 },
            { label: 'Active Users', value: approved.length, icon: '👥', color: 'var(--accent-hover)' },
            { label: 'Total Problems', value: problems.length, icon: '📚', color: 'var(--success)' },
            { label: 'Total Users', value: users.length, icon: '🔢', color: 'var(--text-muted)' },
          ].map(s => (
            <div key={s.label} className="card" style={{ border: s.alert ? '1px solid var(--warning)' : undefined }}>
              <div style={{ fontSize: '24px', marginBottom: '4px' }}>{s.icon}</div>
              <div style={{ fontSize: '28px', fontWeight: '700', color: s.color }}>{s.value}</div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '0', borderBottom: '1px solid var(--border)', marginBottom: '20px' }}>
          {([['requests','⏳ Access Requests'],['users','👥 Users'],['problems','📚 Problems']] as const).map(([t, label]) => (
            <button key={t} onClick={() => setTab(t)} style={{ padding: '10px 20px', background: 'none', border: 'none', borderBottom: tab === t ? '2px solid var(--accent)' : '2px solid transparent', color: tab === t ? 'var(--text)' : 'var(--text-muted)', fontWeight: tab === t ? '600' : '400', fontSize: '14px', cursor: 'pointer', transition: 'color 0.15s' }}>
              {label} {t === 'requests' && pending.length > 0 && <span style={{ background: 'var(--error)', color: '#fff', borderRadius: '10px', padding: '1px 6px', fontSize: '11px', marginLeft: '4px' }}>{pending.length}</span>}
            </button>
          ))}
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '48px' }}><span className="spinner" /></div>
        ) : (
          <>
            {/* Requests Tab */}
            {tab === 'requests' && (
              <div>
                {requests.length === 0 ? (
                  <div className="card" style={{ textAlign: 'center', padding: '48px' }}>
                    <div style={{ fontSize: '48px', marginBottom: '12px' }}>📭</div>
                    <p style={{ color: 'var(--text-muted)' }}>No access requests yet</p>
                  </div>
                ) : (
                  <div style={{ display: 'grid', gap: '12px' }}>
                    {requests.sort((a,b) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime()).map(req => (
                      <div key={req.id} className="card fade-in" style={{ display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
                        <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: 'var(--surface3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', flexShrink: 0 }}>
                          {req.userName[0]?.toUpperCase()}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                            <span style={{ fontWeight: '600' }}>{req.userName}</span>
                            <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>{req.userEmail}</span>
                            <span className={`badge badge-${req.status}`}>{req.status}</span>
                          </div>
                          {req.message && <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '8px' }}>"{req.message}"</p>}
                          <div style={{ fontSize: '12px', color: 'var(--text-faint)' }}>{new Date(req.requestedAt).toLocaleString('en-IN')}</div>
                        </div>
                        {req.status === 'pending' && (
                          <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
                            <button className="btn btn-primary btn-sm" onClick={() => handleRequest(req.id, 'approve')} disabled={actionLoading === req.id+'approve'}>
                              {actionLoading === req.id+'approve' ? <span className="spinner" style={{ width: 12, height: 12 }} /> : '✅ Approve'}
                            </button>
                            <button className="btn btn-danger btn-sm" onClick={() => handleRequest(req.id, 'reject')} disabled={actionLoading === req.id+'reject'}>
                              {actionLoading === req.id+'reject' ? <span className="spinner" style={{ width: 12, height: 12 }} /> : '❌ Reject'}
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Users Tab */}
            {tab === 'users' && (
              <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
                {users.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '48px', color: 'var(--text-muted)' }}>No users registered yet</div>
                ) : (
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--border)' }}>
                        {['Name','Email','Status','Joined','Approved / Day'].map(h => (
                          <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u, i) => {
                        const daysPassed = u.approvedDate ? Math.floor((new Date().getTime() - new Date(u.approvedDate).setHours(0,0,0,0)) / 86400000) + 1 : null;
                        return (
                          <tr key={u.id} style={{ borderBottom: i < users.length-1 ? '1px solid var(--border)' : 'none', transition: 'background 0.1s' }} onMouseEnter={e => (e.currentTarget.style.background='var(--surface2)')} onMouseLeave={e => (e.currentTarget.style.background='')}>
                            <td style={{ padding: '12px 16px', fontWeight: '500' }}>{u.name}</td>
                            <td style={{ padding: '12px 16px', color: 'var(--text-muted)', fontSize: '13px' }}>{u.email}</td>
                            <td style={{ padding: '12px 16px' }}><span className={`badge badge-${u.status}`}>{u.status}</span></td>
                            <td style={{ padding: '12px 16px', color: 'var(--text-muted)', fontSize: '13px' }}>{new Date(u.joinedDate).toLocaleDateString('en-IN')}</td>
                            <td style={{ padding: '12px 16px', color: 'var(--text-muted)', fontSize: '13px' }}>
                              {u.approvedDate ? `${new Date(u.approvedDate).toLocaleDateString('en-IN')} (Day ${daysPassed})` : '—'}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            )}

            {/* Problems Tab */}
            {tab === 'problems' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '16px' }}>
                  <button className="btn btn-primary" onClick={() => router.push('/admin/problems')}>+ Add New Problem</button>
                </div>
                {problems.length === 0 ? (
                  <div className="card" style={{ textAlign: 'center', padding: '48px' }}>
                    <div style={{ fontSize: '48px', marginBottom: '12px' }}>📭</div>
                    <p style={{ color: 'var(--text-muted)', marginBottom: '16px' }}>No problems added yet</p>
                    <button className="btn btn-primary" onClick={() => router.push('/admin/problems')}>Add First Problem</button>
                  </div>
                ) : (
                  <div style={{ display: 'grid', gap: '10px' }}>
                    {problems.map(p => (
                      <div key={p.id} className="card" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '14px 18px' }}>
                        <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'var(--surface3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: '700', color: 'var(--text-muted)', flexShrink: 0 }}>
                          {p.dayNumber}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px' }}>
                            <span style={{ fontWeight: '600' }}>Day {p.dayNumber}: {p.title}</span>
                            <span className={`badge badge-${p.difficulty.toLowerCase()}`}>{p.difficulty}</span>
                          </div>
                          <div style={{ display: 'flex', gap: '4px' }}>{p.tags.map(t => <span key={t} className="tag">{t}</span>)}</div>
                        </div>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button className="btn btn-ghost btn-sm" onClick={() => router.push(`/admin/problems?edit=${p.id}`)}>✏️ Edit</button>
                          <button className="btn btn-danger btn-sm" onClick={() => deleteProblem(p.id)}>🗑️</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
