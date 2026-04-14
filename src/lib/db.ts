import fs from 'fs';
import path from 'path';
const DB_PATH = path.join(process.cwd(), 'data');
export interface User { id:string; name:string; email:string; passwordHash:string; status:'pending'|'approved'|'rejected'; approvedDate?:string; joinedDate:string; role:'user'; notes:Record<string,string>; }
export interface Example { input:string; output:string; explanation?:string; }
export interface VisStep { lineNumber:number; description:string; variables:Record<string,string>; memoryBytes:number; callStack:string[]; language:string; }
export interface Problem { id:string; dayNumber:number; title:string; difficulty:'Easy'|'Medium'|'Hard'; tags:string[]; description:string; examples:Example[]; constraints:string[]; solution:Record<string,string>; starterCode:Record<string,string>; visualization:{description:string;steps:VisStep[]}; notes:string; createdAt:string; }
export interface AccessRequest { id:string; userId:string; userEmail:string; userName:string; message:string; status:'pending'|'approved'|'rejected'; requestedAt:string; respondedAt?:string; }
function ensureDir() { if (!fs.existsSync(DB_PATH)) fs.mkdirSync(DB_PATH, { recursive: true }); }
function readJson<T>(f:string, d:T):T { ensureDir(); const file=path.join(DB_PATH,f); if(!fs.existsSync(file)) return d; try{return JSON.parse(fs.readFileSync(file,'utf8'));}catch{return d;} }
function writeJson(f:string, d:unknown) { ensureDir(); fs.writeFileSync(path.join(DB_PATH,f),JSON.stringify(d,null,2)); }
export const db = {
  getUsers:():User[] => readJson('users.json',[]),
  saveUsers:(u:User[]) => writeJson('users.json',u),
  getUser:(email:string) => db.getUsers().find(u=>u.email.toLowerCase()===email.toLowerCase()),
  getUserById:(id:string) => db.getUsers().find(u=>u.id===id),
  addUser:(user:User) => { const u=db.getUsers(); u.push(user); db.saveUsers(u); },
  updateUser:(id:string, updates:Partial<User>) => { db.saveUsers(db.getUsers().map(u=>u.id===id?{...u,...updates}:u)); },
  getProblems:():Problem[] => readJson('problems.json',[]),
  saveProblems:(p:Problem[]) => writeJson('problems.json',p),
  getProblemById:(id:string) => db.getProblems().find(p=>p.id===id),
  addProblem:(problem:Problem) => { const p=db.getProblems(); p.push(problem); p.sort((a,b)=>a.dayNumber-b.dayNumber); db.saveProblems(p); },
  updateProblem:(id:string, updates:Partial<Problem>) => { db.saveProblems(db.getProblems().map(p=>p.id===id?{...p,...updates}:p)); },
  deleteProblem:(id:string) => { db.saveProblems(db.getProblems().filter(p=>p.id!==id)); },
  getRequests:():AccessRequest[] => readJson('requests.json',[]),
  saveRequests:(r:AccessRequest[]) => writeJson('requests.json',r),
  addRequest:(req:AccessRequest) => { const r=db.getRequests(); r.push(req); db.saveRequests(r); },
  updateRequest:(id:string, updates:Partial<AccessRequest>) => { db.saveRequests(db.getRequests().map(r=>r.id===id?{...r,...updates}:r)); },
};
