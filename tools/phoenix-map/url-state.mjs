import {fabListLabels,mapFilterKeys,normalizeFilters} from './model.mjs?v=fab-1';
import {DEFAULT_SORT} from './sorting.mjs?v=sort-2';

const publicKeys=[...mapFilterKeys,'sort'];

// A valid site is authoritative. Validate each public field against that one
// site so an old link can keep all the filters that still describe it.
function selection(records,filters,selectedId){
  const site=records.find(row=>row.id===selectedId);
  const shared=Object.fromEntries(publicKeys.map(key=>[key,filters[key]]));
  return {filters:normalizeFilters(site?[site]:records,shared),site:site?.id??null};
}

export function readMapUrl(url,records){
  const {searchParams}=new URL(url);
  const filters=Object.fromEntries(publicKeys.map(key=>[key,searchParams.get(key)]));
  const result=selection(records,filters,searchParams.get('site'));
  // A named list can seed the search box. A direct link to any other site wins.
  if(searchParams.get('list')==='az-fab'&&(!result.site||records.find(r=>r.id===result.site)?.fabSupplier)){
    const lang=searchParams.get('lang');
    result.filters.query=fabListLabels[lang==='en'||lang==='ja'?lang:'zh'];
  }
  return result;
}

export function writeMapUrl(url,filters,selectedId,records){
  const link=new URL(url);
  const params=link.searchParams;
  const shared=selection(records,filters,selectedId);
  // Search text is local to the history entry, including on reload.
  for(const key of ['q','query','search'])params.delete(key);
  if(params.get('list')!=='az-fab'||!Object.values(fabListLabels).includes(filters.query))params.delete('list');
  for(const key of publicKeys){
    const value=shared.filters[key];
    if(value===(key==='sort'?DEFAULT_SORT:'all'))params.delete(key);
    else params.set(key,value);
  }
  if(shared.site)params.set('site',shared.site);
  else params.delete('site');
  return link;
}
