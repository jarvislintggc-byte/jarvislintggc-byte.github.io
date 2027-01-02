import {stagesFor,statusCounts} from './status.mjs?v=explorer-1';
import {SEGMENTS,DEFAULT_SORT,sortMode,compareGroups,hasPin,createSiteOrder} from './sorting.mjs?v=sort-2';
export {SEGMENTS,hasPin,campusDistanceKm} from './sorting.mjs?v=sort-2';
// Legacy links selected both industries before the directory split them.
const legacySegment='manufacturing_packaging';
export const segmentLabel=value=>value===legacySegment?'製造與封裝':SEGMENTS[value]||'其他產業';
export const LAYERS = {all:'全部據點',supply:'半導體',japan:'日商',commerce:'商業',institutions:'機構與校園'};
export const ORIGINS = ['tw','jp','us','other','unknown'];
export const DISTRICTS = ['dobson','west-north-phx'];
export const COLORS = {supply:'#315e55',commerce:'#b77b31',institutions:'#517b99'};
export function defaultFilters(){
  return {query:'',layer:'all',origin:'all',city:'all',district:'all',segment:'all',status:'all',sort:DEFAULT_SORT,nearCampus:false};
}
const originsFor=row=>row.origins?.length ? row.origins : [row.japanese?'jp':'unknown'];
export function validPosition(lat,lng) {
  return typeof lat==='number'&&typeof lng==='number'&&Number.isFinite(lat)&&Number.isFinite(lng)&&Math.abs(lat)<=90&&Math.abs(lng)<=180;
}
const searchable=value=>String(value||'').normalize('NFKC').toLowerCase().trim();
const texts=value=>value&&typeof value==='object'?Object.values(value):[value];
export const fabListLabels={zh:'廠務供應鏈',en:'Fab services suppliers',ja:'半導体工場設備の供給企業'};
// The list title is a shortcut, not evidence of a contract with a particular fab.
const fabQueries=new Set([...texts(fabListLabels),'美國廠務供應鏈','台積電美國廠務供應鏈'].map(searchable));
export const isFabListQuery=query=>fabQueries.has(searchable(query));
export function searchText(row){
  const events=(row.events||[]).filter(e=>e.evidence!=='unverified').flatMap(({date,zh,en,ja})=>[date==='listing'?'':date,zh,en,ja]);
  const facilities=(row.facilities||[]).flatMap(f=>texts(f.name));
  const phases=(row.campus?.phases.rows||[]).flatMap(p=>[...texts(p.label),...texts(p.value)]);
  const supplier=row.fabSupplier;
  const issuer=supplier?[supplier.stockCode,supplier.usCompany,supplier.established,...texts(fabListLabels)]:[];
  return searchable([row.id,...texts(row.name),row.city,row.district,row.region,...texts(row.address),
    ...texts(row.description),row.aliases,originsFor(row).includes('jp')?'日商 日系 日本企業 日本半導體 Japanese Japan':'',
    ...issuer,...facilities,...phases,...events].join(' '));
}
export function isCasaQuery(query){
  return ['casa grande','卡薩格蘭德'].includes(searchable(query));
}

const facets=['origin','city','district'];
export const mapFilterKeys=['layer',...facets,'segment','status'];
function matchesFilter(row,key,value){
  if(key==='layer'&&value==='japan')return row.layer==='supply'&&originsFor(row).includes('jp');
  if(key==='origin')return originsFor(row).includes(value);
  if(key==='status')return stagesFor(row).includes(value);
  if(key==='segment'&&value===legacySegment)return [legacySegment,'wafer_fabrication','packaging_testing'].includes(row.segment);
  return row[key]===value;
}

// Resolve conflicts once, in order. The layer wins, then newly changed facets,
// then retained ones. Links use origin, city, district order. Segment and
// status are subordinate. A text search may legitimately yield zero rows.
export function normalizeFilters(records,filters,changes=facets){
  const result=defaultFilters();
  result.query=filters.query??'';
  result.nearCampus=Boolean(filters.nearCampus);
  result.sort=result.nearCampus?'distance':sortMode(filters.sort);
  const changed=key=>changes.includes(key);
  const priority=[...facets.filter(changed),...facets.filter(key=>!changed(key))];
  let scope=result.nearCampus?filterRecords(records,{nearCampus:true}):records;
  for(const key of ['layer',...priority,'segment','status']){
    // A Japan link already implies JP. A joint venture's second origin
    // must not silently narrow this shortcut.
    if(key==='origin'&&result.layer==='japan')continue;
    const value=filters[key];
    if(!value||value==='all')continue;
    const remaining=scope.filter(r=>matchesFilter(r,key,value));
    if(remaining.length){
      result[key]=value;
      scope=remaining;
    }
  }
  return result;
}

