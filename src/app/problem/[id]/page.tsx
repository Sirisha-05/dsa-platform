'use client';
import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import dynamic from 'next/dynamic';

const MonacoEditor = dynamic(() => import('@monaco-editor/react'), { ssr: false });

type Lang = 'python'|'javascript'|'java'|'cpp';
const LANG_MAP:Record<Lang,string>={python:'python',javascript:'javascript',java:'java',cpp:'cpp'};
const LANG_LABELS:Record<Lang,string>={python:'Python',javascript:'JavaScript',java:'Java',cpp:'C++'};
const JUDGE0_LANG:Record<Lang,number>={python:71,javascript:63,java:62,cpp:54};

export default function ProblemPage(){
  const router=useRouter();
  const params=useParams();
  const id=params.id as string;
  const [problem,setProblem]=useState<any>(null);
  const [loading,setLoading]=useState(true);
  const [tab,setTab]=useState<'problem'|'solution'|'visualization'|'notes'>('problem');
  const [lang,setLang]=useState<Lang>('python');
  const [code,setCode]=useState('');
  const [visStep,setVisStep]=useState(0);
  const [note,setNote]=useState('');
  const [noteSaved,setNoteSaved]=useState(false);
  const [showSolution,setShowSolution]=useState(false);
  const [running,setRunning]=useState(false);
  const [output,setOutput]=useState<any>(null);
  const [outputOpen,setOutputOpen]=useState(false);

  useEffect(()=>{
    fetch('/api/auth/me').then(r=>r.json()).then(d=>{if(!d.id&&d.role!=='admin')router.replace('/');}).catch(()=>router.replace('/'));
  },[router]);

  useEffect(()=>{
    fetch(`/api/problems/${id}`).then(r=>r.json()).then(d=>{
      if(d.error){router.replace('/dashboard');return;}
      setProblem(d);setCode(d.starterCode?.[lang]||'# Write here\n');setNote(d.userNote||'');
    }).catch(()=>router.replace('/dashboard')).finally(()=>setLoading(false));
  },[id,router]);

  useEffect(()=>{if(problem)setCode(problem.starterCode?.[lang]||'');},[lang,problem]);

  const saveNote=async()=>{
    await fetch('/api/notes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({problemId:id,note})});
    setNoteSaved(true);setTimeout(()=>setNoteSaved(false),2000);
  };

  const runCode=async()=>{
    if(!code.trim())return;
    setRunning(true);setOutputOpen(true);setOutput(null);
    try{
      const r1=await fetch('https://ce.judge0.com/submissions?base64_encoded=false&wait=false',{
        method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({language_id:JUDGE0_LANG[lang],source_code:code,stdin:''})
      });
      const {token}=await r1.json();
      let result:any={};
      for(let i=0;i<12;i++){
        await new Promise(r=>setTimeout(r,1000));
        const r2=await fetch(`https://ce.judge0.com/submissions/${token}?base64_encoded=false`);
        result=await r2.json();
        if(result.status?.id!==1&&result.status?.id!==2)break;
      }
      setOutput({
        stdout:result.stdout||'',
        stderr:result.stderr||result.compile_output||'',
        status:result.status?.description||'Unknown',
        time:result.time||'—',
        memory:result.memory?`${result.memory} KB`:'—'
      });
    }catch(e){
      setOutput({stdout:'',stderr:'Could not connect. Check internet connection.',status:'Error',time:'—',memory:'—'});
    }finally{setRunning(false);}
  };

  if(loading)return<div style={{minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center'}}><div className="spinner"/></div>;
  if(!problem)return null;

  const steps=problem.visualization?.steps||[];
  const cs=steps[visStep];
  const statusColor=output?.status==='Accepted'?'#3fb950':output?.stderr?'#f85149':'#e3b341';

  return(
    <div style={{minHeight:'100vh',background:'var(--bg)',display:'flex',flexDirection:'column'}}>
      {/* NAV */}
      <nav style={{background:'var(--surface)',borderBottom:'1px solid var(--border)',padding:'0 20px',height:'52px',display:'flex',alignItems:'center',gap:'16px',position:'sticky',top:0,zIndex:100}}>
        <button className="btn btn-ghost btn-sm" onClick={()=>router.push('/dashboard')}>← Back</button>
        <div style={{flex:1,display:'flex',alignItems:'center',gap:'10px'}}>
          <span style={{fontWeight:'600',fontSize:'15px'}}>Day {problem.dayNumber}: {problem.title}</span>
          <span className={`badge badge-${problem.difficulty?.toLowerCase()}`}>{problem.difficulty}</span>
        </div>
        <div style={{display:'flex',gap:'6px'}}>{problem.tags?.map((t:string)=><span key={t} className="tag">{t}</span>)}</div>
      </nav>

      {/* TABS */}
      <div style={{background:'var(--surface)',borderBottom:'1px solid var(--border)',padding:'0 20px',display:'flex'}}>
        {(['problem','solution','visualization','notes']as const).map(t=>(
          <button key={t} onClick={()=>setTab(t)} style={{padding:'12px 18px',background:'none',border:'none',borderBottom:tab===t?'2px solid var(--accent)':'2px solid transparent',color:tab===t?'var(--text)':'var(--text-muted)',fontWeight:tab===t?'600':'400',fontSize:'14px',cursor:'pointer',transition:'color 0.15s'}}>
            {t==='problem'?'📋 Problem':t==='solution'?'💡 Solution':t==='visualization'?'🎞️ Visualizer':'📝 Notes'}
          </button>
        ))}
      </div>

      {/* LAYOUT */}
      <div style={{flex:1,display:'grid',gridTemplateColumns:'1fr 1fr',overflow:'hidden',height:'calc(100vh - 104px)'}}>

        {/* LEFT */}
        <div style={{overflow:'auto',borderRight:'1px solid var(--border)',padding:'20px'}}>

          {tab==='problem'&&<>
            <div className="prose" dangerouslySetInnerHTML={{__html:`<p>${problem.description?.replace(/\n/g,'<br/>')}</p>`}} style={{marginBottom:'24px'}}/>
            <h3 style={{fontSize:'13px',fontWeight:'600',color:'var(--text-muted)',marginBottom:'12px',textTransform:'uppercase',letterSpacing:'0.5px'}}>Examples</h3>
            {problem.examples?.map((ex:any,i:number)=>(
              <div key={i} style={{background:'var(--surface2)',border:'1px solid var(--border)',borderRadius:'var(--radius)',padding:'14px',marginBottom:'12px',fontFamily:'monospace',fontSize:'13px'}}>
                <div><span style={{color:'var(--text-muted)'}}>Input: </span><span style={{color:'#79c0ff'}}>{ex.input}</span></div>
                <div><span style={{color:'var(--text-muted)'}}>Output: </span><span style={{color:'#7ee787'}}>{ex.output}</span></div>
                {ex.explanation&&<div style={{color:'var(--text-muted)',marginTop:'6px',fontFamily:'var(--font)',fontSize:'13px'}}>💬 {ex.explanation}</div>}
              </div>
            ))}
            <h3 style={{fontSize:'13px',fontWeight:'600',color:'var(--text-muted)',marginBottom:'10px',textTransform:'uppercase',letterSpacing:'0.5px',marginTop:'20px'}}>Constraints</h3>
            <ul style={{paddingLeft:'18px',color:'var(--text-muted)',fontSize:'13px'}}>{problem.constraints?.map((c:string,i:number)=><li key={i} style={{marginBottom:'4px',fontFamily:'monospace'}}>{c}</li>)}</ul>
          </>}

          {tab==='solution'&&<>
            {!showSolution?(
              <div style={{textAlign:'center',padding:'48px 24px'}}>
                <div style={{fontSize:'48px',marginBottom:'16px'}}>🔒</div>
                <p style={{color:'var(--text-muted)',marginBottom:'20px'}}>Try solving it yourself first!</p>
                <button className="btn btn-accent" onClick={()=>setShowSolution(true)}>Reveal Solution</button>
              </div>
            ):<>
              <h3 style={{fontSize:'15px',fontWeight:'600',marginBottom:'12px'}}>💡 Explanation</h3>
              <p style={{color:'var(--text-muted)',fontSize:'14px',marginBottom:'20px',lineHeight:1.7}}>{problem.solution?.explanation}</p>
              <div style={{display:'flex',gap:'8px',marginBottom:'12px',flexWrap:'wrap'}}>
                {(Object.keys(LANG_LABELS)as Lang[]).map(l=><button key={l} className={`btn btn-sm ${lang===l?'btn-accent':'btn-ghost'}`} onClick={()=>setLang(l)}>{LANG_LABELS[l]}</button>)}
              </div>
              <pre style={{background:'var(--surface2)',border:'1px solid var(--border)',borderRadius:'var(--radius)',padding:'16px',overflow:'auto',fontSize:'13px',color:'#e6edf3',fontFamily:"'Fira Code',monospace",lineHeight:1.6}}>{problem.solution?.[lang]||'# Not added yet'}</pre>
            </>}
          </>}

          {tab==='visualization'&&<>
            <h3 style={{fontSize:'15px',fontWeight:'600',marginBottom:'8px'}}>🎞️ Step-by-Step Visualizer</h3>
            <p style={{color:'var(--text-muted)',fontSize:'13px',marginBottom:'20px'}}>{problem.visualization?.description}</p>
            {steps.length===0?<div style={{textAlign:'center',padding:'32px',color:'var(--text-muted)'}}>No steps yet.</div>:<>
              <div style={{display:'flex',alignItems:'center',gap:'12px',marginBottom:'16px'}}>
                <span style={{fontSize:'13px',color:'var(--text-muted)'}}>Step {visStep+1} of {steps.length}</span>
                <div style={{flex:1,height:'4px',background:'var(--surface3)',borderRadius:'2px',overflow:'hidden'}}>
                  <div style={{height:'100%',background:'var(--accent)',width:`${((visStep+1)/steps.length)*100}%`,transition:'width 0.3s'}}/>
                </div>
              </div>
              {cs&&<div style={{background:'var(--surface2)',border:'1px solid var(--accent)',borderRadius:'var(--radius-lg)',padding:'16px',marginBottom:'16px'}}>
                <div style={{display:'flex',alignItems:'center',gap:'8px',marginBottom:'10px'}}>
                  <span style={{background:'var(--accent)',color:'#fff',borderRadius:'4px',padding:'2px 8px',fontSize:'12px',fontFamily:'monospace'}}>Line {cs.lineNumber}</span>
                  <span style={{fontSize:'14px',fontWeight:'500'}}>{cs.description}</span>
                </div>
                <div style={{display:'flex',flexWrap:'wrap',gap:'8px',marginBottom:'12px'}}>
                  {Object.entries(cs.variables||{}).map(([k,v]:any)=>(
                    <div key={k} style={{background:'var(--surface3)',borderRadius:'4px',padding:'4px 10px',fontSize:'13px',fontFamily:'monospace'}}>
                      <span style={{color:'#79c0ff'}}>{k}</span><span style={{color:'var(--text-faint)'}}> = </span><span style={{color:'#7ee787'}}>{String(v)}</span>
                    </div>
                  ))}
                </div>
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'12px'}}>
                  <div>
                    <div style={{fontSize:'12px',color:'var(--text-faint)',marginBottom:'4px',textTransform:'uppercase',letterSpacing:'0.5px'}}>Memory</div>
                    <div style={{height:'8px',background:'var(--surface3)',borderRadius:'4px',overflow:'hidden'}}>
                      <div style={{height:'100%',background:'linear-gradient(90deg,#238636,#7ee787)',width:`${Math.min((cs.memoryBytes/200)*100,100)}%`,transition:'width 0.4s'}}/>
                    </div>
                    <div style={{fontSize:'12px',color:'var(--text-muted)',marginTop:'4px'}}>{(cs.memoryBytes/1024).toFixed(2)} KB</div>
                  </div>
                  <div>
                    <div style={{fontSize:'12px',color:'var(--text-faint)',marginBottom:'4px',textTransform:'uppercase',letterSpacing:'0.5px'}}>Call Stack</div>
                    {(cs.callStack||[]).map((c:string,i:number)=>(
                      <div key={i} style={{background:i===cs.callStack.length-1?'rgba(31,111,235,0.2)':'var(--surface3)',border:`1px solid ${i===cs.callStack.length-1?'var(--accent)':'var(--border)'}`,borderRadius:'4px',padding:'2px 8px',fontSize:'12px',fontFamily:'monospace',marginBottom:'2px'}}>{c}</div>
                    ))}
                  </div>
                </div>
              </div>}
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                <button className="btn btn-ghost btn-sm" onClick={()=>setVisStep(v=>Math.max(0,v-1))} disabled={visStep===0}>← Prev</button>
                <div style={{display:'flex',gap:'4px'}}>{steps.map((_:any,i:number)=><button key={i} onClick={()=>setVisStep(i)} style={{width:'8px',height:'8px',borderRadius:'50%',background:i===visStep?'var(--accent)':'var(--surface3)',border:'none',cursor:'pointer',padding:0}}/>)}</div>
                <button className="btn btn-ghost btn-sm" onClick={()=>setVisStep(v=>Math.min(steps.length-1,v+1))} disabled={visStep===steps.length-1}>Next →</button>
              </div>
            </>}
          </>}

          {tab==='notes'&&<>
            <h3 style={{fontSize:'15px',fontWeight:'600',marginBottom:'4px'}}>📝 Admin Notes</h3>
            <div style={{background:'var(--surface2)',border:'1px solid var(--border)',borderRadius:'var(--radius)',padding:'16px',marginBottom:'24px',fontSize:'14px',whiteSpace:'pre-wrap',color:'var(--text-muted)'}}>{problem.notes||'No notes yet.'}</div>
            <h3 style={{fontSize:'15px',fontWeight:'600',marginBottom:'4px'}}>✏️ Your Notes</h3>
            <textarea className="input" rows={8} value={note} onChange={e=>setNote(e.target.value)} placeholder="Your personal notes..." style={{marginBottom:'10px',resize:'vertical',fontFamily:'var(--font)',width:'100%'}}/>
            <button className="btn btn-primary btn-sm" onClick={saveNote}>{noteSaved?'✅ Saved!':'💾 Save Notes'}</button>
          </>}
        </div>

        {/* RIGHT - EDITOR */}
        <div style={{display:'flex',flexDirection:'column',overflow:'hidden'}}>
          {/* TOOLBAR WITH RUN BUTTON */}
          <div style={{background:'var(--surface)',borderBottom:'1px solid var(--border)',padding:'8px 14px',display:'flex',alignItems:'center',gap:'8px',flexWrap:'wrap'}}>
            <span style={{fontSize:'12px',color:'var(--text-muted)'}}>Language:</span>
            {(Object.keys(LANG_LABELS)as Lang[]).map(l=>(
              <button key={l} className={`btn btn-sm ${lang===l?'btn-accent':'btn-ghost'}`} onClick={()=>setLang(l)}>{LANG_LABELS[l]}</button>
            ))}
            <div style={{flex:1}}/>
            {/* ====== GREEN RUN BUTTON ====== */}
            <button
              onClick={runCode}
              disabled={running}
              style={{
                display:'flex',alignItems:'center',gap:'7px',
                background:running?'#1a6e2e':'#238636',
                color:'#fff',border:'none',borderRadius:'8px',
                padding:'8px 20px',fontWeight:'700',fontSize:'14px',
                cursor:running?'not-allowed':'pointer',
                boxShadow:running?'none':'0 0 16px rgba(35,134,54,0.6)',
                transition:'all 0.2s'
              }}
            >
              {running
                ?<><span className="spinner" style={{width:'13px',height:'13px',borderColor:'#ffffff44',borderTopColor:'#fff'}}/> Running...</>
                :<><svg width="13" height="13" viewBox="0 0 12 12" fill="white"><polygon points="2,1 11,6 2,11"/></svg> Run Code</>
              }
            </button>
          </div>

          {/* MONACO EDITOR */}
          <div style={{flex:outputOpen?'1 1 55%':'1 1 100%',overflow:'hidden',minHeight:'150px',transition:'flex 0.3s ease'}}>
            <MonacoEditor
              height="100%"
              language={LANG_MAP[lang]}
              value={code}
              onChange={v=>setCode(v||'')}
              theme="vs-dark"
              options={{fontSize:14,minimap:{enabled:false},scrollBeyondLastLine:false,lineNumbers:'on',automaticLayout:true,tabSize:4,wordWrap:'on',fontFamily:"'Fira Code',monospace",padding:{top:14}}}
            />
          </div>

          {/* OUTPUT PANEL */}
          {outputOpen&&(
            <div style={{flex:'0 0 45%',borderTop:'2px solid var(--border)',display:'flex',flexDirection:'column',overflow:'hidden'}}>
              <div style={{background:'var(--surface)',padding:'8px 14px',borderBottom:'1px solid var(--border)',display:'flex',alignItems:'center',gap:'10px'}}>
                <span style={{fontSize:'13px',fontWeight:'700'}}>📤 Output</span>
                {output&&<>
                  <span style={{fontSize:'12px',color:statusColor,fontWeight:'700',background:`${statusColor}18`,border:`1px solid ${statusColor}44`,borderRadius:'4px',padding:'2px 10px'}}>{output.status}</span>
                  <span style={{fontSize:'12px',color:'var(--text-faint)'}}>⏱ {output.time}s</span>
                  <span style={{fontSize:'12px',color:'var(--text-faint)'}}>💾 {output.memory}</span>
                </>}
                <div style={{flex:1}}/>
                <button onClick={()=>setOutputOpen(false)} style={{background:'none',border:'none',color:'var(--text-faint)',cursor:'pointer',fontSize:'20px',lineHeight:1}}>✕</button>
              </div>
              <div style={{flex:1,overflow:'auto',padding:'14px',fontFamily:"'Fira Code',monospace",fontSize:'13px',lineHeight:1.6}}>
                {running&&!output&&(
                  <div style={{display:'flex',alignItems:'center',gap:'10px',color:'var(--text-muted)'}}>
                    <span className="spinner" style={{width:'14px',height:'14px'}}/> Executing on Judge0... (~2-3 sec)
                  </div>
                )}
                {output&&<>
                  {output.stdout&&<pre style={{color:'#7ee787',whiteSpace:'pre-wrap',margin:'0 0 8px 0'}}>{output.stdout}</pre>}
                  {output.stderr&&<pre style={{color:'#f85149',whiteSpace:'pre-wrap',margin:0}}>{output.stderr}</pre>}
                  {!output.stdout&&!output.stderr&&<span style={{color:'var(--text-muted)'}}>✅ Code ran with no output.</span>}
                </>}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
