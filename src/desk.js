import {assets,faults,sample,events,dateAt,advance} from './plant.mjs';
const el=id=>document.getElementById(id);
const put=(id,text)=>el(id).textContent=text;
const list=(id,values)=>el(id).replaceChildren(...values.map(v=>{
  const item=document.createElement('li');item.textContent=v;return item;
}));
let mode='',t=0,timer,ack=null;
const choices=document.querySelectorAll('[data-mode]');
function pause(){
  clearInterval(timer);timer=null;
}
function draw(){
  const s=sample(mode,t);
  const meters=[['Chiller',s.chiller],['Tower',s.tower],['Pump A',s.duty],['Pump B',s.standby],
    ['Flow',s.flow+' L/s'],['Pressure Δ',s.dp+' kPa'],['Supply / return',s.flow?s.supply+' / '+s.ret+' °C':'No flow'],['Inlet / ref.',s.inlet+' / '+s.ref+' °C']];
  el('meters').replaceChildren(...meters.map(([label,value])=>{
    const tile=document.createElement('div'),reading=document.createElement('strong');
    reading.textContent=value;tile.append(label,reading);return tile;
  }));
  for(const [id,key] of [['probe','inlet'],['reference','ref']]){
    el(id).setAttribute('points',Array.from({length:t+1},(_,i)=>(28+i*16)+','+(140-(sample(mode,i)[key]-20)*10)).join(' '));
  }
  put('time',t+' / 20 s');
  const alarm=mode && (mode!=='heat'||s.inlet>=28);
  put('status',!alarm?mode?'Monitoring':'Normal':ack!==null?'Acknowledged':faults[mode][2]+' alarm');
  const log=events(mode,t);
  if(ack!==null)log.push(String(ack).padStart(2,'0')+' s · Acknowledged');
  list('history',log.sort((a,b)=>parseInt(a)-parseInt(b)));
  put('hint',mode?faults[mode][4]:'Select a scenario to compare with normal operation.');
  el('ack').disabled=!alarm||ack!==null;
  el('ticket').disabled=!alarm;
  el('play').disabled=el('end').disabled=!mode||t===20;
  put('play',t===20?'Complete':timer?'Pause':'Resume');
}
function run(){
  timer=setInterval(()=>{if(++t===20)pause();draw()},1000);
}
function select(key){
  pause();mode=key;t=0;ack=null;
  choices.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===key)));
  if(mode)run();
  put('notice','The monitor runs independently of the work order queue.');
  draw();
}
choices.forEach(b=>b.onclick=()=>select(b.dataset.mode));
el('play').onclick=()=>{timer?pause():run();draw()};
el('end').onclick=()=>{pause();t=20;draw()};
el('reset').onclick=()=>select('');
el('ack').onclick=()=>{ack=t;draw();put('notice','Receipt recorded. The equipment condition is unchanged.')};
draw();

const today=new Date().toISOString().slice(0,10);
const key='xavierneal.plant.v1';
let data={start:today,jobs:[]};
function memory(){put('storage','Browser storage unavailable. Download the handoff before leaving.')}
try{const prior=JSON.parse(localStorage.getItem(key));if(Array.isArray(prior?.jobs)&&prior.start)data=prior}catch{memory()}
const jobs=data.jobs;
const current=()=>jobs.find(j=>j.id===el('queue').value);
const selected=()=>assets.find(a=>a[0]===el('asset').value);
const assetHistory=id=>jobs.filter(j=>j.asset===id);
function dates(a){
  const last=assetHistory(a[0]).find(j=>j.kind==='PM'&&j.closed)?.closed||dateAt(data.start,a[4]-a[3]);
  return [last,dateAt(last,a[3])];
}
el('asset').replaceChildren(...assets.map(a=>new Option(a[0]+' · '+a[1],a[0])));
function service(){
  const a=selected(),[last,due]=dates(a);
  put('service',a[2]+' every '+a[3]+' days. Last review '+last+'. Due '+due+(due<today?' · Overdue':due===today?' · Due today':'')+'.');
  list('audit',assetHistory(a[0]).map(j=>j.id+' · '+j.name+' · '+j.state+(j.closed?' '+j.closed:'')));
}
function details(){
  const j=current();
  el('editJob').hidden=!j||j.state==='Closed';
  put('job',j?[j.name,j.details,j.owner+' · '+j.priority+' · Due '+j.due,j.state==='Closed'?j.notes:''].filter(Boolean).join('\n'):'Select an asset and schedule a review, or create a ticket from an alarm.');
  if(!j)return;
  el('priority').value=j.priority;el('owner').value=j.owner;el('notes').value=j.notes;
  put('advance',j.state==='Open'?'Start review':'Close with note');
}
function render(id){
  el('queue').replaceChildren(...jobs.map(j=>new Option(j.id+' · '+j.asset+' · '+j.state,j.id)));
  if(id)el('queue').value=id;
  el('queue').disabled=el('export').disabled=!jobs.length;
  const active=jobs.filter(j=>!j.closed);
  put('summary',active.length+' open or in review · '+active.filter(j=>j.due<today).length+' overdue · '+(jobs.length-active.length)+' closed');
  service();details();
}
function persist(j,msg){
  try{localStorage.setItem(key,JSON.stringify(data))}catch{memory()}
  render(j.id);put('feedback',j.id+' · '+msg);
}
function create(kind,asset,name,priority,details,due){
  let j=jobs.find(j=>j.asset===asset&&j.name===name&&!j.closed);
  const existing=!!j;
  if(!j){
    j={kind,asset,name,priority,details,due,owner:kind==='PM'?'Mechanical team':'Shift lead',notes:'',state:'Open',id:'WO-'+(1001+jobs.length),created:today};
    jobs.unshift(j);
  }
  el('asset').value=asset;
  persist(j,existing?'Existing order selected. Original snapshot retained.':'Created for '+asset+'.');
  if(kind!=='PM')put('notice',j.id+' · '+(existing?'Already open':'Created')+' in the maintenance desk below.');
}
el('ticket').onclick=()=>{
  const [,asset,priority,name,hint]=faults[mode],s=sample(mode,t);
  create('Corrective',asset,name,priority,t+' s · '+s.flow+' L/s · '+s.dp+' kPa · Inlet '+s.inlet+' °C · Reference '+s.ref+' °C · '+(ack===null?'Unacknowledged':'Acknowledged at '+ack+' s')+'. '+hint,today);
};
el('pm').onclick=()=>{const a=selected();create('PM',a[0],a[2],'Routine','Preventive review · '+a[3]+' day interval',dates(a)[1])};
el('asset').onchange=service;
el('queue').onchange=()=>{details();put('feedback','')};
function update(step){
  const j=current();
  const notes=el('notes').value.trim();
  if(step&&j.state==='In review'&&!notes){put('feedback','Enter a closeout note first.');el('notes').focus();return}
  Object.assign(j,{priority:el('priority').value,owner:el('owner').value,notes});
  if(step)Object.assign(j,advance(j,today));
  persist(j,step?j.state:'Notes and assignment saved.');
}
el('advance').onclick=()=>update(true);
el('update').onclick=()=>update(false);
el('export').onclick=()=>{
  const report=['Xavier Neal · Simulated shift handoff · '+today,...jobs.map(j=>[
    [j.id,j.state,j.asset,j.name].join(' / '),j.priority+' · '+j.owner+' · Opened '+j.created+' · Due '+j.due+(j.closed?' · Closed '+j.closed:''),
    j.details,j.notes||'No saved note'].join('\n'))].join('\n\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([report],{type:'text/plain'}));
  a.download='simulated-handoff-'+today+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
render();