export function getFilterOptions(records,filters={}){
  const {layer,origin,city,district,nearCampus,segment}=normalizeFilters(records,filters);
  // Each menu omits its own restriction. Search, segment and status never
  // hide alternatives in the higher-level menus.
  const choices=key=>filterRecords(records,{layer,origin,city,district,nearCampus,[key]:'all'});
  const values=key=>new Set(choices(key).map(row=>row[key]).filter(Boolean));
  const origins=new Set(choices('origin').flatMap(originsFor));
  const districts=values('district');
  const segments=values('segment');
  if(segment===legacySegment)segments.add(legacySegment);
  return {
    segments:[...segments].sort(compareGroups),
    cities:[...values('city')].sort(),
    districts:DISTRICTS.filter(key=>districts.has(key)),
    origins:layer==='japan'?['jp']:ORIGINS.filter(key=>origins.has(key))
  };
}

export function filterRecords(rows,filters={},index,order){
  const {query='',layer='all',nearCampus=false}=filters;
  const q=searchable(query);
  const suppliersOnly=isFabListQuery(q);
  const cityOnly=isCasaQuery(q);
  // Match short company codes as words, not prefixes of names like Tokyo.
  const code = ['tok','tel','jx'].includes(q) ? new RegExp('\\b'+q+'\\b','i') : null;
  const fab = /^fab\s*(\d{1,4})$/.exec(q);
  const fabName = fab ? new RegExp('\\bfab\\s*'+fab[1]+'(?!\\d)','i') : null;
  function matches(row){
    if(suppliersOnly)return !!row.fabSupplier;
    if(cityOnly)return row.city==='Casa Grande';
    if(!q)return true;
    const terms=index?.get(row)??searchText(row);
    if(fabName)return fabName.test(terms);
    return code ? code.test(terms) : terms.includes(q);
  }
  const active=mapFilterKeys.filter(key=>filters[key]&&filters[key]!=='all'&&!(key==='origin'&&layer==='japan'));
  let filtered=rows.filter(r=>active.every(key=>matchesFilter(r,key,filters[key]))&&matches(r));
  if(nearCampus){
    const campus=rows.find(r=>r.id==='co:tsmc');
    if(!campus?.position)return [];
    filtered=filtered.filter(r=>hasPin(r) && r!==campus && (r.layer==='supply'||r.id.startsWith('asu:')));
  }
  const mode=nearCampus?'distance':filters.sort;
  return mode?(order??createSiteOrder(rows)).sort(filtered,mode):filtered;
}
export class ExplorerState {
  constructor(records,companies){
    this.records=records;
    this.order=createSiteOrder(records,companies);
    this.index=new Map(records.map(r=>[r,searchText(r)]));
    this.filters=defaultFilters();
    this.selectedId=null;
    this.setFilters({});
  }
  setFilters(next){
    this.stopTour();
    // Compute counts before filtering by status so alternative choices stay available.
    const changes=Object.keys(next).filter(k=>next[k]!==this.filters[k]);
    if(!this.candidates||changes.some(k=>k!=='status')){
      Object.assign(this.filters,normalizeFilters(this.records,{...this.filters,...next},changes));
      this.candidates=filterRecords(this.records,{...this.filters,status:'all'},this.index,this.order);
      this.counts=statusCounts(this.candidates);
    }else if(Object.hasOwn(next,'status'))this.filters.status=next.status;
    if(!Object.hasOwn(this.counts,this.filters.status))this.filters.status='all';
    this.visible=this.filters.status==='all'?this.candidates:
      this.candidates.filter(r=>matchesFilter(r,'status',this.filters.status));
    if(this.selectedId&&!this.visible.some(r=>r.id===this.selectedId))this.selectedId=null;
  }
  select(id){const row=this.visible.find(r=>r.id===id);if(!row)return null;this.selectedId=id;return row;}
  startTour(){this.tourIds=this.visible.filter(hasPin).map(r=>r.id);this.tourIndex=0;this.touring=this.tourIds.length>0;return this.touring;}
  stopTour(){this.touring=false;this.tourIds=[];this.tourIndex=0;}
  nextTour(){if(!this.touring)return null;const id=this.tourIds[this.tourIndex++];if(!id){this.stopTour();return null;}return this.select(id);}
}
