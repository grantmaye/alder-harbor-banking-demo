/* Operational screens use the same tab store and domain commands as banking. */
const currency=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n);
const planInputs={savings:{...Bank.defaults.savings},financing:{...Bank.defaults.financing}};
const mixLabels={balanced:'Balanced · 50% newsletter / 50% partner',newsletter:'Newsletter led · 75% / 25%',partner:'Partner led · 25% / 75%'};
const stageLabel=i=>i.consent?i.casework.stage:'Withdrawn';
const stamp=t=>new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZone:'UTC'}).format(new Date(t))+' UTC';
const metric=(name,value,caption)=>`<article class="metric"><span class="kicker">${esc(name)}</span><strong class="number">${esc(value)}</strong><span class="tiny">${esc(caption)}</span></article>`;
function numberOptions(values,format){return Object.fromEntries(values.map(v=>[v,format(v)]));}
function plannerProduct(q){return q.get('p')==='financing'?'financing':'savings';}
function projectionBody(p){
  const financing=p.product==='financing',chartMax=Math.max(p.total,p.target);
  const marks=[['Starting reserve',p.base],['After '+p.months+' months',p.total],[financing?'Project cost':'Reserve goal',p.target]];
  return `<div class="projection"><div class="kicker">Scenario projection</div><h2>${currency(p.gap)}</h2><p>${financing?'Illustrative project funding gap':'Remaining to reach the reserve goal'} at month ${p.months}.</p><div class="chartRows">${marks.map(([label,v])=>`<div><div class="splitTitle"><span>${label}</span><strong>${currency(v)}</strong></div><progress value="${v}" max="${chartMax}" aria-label="${label} projection"></progress></div>`).join('')}</div><p class="tiny">The projection first reaches the target in ${p.monthsToGoal} months. It excludes interest and fees.</p><details class="schedule"><summary>Inspect monthly cash flow</summary><div class="tableWrap"><table><thead><tr><th>Month</th><th>Added</th><th>Expense</th><th>Balance</th></tr></thead><tbody>${p.path.map(m=>`<tr><td>${m.month}</td><td>${currency(m.contribution)}</td><td>${currency(m.expense)}</td><td>${currency(m.balance)}</td></tr>`).join('')}</tbody></table></div></details><p class="tiny">Balances use selectable fictional assumptions.</p></div>`;
}
function planner(q){
  const product=plannerProduct(q),financing=product==='financing',p=planInputs[product];
  if(q.has('base') && Bank.amounts[product].base.includes(Number(q.get('base'))))p.base=Number(q.get('base'));
  const c=Bank.amounts[product];
  const saved=state.plans.filter(item=>item.product===product);
  const carry=q.has('v')?'&v='+encodeURIComponent(q.get('v'))+'&src='+encodeURIComponent(q.get('src')||'direct'):'';
  return title('Business planning','Plan your next move.','Change the assumptions, compare saved scenarios, then carry one into a sample inquiry.')+
  `<nav class="switcher" aria-label="Planning mode">${['savings','financing'].map(id=>link('planner?p='+id+(id===product?carry:''),id==='savings'?'Reserve planner':'Project planner',id===product?'selected':'')).join('')}</nav>
  <div class="planGrid"><section class="panel"><div class="kicker">Scenario assumptions</div><h3>${financing?'Equipment investment':'Seasonal reserve'}</h3><div class="formGrid">${select('planTarget',financing?'Project cost':'Reserve goal',numberOptions(c.target,currency),p.target)}${select('planBase','Starting reserve',numberOptions(c.base,currency),p.base)}${select('planContribution','Monthly contribution',numberOptions(c.contribution,currency),p.contribution)}${select('planMonths','Planning horizon',numberOptions(Bank.horizons,n=>n+' months'),p.months)}${select('planShock','Cash-flow event',Bank.shocks,p.shock||'steady')}</div><div class="actions">${button('planSave','Save comparison')}${button('planInquire','Use in inquiry →',true)}</div></section>
  <section class="panel dark" id="projection" aria-live="polite">${projectionBody(Bank.project(p))}</section></div>
  <section class="section panel"><div class="splitTitle"><h3>Saved comparisons</h3>${tag(saved.length+' saved')}</div>${saved.length?`<div class="tableWrap"><table><thead><tr><th>Plan</th><th>Target</th><th>Contribution</th><th>Horizon</th><th>Cash-flow event</th><th>Remaining gap</th><th>Action</th></tr></thead><tbody>${saved.map(x=>`<tr><th>${x.id}</th><td>${currency(x.target)}</td><td>${currency(x.contribution)}/mo</td><td>${x.months} mo</td><td>${Bank.shocks[x.shock]||Bank.shocks.steady}</td><td>${currency(x.gap)}</td><td>${link('setup?p='+product+'&plan='+x.id+carry,'Use '+x.id,'inlineLink')}</td></tr>`).join('')}</tbody></table></div>`:'<p>Save two sets of assumptions to compare the trade-off side by side.</p>'}</section>`;
}
function readPlan(){const p=plannerProduct(route().q);return {product:p,target:Number(el('planTarget').value),base:Number(el('planBase').value),contribution:Number(el('planContribution').value),months:Number(el('planMonths').value),shock:el('planShock').value};}
function planSummary(p){if(!p)return '';return `<div class="planSummary"><strong>Attached ${p.product==='savings'?'reserve':'project'} plan</strong><p>${currency(p.base)} opening + ${currency(p.contribution)} per month for ${p.months} months. ${esc(Bank.shocks[p.shock]||Bank.shocks.steady)}. Target ${currency(p.target)}. Remaining gap <b>${currency(p.gap)}</b>.</p></div>`;}
function caseCard(i,staff){return `<article class="caseCard">${divider((i.example?'Example case':'Local inquiry')+' · '+esc(i.id))}<div class="splitTitle"><h3>${esc(H.profiles[i.profile])}</h3>${tag(stageLabel(i))}</div><p>${H.products[i.product]} · ${esc(i.source)}</p>${link((staff?'caseStaff':'case')+'?id='+i.id,staff?'Review '+i.id+' →':'Track '+i.id+' →','textLink')}</article>`;}
function caseList(q,staff){
  const filter=q.get('stage')||'All stages',channel=q.get('channel')||'All channels';
  const records=state.inquiries.filter(i=>(filter==='All stages'||stageLabel(i)===filter)&&(channel==='All channels'||i.source===channel)).slice().reverse();
  const received=state.inquiries.filter(i=>['Received','In review'].includes(stageLabel(i))).length,pending=state.inquiries.filter(i=>stageLabel(i)==='Awaiting sample packet').length,ready=state.inquiries.filter(i=>stageLabel(i)==='Ready for handoff').length;
  return (staff?studioHeader('cases'):'')+title(staff?'Team workspace · case management':'Customer workspace',staff?'Case pipeline.':'Track a case.',staff?'Work the queue by stage and acquisition channel. Open a case to see its consent, CRM delivery, packet and next owner.':'Open a sample case to see its history, review your plan or respond to a request. Three fictional cases are ready to explore.')+
  `<div class="metrics">${metric('Review queue',received,'Received or in review')}${metric('Waiting on customer',pending,'Sample packet requested')}${metric('Ready for handoff',ready,'Packet verified')}</div><section class="panel"><div class="row"><h2>${staff?'Work queue':'Case register'}</h2>${tag(records.length+' visible')}</div><div class="formGrid filters">${select('caseStage','Filter by stage',asOptions(['All stages',...Bank.stages]),filter)}${select('caseChannel','Filter by channel',asOptions(['All channels',...H.sources]),channel)}</div><div class="caseGrid">${records.map(i=>caseCard(i,staff)).join('')||'<p>No cases match those filters.</p>'}</div></section>`;
}
function caseDetail(q,staff){
  const i=state.inquiries.find(item=>item.id===q.get('id'));if(!i)return missing();
  const c=i.casework,stage=stageLabel(i),job=state.jobs.find(j=>j.ref===i.id);
  const packets=Bank.packets,actions=[];
  if(staff&&role==='Risk'){
    if(stage==='Received')actions.push(button('take','Start case review'));
    if(stage==='In review' && !c.packet)actions.push(button('requestPacket','Request sample packet'));
    if(stage==='In review' && c.packet)actions.push(button('ready','Verify packet'),button('requestPacket','Request replacement',true));
  }
  if(staff&&role==='Marketing'&&stage==='Ready for handoff')actions.push(button('handoff','Complete internal handoff'));
  if(!staff&&stage==='Awaiting sample packet')actions.push(select('casePacket','Choose a generated sample packet',{'':'Select a packet',...asOptions(Object.values(packets))},''),button('supply','Submit sample packet'));
  const guidance={Received:'Risk can start reviewing this inquiry.', 'In review':c.packet?'Risk can verify the generated packet or request a replacement.':'Risk can request a product-specific sample packet.', 'Awaiting sample packet':'The customer can supply the requested fixture: '+packets[i.product]+'.', 'Ready for handoff':'Marketing can record an internal handoff once CRM delivery succeeds.', 'Handoff complete':'The internal review and handoff are complete.', Withdrawn:'Permission has been withdrawn. Case actions are closed.'};
  const owner=['Received','In review'].includes(stage)?'Risk':stage==='Ready for handoff'?'Marketing':null;
  if(staff && owner && role!==owner)actions.push(button('actAsOwner','Switch to '+owner+' role',true));
  if(staff && job.state==='Retry needed')actions.push(link('ops?ref='+i.id,'Inspect failed delivery','inlineLink'));
  return (staff?studioHeader('cases'):'')+title((staff?'Team case':'Customer case')+' · '+i.id,H.profiles[i.profile],H.products[i.product]+' · '+(i.example?'Preloaded example':'Submitted in this demo')+' · '+i.source)+
  `<div class="workGrid"><section class="panel"><div class="row">${divider('Next action')}${tag(stage)}</div><h3>${esc(stage)}</h3><p>${esc(guidance[stage])}</p><div class="caseActions">${actions.join('')}</div><div class="actions">${link((staff?'case':'caseStaff')+'?id='+i.id,staff?'Open customer view':'Open team review','button secondary')}${link(staff?'cases':'track','Back to cases','inlineLink')}</div></section>
  <section class="panel"><h3>Case file</h3>${row('Inquiry reference',i.id)}${row('Mock CRM',tag(job.state))}${row('Sample packet',esc(c.packet||'None supplied'))}${row('Permission',i.consent?'Granted':'Withdrawn')}${planSummary(i.plan)}${link('receipt?id='+i.id,'Open permission receipt','textLink')}</section></div>
  <section class="section panel"><h3>Case timeline</h3><ol class="timeline">${c.history.slice().reverse().map(h=>`<li><strong>${esc(h.stage)}</strong><span>${esc(h.actor)} · ${stamp(h.at)}</span></li>`).join('')}</ol></section>`;
}
function mediaReport(p){const f=Bank.forecast(p,H.baseline);return `<div class="kicker">Modeled campaign outcome</div><h3>${f.inquiries} projected inquiries</h3><p>${f.visits} modeled visits · ${currency(f.budget)} hypothetical budget</p><div class="tableWrap"><table><thead><tr><th>Channel</th><th>Allocation</th><th>Visits</th><th>Inquiries</th></tr></thead><tbody>${f.channels.map(c=>`<tr><td>${c.source}</td><td>${currency(c.allocated)}</td><td>${c.visits}</td><td>${c.inquiries}</td></tr>`).join('')}</tbody></table></div>`;}
let mediaInput={...Bank.mediaDefault},mediaVersion='';
function media(q){
  const d=state.draft,marker=d.version+'-'+d.status;if(marker!==mediaVersion){mediaInput={...(d.media||Bank.mediaDefault)};mediaVersion=marker;}
  const editable=role==='Marketing'&&d.status==='Draft';
  return studioHeader('media')+title('Marketing planning','Channel budget planner.','Model a campaign mix, attach it to a draft and review the forecast alongside the copy before publication.')+
  `<div class="workGrid"><section class="panel"><div class="row">${divider('Draft edition '+d.version)}${tag(d.status)}</div><h3>Model assumptions</h3>${select('mediaBudget','Illustrative budget',numberOptions([600,1200,2400],currency),mediaInput.budget)}${select('mediaMix','Channel mix',mixLabels,mediaInput.mix)}<div class="actions">${editable?button('saveMedia','Attach model to draft'):''}${link('studio','Open campaign studio','button secondary')}</div><p class="detail tiny">Each modeled visit costs $3 for newsletter and $5 for partner. The model applies the fixed channel inquiry rates of 12/72 and 8/36, respectively. No budget is spent.</p></section><section class="panel" aria-live="polite" id="mediaReport">${mediaReport(mediaInput)}</section></div>
  <section class="section panel"><h3>Published plan</h3>${state.live.media?mediaReport(state.live.media):'<p>The live edition has no attached model. Save assumptions to the draft, obtain approval and publish to establish a forecast.</p>'}</section>`;
}
function handoffReport(){
 const rows=Bank.channelOutcomes(state,H.sources);
 return `<section class="section panel"><h3>Inquiry to handoff by channel</h3><p class="detail">Follow each measured local inquiry beyond submission. Preloaded cases and unmeasured activity are excluded.</p><div class="tableWrap"><table><thead><tr><th>First source</th><th>Accepted</th><th>CRM delivered</th><th>Packet on file</th><th>Handoff complete</th></tr></thead><tbody>${Object.entries(rows).map(([source,r])=>`<tr><th>${source}</th><td>${r.accepted}</td><td>${r.delivered}</td><td>${r.packet}</td><td>${r.handoff}</td></tr>`).join('')}</tbody></table></div></section>`;
}
function editionReport(){
 const live=state.live,events=state.events.filter(e=>e.version===live.version),editions=state.publishedEditions||[];
 const measured=events.filter(e=>e.type==='submit').length,model=live.media?Bank.forecast(live.media,H.baseline):null;
 return `<section class="section panel"><div class="row"><h3>Edition performance</h3>${tag('Live edition '+live.version)}</div>${row('This edition · measured visits',events.filter(e=>e.type==='visit').length)}${row('This edition · unique measured inquiries',measured)}${model?row('Planned inquiries across paid allocations',model.inquiries):''}<p class="tiny">Actuals count consenting local journeys on this edition. Forecasts use synthetic planning assumptions.</p>${editions.length?`<div class="tableWrap"><table><thead><tr><th>Published edition</th><th>Featured product</th><th>Measured inquiries</th></tr></thead><tbody>${editions.map(x=>`<tr><td>${x.version}</td><td>${H.products[x.product]}</td><td>${state.events.filter(e=>e.version===x.version&&e.type==='submit').length}</td></tr>`).join('')}</tbody></table></div>`:''}${link('media','Model a channel mix →','textLink')}</section>`;
}
function ledger(q){
  const st=Bank.statement(q.get('month')),filter=q.get('type')||'All activity',items=st.items.filter(t=>filter==='All activity'||(filter==='Credits'?t.amount>0:t.amount<0));
  return title('Sample account · Fernwake Supply','Reserve overview.','Explore a three-month statement, filter entries and use a closing balance as the starting point for a reserve plan.')+
  `<div class="accountBand"><div>${divider('Business savings · '+st.month)}<strong class="number">${currency(st.closing)}.00</strong><span>Statement closing balance</span></div><div>${divider('Money in')}<strong>+${currency(st.inflow)}</strong></div><div>${divider('Money out')}<strong>−${currency(st.outflow)}</strong></div></div>
  <section class="section panel"><div class="splitTitle"><h2>Statement explorer</h2>${tag('Synthetic ledger')}</div><div class="formGrid filters">${select('ledgerMonth','Statement month',asOptions(Bank.statements.map(s=>s.month)),st.month)}${select('ledgerType','Transaction type',asOptions(['All activity','Credits','Debits']),filter)}</div>${row('Opening balance',currency(st.opening))}<div class="tableWrap"><table><thead><tr><th>Date</th><th>Description</th><th>Amount</th><th>Running balance</th></tr></thead><tbody>${items.map(t=>`<tr><td>${st.month} ${t.day}</td><td>${t.label}</td><td>${t.amount>0?'+':''}${currency(t.amount)}</td><td>${currency(t.balance)}</td></tr>`).join('')}</tbody></table></div><p class="tiny detail">Balances reflect all posted entries in this sample month. Filters change the visible rows.</p><div class="actions">${link('planner?p=savings&base='+st.closing,'Plan from this balance →')}${button('statementCsv','Download filtered CSV',true)}</div></section>`;
}
function exportStatement(q){
 const st=Bank.statement(q.get('month')),filter=q.get('type')||'All activity';
 const entries=st.items.filter(t=>filter==='All activity'||(filter==='Credits'?t.amount>0:t.amount<0));
 const csv=['Demo month,Day,Description,Amount,Running balance',...entries.map(t=>[st.month,t.day,t.label,t.amount,t.balance].join(','))].join('\r\n');
 const url=URL.createObjectURL(new Blob([csv],{type:'text/csv'})),a=document.createElement('a');a.href=url;a.download='alder-harbor-demo-'+st.month.toLowerCase()+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
