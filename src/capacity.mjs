export const defaults={installed:12.5,load:8,grid:14,cooling:11,density:100,rate:.08,overhead:20,temp:25,wue:.8,growth:10,mode:'Air',reserve:'N+1',racks:0}
export const designs=[
 ['Traditional','Air',40],['Optimized','Hybrid',15],['AI-focused','Liquid',5]
]
// Gross IT paths share one reserve assumption. The separate site limits are net.
export function model(p){
 const firm=p.installed*({N:1,'N+1':.8,'2N':.5}[p.reserve])
 const it=p.load+p.racks*p.density/1000
 const slope={Air:.005,Hybrid:.003,Liquid:.002}[p.mode]
 const ratio=Math.max(.01,p.overhead/100+slope*(p.temp-25))
 const pue=1.10+ratio, total=it*pue
 const limits=[['IT paths',firm],['Site power',p.grid/pue],['Heat removal',p.cooling]]
 const max=Math.min(...limits.map(l=>l[1]))
 const remaining=max-it
 const blocked=limits.filter(l=>it>l[1]+1e-8).map(l=>l[0])
 const limiting=limits.filter(l=>Math.abs(l[1]-max)<1e-8).map(l=>l[0]).join(' + ')
 const annual=total*8760000
 const forecast=Array.from({length:7},(_,i)=>it*(1+p.growth/100)**i)
 return {firm,it,total,pue,ratio,annual,water:it*8760000*p.wue,cost:annual*p.rate,
   coolingPower:it*ratio,other:it*.1,remaining,max,limiting,blocked,forecast,
   available:Math.max(0,Math.floor((remaining+1e-8)*1000/p.density))}
}
export function expand(p){
 const candidate={...p,racks:p.racks+10}
 const result=model(candidate)
 return result.blocked.length?{error:result.blocked.join(', '),shortfall:-result.remaining}:{state:candidate}
}
