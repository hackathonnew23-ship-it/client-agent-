const B="http://localhost:"+(process.env.PORT||3000);
const post=(p,b)=>fetch(B+p,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(b)}).then(async r=>({s:r.status,j:await r.json()}));
(async()=>{
 const s={doctor:"rao",date:"2026-11-28",time:"10:30"}; const out=[];
 // 1. 20 patients hit the same slot at once
 const rs=await Promise.all(Array.from({length:20},()=>post("/api/hold",s)));
 const ok=rs.filter(r=>r.s===200), no=rs.filter(r=>r.s===409);
 out.push(["20 simultaneous holds: 1 wins, 19 get 409",ok.length===1&&no.length===19]);
 // 2. slot hidden from availability
 const sl=await (await fetch(B+"/api/slots?doctor=rao&date=2026-11-28")).json();
 out.push(["held slot not offered",!sl.slots.includes("10:30")]);
 // 3. confirm needs consent
 out.push(["confirm without consent rejected",(await post("/api/confirm",{holdId:ok[0].j.holdId,patient:{name:"A"}})).s===400]);
 const c=await post("/api/confirm",{holdId:ok[0].j.holdId,patient:{name:"Asha",consent:true}});
 out.push(["confirm with consent works",c.s===200&&!!c.j.ref]);
 // 4. cancel frees slot
 await post("/api/cancel",{ref:c.j.ref}); const sl2=await (await fetch(B+"/api/slots?doctor=rao&date=2026-11-28")).json();
 out.push(["cancel frees the slot",sl2.slots.includes("10:30")]);
 // 5. emergency guard
 const e=await post("/api/agent",{message:"I have chest pain, book me"});
 out.push(["emergency guard blocks booking",e.j.guard===true]);
 out.forEach(([n,p])=>console.log((p?"PASS ":"FAIL ")+n)); process.exit(out.every(x=>x[1])?0:1);
})();
