'use strict';
const H=Harbor;
const key='alder-harbor-demo-v1';
let state=H.initial(), memoryOnly=false, role='Marketing', message='';
try { const saved=JSON.parse(sessionStorage.getItem(key)); if(saved?.schema===1)state=saved; } catch { memoryOnly=true; }
Bank.prepare(state,H);
const el=id=>document.getElementById(id);
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const link=(to,label,style='button')=>`<a class="${style}" href="#${esc(to)}">${esc(label)}</a>`;
const button=(action,label,secondary=false)=>`<button data-action="${action}" class="${secondary?'secondary':''}">${label}</button>`;
const opts=(entries,val)=>Object.entries(entries).map(([k,v])=>`<option value="${esc(k)}" ${k===String(val)?'selected':''}>${esc(v)}</option>`).join('');
const select=(id,label,entries,val)=>`<label for="${id}">${label}</label><select id="${id}">${opts(entries,val)}</select>`;
const asOptions=a=>Object.fromEntries(a.map(v=>[v,v]));
const tag=(s)=>`<span class="tag ${['In review','Retry needed','Suppressed','Offline'].includes(s)?'warn':''}">${esc(s)}</span>`;
const title=(eye,heading,lead='')=>`<div class="pageTitle"><div class="kicker">${eye}</div><h1>${esc(heading)}</h1><p class="intro lead">${esc(lead)}</p></div>`;
const box=t=>`<p class="note">${t}</p>`;
const row=(label,value)=>`<div class="dataRow"><span>${label}</span><strong>${value}</strong></div>`;
const disclosure=()=>box(H.disclosure);
const divider=(t)=>`<div class="kicker">${t}</div>`;
const wrap=(x)=>`<div class="compact">${x}</div>`;
const section=(text,body)=>`<section class="section"><h2>${text}</h2>${body}</section>`;
const productCopy={savings:'Set aside a cash cushion for seasonal expenses, equipment repairs, or the next quiet month.',financing:'Explore a sample financing inquiry for equipment, workspace improvements, or a planned expansion.'};
document.querySelector('.skip').addEventListener('click',event=>{event.preventDefault();el('main').focus();});
function route(){ const raw=location.hash.slice(1);const [page,query]=raw.split('?');return {page:page||'home',q:new URLSearchParams(query)}; }
function go(to){if(location.hash==='#'+to)render();else location.hash=to;}
function save(next){try{sessionStorage.setItem(key,JSON.stringify(next));}catch{memoryOnly=true;}state=next;}
function home(){return `<section class="hero"><div class="copy"><div class="kicker">Small-business banking</div><h1>For the business<br><em>you’re building.</em></h1><p>Plan a cash reserve, explore a project budget, or follow a sample case from first inquiry to team handoff.</p><div class="actions">${link('planner','Build a business plan →')}${link('track','Track a case','heroLink')}</div></div><figure><img src="assets/harbor.webp" alt="Illustration of a lighthouse overlooking a sheltered sea inlet"><figcaption>ALDER HARBOR · COASTAL STUDY</figcaption></figure></section>
<section class="section spotlight"><div><div class="kicker">Try a working case</div><h2>Quayline’s equipment project</h2><p>Follow a fictional ceramics workshop’s inquiry. Open its timeline and work the next step with the customer, Risk or Marketing.</p></div>${link('case?id=EX-101','Open sample case →','button secondary')}</section>
${section('Find your starting point',`<div class="grid">${Object.entries(H.products).map(([id,name])=>`<article class="card">${divider(id==='savings'?'Build a reserve':'Plan an investment')}<h3>${name}</h3><p>${productCopy[id]}</p>${link('product?p='+id,id==='savings'?'Explore savings →':'Explore financing →','textLink')}</article>`).join('')}</div>`)}
<section class="section strip"><div>${divider('Behind the campaign')}<h3>Inside the team workspace</h3><p>Review campaign copy, follow consented inquiries, and recover a failed CRM delivery.</p></div><div class="actions">${link('studio','Open workspace ↗','button secondary')}${link('campaign','Explore the campaign →','inlineLink')}</div></section>`;}
function studioHeader(page){return `<div class="workspace"><strong>Team workspace · role simulation</strong><label>Acting as <select id="role">${opts(asOptions(['Marketing','Risk','Engineering']),role)}</select></label></div><nav class="tabs" aria-label="Workspace">${[['studio','Campaign studio'],['media','Channel planner'],['cases','Case pipeline'],['insights','Analytics'],['ops','Operations']].map(([id,name])=>`<a href="#${id}" ${id===page?'aria-current="page"':''}>${name}</a>`).join('')}</nav>`;}
function campaignPage(q,preview=false){
  const c=preview?state.draft:state.live;
  const source=H.sources.includes(q.get('src'))?q.get('src'):'direct';
  const next='setup?p='+c.product+'&v='+c.version+'&src='+source;
  return `<section class="hero"><div class="copy">${divider(preview?'Staff preview · '+c.status:'Live demo campaign · edition '+c.version)}<h1>${esc(c.headline)}</h1><p>${productCopy[c.product]}</p><div class="actions">${preview?link('studio','Return to studio'):link(next,'Try a sample inquiry →')}${preview?'':link('planner?p='+c.product+'&v='+c.version+'&src='+source,'Build a plan first','heroLink')}</div></div><figure><img src="assets/harbor.webp" alt="Illustrated harbor with lighthouse and sailing boat"></figure></section><section class="section compact">${divider('Campaign disclosure')}<h2>${H.products[c.product]}</h2><p class="detail">${H.disclosure}</p>${preview&&c.media?mediaReport(c.media):''}${preview?box('Preview is read-only. Publish a reviewed revision to change the live campaign.'):box('Attribution channel: '+source+'. Measurement is optional and starts only after you choose it.')}</section>`;}
