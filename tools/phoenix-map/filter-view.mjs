import {t,local} from './language.mjs?v=sort-1';
import {getFilterOptions,segmentLabel,defaultFilters} from './model.mjs?v=sort-1';
import {allStatuses,groups} from './status.mjs?v=explorer-1';
import {$,origins,districts} from './view-utils.mjs?v=sort-1';

function options(id,values,current,label,all){
  const select=$(id);
  select.replaceChildren(new Option(all,'all'),...values.map(v=>new Option(label(v),v)));
  select.value=current;
  select.disabled=!values.length;
  select.title=select.selectedOptions[0]?.label||'';
}

function expand(open){
  $('refine-toggle').setAttribute('aria-expanded',String(open));
  $('refine').hidden=!open;
  const details=$('insights')?.querySelector('details');
  if(open&&details)details.open=false;
}

export function createMobileSummary(){
  const root=document.createElement('div');
  root.id='insights';
  root.addEventListener('toggle',event=>{
    if(event.target.open)expand(false);
  },true);
  $('refine').after(root);
  return root;
}

export function bindFilters(state,change){
  $('refine-toggle').addEventListener('click',()=>expand($('refine').hidden));
  $('refine').addEventListener('keydown',e=>{
    if(e.key==='Escape'){
      expand(false);
      $('refine-toggle').focus();
    }
  });
  $('search').addEventListener('input',e=>change({query:e.target.value}));
  for(const el of document.querySelectorAll('[data-layer]')){
    el.addEventListener('click',()=>{
      const layer=el.dataset.layer;
      const next={layer,segment:'all',nearCampus:false};
      if(layer==='japan'||state.filters.layer==='japan')next.origin='all';
      change(next);
    });
  }
  for(const id of ['segment','status','origin','city','district','sort']){
    $(id).addEventListener('change',e=>{
      const next={[id]:e.target.value};
      if(id==='origin'&&state.filters.layer==='japan')next.layer='supply';
      change(next);
    });
  }
  $('clear-filters').addEventListener('click',()=>{
    change(defaultFilters());
    expand(false);
  });
}

export function renderFilters({records,filters,counts}){
  if($('search').value!==filters.query)$('search').value=filters.query;
  $('sort').value=filters.sort;
  $('sort').title=$('sort').getAttribute('aria-label')+' · '+$('sort').selectedOptions[0].label;
  for(const el of document.querySelectorAll('[data-layer]')){
    el.setAttribute('aria-pressed',String(el.dataset.layer===filters.layer));
  }
  const choices=getFilterOptions(records,filters);
  const japan=filters.layer==='japan';
  // The Japan shortcut is a preset. Choosing a different origin keeps the semiconductor layer.
  const originChoices=japan?getFilterOptions(records,{...filters,layer:'supply'}).origins:choices.origins;
  const noSegments=local('不適用','Not applicable','対象外');
  options('segment',choices.segments,filters.segment,k=>t(segmentLabel(k)),
    choices.segments.length?t('所有產業'):noSegments);
  const count=(key,label)=>t(label)+' ('+counts[key]+')';
  options('status',Object.keys(groups).filter(k=>counts[k]),filters.status,
    k=>count(k,groups[k]),count('all',allStatuses));
  options('origin',originChoices,japan?'jp':filters.origin,k=>t(origins[k]),local('全部背景','All origins','すべて'));
  options('city',choices.cities,filters.city,k=>k,local('全部城市','All cities','全都市'));
  options('district',choices.districts,filters.district,k=>t(districts[k]),local('全部生活圈','All districts','全エリア'));
  $('district-field').hidden=!choices.districts.length;
  const active=[japan?'jp':filters.origin,filters.city,filters.district].filter(v=>v!=='all');
  $('refine-count').hidden=!active.length;
  $('refine-count').textContent=String(active.length);
  $('refine-toggle').title=active.map(v=>t(origins[v]||districts[v]||v)).join(' · ');
}
