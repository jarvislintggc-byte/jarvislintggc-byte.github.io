import {statuses,statusCounts} from './status.mjs';
export const SEGMENTS = {
  manufacturing_packaging:'製造與封裝', materials_chemicals_gases:'材料、化學品與氣體',
  equipment_automation_process_support:'設備與製程支援', specialty_manufacturing:'特殊製造',
  components:'零組件', fab_engineering_facilities:'廠務與工程',
  components_modules_distribution:'零組件、模組與通路',specialized_logistics_hazmat:'特殊物流與危險品運輸'
};
export const segmentLabel=value=>SEGMENTS[value]||'其他產業';
export const LAYERS = {all:'全部據點',supply:'半導體',japan:'日商',commerce:'商業',institutions:'機構與校園'};
export const COLORS = {supply:'#315e55',commerce:'#9dc3b2',institutions:'#9dbbdc'};
export function validPosition(lat,lng) {
  return typeof lat==='number'&&typeof lng==='number'&&Number.isFinite(lat)&&Number.isFinite(lng)&&Math.abs(lat)<=90&&Math.abs(lng)<=180;
}
const searchable=value=>String(value||'').normalize('NFKC').toLowerCase().trim();
const texts=value=>value&&typeof value==='object'?Object.values(value):[value];
export function searchText(row){
  const events=(row.events||[]).flatMap(({date,zh,en,ja})=>[date==='listing'?'':date,zh,en,ja]);
  return searchable([row.id,...texts(row.name),row.city,...texts(row.address),
    ...texts(row.description),row.aliases,row.japanese?'日商 日系 日本企業 日本半導體 Japanese Japan':'',...events].join(' '));
}
export function campusDistanceKm(origin, point) {
  const rad = Math.PI / 180;
  const halfAngle = delta => Math.sin(delta * rad / 2) ** 2;
  const a = halfAngle(point[1]-origin[1]) + Math.cos(origin[1]*rad)*Math.cos(point[1]*rad)*halfAngle(point[0]-origin[0]);
  return 12742 * Math.asin(Math.sqrt(Math.min(1, a)));
}
export function isCasaQuery(query){
  return ['casa grande','卡薩格蘭德'].includes(searchable(query));
}

function matchesStatus(row,status){
  return status==='all'||statuses[row.status]?.group===status;
}

export function filterRecords(rows,{query='',layer='all',status='all',segment='all',nearCampus=false}={},index){
  const q=searchable(query);
  const cityOnly=isCasaQuery(q);
  // Match short company codes as words, not prefixes of names like Tokyo.
  const code = ['tok','tel','jx'].includes(q) ? new RegExp('\\b'+q+'\\b','i') : null;
  function matches(row){
    if(cityOnly)return row.city==='Casa Grande';
    if(!q)return true;
    const terms=index?.get(row)??searchText(row);
    return code ? code.test(terms) : terms.includes(q);
  }
  const filtered=rows.filter(r=>(layer==='all'||r.layer===layer||(layer==='japan'&&r.japanese))&&
    matchesStatus(r,status)&&(segment==='all'||r.segment===segment)&&matches(r));
  if(layer==='japan')filtered.sort((a,b)=>Number(b.id.startsWith('jp:'))-Number(a.id.startsWith('jp:')));
  if(!nearCampus)return filtered;
  const campus=rows.find(r=>r.id==='co:tsmc');
  if(!campus?.position)return [];
  return filtered.filter(r=>r.position && r!==campus && (r.layer==='supply'||r.id.startsWith('asu:')))
    .sort((a,b)=>campusDistanceKm(campus.position,a.position)-campusDistanceKm(campus.position,b.position));
}
export class ExplorerState {
  constructor(records){
    this.records=records;
    this.index=new Map(records.map(r=>[r,searchText(r)]));
    this.filters={query:'',layer:'all',status:'all',segment:'all'};
    this.selectedId=null;
    this.setFilters({});
  }
  setFilters(next){
    this.stopTour();
    // Compute counts before filtering by status so alternative choices stay available.
    const refresh=!this.candidates||Object.keys(next).some(k=>k!=='status'&&next[k]!==this.filters[k]);
    Object.assign(this.filters,next);
    if(refresh){
      this.candidates=filterRecords(this.records,{...this.filters,status:'all'},this.index);
      this.counts=statusCounts(this.candidates);
    }
    if(!this.counts[this.filters.status])this.filters.status='all';
    this.visible=this.filters.status==='all'?this.candidates:
      this.candidates.filter(r=>matchesStatus(r,this.filters.status));
    if(this.selectedId&&!this.visible.some(r=>r.id===this.selectedId))this.selectedId=null;
  }
  select(id){const row=this.visible.find(r=>r.id===id);if(!row)return null;this.selectedId=id;return row;}
  startTour(){this.tourIds=this.visible.filter(r=>r.position).map(r=>r.id);this.tourIndex=0;this.touring=this.tourIds.length>0;return this.touring;}
  stopTour(){this.touring=false;this.tourIds=[];this.tourIndex=0;}
  nextTour(){if(!this.touring)return null;const id=this.tourIds[this.tourIndex++];if(!id){this.stopTour();return null;}return this.select(id);}
}