function product(q){const id=q.get('p');if(!Object.hasOwn(H.products,id))return missing();return wrap(title('Product overview',H.products[id],productCopy[id])+ `<article class="panel"><h2>${id==='savings'?'Build a cash reserve':'Explore a planned purchase'}</h2><p>${id==='savings'?'Use the sample inquiry to explore a savings conversation. The separate sample account illustrates how a reserve might look.':'Choose a fictional business and review permission before recording interest in an equipment or expansion conversation.'}</p><div class="actions">${link('setup?p='+id,'Try a sample inquiry →')}${link('planner?p='+id,'Build a plan','button secondary')}${link('sample','View sample account','inlineLink')}</div></article>`+disclosure());}
function setup(q){const p=q.get('p');if(!Object.hasOwn(H.products,p))return missing();return wrap(title('Sample inquiry · step 1 of 3','Choose a demo business.',H.products[p]+' · Select a fictitious profile to begin.')+`<section class="panel">${select('profile','Sample business',H.customerProfiles,'loom')}${planSummary(state.plans.find(plan=>plan.id===q.get('plan')&&plan.product===p))}<label class="check"><input type="checkbox" id="measure"><span>Allow local demo measurement <small>(optional)</small><br><span class="tiny">Count this visit and later steps in the campaign funnel for this browser tab.</span></span></label><div class="actions">${button('visit','Continue →')}</div></section>`+disclosure());}
function detail(q,review=false){
  const j=state.journeys.find(x=>x.id===q.get('j'));if(!j)return missing();
  return wrap(title('Sample inquiry · step '+(review?'3':'2')+' of 3',review?'Review your permission.':'Check the inquiry details.',review?'Choose whether to record this sample inquiry and send it to the simulated CRM.':'Your selections carry through to the marketing and operations views.')+`<section class="panel">${row('Business',H.profiles[j.profile])}${row('Interest',H.products[j.product])}${planSummary(j.plan)}${row('Channel',j.source)}${row('Local measurement',j.measure?'Allowed':'Off')}${review?'<label class="check"><input id="consent" type="checkbox"><span>I permit this fictional inquiry to be stored in this tab and copied to the mock CRM. No outreach occurs.</span></label>':''}<div class="actions">${button(review?'submit':'start',review?'Submit demo inquiry':'Continue to permission →')}${link('home','Leave inquiry','button secondary')}</div></section>`+disclosure());}
