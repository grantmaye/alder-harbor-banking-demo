/* Shared browser and Node domain. All accepted customer values come from fixtures. */
const Harbor = (() => {
  const profiles = { loom: 'Tideloom Studio', kiln: 'Saltkiln Workshop', ferry: 'Fernwake Supply', quay:'Quayline Ceramics', dune:'Dunefield Goods', reed:'Reedmere Fabrication' };
  const customerProfiles=Object.fromEntries(['loom','kiln','ferry'].map(key=>[key,profiles[key]]));
  const products = { savings: 'Business savings', financing: 'Small-business financing' };
  const messages = ['Build a reserve for the quieter season.', 'Give your next chapter room to grow.', 'Plan ahead for your next investment.'];
  const sources = ['newsletter', 'partner', 'direct'];
  const baseline = { newsletter: [72, 28, 12], partner: [36, 16, 8], direct: [12, 4, 2] };
  const disclosure = 'Fictional product demo. Only sample businesses can participate. No account opening, credit decision, funds movement or contact.';
  function initial() {
    const live = { version:1, product:'savings', headline:messages[0] };
    return { schema:1, clock:0, live, draft:{...live, version:2, status:'Draft'}, outage:false,
      journeys:[], inquiries:[], jobs:[], suppressed:[], events:[], audit:[], crm:{leads:{},campaigns:{},members:{}} };
  }
  function check(ok, reason) { if (!ok) throw new Error(reason); }
  function one(value, allowed) {
    const key = typeof value === 'string' ? value.trim().toLowerCase() : '';
    check(allowed.includes(key), 'Choose one of the demo options.');
    return key;
  }
  function audit(s, actor, action, ref) {
    s.audit.push({ sequence:++s.clock, time:new Date().toISOString(), actor, action, ref });
  }
  function campaign(s, actor, action, input={}) {
    const d=s.draft;
    if (action==='edit') {
      check(actor==='Marketing' && ['Draft','Published'].includes(d.status), 'A marketing draft is required.');
      const product=one(input.product,Object.keys(products));
      check(messages.includes(input.headline), 'Choose approved sample copy.');
      Object.assign(d,{product,headline:input.headline,status:'Draft',version:s.live.version+1});
    } else {
      const gates={ request:['Marketing','Draft','In review'], approve:['Risk','In review','Approved'],
        return:['Risk','In review','Draft'], publish:['Marketing','Approved','Published'] };
      const gate=gates[action];
      check(Array.isArray(gate) && actor===gate[0] && d.status===gate[1], 'Role or review state blocks this action.');
      d.status=gate[2];
      if (action==='publish') {
        s.publishedEditions??=[];s.publishedEditions.push({...s.live});
        s.live={version:d.version,headline:d.headline,product:d.product};
        if(d.media)s.live.media={...d.media};
      }
    }
    audit(s,actor,action,'CAM-'+d.version);
  }
  function visit(s,{profile,source='direct',product,campaignVersion=0,measure=false}) {
    profile=one(profile,Object.keys(customerProfiles)); product=one(product,Object.keys(products));
    source=typeof source==='string' && sources.includes(source.trim().toLowerCase()) ? source.trim().toLowerCase() : 'direct';
    if (campaignVersion!==0) check(campaignVersion===s.live.version && product===s.live.product,'This campaign changed. Reopen its live page.');
    const j={id:'J-'+(s.journeys.length+1),profile,product,source,campaignVersion,
      measure:measure===true && !s.suppressed.includes(profile), stage:'visit'};
    s.journeys.push(j); record(s,j,'visit'); return j.id;
  }
  function journey(s,id) { const j=s.journeys.find(x=>x.id===id); check(j,'Start a new demo journey.'); return j; }
  function record(s,j,type) {
    if(j.measure && !s.suppressed.includes(j.profile)) s.events.push({journey:j.id,type,source:j.source,version:j.campaignVersion,product:j.product});
  }
  function start(s,id) { const j=journey(s,id); if(j.stage==='visit'){j.stage='start';record(s,j,'start');} }
  function deliver(s,job) {
    const inquiry=s.inquiries.find(x=>x.id===job.ref);
    if(!inquiry.consent || s.suppressed.includes(inquiry.profile)){job.state='Suppressed';return;}
    if(job.state==='Delivered')return;
    job.attempts++;
    if(s.outage){job.state='Retry needed';audit(s,'Adapter','mock unavailable',job.ref);return;}
    const key=inquiry.profile, campaignKey=inquiry.campaignVersion?'CAM-'+inquiry.campaignVersion:'CAT-'+inquiry.product;
    s.crm.leads[key]={id:'LEAD-'+key,company:profiles[key],optedOut:false};
    s.crm.campaigns[campaignKey]={id:campaignKey,product:inquiry.product};
    const memberKey=campaignKey+'/'+key;
    s.crm.members[memberKey]={campaign:campaignKey,lead:'LEAD-'+key,status:'Responded'};
    job.state='Delivered'; audit(s,'Adapter','mock upsert',job.ref);
  }
  function submit(s,id,consent) {
    const j=journey(s,id);
    check(consent===true && !s.suppressed.includes(j.profile),'Permission is required and withdrawn profiles are suppressed.');
    check(['start','submit','repeat'].includes(j.stage),'Start the inquiry first.');
    const existing=s.inquiries.find(x=>x.profile===j.profile && x.product===j.product && x.campaignVersion===j.campaignVersion);
    if(existing){ if(j.stage==='start'){j.stage='repeat';audit(s,'Customer','duplicate matched',existing.id);} return existing.id; }
    const ref='AH-'+String(s.inquiries.filter(item=>!item.example).length+1).padStart(4,'0');
    const inquiry={id:ref,profile:j.profile,product:j.product,source:j.source,campaignVersion:j.campaignVersion,consent:true,policy:'demo-1',at:new Date().toISOString()};
    s.inquiries.push(inquiry);j.stage='submit';record(s,j,'submit');
    const job={ref,state:'Queued',attempts:0};s.jobs.push(job);
    audit(s,'Customer','permission recorded',ref);deliver(s,job);return ref;
  }
  function withdraw(s,ref) {
    const inquiry=s.inquiries.find(x=>x.id===ref);check(inquiry,'Choose a demo inquiry.');
    const p=inquiry.profile;if(s.suppressed.includes(p))return;
    s.suppressed.push(p);
    const ids=new Set(s.journeys.filter(j=>j.profile===p).map(j=>{j.measure=false;return j.id;}));
    s.events=s.events.filter(e=>!ids.has(e.journey));
    for(const item of s.inquiries.filter(i=>i.profile===p)){item.consent=false;s.jobs.find(j=>j.ref===item.id).state='Suppressed';}
    if(s.crm.leads[p])s.crm.leads[p].optedOut=true;
    for(const member of Object.values(s.crm.members))if(member.lead==='LEAD-'+p)member.status='Suppressed';
    audit(s,'Customer','permission withdrawn',ref);
  }
  function operate(s,actor,action,ref) {
    check(actor==='Engineering','Select the Engineering role.');
    if(action==='toggle'){s.outage=!s.outage;audit(s,actor,s.outage?'outage started':'adapter restored','MOCK');return;}
    check(action==='replay','Unknown operation.');
    const job=s.jobs.find(j=>j.ref===ref);check(job,'Choose a queue item.');deliver(s,job);
  }
  function counts(s,source) {
    const seed=source?baseline[source]:Object.values(baseline).reduce((a,b)=>a.map((n,i)=>n+b[i]),[0,0,0]);
    return ['visit','start','submit'].map((type,i)=>({seed:seed[i],added:s.events.filter(e=>e.type===type && (!source || e.source===source)).length}));
  }
  return {profiles,customerProfiles,products,messages,sources,baseline,disclosure,initial,campaign,visit,start,submit,withdraw,operate,counts};
})();
if(typeof module!=='undefined')module.exports=Harbor;
