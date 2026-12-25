// The map and Astro read the same ID-keyed collection, independent of the display order.
import sites from './data.json' with {type:'json'};
export const records=Object.entries(sites).map(([id,site])=>({id,...site}));
export const byId=new Map(records.map(site=>[site.id,site]));

// Display the newest dated source, ignoring undated directory entries.
export const latestMonth=records.flatMap(r=>r.events||[])
  .map(e=>e.date.slice(0,7)).filter(date=>/^\d{4}-\d{2}$/.test(date))
  .reduce((latest,date)=>date>latest?date:latest,'');
