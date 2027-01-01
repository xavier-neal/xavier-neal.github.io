import test from 'node:test';
import assert from 'node:assert/strict';
import {operatingPoint} from '../src/pump.mjs';
test('baseline water loop and affinity laws',()=>{
 const full=operatingPoint(100,1), half=operatingPoint(50,1);
 assert.ok(Math.abs(full.flow-10)<1e-9 && Math.abs(full.head-20)<1e-9);
 assert.ok(Math.abs(full.power-2.803)<.001);
 assert.equal(half.power,full.power/8);
});
test('curve intersection and increased loop resistance across slider range',()=>{
 for(let speed=50;speed<=100;speed++){
  let prev=Infinity;
  for(let i=5;i<=30;i++){
   const {flow,head,pump,system,power}=operatingPoint(speed,i/10);
   assert.ok(flow<prev && flow>0 && power>0 && head<30);
   assert.ok(Math.abs(pump(flow)-system(flow))<1e-9);
   prev=flow;
  }
 }
});
