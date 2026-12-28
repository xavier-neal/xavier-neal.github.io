// Scripted values for a training exercise, not a thermal or hydraulic model.
export const assets = [
  ['P-01','Duty pump','Flow review',30,-2],
  ['P-02','Standby pump','Standby availability review',14,0],
  ['CH-01','Chiller','Water temperature trend review',30,3],
  ['CT-01','Cooling tower','Condenser trend review',30,8],
  ['DP-01','Loop pressure sensor','Differential pressure review',60,6],
  ['T-01','Rack probe','Reference comparison',30,1],
  ['AH-01','Air handler','Inlet trend review',30,5]
];
export const faults = {
  transfer:['Pump failover','P-01','High','Duty pump unavailable','Confirm standby status and flag the loss of redundancy.'],
  outage:['Both pumps unavailable','P-01','Critical','No chilled-water flow','Escalate loss of cooling to the shift lead. Include P-02 in the review.'],
  pressure:['Low differential pressure','DP-01','High','Low loop pressure','Compare the pressure trend with flow. The cause is unconfirmed.'],
  probe:['Sensor discrepancy','T-01','High','Inlet probes disagree','Request an independent reading before drawing a thermal conclusion.'],
  heat:['Rising inlet','AH-01','Critical','High inlet temperature','Escalate rising inlet readings and request an airflow review.']
};
export function sample(mode,t) {
  const fail=mode==='transfer', off=mode==='outage', low=mode==='pressure';
  const stopped=off||(fail && t<4);
  const rise=fail?Math.max(0,4-Math.abs(t-4))/2:off||mode==='heat'?t/2:low?t/4:0;
  const ref=22+Math.floor(rise);
  return {t,flow:stopped?0:low?6:10,dp:stopped?0:low?35:90,
    supply:stopped?'—':7,ret:stopped?'—':low?15:12,
    inlet:mode==='probe'?32:ref,ref,
    duty:off||fail?'Unavailable':'Running',standby:off?'Unavailable':fail?t<4?'Starting':'Running':'Ready',
    chiller:stopped?'Flow hold':'Running',tower:'Running'};
}
export function events(mode,t) {
  if(!mode)return ['00 s · Normal operation'];
  const log=['00 s · '+(mode==='heat'?'Inlet starts rising':faults[mode][3])];
  if(mode==='transfer'&&t>=4)log.push('04 s · P-02 restored flow. P-01 remains unavailable.');
  if(mode==='probe')log.push('00 s · T-01 above 28 °C. Reference steady at 22 °C.');
  if(['heat','outage'].includes(mode)&&t>=12)log.push('12 s · Inlet reached 28 °C.');
  return log;
}
export function dateAt(iso,days) {
  const d=new Date(iso+'T00:00Z');
  d.setUTCDate(d.getUTCDate()+days);
  return d.toISOString().slice(0,10);
}
export function advance(job,today) {
  if(job.state==='Open')return {...job,state:'In review'};
  if(job.state==='In review')return {...job,state:'Closed',closed:today};
  return job;
}