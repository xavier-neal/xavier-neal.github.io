const el=(id:string)=>document.getElementById(id)!;
const put=(id:string,s:string)=>el(id).textContent=s;
let timer=0, expiry=0;
const save=el('save') as HTMLButtonElement;
function run(mode:string){
  clearInterval(timer);clearTimeout(expiry);
  const normal=mode==='reset', dual=mode==='both';
  let time=0;
  const points:string[]=[];
  const events:string[]=[];
  el('events').replaceChildren();
  save.disabled=normal;
  for(const id of ['single','both'])el(id).setAttribute('aria-pressed',String(id===mode));
  function tick(){
    const stamp=String(time).padStart(2,'0')+' s';
    function log(s:string){
      const li=document.createElement('li');
      li.textContent=stamp+' · '+s;
      events.push(li.textContent);
      el('events').append(li);
    }
    const stopped=!normal&&(dual||time<4);
    const inlet=normal?22:dual?22+Math.floor(time/2):22+Math.floor(Math.max(0,4-Math.abs(time-4))/2);
    const alarm=inlet>=28;
    if(time===0)log(normal?'Normal operation':dual?'Both pumps unavailable':'Pump A unavailable');
    if(!normal&&!dual&&time===4)log('Standby B running. Flow restored.');
    if(time===12&&dual)log('Inlet reached 28 °C');
    if(time===20)log('Test complete');
    put('clock',stamp);
    put('state',normal?'Normal operation':alarm?'High inlet temperature':stopped?'No chilled-water flow':'Flow restored on B');
    put('v0',inlet+' °C');put('v1',stopped?'0 L/s':'10 L/s');
    put('v2',stopped?'—':'7 °C');put('v3',stopped?'—':'12 °C');
    put('pump',normal?'A running · B standby':dual?'A and B unavailable':stopped?'A unavailable · B starting':'A unavailable · B running');
    el('pipe').classList.toggle('off',stopped);
    points.push((35+21.6*time)+','+(110-6*(inlet-20)));
    el('trend').setAttribute('points',points.join(' '));
    put('note',normal?'One pump carries the flow. One is available as backup.':stamp+' · '+el('pump').textContent+'. Flow '+el('v1').textContent+', inlet '+inlet+' °C. '+(stopped?'Open loss of flow. Shift lead to review pump status and cooling alarms.':'Flow recovered. Pump A remains unavailable. Shift lead to track the loss of redundancy.'));
    if(time===20)clearInterval(timer);
    time++;
  }
  save.onclick=()=>{
    const text=['SIMULATED WORK ORDER | CHILLED WATER','Status: open','Owner: shift lead',...events,el('note').textContent,'Cause unconfirmed. Record acknowledgement and follow-up readings.'].join('\n');
    const a=document.createElement('a');a.download='simulated-handoff.txt';
    a.href=URL.createObjectURL(new Blob([text],{type:'text/plain'}));a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  };
  tick();
  if(!normal){timer=window.setInterval(tick,1000);expiry=window.setTimeout(()=>run('reset'),60000)}
}
for(const id of ['single','both','reset'])el(id).onclick=()=>run(id);
run('reset');

type Tool=[string,string[],number[],string,string,string,(...v:number[])=>number];
const tools:Tool[]=[
['Three-phase real power',['Line voltage (V)','Line current (A)','Power factor'],[480,100,.9],'kW','√3 × V × A × power factor ÷ 1,000','Balanced three-phase load. Power factor must be between zero and one.',(v,i,p)=>p<=1?Math.sqrt(3)*v*i*p/1000:NaN],
['UPS runtime estimate',['Usable DC energy (kWh)','AC load (kW)','Efficiency (%)'],[20,80,90],'min','60 × usable energy × (efficiency ÷ 100) ÷ load','Constant load and efficiency. Actual runtime depends on battery condition and discharge curves.',(e,l,p)=>p<=100?60*e*p/100/l:NaN],
['Power usage effectiveness',['Facility energy (kWh)','IT energy (kWh)'],[1250,1000],'','Facility energy ÷ IT energy','Use the same time period. Total energy includes IT energy.',(a,b)=>a>=b?a/b:NaN],
['Water cooling rate',['Water flow (L/s)','Return (°C)','Supply (°C)'],[10,12,7],'kW','4.186 × flow × (return − supply)','Approximate liquid water density of 1 kg/L. Return must be warmer than supply.',(q,r,s)=>r>s?4.186*q*(r-s):NaN],
['Transformer full-load current',['Rating (kVA)','Line voltage (V)'],[1500,480],'A','1,000 × kVA ÷ (√3 × V)','Balanced three-phase transformer at rated apparent power.',(k,v)=>1000*k/(Math.sqrt(3)*v)],
['Temperature difference',['Return (°C)','Supply (°C)'],[12,7],'°C','Return − supply','A negative result means return is colder than supply.',(r,s)=>r-s],
['N+1 unit count',['Demand (kW)','Capacity per unit (kW)'],[900,300],'units','Round demand ÷ capacity up, then add one spare','Identical independent units at full rated capacity. Common points of failure are outside this model.',(d,c)=>Math.ceil(d/c)+1]
];
const which=el('which') as HTMLSelectElement;
tools.forEach(([name],i)=>which.add(new Option(name,String(i))));
function setup(){
 const [name,labels,defaults,unit,formula,note,calc]=tools[which.selectedIndex];
 put('formula',formula);put('assumption',note);
 el('inputs').replaceChildren();
 const fields=labels.map((label,i)=>{
   const l=document.createElement('label'),input=document.createElement('input');
   l.textContent=label;input.type='number';input.step='any';input.required=true;input.value=String(defaults[i]);
   input.oninput=update;l.append(input);el('inputs').append(l);return input;
 });
 function update(){
   const v=fields.map(f=>f.valueAsNumber);
   const result=calc(...v);
   const valid=v.every((n,i)=>Number.isFinite(n)&&(n>0||labels[i].includes('°C')||labels[i]==='Power factor'&&n===0));
   put('answer',valid&&Number.isFinite(result)?result.toLocaleString('en-US',{maximumFractionDigits:3})+' '+unit:'Check the inputs and assumptions.');
 }
 update();
}
which.onchange=setup;el('example').onclick=setup;setup();
