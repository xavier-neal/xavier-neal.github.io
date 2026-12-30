import {defaults,model,expand,designs} from './capacity.mjs'
import {el,num,chart,csv,pdf} from './reports.js'
let p,base,rows,sections,history=[],past=false
const money=n=>'$'+num(n,0)
const delta=n=>(n<0?'-':'+')+money(Math.abs(n))
const rail=(v,color)=>`<div class="rail"><span style="width:${Math.min(100,v)}%;background:${color}"></span></div>`
const forecastLegend=el('legend').textContent; const controls=[...document.querySelectorAll('.grid input,.grid select')]
function render(message=''){
 const m=model(p),bad=m.blocked.length>0
 for(const e of controls){
   e.value=p[e.id]
   if(e.dataset.unit)el(e.id+'-value').textContent=p[e.id]+' '+e.dataset.unit
 }
 el('state').textContent=bad?'Above limit':'Within limits'
 el('meters').innerHTML=[['IT load',num(m.it)+' MW'],['Site power',num(m.total)+' MW'],['PUE',num(m.pue,3)],['Site WUE',num(p.wue)+' L/kWh']].map(([k,v])=>`<div>${k}<strong>${v}</strong></div>`).join('')
 const usage=[['Firm IT paths',m.it,m.firm],['Site power',m.total,p.grid],['Heat removal',m.it,p.cooling]]
 el('bars').innerHTML=usage.map(([k,a,b])=>{
   const v=100*a/b
   return `<div class="row small"><strong>${k} · ${num(v,1)}%</strong><span>${num(a)} / ${num(b)} MW</span></div>`+rail(v,v>100.000001?'#ffc383':'#70e2c0')
 }).join('')
 el('headroom').textContent=num(Math.abs(m.remaining),3)+' MW IT '+(bad?'shortfall':'headroom')
 el('headroom').className=bad?'amber':'mint'
 el('constraint').textContent=bad?'Exceeded: '+m.blocked.join(', '):'Limiting system: '+m.limiting+'. Space for '+m.available+' more racks at '+p.density+' kW each.'
 el('summary').textContent=num(m.it)+' MW IT · '+el('headroom').textContent+' · '+el('constraint').textContent
 el('added').textContent=p.racks+' added racks × '+p.density+' kW · '+num(p.racks*p.density/1000)+' MW added'
 el('message').textContent=message
 el('undo').disabled=!p.racks
 const loads=[['IT',m.it,'#77c7ff'],['Cooling',m.coolingPower,'#70e2c0'],['Other',m.other,'#ffc383']]
 el('split').innerHTML='<div class="rail">'+loads.map(([,n,c])=>`<span style="width:${100*n/m.total}%;background:${c}"></span>`).join('')+'</div>'+loads.map(([label,n,c])=>`<div class="row"><strong style="color:${c}">${label}</strong>${num(n)} MW · ${num(n/m.total*100,1)}%</div>`).join('')
 const totals=[['Electricity',num(m.annual/1e6,3)+' GWh'],['Electricity cost',money(m.cost)],['Site water',num(m.water/1e6,3)+' ML']]
 el('annual').innerHTML='<strong>Annual demand'+(bad?' · hypothetical':'')+'</strong>'+totals.map(([k,v])=>`<p class="row">${k}<b>${v}</b></p>`).join('')
 const last=history.at(-1)
 if(!last || last.it!==m.it || last.site!==m.total)history.push({it:m.it,site:m.total})
 el('forecast').innerHTML=chart(m.forecast,['Now','Y1','Y2','Y3','Y4','Y5','Y6'],'MW','IT forecast',m.max)
 const yr=m.forecast.findIndex(d=>d>m.max+1e-8)
 el('horizon').textContent=yr<0?'Within limits through year 6':yr===0?'Already over capacity':'First annual overrun in year '+yr
 el('projection').textContent='At '+p.growth+'% annual growth, year 6 demand reaches '+num(m.forecast[6])+' MW. The '+num(m.max)+' MW ceiling is set by '+m.limiting+'.'
 el('past').setAttribute('aria-pressed',String(past))
 el('future').setAttribute('aria-pressed',String(!past))
 el('legend').textContent=forecastLegend
 if(past){
  const h=history.slice(-7)
  const start=history.length-h.length
  el('forecast').innerHTML=h.length>1?chart(h.map(r=>r.it),h.map((r,i)=>String(start+i+1)),'MW','Session IT load'):'<p>Change the load or add racks to start a trend.</p>'
  el('horizon').textContent='Latest '+h.length+' model state'+(h.length===1?'':'s')
  el('projection').textContent='IT demand changed from '+num(h[0].it)+' to '+num(m.it)+' MW. Site demand changed from '+num(h[0].site)+' to '+num(m.total)+' MW.'
  el('legend').textContent='Numbers mark successive load changes in this session. Reset clears this history. The CSV includes all changes.'
 }
 const scenarios=[['Current',p.mode,p.overhead],...designs].map(([name,mode,overhead])=>{
   const d=model({...p,mode,overhead})
   return [name,mode+' ('+overhead+'%)',num(d.pue,3),num(d.total),money(d.cost),d.blocked.join(', ')||'OK']
 })
 el('designs').innerHTML=scenarios.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')
 el('baseline').textContent='Compared with '+num(base.it)+' MW IT at PUE '+num(base.pue,3)+' and $'+num(base.price,3)+'/kWh, annual energy cost changes by '+delta(m.cost-base.cost)+'.'
 const inputs=controls.map(e=>[e.id,p[e.id],e.dataset.unit||'']).concat([['added racks',p.racks,'']])
 rows=[['DC-ATL-01 simulation','Value','Unit'],...inputs,['PUE',m.pue],['Site MW',m.total],['Firm IT MW',m.firm],['IT margin MW',m.remaining],['Limiting system',m.limiting],['Annual kWh',m.annual],['Annual USD',m.cost],['Annual water L',m.water],['Baseline USD',base.cost],['Year','IT MW','Ceiling MW'],...m.forecast.map((v,i)=>[i,v,m.max]),['Scenario','Cooling','PUE','Site MW','Annual USD','Limits'],...scenarios,['Change','IT MW','Site MW'],...history.map((r,i)=>[i+1,r.it,r.site])]
 sections=[['Inputs',inputs.map(r=>r.join(' ')).join(' | ')],['Capacity',usage.map(([k,a,b])=>k+' '+num(a)+' / '+num(b)+' MW').join(' | ')+'\n'+el('summary').textContent],
 ['Power and water',loads.map(([l,n])=>l+' '+num(n)+' MW').join(' | ')+'\n'+totals.map(r=>r.join(' ')).join(' | ')+' per year'],
 [past?'Session history':'Forecast',el('horizon').textContent+'. '+el('projection').textContent],
 ['Designs / cooling allowance, PUE, site MW, annual cost, limits',scenarios.map(r=>r.join('  /  ')).join('\n')],
 ['Cost comparison',el('baseline').textContent],
 ['Assumptions','Steady load for 8,760 hours. Flat USD tariff. WUE in L per IT kWh. PUE includes 10% other loads plus temperature-adjusted cooling. Values above limits are hypothetical. Full model at xavierneal.dev/capacity/.']]
}
function pin(){base={...model(p),price:p.rate};render()}
function reset(){history=[];past=false;p={...defaults};pin()}
controls.forEach(e=>e.oninput=()=>{
 p[e.id]=e.tagName==='SELECT'?e.value:Number(e.value)
 if(e.id==='mode')p.overhead=p.mode==='Air'?defaults.overhead:designs.find(d=>d[1]===p.mode)[2]
 render()
})
el('add').onclick=()=>{
 const test=expand(p)
 if(test.error)return render('Expansion blocked. '+test.error+' would be exceeded by this plan. Need '+num(test.shortfall,3)+' MW more usable IT capacity.')
 p=test.state;render('Ten racks added to the simulation.')
}
el('undo').onclick=()=>{p.racks=Math.max(0,p.racks-10);render()}
el('future').onclick=()=>{past=false;render()}
el('past').onclick=()=>{past=true;render()}
el('reset').onclick=reset
el('pin').onclick=()=>{pin();el('baseline').textContent='Baseline saved for this session. '+el('baseline').textContent}
el('pdf').onclick=()=>pdf('DC-ATL-01','Capacity and efficiency / DC-ATL-01',sections)
el('csv').onclick=()=>csv('DC-ATL-01',rows)
reset()
