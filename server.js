// Smile Care booking server: zero dependencies. Run: node server.js
const http=require("http"),fs=require("fs"),path=require("path");
const PORT=process.env.PORT||3000, HOLD_MS=5*60*1000;
const DOCTORS=[{id:"rao",name:"Dr. Rao",dept:"Dentistry"},{id:"shetty",name:"Dr. Shetty",dept:"Dentistry"}];
const TIMES=["09:00","09:30","10:00","10:30","11:00","11:30","14:00","14:30","15:00"];
const slots=new Map(); // key "doctor|date|time" -> {state:"held"|"booked", holdId, until, booking}
const log=[]; const audit=(a,d)=>{log.push({t:new Date().toISOString(),a,...d});};
const key=(d,dt,t)=>`${d}|${dt}|${t}`;
const sweep=()=>{const n=Date.now();for(const[k,v]of slots)if(v.state==="held"&&v.until<n){slots.delete(k);audit("hold_expired",{k});}};
// ---- booking adapter interface (adapter 1: in-memory mock clinic) ----
const mock={
  getSlots(d,dt){sweep();return TIMES.filter(t=>!slots.has(key(d,dt,t)));},
  hold(d,dt,t){sweep();const k=key(d,dt,t); if(!DOCTORS.some(x=>x.id===d)||!TIMES.includes(t)) return{err:400,msg:"unknown doctor or time"};
    if(slots.has(k)) return{err:409,msg:"slot taken"}; // single-threaded check+set = atomic
    const holdId=Math.random().toString(36).slice(2,10); slots.set(k,{state:"held",holdId,until:Date.now()+HOLD_MS}); audit("hold",{k,holdId}); return{holdId,expiresInSec:HOLD_MS/1000};},
  confirm(holdId,patient){sweep();for(const[k,v]of slots)if(v.holdId===holdId){if(v.state!=="held")return{err:409,msg:"already booked"};
    if(!patient||!patient.consent)return{err:400,msg:"consent required"};v.state="booked";v.booking={ref:"SCC-"+holdId.toUpperCase(),patient:{name:patient.name}};audit("confirm",{k,ref:v.booking.ref});return{ref:v.booking.ref,slot:k};}
    return{err:410,msg:"hold expired or unknown"};},
  cancel(ref){for(const[k,v]of slots)if(v.booking&&v.booking.ref===ref){slots.delete(k);audit("cancel",{k,ref});return{ok:true};}return{err:404,msg:"no such booking"};}
};
// adapter 2: ICS feed (read-only availability from busy times) — see adapters.md; stub left for Google Calendar
const adapter=mock;
const EMERGENCY=/chest pain|can'?t breathe|heavy bleeding|unconscious|seizure|ಎದೆ ನೋವು|सीने में दर्द/i;
const TOOLS=[
 {name:"get_slots",description:"List free time slots for a doctor on a date (YYYY-MM-DD).",parameters:{type:"OBJECT",properties:{doctor:{type:"STRING"},date:{type:"STRING"}},required:["doctor","date"]}},
 {name:"hold_slot",description:"Hold a slot for 5 minutes.",parameters:{type:"OBJECT",properties:{doctor:{type:"STRING"},date:{type:"STRING"},time:{type:"STRING"}},required:["doctor","date","time"]}}];
function runTool(n,a){ if(n==="get_slots")return{slots:adapter.getSlots(a.doctor,a.date)}; if(n==="hold_slot")return adapter.hold(a.doctor,a.date,a.time); return{err:400,msg:"unknown tool"};}
async function agent(message){
  if(EMERGENCY.test(message)) return{reply:"This sounds like an emergency. Please call the clinic or 108/112 now. I cannot book or give medical advice.",guard:true};
  const key=process.env.GEMINI_API_KEY;
  if(!key) return{reply:"(fallback router) Tell me the doctor and date, e.g. 'Dr. Rao 2026-11-28'.",mode:"fallback"};
  const url=`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${key}`;
  const sys="You book clinic appointments. Use tools only. Never give medical advice. Doctor ids: rao, shetty. If unsure, ask the user or hand over to staff.";
  const body={systemInstruction:{parts:[{text:sys}]},contents:[{role:"user",parts:[{text:message}]}],tools:[{functionDeclarations:TOOLS}]};
  const r=await fetch(url,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)}); const j=await r.json();
  const part=j?.candidates?.[0]?.content?.parts?.[0]; if(!part) return{reply:"Sorry, I am unsure. Handing over to clinic staff.",mode:"gemini",raw:j.error||null};
  if(part.functionCall){const res=runTool(part.functionCall.name,part.functionCall.args||{});audit("ai_tool",{tool:part.functionCall.name,args:part.functionCall.args});return{mode:"gemini",tool:part.functionCall.name,args:part.functionCall.args,result:res};}
  return{mode:"gemini",reply:part.text};
}
const send=(res,c,o)=>{res.writeHead(c,{"content-type":"application/json","access-control-allow-origin":"*"});res.end(JSON.stringify(o));};
const body=req=>new Promise(r=>{let s="";req.on("data",c=>s+=c);req.on("end",()=>{try{r(JSON.parse(s||"{}"))}catch{r({})}})});
http.createServer(async(req,res)=>{
  const u=new URL(req.url,"http://x"); if(req.method==="OPTIONS")return send(res,204,{});
  try{
  if(u.pathname==="/api/doctors")return send(res,200,DOCTORS);
  if(u.pathname==="/api/slots")return send(res,200,{slots:adapter.getSlots(u.searchParams.get("doctor"),u.searchParams.get("date"))});
  if(u.pathname==="/api/hold"&&req.method==="POST"){const b=await body(req);const r=adapter.hold(b.doctor,b.date,b.time);return r.err?send(res,r.err,r):send(res,200,r);}
  if(u.pathname==="/api/confirm"&&req.method==="POST"){const b=await body(req);const r=adapter.confirm(b.holdId,b.patient);return r.err?send(res,r.err,r):send(res,200,r);}
  if(u.pathname==="/api/cancel"&&req.method==="POST"){const b=await body(req);const r=adapter.cancel(b.ref);return r.err?send(res,r.err,r):send(res,200,r);}
  if(u.pathname==="/api/agent"&&req.method==="POST"){const b=await body(req);return send(res,200,await agent(b.message||""));}
  if(u.pathname==="/api/audit")return send(res,200,log);
  const f=path.join(__dirname,"public",u.pathname==="/"?"embed-demo.html":path.normalize(u.pathname).replace(/^(\.\.[\/\\])+/,""));
  if(f.startsWith(path.join(__dirname,"public"))&&fs.existsSync(f)&&fs.statSync(f).isFile()){const ext=path.extname(f);res.writeHead(200,{"content-type":{".html":"text/html",".js":"text/javascript"}[ext]||"text/plain"});return fs.createReadStream(f).pipe(res);}
  send(res,404,{msg:"not found"});
  }catch(e){send(res,500,{msg:String(e)});}
}).listen(PORT,()=>console.log("Smile Care server on :"+PORT));
