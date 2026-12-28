import {test} from 'node:test';
import assert from 'node:assert/strict';
import {sample,events,advance,dateAt} from '../src/plant.mjs';

test('Failover restores flow without restoring pump A',()=>{
  assert.equal(sample('transfer',3).flow,0);
  assert.equal(sample('transfer',4).flow,10);
  assert.equal(sample('transfer',20).duty,'Unavailable');
  assert.equal(sample('transfer',20).standby,'Running');
});
test('Total loss reaches the inlet threshold at 12 s',()=>{
  assert.equal(sample('outage',11).inlet,27);
  assert.equal(sample('outage',12).inlet,28);
  assert.equal(sample('outage',20).flow,0);
  assert.match(events('outage',12).at(-1),/28/);
});
test('Sensor disagreement, pressure drop and rising inlet are distinct',()=>{
  assert.equal(sample('probe',20).ref,22);
  assert.equal(sample('probe',20).inlet,32);
  assert.equal(sample('pressure',20).dp,35);
  assert.equal(sample('heat',20).ref,32);
  assert.equal(sample('heat',20).flow,10);
});
test('Schedules roll over and closed work stays closed',()=>{
  const date='2026-12-30';
  assert.equal(dateAt(date,3),'2027-01-02');
  const review=advance({state:'Open'},date);
  assert.equal(review.state,'In review');
  const done=advance(review,date);
  assert.equal(done.closed,date);
  assert.equal(advance(done,'2027-01-01').closed,date);
});
