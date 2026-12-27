// The map and Astro read the same ID-keyed collection, independent of the display order.
import data from './data.json?v=az-local-1' with {type:'json'};
import {indexEntities} from './entities.mjs?v=origins-1';
export const records=Object.entries(data).map(([id,site])=>({id,...site}));
export const {companies,sites,facilities,projects}=indexEntities(records);
export const byId=sites;
const locations=new Map();
for(const row of records){
  if(row.precision!=='address'||!row.position)continue;
  const key=row.position.join(',');
  if(!locations.has(key))locations.set(key,[]);
  locations.get(key).push(row);
}
export const coLocated=row=>row.precision==='address' && row.position ? locations.get(row.position.join(',')) || [] : [];

// Display the newest dated source, ignoring undated directory entries.
export const latestMonth=records.flatMap(r=>r.events||[])
  .filter(e=>e.evidence!=='unverified')
  .map(e=>e.date.slice(0,7)).filter(date=>/^\d{4}-\d{2}$/.test(date))
  .reduce((latest,date)=>date>latest?date:latest,'');
