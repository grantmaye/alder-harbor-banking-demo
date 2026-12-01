const test=require('node:test');
const assert=require('node:assert/strict');
const H=require('../domain.js');
const visit=(s,overrides={})=>H.visit(s,{profile:'loom',product:'savings',source:'newsletter',campaignVersion:1,measure:true,...overrides});
function inquiry(s,overrides={}){const j=visit(s,overrides);H.start(s,j);return H.submit(s,j,true);}
const additions=s=>H.counts(s).map(x=>x.added);
test('baseline belongs to the reporting layer only',()=>{
 const s=H.initial();assert.deepEqual(H.counts(s).map(x=>x.seed),[120,48,22]);
 assert.deepEqual(additions(s),[0,0,0]);assert.equal(s.inquiries.length,0);
});
test('a reviewed revision remains isolated until Marketing publishes',()=>{
 const s=H.initial();const config={product:'financing',headline:H.messages[2]};
 H.campaign(s,'Marketing','edit',config);
 assert.throws(()=>H.campaign(s,'Marketing','publish'));
 H.campaign(s,'Marketing','request');assert.throws(()=>H.campaign(s,'Marketing','approve'));
 assert.throws(()=>H.campaign(s,'Marketing','edit',config));H.campaign(s,'Risk','return');
 H.campaign(s,'Marketing','request');H.campaign(s,'Risk','approve');assert.equal(s.live.version,1);
 H.campaign(s,'Marketing','publish');assert.deepEqual(s.live,{version:2,...config});
 H.campaign(s,'Marketing','edit',{product:'savings',headline:H.messages[0]});assert.equal(s.draft.version,3);assert.equal(s.live.version,2);
});
test('validation normalizes fixture IDs, rejects arbitrary values and stale campaign links',()=>{
 const s=H.initial();visit(s,{profile:' Loom ',source:' PARTNER '});assert.equal(s.journeys[0].source,'partner');
 visit(s,{source:'arbitrary'});assert.equal(s.journeys[1].source,'direct');
 for(const bad of [{profile:'unspecified'},{product:'other'},{campaignVersion:9},{product:'financing'}])assert.throws(()=>visit(s,bad));
 assert.throws(()=>H.campaign(s,'Marketing','edit',{product:'savings',headline:'custom'}));
});
test('measurement and inquiry permission are independent strict opt-ins',()=>{
 const s=H.initial();const j=visit(s,{measure:'yes'});H.start(s,j);
 for(const permission of [false,null,'true',1])assert.throws(()=>H.submit(s,j,permission));
 assert.deepEqual([s.events.length,s.jobs.length,s.inquiries.length,s.audit.length],[0,0,0,0]);
 H.submit(s,j,true);assert.equal(s.jobs[0].state,'Delivered');assert.deepEqual(additions(s),[0,0,0]);
});
test('submission requires an actual start and correlates a consented funnel',()=>{
 const s=H.initial();const j=visit(s);assert.throws(()=>H.submit(s,j,true));
 H.start(s,j);H.start(s,j);const ref=H.submit(s,j,true);assert.equal(H.submit(s,j,true),ref);
 assert.deepEqual(additions(s),[1,1,1]);assert.equal(s.jobs.length,1);
 assert.equal(s.crm.members['CAM-1/loom'].lead,'LEAD-loom');
});
test('outage, restore, replay and repeated delivery remain idempotent',()=>{
 const s=H.initial();assert.throws(()=>H.operate(s,'Risk','toggle'));
 H.operate(s,'Engineering','toggle');const ref=inquiry(s);
 assert.equal(s.jobs[0].state,'Retry needed');assert.equal(Object.keys(s.crm.leads).length,0);
 H.operate(s,'Engineering','replay',ref);assert.equal(s.jobs[0].attempts,2);
 H.operate(s,'Engineering','toggle');H.operate(s,'Engineering','replay',ref);H.operate(s,'Engineering','replay',ref);
 assert.equal(s.jobs[0].attempts,3);assert.equal(s.jobs[0].state,'Delivered');assert.equal(Object.keys(s.crm.members).length,1);
});
test('first accepted inquiry keeps its original attribution across repeat journeys',()=>{
 const s=H.initial();const ref=inquiry(s);assert.equal(inquiry(s,{source:'partner'}),ref);
 assert.equal(s.inquiries[0].source,'newsletter');assert.equal(H.counts(s,'partner')[2].added,0);
 assert.deepEqual([s.inquiries.length,s.jobs.length],[1,1]);assert.deepEqual(additions(s),[2,2,1]);
});
test('withdrawal during outage blocks replay and later submissions for that profile',()=>{
 const s=H.initial();H.operate(s,'Engineering','toggle');const ref=inquiry(s);
 H.withdraw(s,ref);H.operate(s,'Engineering','toggle');H.operate(s,'Engineering','replay',ref);
 assert.equal(s.jobs[0].state,'Suppressed');assert.equal(s.jobs[0].attempts,1);
 assert.deepEqual(additions(s),[0,0,0]);assert.throws(()=>inquiry(s));assert.deepEqual(additions(s),[0,0,0]);
 assert.equal(Object.keys(s.crm.leads).length,0);
});
test('withdrawal updates delivered mock records and preserves other businesses',()=>{
 const s=H.initial();const ref=inquiry(s);inquiry(s,{profile:'kiln'});H.withdraw(s,ref);H.withdraw(s,ref);
 assert.equal(s.crm.leads.loom.optedOut,true);assert.equal(s.crm.members['CAM-1/loom'].status,'Suppressed');
 assert.equal(s.crm.leads.kiln.optedOut,false);assert.deepEqual(additions(s),[1,1,1]);
});
test('catalog and campaign memberships share a lead, while audit excludes profiles and payloads',()=>{
 const s=H.initial();inquiry(s);inquiry(s,{product:'financing',campaignVersion:0});
 assert.equal(Object.keys(s.crm.leads).length,1);assert.equal(Object.keys(s.crm.members).length,2);
 assert.ok(!JSON.stringify(s.audit).includes('loom'));for(const a of s.audit)assert.deepEqual(Object.keys(a),['sequence','time','actor','action','ref']);
});
test('fresh state resets all mutable records without changing fixtures',()=>{
 const s=H.initial();inquiry(s);const clean=H.initial();assert.equal(clean.clock,0);assert.equal(clean.outage,false);
 assert.deepEqual(additions(clean),[0,0,0]);assert.deepEqual(clean.crm,{leads:{},campaigns:{},members:{}});
});
