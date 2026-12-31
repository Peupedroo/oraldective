// Oral Detective | UFPB — API para o Vercel (porta de server.cjs).
// O server.cjs original grava classroom.json em disco; no Vercel o disco não é
// persistente, então o banco da turma fica no Upstash Redis (Vercel Marketplace).
// As regras de contas, códigos de turma e partidas são as mesmas do server.cjs.
const ownerEmail = 'paulo.bonan@academico.ufpb.br'
const isOwner = u => u.role === 'Professor' && u.email === ownerEmail
const KEY = 'oral-detective:classroom'
const limits = new Map(); let limitsAt = Date.now()
let ownerChecked = false

function store() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) { const e = Error('Storage unavailable'); e.code = 'NOSTORE'; throw e }
  const call = async cmd => {
    const r = await fetch(url, { method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, body: JSON.stringify(cmd) })
    if (!r.ok) { const e = Error('Storage unavailable'); e.code = 'STORE'; throw e }
    return (await r.json()).result
  }
  return {
    load: async () => { const v = await call(['GET', KEY]); return v ? JSON.parse(v) : { users: [] } },
    save: async db => { await call(['SET', KEY, JSON.stringify(db)]) },
  }
}

async function ensureOwner(db) {
  const pw = process.env.PROFESSOR_PASSWORD
  if (!pw || pw.trim().length < 16 || pw.length > 128 || pw === process.env.CLASS_PASSWORD) throw Error('Set a separate PROFESSOR_PASSWORD of 16–128 characters.')
  if (db.users.some(u => u.email === ownerEmail && !isOwner(u))) throw Error('Reserved email already in use by a student. Resolve account conflict before launch.')
  let owner = db.users.find(isOwner), changed = false
  if (!owner) { owner = { id: crypto.randomUUID(), role: 'Professor', email: ownerEmail, code: crypto.randomUUID().replaceAll('-', '').slice(0, 12).toUpperCase(), games: [], sessions: [] }; db.users.push(owner); changed = true }
  owner.name = 'Paulo Bonan'; owner.sessions ||= []
  if (!ownerChecked || changed) {
    const h = await key(pw, owner.id)
    if (owner.hash !== h) { owner.hash = h; owner.sessions = []; changed = true }  // senha trocada: encerra sessões docentes
    ownerChecked = true
  }
  for (const u of db.users) u.sessions ||= []
  return changed
}

const json = (status, obj, extra = {}) => new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...extra } })

export async function POST(request) {
  if (request.headers.get('content-type') !== 'application/json' || request.headers.get('x-classroom') !== '1') return new Response(null, { status: 404 })
  try {
    const raw = await request.text(); check(raw.length < 5000)
    const b = JSON.parse(raw), ip = (request.headers.get('x-forwarded-for') || '').split(',')[0].trim()
    if (Date.now() - limitsAt > 60000) { limits.clear(); limitsAt = Date.now() }
    if (['login', 'register'].includes(b.op)) { limits.set(ip, (limits.get(ip) || 0) + 1); check(limits.get(ip) <= 150, 'Please try again in a minute.') }
    const s = store(), db = await s.load()
    const ownerChanged = await ensureOwner(db)
    const token = (request.headers.get('cookie') || '').match(/(?:^|; )oral=([\w-]+)/)?.[1]
    const out = await action(db, b, token)
    if (b.op !== 'dashboard' || ownerChanged) await s.save(db)
    const extra = {}
    if (['register', 'login', 'logout'].includes(b.op)) extra['Set-Cookie'] = 'oral=' + (out.token || '') + '; HttpOnly; SameSite=Strict; Path=/; Max-Age=' + (out.token ? 43200 : 0) + '; Secure'
    delete out.token
    return json(200, out, extra)
  } catch (e) {
    return json(400, { error: e.code ? 'Storage unavailable' : e.message })
  }
}

export function GET() { return new Response(null, { status: 404 }) }

// ---- copiado de server.cjs sem alterações ----
const uid=()=>crypto.randomUUID(), check=(ok,msg='Invalid request')=>{if(!ok)throw Error(msg)}
async function key(password,salt){
const enc=new TextEncoder(),k=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveBits'])
return [...new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode(salt),iterations:600000,hash:'SHA-256'},k,256))].join('-')}
async function action(db,b,token){
let u=db.users.find(x=>x.sessions.some(s=>s.token===token&&s.until>Date.now()))
const clean=(x,n=80)=>{check(typeof x==='string'&&x.trim()&&x.length<=n,'Check all required fields.');return x.trim()}
if(['register','login'].includes(b.op)){
const email=clean(b.email,180).toLowerCase();check(/^\S+@\S+\.\S+$/.test(email),'Enter a valid email.')
check(typeof b.password==='string'&&b.password.length>=10&&b.password.length<=128,'Use 10–128 characters for your password.')
u=db.users.find(v=>v.email===email)
if(b.op==='register'){
check(!u,'Email already registered. Please sign in.')
check(b.role==='Student'&&email!=='paulo.bonan@academico.ufpb.br','Only student accounts can be registered. This email may be reserved.')
let id=uid(),p={id,name:clean(b.name),role:b.role}
if(p.role==='Student'){
const code=(b.code||'').trim().toUpperCase()
check(!code||db.users.some(v=>isOwner(v)&&v.code===code),'Class code not found. Check with your professor.')
Object.assign(p,{code,course:clean(b.course),city:clean(b.city),semester:+b.semester})
check(Number.isInteger(p.semester)&&p.semester>=1&&p.semester<=30,'Enter a semester between 1 and 30.')
}
const hash=await key(b.password,id)
check(!db.users.some(v=>v.email===email),'Email already registered.')
u={...p,email,hash,sessions:[],games:[]};db.users.push(u)
}else check(u&&(u.role==='Student'||isOwner(u))&&u.hash===await key(b.password,u.id),'Incorrect email or password.')
token=uid();u.sessions=u.sessions.filter(s=>s.until>Date.now()).slice(-4);u.sessions.push({token,until:Date.now()+43200000})
}
check(u,'Please sign in again.');check(u.role==='Student'||isOwner(u),'Professor access requires the classroom server.')
if(b.op==='logout'){u.sessions=u.sessions.filter(s=>s.token!==token);return {}}
if(b.op==='join'){
const code=clean(b.code).toUpperCase()
check(u.role==='Student'&&!u.code&&db.users.some(x=>isOwner(x)&&x.code===code),'Invalid class code.')
u.code=code
}
if(b.op==='save'){
check(u.role==='Student')
const {id,card,errors,questions,hints,seconds,manual}=b.game
check(typeof id==='string'&&id.length===36&&[card,errors,questions,hints,seconds].every(x=>Number.isSafeInteger(x)&&x>=0)&&card>0&&card<=70&&errors<=69&&questions<=67&&hints<=questions)
if(!u.games.some(g=>g.id===id))u.games.push({deckVersion:70,id,card,errors,questions,hints,seconds,manual:!!manual,date:Date.now()})
}
const profile=({name,role,code,id,course,city,semester,games})=>({name,role,code,id,course,city,semester,games})
return {token,user:profile(u),students:u.role==='Professor'?db.users.filter(v=>v.role==='Student'&&v.code===u.code).map(profile):[]}
}
