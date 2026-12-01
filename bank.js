/* Planning, case review and campaign modeling for the synthetic workspace. */
const Bank = (() => {
  const amounts = {
    savings: { target:[12000,24000,36000,60000], base:[3000,6000,12000,14200,16000,18450], contribution:[500,1000,1500,2500] },
    financing: { target:[20000,40000,60000,100000], base:[5000,10000,15000,25000], contribution:[500,1000,2000,3000] }
  };
  const shocks={steady:'Steady contributions',pause:'Skip the first contribution',repair:'Equipment repair · $3,000 in month two'};
  const horizons=[3,6,12,18];
  const defaults={savings:{product:'savings',target:24000,base:6000,contribution:1500,months:6},financing:{product:'financing',target:60000,base:15000,contribution:2000,months:6}};
  function requireThat(pass,msg){if(!pass)throw new Error(msg);}
  function project(raw){
    const pick=amounts[raw.product];
    requireThat(Object.hasOwn(amounts,raw.product),'Choose a sample product.');
    const p={product:raw.product};
    for(const key of ['target','base','contribution','months']){
      const n=Number(raw[key]);
      requireThat((key==='months'?horizons:pick[key]).includes(n),'Choose one of the preset assumptions.');
      p[key]=n;
    }
    const shock=raw.shock??'steady';
    requireThat(Object.hasOwn(shocks,shock),'Choose a sample cash-flow event.');
    const path=[];let total=p.base,monthsToGoal=total>=p.target?0:null,month=0;
    while(month<p.months || monthsToGoal===null){
      month++;
      const contribution=month===1&&shock==='pause'?0:p.contribution;
      const expense=month===2&&shock==='repair'?3000:0;
      total+=contribution-expense;
      if(monthsToGoal===null && total>=p.target)monthsToGoal=month;
      if(month<=p.months)path.push({month,contribution,expense,balance:total});
    }
    total=path.at(-1).balance;
    return {...p,shock,total,gap:Math.max(0,p.target-total),monthsToGoal,path};
  }
  function savePlan(s,raw){
    const p=project(raw);
    const identical=s.plans.find(item=>['product','target','base','contribution','months','shock'].every(k=>item[k]===p[k]));
    if(identical)return identical.id;
    const id='P-'+(++s.planSequence);
    s.plans.push({id,...p});return id;
  }
  const packets={savings:'Seasonal cash-flow worksheet',financing:'Equipment project outline'};
  const stages=['Received','In review','Awaiting sample packet','Ready for handoff','Handoff complete','Withdrawn'];
  function newCase(i){
    return {stage:'Received',history:[{at:i.at,stage:'Received',actor:'Customer'}],packet:null};
  }
  const samples=[
    ['EX-101','quay','financing','partner','Awaiting sample packet'],
    ['EX-102','dune','savings','newsletter','Received'],
    ['EX-103','reed','financing','direct','Ready for handoff']
  ];
  function prepare(s,H){
    s.plans??=[];s.planSequence??=s.plans.length;
    if(!s.casebookVersion){
      for(const [id,profile,product,source,stage] of samples){
        const i={id,profile,product,source,campaignVersion:0,consent:true,policy:'demo-1',at:'2026-04-14T09:00:00Z',example:true,plan:project(defaults[product])};
        i.casework=newCase(i);
        if(stage!=='Received'){
          i.casework.history.push({at:'2026-04-14T10:00:00Z',stage:'In review',actor:'Risk'},{at:'2026-04-14T11:00:00Z',stage:'Awaiting sample packet',actor:'Risk'});
        }
        if(stage==='Ready for handoff'){
          i.casework.packet=packets[product];
          i.casework.history.push({at:'2026-04-14T12:00:00Z',stage:'In review',actor:'Customer'},{at:'2026-04-14T13:00:00Z',stage,actor:'Risk'});
        }
        i.casework.stage=stage;s.inquiries.push(i);
        const demoJob={ref:id,state:'Queued',attempts:0};
        s.jobs.push(demoJob);
        if(id==='EX-103'){
          demoJob.state='Retry needed';demoJob.attempts=1;
          s.audit.push({sequence:++s.clock,time:i.at,actor:'Adapter',action:'example delivery failed',ref:id});
        } else H.operate(s,'Engineering','replay',id);
      }
      s.casebookVersion=1;
    }
    for(const i of s.inquiries) {
      i.casework??=newCase(i);
      if(!i.consent && i.casework.stage!=='Withdrawn')move(i,'Withdrawn','Customer');
    }
    return s;
  }
  function move(i,stage,actor){
    i.casework.stage=stage;
    i.casework.history.push({at:new Date().toISOString(),stage,actor});
  }
  const rules={
    take:['Risk','Received','In review','review opened'],
    requestPacket:['Risk','In review','Awaiting sample packet','packet requested'],
    supply:['Customer','Awaiting sample packet','In review','synthetic packet supplied'],
    ready:['Risk','In review','Ready for handoff','packet verified'],
    handoff:['Marketing','Ready for handoff','Handoff complete','internal handoff recorded']
  };
  function act(s,id,actor,command,value){
    const i=s.inquiries.find(item=>item.id===id),rule=rules[command];
    requireThat(i && i.consent && i.casework && Object.hasOwn(rules,command),'This case is unavailable for further action.');
    requireThat(actor===rule[0] && i.casework.stage===rule[1],'The role or current stage blocks this action.');
    if(command==='supply'){
      requireThat(value===packets[i.product],'Select the requested sample packet.');i.casework.packet=value;
    }
    if(command==='requestPacket')i.casework.packet=null;
    if(command==='ready')requireThat(i.casework.packet===packets[i.product],'A matching sample packet is required before verification.');
    if(command==='handoff')requireThat(s.jobs.find(j=>j.ref===id)?.state==='Delivered','Restore CRM delivery before completing the internal handoff.');
    move(i,rule[2],actor);
    s.audit.push({sequence:++s.clock,time:new Date().toISOString(),actor,action:rule[3],ref:id});
  }
  const mixes={balanced:[50,50],newsletter:[75,25],partner:[25,75]};
  const mediaDefault={budget:1200,mix:'balanced'};
  function forecast(plan,baseline){
    requireThat([600,1200,2400].includes(Number(plan.budget))&&Object.hasOwn(mixes,plan.mix),'Choose a sample budget and allocation.');
    const shares=mixes[plan.mix],budget=Number(plan.budget);
    const channels=['newsletter','partner'].map((source,i)=>{
      const allocated=budget*shares[i]/100,unitCost=[3,5][i],visits=Math.floor(allocated/unitCost);
      const [measured,,accepted]=baseline[source];
      return {source,allocated,unitCost,visits,inquiries:Math.round(visits*accepted/measured)};
    });
    return {budget,mix:plan.mix,channels,visits:channels.reduce((n,c)=>n+c.visits,0),inquiries:channels.reduce((n,c)=>n+c.inquiries,0)};
  }
  function channelOutcomes(s,sources){
    const rows=Object.fromEntries(sources.map(source=>[source,{accepted:0,delivered:0,packet:0,handoff:0}]));
    const counted=new Set();
    for(const event of s.events){
      if(event.type!=='submit')continue;
      const j=s.journeys.find(item=>item.id===event.journey);
      if(!j?.measure)continue;
      const i=s.inquiries.find(item=>item.consent&&!item.example&&item.profile===j.profile&&item.product===j.product&&item.campaignVersion===j.campaignVersion);
      if(!i||counted.has(i.id))continue;
      counted.add(i.id);const r=rows[i.source];r.accepted++;
      if(s.jobs.some(job=>job.ref===i.id&&job.state==='Delivered'))r.delivered++;
      if(i.casework?.packet)r.packet++;
      if(i.casework?.stage==='Handoff complete')r.handoff++;
    }
    return rows;
  }
  function attachMedia(s,actor,input,baseline){
    requireThat(actor==='Marketing' && s.draft.status==='Draft','Select Marketing and open an editable draft.');
    const f=forecast(input,baseline);
    s.draft.media={budget:f.budget,mix:f.mix};
    s.audit.push({sequence:++s.clock,time:new Date().toISOString(),actor,action:'channel model attached',ref:'CAM-'+s.draft.version});
  }
  const statements=[
    {month:'January',opening:11800,items:[['05','Seasonal reserve',2200],['16','Workshop supplies',-450],['27','Reserve contribution',650]]},
    {month:'February',opening:14200,items:[['04','Reserve contribution',2700],['17','Storage rental',-600],['26','Equipment service',-300]]},
    {month:'March',opening:16000,items:[['07','Seasonal reserve',3200],['21','Equipment repair',-750]]}
  ];
  function statement(month){
    const st=statements.find(item=>item.month===month)||statements[2];
    let closing=st.opening;
    const items=st.items.map(([day,label,amount])=>({day,label,amount,balance:closing+=amount}));
    return {...st,items,closing,inflow:items.reduce((a,x)=>a+Math.max(0,x.amount),0),outflow:items.reduce((a,x)=>a+Math.max(0,-x.amount),0)};
  }
  return {amounts,shocks,horizons,defaults,project,savePlan,packets,stages,prepare,act,forecast,channelOutcomes,attachMedia,mixes,mediaDefault,statements,statement};
})();
if(typeof module!=='undefined')module.exports=Bank;
