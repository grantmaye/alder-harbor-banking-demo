const test=require('node:test');
const assert=require('node:assert/strict');
const H=require('../domain.js'),B=require('../bank.js');
const fresh=()=>B.prepare(H.initial(),H);
test('reserve and project projections use discrete inputs and a nonnegative gap',()=>{
 const a=B.project(B.defaults.savings);assert.deepEqual([a.total,a.gap,a.monthsToGoal],[15000,9000,12]);
 const b=B.project({...B.defaults.financing,months:18});assert.deepEqual([b.total,b.gap],[51000,9000]);
 assert.equal(B.project({...B.defaults.savings,target:12000,base:18450}).monthsToGoal,0);
 assert.throws(()=>B.project({...a,target:-1}));assert.throws(()=>B.project({...a,months:6.5}));
});
test('distinct plans persist side by side; resaving assumptions reuses the reference',()=>{
 const s=fresh(),p=B.defaults.savings;assert.equal(B.savePlan(s,p),'P-1');
 assert.equal(B.savePlan(s,{...p,target:String(p.target)}),'P-1');assert.equal(B.savePlan(s,{...p,months:12}),'P-2');
 assert.deepEqual(s.plans.map(x=>x.gap),[9000,0]);assert.equal(s.events.length,0);assert.equal(s.journeys.length,0);
});
test('legacy data migrates once with distinct references and unchanged measurement',()=>{
 const s=H.initial(),j=H.visit(s,{profile:'kiln',product:'savings',measure:true});H.start(s,j);H.submit(s,j,true);
 B.prepare(s,H);B.prepare(s,H);assert.equal(s.inquiries.length,4);assert.equal(s.jobs.length,4);assert.equal(s.events.length,3);
 assert.equal(s.inquiries[0].casework.stage,'Received');assert.equal(s.jobs.find(x=>x.ref==='EX-103').state,'Retry needed');
 const another=H.visit(s,{profile:'loom',product:'financing'});H.start(s,another);assert.equal(H.submit(s,another,true),'AH-0002');
});
test('human review requires the matching synthetic packet and a role-specific handoff',()=>{
 const s=fresh(),id='EX-102';assert.throws(()=>B.act(s,id,'Marketing','take'));
 B.act(s,id,'Risk','take');assert.throws(()=>B.act(s,id,'Risk','ready'));
 B.act(s,id,'Risk','requestPacket');assert.throws(()=>B.act(s,id,'Customer','supply',B.packets.financing));
 B.act(s,id,'Customer','supply',B.packets.savings);B.act(s,id,'Risk','ready');B.act(s,id,'Marketing','handoff');
 const c=s.inquiries.find(i=>i.id===id).casework;assert.equal(c.stage,'Handoff complete');assert.equal(c.history.length,6);
 assert.throws(()=>B.act(s,id,'Marketing','handoff'));assert.ok(!JSON.stringify(s.audit).includes('Dunefield'));
});
test('case handoff waits for CRM recovery; withdrawal closes all subsequent transitions',()=>{
 const s=fresh();assert.throws(()=>B.act(s,'EX-103','Marketing','handoff'),/delivery/);
 H.operate(s,'Engineering','replay','EX-103');B.act(s,'EX-103','Marketing','handoff');
 H.withdraw(s,'EX-101');B.prepare(s,H);assert.throws(()=>B.act(s,'EX-101','Customer','supply',B.packets.financing));
 const i=s.inquiries.find(x=>x.id==='EX-101');assert.equal(i.casework.stage,'Withdrawn');
 B.prepare(s,H);assert.equal(i.casework.history.filter(x=>x.stage==='Withdrawn').length,1);
});
test('budget distribution reconciles; reviewed plan binds to its published revision',()=>{
 const s=fresh(),plan={budget:1200,mix:'balanced'},f=B.forecast(plan,H.baseline);
 assert.deepEqual([f.visits,f.inquiries],[320,60]);assert.equal(f.channels.reduce((n,c)=>n+c.allocated,0),1200);
 assert.throws(()=>B.attachMedia(s,'Risk',plan,H.baseline));B.attachMedia(s,'Marketing',plan,H.baseline);
 H.campaign(s,'Marketing','request');assert.throws(()=>B.attachMedia(s,'Marketing',{budget:600,mix:'partner'},H.baseline));
 H.campaign(s,'Risk','approve');H.campaign(s,'Marketing','publish');assert.deepEqual(s.live.media,plan);
 assert.equal(s.publishedEditions[0].version,1);assert.throws(()=>B.forecast({...plan,mix:'other'},H.baseline));
});
test('three statement periods reconcile opening, posted activity and closing balances',()=>{
 let closing;for(const m of B.statements){const st=B.statement(m.month);if(closing)assert.equal(st.opening,closing);
 assert.equal(st.closing,st.opening+st.inflow-st.outflow);assert.equal(st.closing,st.items.at(-1).balance);closing=st.closing;}
 assert.equal(closing,18450);
});

test('stress events change actual monthly balances, funding gaps and the first target month',()=>{
 const repair=B.project({...B.defaults.savings,shock:'repair'}),pause=B.project({...B.defaults.savings,shock:'pause'});
 assert.deepEqual([repair.path[1].expense,repair.total,repair.gap,repair.monthsToGoal],[3000,12000,12000,14]);
 assert.deepEqual([pause.path[0].contribution,pause.total,pause.monthsToGoal],[0,13500,13]);
 const s=fresh();assert.notEqual(B.savePlan(s,repair),B.savePlan(s,pause));assert.throws(()=>B.project({...repair,shock:'unknown'}));
});

test('channel handoffs count only first accepted measured journeys, disappearing on withdrawal',()=>{
 const s=fresh();
 for(const [profile,measure] of [['loom',true],['kiln',false]]){
   const j=H.visit(s,{profile,product:'financing',source:'partner',measure});H.start(s,j);
   const id=H.submit(s,j,true);B.prepare(s,H);
   B.act(s,id,'Risk','take');B.act(s,id,'Risk','requestPacket');B.act(s,id,'Customer','supply',B.packets.financing);
   B.act(s,id,'Risk','ready');B.act(s,id,'Marketing','handoff');
 }
 assert.deepEqual(B.channelOutcomes(s,H.sources).partner,{accepted:1,delivered:1,packet:1,handoff:1});
 H.withdraw(s,'AH-0001');B.prepare(s,H);assert.equal(B.channelOutcomes(s,H.sources).partner.accepted,0);
});