function receipt(q){const i=state.inquiries.find(x=>x.id===q.get('id'));if(!i)return missing();const j=state.jobs.find(x=>x.ref===i.id);return wrap(title('Demo inquiry receipt',i.consent?'Inquiry recorded.':'Permission withdrawn.',H.profiles[i.profile]+' · '+H.products[i.product])+`<section class="panel">${row('Reference',i.id)}${row('Mock CRM',tag(j.state))}${row('Permission',i.consent?'Granted · demo-1':'Withdrawn')}<p class="detail">This receipt records product interest only. The sample account has its own fictional ledger.</p><div class="actions">${link('case?id='+i.id,'Track this case →')}${link('insights','Inspect analytics','button secondary')}${link('ops','Inspect CRM','button secondary')}${i.consent?button('withdraw','Withdraw permission',true):''}</div></section>`);}
function studio(){const d=state.draft,e=role==='Marketing'&&['Draft','Published'].includes(d.status);
  let actions='';if(e)actions+=button('edit',d.status==='Published'?'Create next draft':'Save draft');
  if(role==='Marketing'&&d.status==='Draft')actions+=button('request','Request review',true);
  if(role==='Risk'&&d.status==='In review')actions+=button('approve','Approve revision')+button('return','Return to draft',true);
  if(role==='Marketing'&&d.status==='Approved')actions+=button('publish','Publish revision');
  const instruction={Draft:'Marketing selects sample copy and requests review.', 'In review':'Switch to Risk, read the preview and approve or return the revision.',Approved:'Switch to Marketing to publish this approved revision.',Published:'Marketing can select new copy and create the next draft.'}[d.status];
  return studioHeader('studio')+title('Marketing operations','Campaign studio.','Shape a campaign, ask Risk to review it, then publish the approved revision.')+`<div class="workGrid"><section class="panel"><div class="row">${divider('Working revision '+d.version)}${tag(d.status)}</div><h2>Seasonal reserve</h2><fieldset ${e?'':'disabled'}><legend>Campaign content</legend>${select('product','Featured product',H.products,d.product)}${select('headline','Campaign headline',asOptions(H.messages),d.headline)}</fieldset><div class="planSummary"><strong>Channel plan</strong><p>${d.media?currency(d.media.budget)+' · '+mixLabels[d.media.mix]:'No model attached to this revision.'}</p>${link('media','Model campaign budget →','inlineLink')}</div><p class="detail">${instruction}</p><div class="actions">${actions}${link('preview','Preview draft','button secondary')}</div></section><section class="panel"><img class="miniArt" alt="" src="assets/harbor.webp">${divider('Live campaign · revision '+state.live.version)}<h3>${esc(state.live.headline)}</h3><p>Open a tracked entry point in this tab. Each link supplies a channel for consenting visitors.</p><div class="actions">${H.sources.map(s=>link('campaign?src='+s,s[0].toUpperCase()+s.slice(1),'textLink')).join('')}</div></section></div>`;}
