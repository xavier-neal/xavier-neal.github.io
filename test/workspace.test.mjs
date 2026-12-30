import test from 'node:test'
import assert from 'node:assert/strict'
import {defaults,model,expand,designs} from '../src/capacity.mjs'
import {cases,responses,times} from '../src/incidents.mjs'
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' != '+b)
test('Steady-state annual energy, water, baseline and example savings',()=>{
 const m=model(defaults)
 close(m.total,10.4);close(m.firm,10);close(m.cost,7288320);close(m.annual,91104000)
 close(m.water,56064000);close(m.cost-model({...defaults,overhead:10}).cost,560640)
 close(m.pue,1.3);close(m.remaining,2)
 assert.equal(m.available,20)
 assert.equal(m.forecast.findIndex(d=>d>m.max),3)
 assert.deepEqual(designs.map(([,mode,overhead])=>model({...defaults,mode,overhead}).pue.toFixed(2)),['1.50','1.25','1.15'])
})
test('Rack deployment respects all three independent constraints and never mutates inputs',()=>{
 let p=expand(defaults).state
 close(model(p).total,11.7);close(model(p).cost,8199360)
 p=expand(p).state
 close(model(p).remaining,0)
 assert.equal(expand(p).error,'IT paths, Site power')
 assert.equal(expand({...defaults,grid:11}).error,'Site power')
 assert.equal(expand({...defaults,cooling:8}).error,'Heat removal')
 assert.equal(defaults.racks,0)
})
test('Reserve topology, load conservation and extreme conditions',()=>{
 for(const [reserve,firm] of [['N',12.5],['N+1',10],['2N',6.25]])
 for(const temp of [0,25,45])for(const mode of ['Air','Hybrid','Liquid'])
 for(const load of [.1,8,100]){
   const m=model({...defaults,reserve,temp,mode,load,wue:0,growth:0})
   close(m.firm,firm);close(m.total,m.it+m.coolingPower+m.other)
   close(m.water,0);close(m.forecast[6],load)
   assert.ok(m.pue>1 && m.available>=0)
 }
})
test('Every incident has matching evidence, synchronized samples and one supported response',()=>{
 assert.equal(cases.length,5)
 for(const c of cases){
  assert.equal(c.values.length,times.length);assert.equal(c.log.length,times.length)
  assert.equal(c.options.length,c.evidence.length);assert.ok(c.evidence[c.best])
  assert.equal(responses(c).filter(r=>r===c.response).length,1)
  assert.ok(c.cause&&c.verify&&c.lesson)
 }
})
