// Insertion order is shared by the directory, its segment menu and the Astro schema.
export const SEGMENTS = {
  wafer_fabrication:'晶圓製造',
  packaging_testing:'封裝與測試',
  equipment_automation_process_support:'半導體設備',
  materials_chemicals_gases:'材料、化學品與氣體',
  fab_engineering_facilities:'廠務與工程',
  components:'零組件與特殊製造',
  components_modules_distribution:'電子通路與模組',
  specialized_logistics_hazmat:'專業物流'
};
export const DEFAULT_SORT='industry';
export const sortMode=value=>['name','distance'].includes(value)?value:DEFAULT_SORT;
export const groupKey=row=>row.segment||row.layer;
const groups=[...Object.keys(SEGMENTS),'commerce','institutions'];
const featured=['tsmc','intel-arizona'];
const english=new Intl.Collator('en',{numeric:true,sensitivity:'base',ignorePunctuation:true});
const byName=english.compare;
const siteName=row=>row.name?.en||row.name||'';
export function compareSites(a,b){
  return byName(a.city||'',b.city||'') || byName(siteName(a),siteName(b)) || byName(a.id,b.id);
}
const rank=(order,key)=>{
  const index=order.indexOf(key);
  return index<0?order.length:index;
};
export const compareGroups=(a,b)=>rank(groups,a)-rank(groups,b);

export function groupSites(rows){
  const sections=new Map();
  for(const row of rows){
    const key=groupKey(row);
    if(!sections.has(key))sections.set(key,[]);
    sections.get(key).push(row);
  }
  return sections;
}

export function hasPin(row){
  return row.precision==='address' && !!row.position;
}
export function campusDistanceKm(origin,point){
  const rad=Math.PI/180;
  const halfAngle=delta=>Math.sin(delta*rad/2)**2;
  const a=halfAngle(point[1]-origin[1])+Math.cos(origin[1]*rad)*Math.cos(point[1]*rad)*halfAngle(point[0]-origin[0]);
  return 12742*Math.asin(Math.sqrt(Math.min(1,a)));
}

// All filters use the original campus coordinates, even if TSMC is filtered out.
export function createSiteOrder(records,companies){
  const origin=records.find(r=>r.id==='co:tsmc')?.position;
  const distances=new Map();
  if(origin)for(const r of records)if(hasPin(r))distances.set(r,campusDistanceKm(origin,r.position));
  const distance=row=>distances.get(row)??Infinity;
  const companyName=row=>companies?.get(row.companyId)?.name.en||siteName(row);
  function alphabetical(a,b){
    return byName(companyName(a),companyName(b)) || byName(a.companyId,b.companyId) || compareSites(a,b);
  }
  function industry(a,b){
    return compareGroups(groupKey(a),groupKey(b)) ||
      rank(featured,a.companyId)-rank(featured,b.companyId) || alphabetical(a,b);
  }
  function nearest(a,b){
    return distance(a)-distance(b) || alphabetical(a,b);
  }
  const compare={industry,name:alphabetical,distance:nearest};
  return {distance,sort:(rows,mode)=>rows.sort(compare[sortMode(mode)])};
}
