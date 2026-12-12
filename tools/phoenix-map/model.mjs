export const SEGMENTS = {
  manufacturing_packaging:'製造與封裝', materials_chemicals_gases:'材料、化學品與氣體',
  equipment_automation_process_support:'設備與製程支援', specialty_manufacturing:'特殊製造',
  components:'零組件', fab_engineering_facilities:'廠務與工程',
  components_modules_distribution:'零組件、模組與通路',specialized_logistics_hazmat:'特殊物流與危險品運輸'
};
export const STATUS = {closed:'已歇業',former_site:'歷史據點',opened:'已開設',operating:'營運中',facility:'設施據點',delayed:'延後／調整',announced:'已宣布',construction:'建設中',groundbreaking:'已動土',land_acquired_delayed:'已購地／進度延後',open:'營業中',temporarily_closed:'暫停營業',registered_only:'法人已成立，據點待查',unverified:'待查證'};
export const segmentLabel=value=>SEGMENTS[value]||'其他產業';
export const statusLabel=value=>STATUS[value]||'其他狀態';
export function positionLabel(record){
  if(record.city==='Casa Grande'){
    if(!record.position)return 'Casa Grande · 僅定位至城市';
    return record.geoTier==='parcel'?'Casa Grande · 地籍中心':'Casa Grande · 廠址';
  }
  if(!record.position)return record.geoTier==='outside'?'超出地圖範圍':'尚未定位';
  if(record.geoTier==='geocoded')return '門牌定位';
  return {verified:'',office_only:'僅辦公室位置',approximate:'概略位置',unconfirmed:'位置待確認'}[record.geoTier]??'位置待確認';
}
export const LAYERS = {all:'全部據點',supply:'半導體',commerce:'商業',institutions:'機構與校園'};
export const COLORS = {supply:'#315e55',commerce:'#9dc3b2',institutions:'#9dbbdc'};
export function validPosition(lat,lng) {
  return typeof lat==='number'&&typeof lng==='number'&&Number.isFinite(lat)&&Number.isFinite(lng)&&Math.abs(lat)<=90&&Math.abs(lng)<=180;
}
export function sourceLink(value) {
  if(typeof value!=='string') return null;
  const match=value.trim().match(/^https?:\/\/[^\s]+/i);
  if(!match) return null;
  try { const url=new URL(match[0]); return {url:url.href,label:value.slice(match[0].length).replace(/^[\s—–-]+/,'')||url.hostname}; } catch { return null; }
}
export function normalizeSeed(seed) {
  const records=[];
  function add(rows,kind,layer) {
    for(const [index,row] of (rows||[]).entries()) {
      const links=[...(row.sources||[]),row.source_url,row.basic_profile?.website].filter(Boolean).map(sourceLink).filter(Boolean);
      records.push({id:`${kind}:${row.company_id||row.id||index}`, name:row.name||row.brand||'未命名據點',
        layer,segment:row.primary_segment||'',status:row.status||row.store_status||'',
        city:row.location||row.district||'',address:row.basic_profile?.address||row.address||'',
        position:validPosition(row.lat,row.lng)?[row.lng,row.lat]:null,
        geoTier:row.geo_tier||'unconfirmed',tier:row.tier||'pending',
        description:row.detail_zh||row.note_zh||row.flag_zh||'',
        sources:links.filter((v,i,a)=>a.findIndex(x=>x.url===v.url)===i),
        asOf:row.detail_as_of||seed.meta?.data_date||'未記錄',raw:row});
    }
  }
  add(seed.semiconductor_layer?.companies,'co','supply');
  add(seed.anchors,'anchor','commerce');add(seed.taiwan_brands,'brand','commerce');
  add(seed.institutions?.asu_campuses,'asu','institutions');
  add(seed.institutions?.government_offices,'gov','institutions');
  add(seed.institutions?.ecosystem_venues,'venue','institutions');
  return records;
}
export function applyExpansion(records,{additions,updates}) {
  function merge(record,fields) {
    return {...record,...fields,sources:[...(fields.sources||[]).map(sourceLink).filter(Boolean),...record.sources]
      .filter((source,index,all)=>all.findIndex(item=>item.url===source.url)===index)};
  }
  return records.map(record=>updates[record.id]?merge(record,updates[record.id]):record)
    .concat(additions.map(fields=>merge({sources:[],position:null,geoTier:'unconfirmed'},fields)));
}
const searchable=value=>String(value||'').normalize('NFKC').toLocaleLowerCase().trim();
export function campusDistanceKm(origin, point) {
  const rad = Math.PI / 180;
  const halfAngle = delta => Math.sin(delta * rad / 2) ** 2;
  const a = halfAngle(point[1]-origin[1]) + Math.cos(origin[1]*rad)*Math.cos(point[1]*rad)*halfAngle(point[0]-origin[0]);
  return 12742 * Math.asin(Math.sqrt(Math.min(1, a)));
}
export function isCasaQuery(query){
  return ['casa grande','卡薩格蘭德'].includes(searchable(query));
}
export function filterRecords(rows,{query='',layer='all',status='all',segment='all',nearCampus=false}={}) {
  const q=searchable(query);
  const cityOnly=isCasaQuery(q);
  const filtered = rows.filter(r=>(layer==='all'||r.layer===layer)&&(status==='all'||r.status===status)&&
    (segment==='all'||r.segment===segment)&&(cityOnly ? r.city==='Casa Grande' : !q||searchable(`${r.name} ${r.city} ${r.address} ${r.description} ${r.aliases||''}`).includes(q)));
  if (!nearCampus) return filtered;
  const campus = rows.find(r=>r.id==='co:tsmc');
  if (!campus?.position) return [];
  return filtered.filter(r=>r.position && r!==campus && (r.layer==='supply' || r.id.startsWith('asu:')))
    .sort((a,b)=>campusDistanceKm(campus.position,a.position)-campusDistanceKm(campus.position,b.position));
}
export class ExplorerState {
  constructor(records) {this.records=records;this.filters={query:'',layer:'all',status:'all',segment:'all'};this.selectedId=null;this.touring=false;this.tourIds=[];this.tourIndex=0;}
  get visible(){return filterRecords(this.records,this.filters);}
  setFilters(next){this.stopTour();Object.assign(this.filters,next);if(!this.visible.some(r=>r.id===this.selectedId))this.selectedId=null;}
  select(id){const row=this.visible.find(r=>r.id===id);if(!row)return null;this.selectedId=id;return row;}
  startTour(){this.tourIds=this.visible.filter(r=>r.position).map(r=>r.id);this.tourIndex=0;this.touring=this.tourIds.length>0;return this.touring;}
  stopTour(){this.touring=false;this.tourIds=[];this.tourIndex=0;}
  nextTour(){if(!this.touring)return null;const id=this.tourIds[this.tourIndex++];if(!id){this.stopTour();return null;}return this.select(id);}
}