function insights(){
 const stats=H.counts(state),totals=stats.map(x=>x.seed+x.added),labels=['Measured visits','Inquiry starts','Unique inquiries'];
 const ratio=(n,d)=>d?(100*n/d).toFixed(1)+'%':'—';
 const rows=H.sources.map(s=>{const a=H.counts(state,s).map(x=>x.seed+x.added);return `<tr><td>${s}</td>${a.map(n=>'<td>'+n+'</td>').join('')}<td>${ratio(a[2],a[0])}</td></tr>`;}).join('');
 return studioHeader('insights')+title('Marketing intelligence','Campaign analytics.','Fixed illustrative baseline plus permissioned activity in this tab, across campaign editions and product pages.')+`<div class="metrics">${stats.map((x,i)=>`<section class="metric"><span class="kicker">${labels[i]}</span><strong class="number">${totals[i]}</strong><span class="tiny">${x.seed} seeded · +${x.added} local</span></section>`).join('')}</div><div class="workGrid"><section class="panel"><h3>Conversion funnel</h3>${totals.map((n,i)=>`<div class="detail"><div class="splitTitle"><span>${labels[i]}</span><b>${ratio(n,totals[0])}</b></div><progress aria-label="${labels[i]}" max="${totals[0]}" value="${n}"></progress></div>`).join('')}</section><section class="panel"><h3>Local lead health</h3>${row('Permitted inquiries',state.inquiries.filter(i=>i.consent).length)}${row('CRM retry needed',state.jobs.filter(j=>j.state==='Retry needed').length)}${row('Suppressed inquiries',state.inquiries.filter(i=>!i.consent).length)}${link('ops','Inspect queue and audit →','textLink')}</section></div><section class="section panel"><h3>Channel attribution</h3><div class="tableWrap"><table><thead><tr><th>Channel</th><th>Visits</th><th>Starts</th><th>Inquiries</th><th>Visit → inquiry</th></tr></thead><tbody>${rows}</tbody></table></div><p class="tiny detail">A unique inquiry belongs to its first accepted source. Duplicate submissions cannot increase the final stage. Operational totals also include unmeasured inquiries and the three labeled examples.</p></section>${handoffReport()}${editionReport()}`;
}
function ops(){
 const ref=route().q.get('ref'),current=state.inquiries.find(i=>i.id===ref);
 const queue=state.jobs.slice().sort((a,b)=>Number(b.ref===ref)-Number(a.ref===ref)||Number(b.state==='Retry needed')-Number(a.state==='Retry needed')).map(j=>`<div class="dataRow"><div><a href="#receipt?id=${j.ref}">${j.ref}</a> ${j.ref.startsWith('EX-')?'(example)':''} · ${tag(j.state)}<br><small>Attempts ${j.attempts}</small></div>${role==='Engineering'&&j.state!=='Suppressed'?`<button data-action="replay" data-ref="${j.ref}" class="secondary">Replay ${j.ref}</button>`:''}</div>`).join('');
 return studioHeader('ops')+title('Engineering & risk','Operations desk.','Inspect delivery state, simulate an adapter outage, and replay a queued inquiry.')+`<div class="workGrid"><section class="panel"><div class="row">${divider('Salesforce adapter · simulated')}${tag(state.outage?'Offline':'Online')}</div><h3>Delivery queue</h3>${current?link('caseStaff?id='+current.id,'Return to case '+current.id,'inlineLink'):''}${queue||'<p class="detail">No local deliveries yet. Submit a sample inquiry to populate the queue.</p>'}<div class="actions">${role==='Engineering'?button('toggle',state.outage?'Restore adapter':'Simulate outage',true):'<p class="tiny">Select Engineering to operate the adapter.</p>'}${link('campaign','Open campaign','textLink')}</div></section><section class="panel"><h3>Mock CRM records</h3>${row('Leads',Object.keys(state.crm.leads).length)}${row('Campaigns',Object.keys(state.crm.campaigns).length)}${row('Campaign members',Object.keys(state.crm.members).length)}${Object.values(state.crm.members).map(m=>row(esc(m.lead)+' / '+esc(m.campaign),tag(m.status))).join('')}</section></div><section class="section panel"><h3>Redacted audit trail</h3><p class="tiny">Latest first. Only sequence, time, simulated actor, action, and opaque reference appear.</p><ol class="audit">${state.audit.slice().reverse().map(a=>`<li><strong>${esc(a.action)}</strong> · ${esc(a.ref)}<br><small>#${a.sequence} · ${esc(a.actor)} · ${esc(a.time)}</small></li>`).join('')||'<li>Awaiting the first local operation.</li>'}</ol></section>`;
}
function guide(){return wrap(title('Reviewer guide','Walk the workflow.','Use one tab so every role sees the same synthetic workspace. Reloading keeps this tab’s state.')+`<section class="panel guide"><h3>Work a case in two minutes</h3><p>Open Quayline’s project, supply its generated outline, then open team review. Risk verifies the packet and Marketing records the handoff. EX-103 lets you see how a failed delivery blocks that last step.</p><div class="actions">${link('case?id=EX-101','Open Quayline’s case')}${link('caseStaff?id=EX-103','Try a blocked handoff','button secondary')}</div></section><section class="panel guide"><h3>Follow a campaign from plan to outcome</h3><ol><li>In Channel planner, attach a budget mix to the working draft.</li><li>In Campaign studio, select a headline, save it, then request review.</li><li>Switch to Risk, preview the draft, return to studio and approve. Switch to Marketing and publish.</li><li>In Operations select Engineering and simulate an outage.</li><li>Return to Campaign studio and follow Newsletter. Choose a sample business, enable optional measurement, and grant demo inquiry permission on the final step.</li><li>Inspect Analytics and Operations. Restore the adapter and replay the reference twice. Compare the attempts and CRM record counts.</li><li>Open the queue reference, withdraw permission, then check suppression and the funnel again.</li></ol>${link('studio','Start in campaign studio →')}</section><p class="note">Independent synthetic prototype. It demonstrates a proposed workflow. It represents neither a bank’s architecture nor prior Salesforce implementation work.</p>`);}
function missing(){return wrap(title('Demo navigation','Start a fresh journey.','This link needs a matching record in the current tab, or the selected page is unavailable.')+link('home','Return to banking'));}
function render(){
 const {page,q}=route();
 const handlers={home,product:()=>product(q),campaign:()=>campaignPage(q),preview:()=>campaignPage(q,true),sample:()=>ledger(q),planner:()=>planner(q),track:()=>caseList(q,false),cases:()=>caseList(q,true),case:()=>caseDetail(q,false),caseStaff:()=>caseDetail(q,true),media:()=>media(q),setup:()=>setup(q),detail:()=>detail(q),review:()=>detail(q,true),receipt:()=>receipt(q),studio,insights,ops,guide,
 reset:()=>wrap(title('Browser tab settings','Reset the demo?','This clears this tab’s simulated inquiries, CRM records, campaign revisions, and audit entries. It restores the seeded baseline and the three example cases, and removes saved plans.')+`<div class="actions">${button('reset','Reset this demo')}${link('home','Keep current data','button secondary')}</div>`)};
 el('main').innerHTML=Object.hasOwn(handlers,page)?handlers[page]():missing();
 const group=['studio','insights','ops','preview','media','cases','caseStaff'].includes(page)?'staff':['track','case'].includes(page)?'track':['planner','sample'].includes(page)?page:'customer';
 document.querySelectorAll('[data-nav]').forEach(a=>{if(a.dataset.nav===group)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
 document.title=(el('main').querySelector('h1')?.textContent||'Banking')+' | Alder Harbor demo';
 const notice=el('notice');notice.textContent=[message,memoryOnly?'Storage unavailable. This visit uses memory until reload.':''].filter(Boolean).join(' ');notice.className=notice.textContent?'notice':'';
}
document.addEventListener('change',e=>{
 const id=e.target.id,{page,q}=route();
 if(['planTarget','planBase','planContribution','planMonths','planShock'].includes(id)){
   const p=readPlan();planInputs[p.product]=p;
   if(q.has('base')){q.delete('base');history.replaceState(null,'','#planner?'+q);}
   el('projection').innerHTML=projectionBody(Bank.project(p));return;
 }
 if(['mediaBudget','mediaMix'].includes(id)){mediaInput={budget:Number(el('mediaBudget').value),mix:el('mediaMix').value};el('mediaReport').innerHTML=mediaReport(mediaInput);return;}
 if(['caseStage','caseChannel'].includes(id)){go(page+'?'+new URLSearchParams({stage:el('caseStage').value,channel:el('caseChannel').value}));return;}
 if(['ledgerMonth','ledgerType'].includes(id)){go('sample?'+new URLSearchParams({month:el('ledgerMonth').value,type:el('ledgerType').value}));return;}
 if(e.target.id==='role'){role=e.target.value;message='Simulating '+role+'.';render();el('role').focus();}});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-action]');if(!b)return;
 const action=b.dataset.action,{q}=route(),next=structuredClone(state);let to='',feedback='';
 try {
   if(['edit','request','approve','return','publish'].includes(action)){
     if(action==='request' && (el('headline').value!==next.draft.headline || el('product').value!==next.draft.product))throw new Error('Save your changes before requesting review.');
     H.campaign(next,role,action,{product:el('product').value,headline:el('headline').value});feedback='Revision '+next.draft.version+' · '+next.draft.status+'.';
   } else if(action==='visit'){
     const id=H.visit(next,{profile:el('profile').value,source:q.get('src')||'direct',product:q.get('p'),campaignVersion:Number(q.get('v')||0),measure:el('measure').checked});
     const plan=next.plans.find(item=>item.id===q.get('plan') && item.product===q.get('p'));
     if(plan)next.journeys.find(item=>item.id===id).plan={...plan};
     to='detail?j='+id;
   } else if(action==='start'){H.start(next,q.get('j'));to='review?j='+q.get('j');}
   else if(action==='submit'){const count=next.inquiries.length,id=H.submit(next,q.get('j'),el('consent').checked);
     if(next.inquiries.length>count){const j=next.journeys.find(item=>item.id===q.get('j'));if(j.plan)next.inquiries.find(item=>item.id===id).plan={...j.plan};}
     Bank.prepare(next,H);to='receipt?id='+id;}
   else if(action==='withdraw'){H.withdraw(next,q.get('id'));Bank.prepare(next,H);feedback='Permission withdrawn. This profile is suppressed.';}
   else if(action==='toggle'||action==='replay'){H.operate(next,role,action,b.dataset.ref);feedback=action==='replay'?'Replay checked. See queue state and attempts.':'Adapter state updated.';}
   else if(['planSave','planInquire'].includes(action)){
     const p=readPlan(),id=Bank.savePlan(next,p);
     if(action==='planInquire'){const params=new URLSearchParams({p:p.product,plan:id});if(q.has('v')){params.set('v',q.get('v'));params.set('src',q.get('src')||'direct');}to='setup?'+params;}
     else feedback='Scenario '+id+' saved for comparison.';
   } else if(action==='actAsOwner'){
     const i=state.inquiries.find(item=>item.id===q.get('id'));
     if(i?.consent && ['Received','In review','Ready for handoff'].includes(i.casework.stage)){
       role=i.casework.stage==='Ready for handoff'?'Marketing':'Risk';message='Simulating '+role+'.';render();el('main').focus();
     }return;
   } else if(['take','requestPacket','supply','ready','handoff'].includes(action)){
     Bank.act(next,q.get('id'),route().page==='case'?'Customer':role,action,el('casePacket')?.value);feedback='Case updated. The timeline records the new stage.';
   } else if(action==='saveMedia'){
     Bank.attachMedia(next,role,mediaInput,H.baseline);
     feedback='Channel model attached to draft '+next.draft.version+'.';
   } else if(action==='statementCsv'){exportStatement(q);return;}
   else if(action==='reset'){save(Bank.prepare(H.initial(),H));Object.assign(planInputs,{savings:{...Bank.defaults.savings},financing:{...Bank.defaults.financing}});mediaVersion='';role='Marketing';message='Demo reset to its starting state.';go('home');return;}
   else return;
   save(next);message=feedback;if(to)go(to);else {render();el('main').focus();}
 }catch(err){message=err.message;const n=el('notice');n.className='notice';n.textContent=message;if(action==='submit')el('consent')?.focus();}
});
document.addEventListener('click',e=>{if(e.target.closest('a[href^="#"]'))message='';});
window.addEventListener('hashchange',()=>{render();el('main').focus({preventScroll:true});window.scrollTo(0,0);});
render();
