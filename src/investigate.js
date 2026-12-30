import {times,cases,responses} from './incidents.mjs'
import {el,chart,pdf} from './reports.js'
let c,id,step,answers,sections
function load(i){
 c=cases[i]; id='INC-00'+(i+1); step=0; answers=[]
 document.querySelectorAll('[data-case]').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
 el('caseid').textContent=id+' · 02:14'
 el('area').textContent=c.area
 el('severity').textContent=c.severity+' · '+c.title
 el('readings').innerHTML=[[c.metric,c.values.at(-1)+' '+c.unit],...c.other].map(([k,v])=>`<div>${k}<strong>${v}</strong></div>`).join('')
 el('metric').textContent=c.metric+' · '+c.unit
 el('trend').innerHTML=chart(c.values,times,c.unit,c.metric,c.limit)
 el('limit').textContent='Dashed line · exercise threshold '+c.limit+' '+c.unit
 el('log').innerHTML=c.log.map((l,j)=>`<li><time>${times[j]}</time>${l}</li>`).join('')
 render()
}
function render(){
 const done=step===3
 el('stage').textContent=['01 / Diagnose','02 / Respond','03 / Check recovery','04 / Shift report'][step]
 el('feedback').textContent=''
 el('next').hidden=true;el('submit').hidden=false
 el('decision').hidden=done;el('report').hidden=!done;el('review').hidden=!done
 if(done){
   sections=[
    ['Incident',id+' / '+c.area+' / '+c.severity+' / '+c.title],
    ['Observed impact',[c.metric+' '+c.values.at(-1)+' '+c.unit,...c.other.map(v=>v.join(' '))].join(' | ')],
    ['Timeline',c.log.map((l,j)=>times[j]+'   '+c.values[j]+' '+c.unit+'   '+l).join('\n')],
    ['Your assessment',answers.join('\n')],
    ['Investigation findings',c.cause],
    ['Recommended response',c.response],
    ['Recovery evidence',c.recovery],
    ['Closeout decision',c.verify],
    ['Prevention',c.lesson]
   ]
   el('review').replaceChildren(...sections.map(([label,body])=>{
     const p=document.createElement('p'),b=document.createElement('b')
     b.textContent=label;p.style.whiteSpace='pre-line';p.append(b,'\n'+body);return p
   }))
   return
 }
 const choices=[c.options,responses(c),['Keep the incident open','Document closure']][step]
 el('question').textContent=['Which explanation best fits the evidence?','What would you communicate first?',c.recovery+' Is this enough to close the incident?'][step]
 el('choices').innerHTML=choices.map((v,i)=>`<label class="choice"><input required type="radio" name="option" value="${i}"/>${v}</label>`).join('')
 el('submit').textContent=['Compare evidence','Review response','Check decision'][step]
}
el('decision').onsubmit=e=>{
 e.preventDefault()
 if(el('submit').hidden)return
 const index=Number(new FormData(e.currentTarget).get('option'))
 const correct=[c.best,responses(c).indexOf(c.response),Number(c.close)][step]
 const match=correct===index
 const reasoning=[c.evidence[index]+(match?'':' '+c.evidence[c.best]),c.response,c.verify][step]
 answers.push((match?'Supported':'Reconsider')+' - '+el('choices').children[index].textContent)
 el('feedback').textContent=(match?'Supported by the scenario. ':'Reconsider this choice. ')+reasoning
 el('choices').querySelectorAll('input').forEach(n=>n.disabled=true)
 el('submit').hidden=true;el('next').hidden=false
 el('next').textContent=['Choose a response','Review recovery','View shift report'][step]
 el('next').focus()
}
el('next').onclick=()=>{step++;render();el('stage').focus()}
el('report').onclick=()=>pdf(id,'Incident investigation / '+id,sections)
el('reset').onclick=()=>load(cases.indexOf(c))
document.querySelectorAll('[data-case]').forEach((b,i)=>b.onclick=()=>load(i))
load(0)
