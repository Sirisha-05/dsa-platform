'use client';
import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

type Lang = 'python'|'javascript'|'java'|'cpp';
const LANGS: Lang[] = ['python','javascript','java','cpp'];
const LANG_LABELS: Record<Lang,string> = { python:'Python', javascript:'JavaScript', java:'Java', cpp:'C++' };

function emptyForm() {
  return {
    dayNumber: 1, title: '', difficulty: 'Easy' as 'Easy'|'Medium'|'Hard',
    tags: '', description: '',
    examples: [{ input: '', output: '', explanation: '' }],
    constraints: [''],
    solution: { python:'', javascript:'', java:'', cpp:'', explanation:'' },
    starterCode: { python:'', javascript:'', java:'', cpp:'' },
    visualization: { description:'', steps: [{lineNumber:1,description:'',variables:'{}',memoryBytes:64,callStack:'functionName',language:'python'}] },
    notes: '',
  };
}

function AddProblemInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get('edit');

  const [form, setForm] = useState(emptyForm());
  const [activeLang, setActiveLang] = useState<Lang>('python');
  const [activeSection, setActiveSection] = useState<'basic'|'solution'|'starter'|'vis'|'notes'>('basic');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState('');
  const [maxDay, setMaxDay] = useState(1);

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 2500); };

  useEffect(() => {
    fetch('/api/auth/me').then(r => r.json()).then(d => {
      if (d.role !== 'admin') router.replace('/');
    });
    fetch('/api/admin/problems').then(r => r.json()).then(d => {
      const problems = d.problems || [];
      const max = problems.length > 0 ? Math.max(...problems.map((p: {dayNumber:number}) => p.dayNumber)) : 0;
      setMaxDay(max + 1);
      setForm(f => ({ ...f, dayNumber: max + 1 }));
      if (editId) {
        const p = problems.find((pr: {id:string}) => pr.id === editId);
        if (p) {
          setForm({
            dayNumber: p.dayNumber, title: p.title, difficulty: p.difficulty,
            tags: p.tags.join(', '), description: p.description,
            examples: p.examples.map((e: {input:string;output:string;explanation?:string}) => ({ input: e.input, output: e.output, explanation: e.explanation || '' })),
            constraints: p.constraints,
            solution: { ...p.solution },
            starterCode: { ...p.starterCode },
            visualization: {
              description: p.visualization?.description || '',
              steps: (p.visualization?.steps || []).map((s: {lineNumber:number;description:string;variables:Record<string,string>;memoryBytes:number;callStack:string[];language:string}) => ({
                lineNumber: s.lineNumber, description: s.description,
                variables: JSON.stringify(s.variables),
                memoryBytes: s.memoryBytes,
                callStack: s.callStack.join(', '),
                language: s.language,
              })),
            },
            notes: p.notes || '',
          });
        }
      }
    });
  }, [editId, router]);

  const save = async () => {
    if (!form.title.trim()) { showToast('❌ Title is required'); return; }
    if (!form.description.trim()) { showToast('❌ Description is required'); return; }
    setLoading(true);
    try {
      let variables: Record<string,string> = {};
      const payload = {
        dayNumber: form.dayNumber,
        title: form.title.trim(),
        difficulty: form.difficulty,
        tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
        description: form.description,
        examples: form.examples.filter(e => e.input),
        constraints: form.constraints.filter(Boolean),
        solution: form.solution,
        starterCode: form.starterCode,
        visualization: {
          description: form.visualization.description,
          steps: form.visualization.steps.map(s => {
            try { variables = JSON.parse(s.variables); } catch { variables = {}; }
            return {
              lineNumber: s.lineNumber,
              description: s.description,
              variables,
              memoryBytes: s.memoryBytes,
              callStack: s.callStack.split(',').map(c => c.trim()),
              language: s.language,
            };
          }),
        },
        notes: form.notes,
      };

      let res;
      if (editId) {
        res = await fetch(`/api/problems/${editId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      } else {
        res = await fetch('/api/admin/problems', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      }
      const data = await res.json();
      if (!res.ok) { showToast('❌ ' + data.error); return; }
      showToast(editId ? '✅ Problem updated!' : '✅ Problem added!');
      setTimeout(() => router.push('/admin'), 1200);
    } catch { showToast('❌ Network error'); } finally { setLoading(false); }
  };

  const sectionTabs = [
    { key: 'basic', label: '📋 Basic Info' },
    { key: 'solution', label: '💡 Solution' },
    { key: 'starter', label: '⌨️ Starter Code' },
    { key: 'vis', label: '🎞️ Visualizer' },
    { key: 'notes', label: '📝 Notes' },
  ] as const;

  const inputStyle = { width:'100%', background:'var(--surface)', border:'1px solid var(--border)', borderRadius:'var(--radius)', padding:'8px 12px', color:'var(--text)', fontSize:'14px', fontFamily:'var(--font)' };
  const taStyle = { ...inputStyle, resize:'vertical' as const, fontFamily:"'Fira Code',monospace", fontSize:'13px' };

  return (
    <div style={{ minHeight:'100vh', background:'var(--bg)' }}>
      {toast && <div style={{ position:'fixed', top:'20px', right:'20px', background: toast.startsWith('❌') ? 'var(--error)' : 'var(--success)', color:'#fff', padding:'10px 20px', borderRadius:'8px', fontWeight:'600', fontSize:'14px', zIndex:9999, boxShadow:'0 4px 16px rgba(0,0,0,0.4)' }} className="fade-in">{toast}</div>}

      <nav style={{ background:'var(--surface)', borderBottom:'1px solid var(--border)', padding:'0 24px', height:'56px', display:'flex', alignItems:'center', justifyContent:'space-between', position:'sticky', top:0, zIndex:100 }}>
        <div style={{ display:'flex', alignItems:'center', gap:'12px' }}>
          <button className="btn btn-ghost btn-sm" onClick={() => router.push('/admin')}>← Admin</button>
          <span style={{ fontWeight:'700', fontSize:'16px' }}>{editId ? 'Edit Problem' : 'Add New Problem'}</span>
        </div>
        <button className="btn btn-primary" onClick={save} disabled={loading}>{loading ? <span className="spinner" /> : (editId ? '💾 Save Changes' : '✅ Publish Problem')}</button>
      </nav>

      <div className="page-wrap" style={{ paddingTop:'28px', paddingBottom:'48px', maxWidth:'860px' }}>

        {/* Section tabs */}
        <div style={{ display:'flex', gap:0, borderBottom:'1px solid var(--border)', marginBottom:'24px', overflowX:'auto' }}>
          {sectionTabs.map(({ key, label }) => (
            <button key={key} onClick={() => setActiveSection(key)} style={{ padding:'10px 18px', background:'none', border:'none', borderBottom: activeSection === key ? '2px solid var(--accent)' : '2px solid transparent', color: activeSection === key ? 'var(--text)' : 'var(--text-muted)', fontWeight: activeSection === key ? '600' : '400', fontSize:'14px', cursor:'pointer', whiteSpace:'nowrap', transition:'color 0.15s' }}>
              {label}
            </button>
          ))}
        </div>

        {/* Basic Info */}
        {activeSection === 'basic' && (
          <div style={{ display:'grid', gap:'20px' }} className="fade-in">
            <div style={{ display:'grid', gridTemplateColumns:'80px 1fr 150px', gap:'16px' }}>
              <div>
                <label className="label">Day #</label>
                <input style={inputStyle} type="number" min="1" value={form.dayNumber} onChange={e => setForm(f => ({ ...f, dayNumber: parseInt(e.target.value)||1 }))} />
              </div>
              <div>
                <label className="label">Problem Title</label>
                <input style={inputStyle} placeholder="e.g. Two Sum" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
              </div>
              <div>
                <label className="label">Difficulty</label>
                <select style={inputStyle} value={form.difficulty} onChange={e => setForm(f => ({ ...f, difficulty: e.target.value as 'Easy'|'Medium'|'Hard' }))}>
                  <option>Easy</option><option>Medium</option><option>Hard</option>
                </select>
              </div>
            </div>
            <div>
              <label className="label">Tags (comma separated)</label>
              <input style={inputStyle} placeholder="Array, Hash Map, Two Pointers" value={form.tags} onChange={e => setForm(f => ({ ...f, tags: e.target.value }))} />
            </div>
            <div>
              <label className="label">Problem Description (supports **bold**, `code`)</label>
              <textarea style={{ ...taStyle, minHeight:'140px' }} placeholder="Describe the problem clearly..." value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
            </div>
            <div>
              <label className="label">Examples</label>
              {form.examples.map((ex, i) => (
                <div key={i} style={{ background:'var(--surface2)', border:'1px solid var(--border)', borderRadius:'var(--radius)', padding:'14px', marginBottom:'10px' }}>
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'10px', marginBottom:'8px' }}>
                    <div><label className="label" style={{ fontSize:'12px' }}>Input</label><input style={inputStyle} placeholder='nums = [2,7,11,15], target = 9' value={ex.input} onChange={e => { const exs=[...form.examples]; exs[i]={...exs[i],input:e.target.value}; setForm(f=>({...f,examples:exs})); }} /></div>
                    <div><label className="label" style={{ fontSize:'12px' }}>Output</label><input style={inputStyle} placeholder='[0,1]' value={ex.output} onChange={e => { const exs=[...form.examples]; exs[i]={...exs[i],output:e.target.value}; setForm(f=>({...f,examples:exs})); }} /></div>
                  </div>
                  <div><label className="label" style={{ fontSize:'12px' }}>Explanation (optional)</label><input style={inputStyle} placeholder='Optional explanation...' value={ex.explanation} onChange={e => { const exs=[...form.examples]; exs[i]={...exs[i],explanation:e.target.value}; setForm(f=>({...f,examples:exs})); }} /></div>
                  {form.examples.length > 1 && <button className="btn btn-danger btn-sm" style={{ marginTop:'8px' }} onClick={() => setForm(f => ({ ...f, examples: f.examples.filter((_,j)=>j!==i) }))}>Remove</button>}
                </div>
              ))}
              <button className="btn btn-ghost btn-sm" onClick={() => setForm(f => ({ ...f, examples: [...f.examples, { input:'', output:'', explanation:'' }] }))}>+ Add Example</button>
            </div>
            <div>
              <label className="label">Constraints</label>
              {form.constraints.map((c, i) => (
                <div key={i} style={{ display:'flex', gap:'8px', marginBottom:'8px' }}>
                  <input style={{ ...inputStyle, fontFamily:"'Fira Code',monospace", fontSize:'13px' }} placeholder='2 <= nums.length <= 10^4' value={c} onChange={e => { const cs=[...form.constraints]; cs[i]=e.target.value; setForm(f=>({...f,constraints:cs})); }} />
                  {form.constraints.length > 1 && <button className="btn btn-danger btn-sm" onClick={() => setForm(f => ({ ...f, constraints: f.constraints.filter((_,j)=>j!==i) }))}>✕</button>}
                </div>
              ))}
              <button className="btn btn-ghost btn-sm" onClick={() => setForm(f => ({ ...f, constraints: [...f.constraints, ''] }))}>+ Add Constraint</button>
            </div>
          </div>
        )}

        {/* Solution */}
        {activeSection === 'solution' && (
          <div className="fade-in" style={{ display:'grid', gap:'20px' }}>
            <div>
              <label className="label">Solution Explanation (supports markdown)</label>
              <textarea style={{ ...taStyle, minHeight:'140px', fontFamily:'var(--font)' }} placeholder="## Approach: Hash Map&#10;&#10;**Key insight:** ..." value={form.solution.explanation} onChange={e => setForm(f => ({ ...f, solution: { ...f.solution, explanation: e.target.value } }))} />
            </div>
            <div>
              <div style={{ display:'flex', gap:'8px', marginBottom:'12px' }}>
                {LANGS.map(l => <button key={l} className={`btn btn-sm ${activeLang===l?'btn-accent':'btn-ghost'}`} onClick={() => setActiveLang(l)}>{LANG_LABELS[l]}</button>)}
              </div>
              <label className="label">{LANG_LABELS[activeLang]} Solution Code</label>
              <textarea style={{ ...taStyle, minHeight:'240px' }} placeholder={`def twoSum(nums, target):\n    # solution here`} value={form.solution[activeLang]} onChange={e => setForm(f => ({ ...f, solution: { ...f.solution, [activeLang]: e.target.value } }))} />
            </div>
          </div>
        )}

        {/* Starter Code */}
        {activeSection === 'starter' && (
          <div className="fade-in">
            <div style={{ background:'rgba(31,111,235,0.08)', border:'1px solid rgba(31,111,235,0.3)', borderRadius:'var(--radius)', padding:'12px 16px', marginBottom:'20px', fontSize:'13px', color:'var(--text-muted)' }}>
              💡 Starter code is what users see in the editor when they open the problem. Include function signature + test calls.
            </div>
            <div style={{ display:'flex', gap:'8px', marginBottom:'16px' }}>
              {LANGS.map(l => <button key={l} className={`btn btn-sm ${activeLang===l?'btn-accent':'btn-ghost'}`} onClick={() => setActiveLang(l)}>{LANG_LABELS[l]}</button>)}
            </div>
            <label className="label">{LANG_LABELS[activeLang]} Starter Code</label>
            <textarea style={{ ...taStyle, minHeight:'280px' }} placeholder={`def twoSum(nums, target):\n    # Write your solution here\n    pass\n\nprint(twoSum([2,7,11,15], 9))`} value={form.starterCode[activeLang]} onChange={e => setForm(f => ({ ...f, starterCode: { ...f.starterCode, [activeLang]: e.target.value } }))} />
          </div>
        )}

        {/* Visualizer */}
        {activeSection === 'vis' && (
          <div className="fade-in" style={{ display:'grid', gap:'20px' }}>
            <div>
              <label className="label">Visualization Overview Description</label>
              <input style={inputStyle} placeholder="Watch how the hash map builds up..." value={form.visualization.description} onChange={e => setForm(f => ({ ...f, visualization: { ...f.visualization, description: e.target.value } }))} />
            </div>
            <div>
              <label className="label">Visualization Steps</label>
              <div style={{ background:'rgba(210,153,34,0.08)', border:'1px solid rgba(210,153,34,0.25)', borderRadius:'var(--radius)', padding:'10px 14px', marginBottom:'14px', fontSize:'12px', color:'var(--text-muted)' }}>
                ⚠️ Variables field: use JSON format e.g. {`{"seen": "{}", "i": "0"}`} — all values as strings
              </div>
              {form.visualization.steps.map((step, i) => (
                <div key={i} style={{ background:'var(--surface2)', border:'1px solid var(--border)', borderRadius:'var(--radius)', padding:'14px', marginBottom:'12px' }}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'10px' }}>
                    <span style={{ fontWeight:'600', fontSize:'14px', color:'var(--accent-hover)' }}>Step {i+1}</span>
                    {form.visualization.steps.length > 1 && <button className="btn btn-danger btn-sm" onClick={() => setForm(f => ({ ...f, visualization: { ...f.visualization, steps: f.visualization.steps.filter((_,j)=>j!==i) } }))}>Remove</button>}
                  </div>
                  <div style={{ display:'grid', gridTemplateColumns:'80px 1fr', gap:'10px', marginBottom:'10px' }}>
                    <div><label className="label" style={{ fontSize:'12px' }}>Line #</label><input style={inputStyle} type="number" min="1" value={step.lineNumber} onChange={e => { const ss=[...form.visualization.steps]; ss[i]={...ss[i],lineNumber:parseInt(e.target.value)||1}; setForm(f=>({...f,visualization:{...f.visualization,steps:ss}})); }} /></div>
                    <div><label className="label" style={{ fontSize:'12px' }}>Description</label><input style={inputStyle} placeholder="Initialize empty hash map seen = {}" value={step.description} onChange={e => { const ss=[...form.visualization.steps]; ss[i]={...ss[i],description:e.target.value}; setForm(f=>({...f,visualization:{...f.visualization,steps:ss}})); }} /></div>
                  </div>
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 80px 1fr', gap:'10px' }}>
                    <div><label className="label" style={{ fontSize:'12px' }}>Variables (JSON)</label><input style={{ ...inputStyle, fontFamily:"monospace", fontSize:'12px' }} placeholder='{"seen":"{}","i":"0"}' value={step.variables} onChange={e => { const ss=[...form.visualization.steps]; ss[i]={...ss[i],variables:e.target.value}; setForm(f=>({...f,visualization:{...f.visualization,steps:ss}})); }} /></div>
                    <div><label className="label" style={{ fontSize:'12px' }}>Mem (bytes)</label><input style={inputStyle} type="number" value={step.memoryBytes} onChange={e => { const ss=[...form.visualization.steps]; ss[i]={...ss[i],memoryBytes:parseInt(e.target.value)||64}; setForm(f=>({...f,visualization:{...f.visualization,steps:ss}})); }} /></div>
                    <div><label className="label" style={{ fontSize:'12px' }}>Call Stack (comma sep.)</label><input style={inputStyle} placeholder="twoSum, return [0,1]" value={step.callStack} onChange={e => { const ss=[...form.visualization.steps]; ss[i]={...ss[i],callStack:e.target.value}; setForm(f=>({...f,visualization:{...f.visualization,steps:ss}})); }} /></div>
                  </div>
                </div>
              ))}
              <button className="btn btn-ghost btn-sm" onClick={() => setForm(f => ({ ...f, visualization: { ...f.visualization, steps: [...f.visualization.steps, {lineNumber:1,description:'',variables:'{}',memoryBytes:64,callStack:'functionName',language:'python'}] } }))}>+ Add Step</button>
            </div>
          </div>
        )}

        {/* Notes */}
        {activeSection === 'notes' && (
          <div className="fade-in">
            <div style={{ background:'rgba(63,185,80,0.08)', border:'1px solid rgba(63,185,80,0.25)', borderRadius:'var(--radius)', padding:'10px 14px', marginBottom:'16px', fontSize:'13px', color:'var(--text-muted)' }}>
              ✅ These notes are visible to all approved users on the Notes tab. Support **bold**, `code`, ## Heading.
            </div>
            <label className="label">Admin Notes (markdown)</label>
            <textarea style={{ ...taStyle, minHeight:'300px', fontFamily:'var(--font)' }} placeholder="## Key Insights&#10;&#10;### Common Mistakes:&#10;- Using nested loops...&#10;&#10;### Interview Tips:&#10;Always clarify constraints first." value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
          </div>
        )}

        <div style={{ marginTop:'28px', display:'flex', gap:'12px', justifyContent:'flex-end' }}>
          <button className="btn btn-ghost" onClick={() => router.push('/admin')}>Cancel</button>
          <button className="btn btn-primary" onClick={save} disabled={loading}>{loading ? <span className="spinner" /> : (editId ? '💾 Save Changes' : '✅ Publish Problem')}</button>
        </div>
      </div>
    </div>
  );
}

export default function AddProblemPage() {
  return <Suspense fallback={<div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center' }}><span className="spinner" /></div>}><AddProblemInner /></Suspense>;
}
