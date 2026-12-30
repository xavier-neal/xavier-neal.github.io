// All points are synchronized synthetic samples, two minutes apart.
export const times=['02:06','02:08','02:10','02:12','02:14']
export const cases=[
{
 title:'Rising inlet temperature',area:'Data Hall B',severity:'High',metric:'Rack inlet',unit:'°C',limit:28,
 values:[22,23,25,28.6,31.8],other:[['Loop flow','4.2 L/s'],['IT load','800 kW'],['Bus','480 V']],
 log:['Flow 10 L/s. Pump A running.','Flow falls to 8 L/s. IT load unchanged.','Strainer differential rises from 12 to 46 kPa.','High inlet alarm. Pump speed steady.','Reference probe reads 31.6 °C. Flow 4.2 L/s.'],
 options:['A single bad inlet sensor','A restriction across the strainer','An increase in IT demand'],
 evidence:['The independent probe is within 0.2 °C of the inlet sensor.','Pressure loss across the strainer rose even as loop flow fell.','IT demand held at 800 kW during the temperature rise.'],best:1,
 response:'Escalate the falling flow and rising temperatures to the shift lead and cooling team.',
 cause:'The simulated inspection found debris in the strainer. The rising pressure differential and falling flow were the early clues.',
 recovery:'Flow is back at 10 L/s, but inlet temperature is still 30 °C.',
 close:false,verify:'Keep the incident open until both inlet probes are below the exercise limit and stable across repeated readings.',
 lesson:'Include strainer pressure trends in rounds and record both flow and inlet recovery.'
},
{
 title:'Loss of cooling redundancy',area:'Pump room',severity:'Degraded',metric:'Pump A flow',unit:'L/s',limit:8,
 values:[10,10,0,0,0],other:[['Pump B','10 L/s'],['Standby','None'],['Inlet','23 °C']],
 log:['A carries 10 L/s. B on standby.','Standby readiness confirmed.','Drive A reports a trip. B starts automatically.','Header flow back at 10 L/s.','A remains unavailable. No standby pump.'],
 options:['Pump A has tripped','Both pumps are offline','Cooling demand has doubled'],
 evidence:['The trip and zero branch flow agree. The underlying trip cause still needs investigation.','B is carrying 10 L/s.','Header demand is unchanged.'],best:0,
 response:'Report the lost standby capacity and request a maintenance review of pump A.',
 cause:'Drive A tripped. The initiating fault is still unknown. A successful transfer masked the loss of redundancy.',
 recovery:'Header flow and inlet temperature are normal. Pump A remains unavailable.',
 close:false,verify:'Keep the repair open until the responsible team confirms pump readiness and verifies standby capability.',
 lesson:'Track restored flow and restored redundancy as separate milestones.'
},
{
 title:'Conflicting sensor readings',area:'Cold aisle 3',severity:'Investigate',metric:'Probe A',unit:'°C',limit:28,
 values:[22,24,26,29,32],other:[['Probe B','22 °C'],['Portable','22.2 °C'],['Flow','10 L/s']],
 log:['Co-located probes both read 22 °C.','Probe B holds at 22 °C.','Airflow and power demand steady.','High alarm on A. No adjacent rise.','Independent check at A reads 22.2 °C.'],
 options:['Hall-wide loss of cooling','A new rack load','Drift in the probe A signal'],
 evidence:['Nearby probes and airflow remain steady.','Power demand did not change.','Two independent readings at the same location disagree with A.'],best:2,
 response:'Flag the discrepant signal and request an instrument check while monitoring independent readings.',
 cause:'A simulated calibration check confirmed probe A drift. A single reading could have been mistaken for a thermal event.',
 recovery:'After correction, all three instruments agree within 0.3 °C across three rounds. The alarm cleared and calibration was documented.',
 close:true,verify:'The exercise criteria are met. Record the comparison, calibration and return to monitoring.',
 lesson:'Use a co-located reference and document when measurements were taken.'
},
{
 title:'Utility interruption',area:'Electrical room',severity:'High',metric:'Utility input',unit:'V',limit:440,
 values:[480,480,0,0,0],other:[['UPS output','480 V'],['Generator','60 Hz'],['Inlet','24 °C']],
 log:['Utility supplies the bus.','UPS ready. Generator on standby.','Incoming voltage lost. UPS carries IT.','Transfer log shows generator connected.','Cooling running on generator. Utility input absent.'],
 options:['UPS output failure','Loss of the incoming supply','Generator failed to start'],
 evidence:['UPS output remained at 480 V.','The input meter fell to zero before the generator transfer.','Frequency and transfer status indicate a successful start.'],best:1,
 response:'Escalate the source loss and report load, cooling and backup status to the shift lead.',
 cause:'A simulated provider notice confirmed an upstream outage. The underlying network fault is unknown. Backup power kept IT available.',
 recovery:'Cooling and IT are online, but the site still depends on generator power.',
 close:false,verify:'Keep the source incident open pending authorized confirmation of normal supply, stable loads and restored backup readiness.',
 lesson:'Log the actual supply source alongside downstream availability.'
},
{
 title:'Unexpected load increase',area:'Compute Hall A',severity:'Investigate',metric:'IT power',unit:'kW',limit:900,
 values:[760,760,820,930,960],other:[['Rack group','300 kW'],['Inlet','25 °C'],['Site IT','960 kW']],
 log:['Rack group C draws 100 kW.','Other racks draw 660 kW combined.','New workload starts in group C.','IT demand alarm. Cooling power steady.','Group C reaches 300 kW. Other racks unchanged.'],
 options:['A workload step on group C','A cooling motor startup','A single faulty site meter'],
 evidence:['Group C accounts for the entire 200 kW increase.','The measured circuit serves IT and cooling draw stayed steady.','Independent rack meters add up to the site reading.'],best:0,
 response:'Notify operations and ask the workload owner to reconcile the increase with the change record.',
 cause:'The simulated workload owner confirmed a batch launch omitted from the shift calendar.',
 recovery:'The batch ended. IT demand held at 760 kW for three rounds, inlet readings returned to baseline and the change record was reconciled.',
 close:true,verify:'The exercise criteria are met. Record peak demand, duration and workload owner confirmation.',
 lesson:'Include workload timing in change reviews and compare rack totals with site metering.'
}
]
export function responses(c){
 const choices=[
  ['Report an IT load increase based on the temperature trend alone.','Attribute the alarm to probe drift and request calibration only.'],
  ['Report a total loss of cooling based on the pump A trend.','Report normal header flow without mentioning the loss of standby capacity.'],
  ['Report a confirmed hall-wide cooling failure from probe A alone.','Average the conflicting readings and report a single temperature.'],
  ['Report a complete IT outage based on the utility input meter.','Report normal utility service based on the UPS output voltage.'],
  ['Attribute the increase to cooling power and refer it only to the mechanical team.','Report the increase as a meter error without the rack readings.']
 ][cases.indexOf(c)]
 choices.splice((c.best+1)%3,0,c.response)
 return choices
}
