export const el=id=>document.getElementById(id)
export const num=(x,n=2)=>x.toLocaleString('en-US',{minimumFractionDigits:n,maximumFractionDigits:n})
export function chart(values,ticks,unit,label,limit){
  const hi=Math.max(...values,limit??-Infinity),lo=Math.min(...values,limit??Infinity)
  const pad=Math.max((hi-lo)*.18,.25), top=hi+pad, bottom=lo-pad
  const y=v=>170-145*(v-bottom)/(top-bottom)
  const x=i=>62+i*380/(values.length-1)
  const pts=values.map((v,i)=>x(i)+','+y(v)).join(' ')
  const grid=[hi,(hi+lo)/2,lo].map(v=>`<path d="M53 ${y(v)}H451" stroke="#40565e"/><text x="44" y="${y(v)+5}" text-anchor="end">${+v.toFixed(2)}</text>`).join('')
  return `<svg class="chart" viewBox="0 0 480 205" role="img" aria-label="${label} in ${unit}. ${values.map((v,i)=>ticks[i]+' '+num(v)).join(', ')}">
  ${hi===lo?'':grid}
  <polygon points="62,175 ${pts} 442,175" fill="#77c7ff" opacity=".09"/>
  ${limit==null?'':'<path d="M53 '+y(limit)+'H451" stroke="#ffc383" stroke-width="2" stroke-dasharray="6 6"/>'}
  <polyline points="${pts}" fill="none" stroke="#77c7ff" stroke-width="3"/>
  ${values.map((v,i)=>`<circle cx="${x(i)}" cy="${y(v)}" r="5" fill="#70e2c0"><title>${ticks[i]} · ${num(v)} ${unit}</title></circle><text x="${x(i)}" y="198" text-anchor="middle">${ticks[i]}</text>`).join('')}
  </svg>`
}
export function csv(name,rows){
  const blob=new Blob([rows.map(r=>r.map(c=>'"'+String(typeof c==="number"?Number(c.toFixed(6)):c).replaceAll('"','""')+'"').join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'})
  const a=document.createElement('a')
  a.href=URL.createObjectURL(blob); a.download=name+'.csv';a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
export async function pdf(name,title,sections){
  const {jsPDF}=await import('jspdf')
  const doc=new jsPDF({unit:'pt',format:'a4'})
  const clean=s=>s.replace(/[–—]/g,'-').replace(/[’]/g,"'").replace(/→/g,'to').replace(/₂/g,'2')
  let y
  function head(){
    doc.setFillColor('#132329').rect(0,0,596,94,'F')
    doc.setTextColor('#70e2c0').setFontSize(10).setFont('helvetica','bold').text('XAVIER NEAL    /    SIMULATED TRAINING EXERCISE',40,32)
    doc.setTextColor('#ffffff').setFontSize(19).text(clean(title),40,68)
    doc.setFontSize(10).setTextColor('#13598f').text('xavierneal.dev     /     '+name+'     /     '+new Date().toISOString().slice(0,10)+' UTC',40,813)
    y=125
  }
  head()
  for(const [label,body] of sections){
    doc.setFont('helvetica','normal').setFontSize(11)
    const lines=doc.splitTextToSize(clean(body),510)
    if(y+30+lines.length*15>785){doc.addPage();head()}
    doc.setTextColor('#13598f').setFont('helvetica','bold').setFontSize(12).text(label,40,y)
    doc.setTextColor('#132329').setFont('helvetica','normal').setFontSize(11).text(lines,40,y+18,{lineHeightFactor:1.32})
    y+=34+lines.length*15
  }
  doc.save(name+'.pdf')
}
