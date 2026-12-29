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

export function expandFilters(open){
  $('refine-toggle').setAttribute('aria-expanded',String(open));
  $('refine').hidden=!open;
  // Keep result announcements available even with the mobile filters folded.
  const host=document.querySelector(!open&&document.body.classList.contains('directory-only')?'.sidebar-search':'.result-meta');
  if($('result-label').parentElement!==host)host.prepend($('result-label'));
  const details=$('insights')?.querySelector('details');
  if(!open&&details)details.open=false;
}

export function syncFilterLayout(state){
  const mobile=document.body.classList.contains('directory-only');
  const panel=$('explorer-panel'),tools=$('filter-tools');
  const search=panel.querySelector('.sidebar-search'),foot=panel.querySelector('.sidebar-foot');
  const destination=mobile?panel.querySelector('.sidebar-toolbar'):tools;
  if(search.parentElement!==destination){
    expandFilters(false);
    destination.prepend(search);
    (mobile?tools:panel).append(foot);
  }
  $('refine-toggle').setAttribute('aria-controls',mobile?'filter-tools':'refine');
  updateToggle(state.filters);
}

export function createMobileSummary(){
  const root=document.createElement('div');
  root.id='insights';
  $('refine').after(root);
  return root;
}

export function bindFilters(state,change){
  // iOS can resize only the visual viewport when the keyboard opens.
  const viewport=window.visualViewport;
  function fitKeyboard(){
    const open=viewport.scale===1&&innerHeight-viewport.height>100;
    document.body.classList.toggle('keyboard-open',open);
    if(open)document.body.style.setProperty('--visible-height',viewport.height+'px');
  }
  viewport?.addEventListener('resize',fitKeyboard);
  $('refine-toggle').addEventListener('click',()=>expandFilters($('refine').hidden));
  $('filter-tools').addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!$('refine').hidden){
      expandFilters(false);
      $('refine-toggle').focus();
    }
  });
  $('search').addEventListener('input',e=>{
    if(document.body.classList.contains('directory-only'))expandFilters(false);
    change({query:e.target.value});
  });
  $('search').addEventListener('keydown',e=>{
    if(!document.body.classList.contains('directory-only')||e.isComposing)return;
    if(e.key==='ArrowDown'||e.key==='Enter'){
      e.preventDefault();
      expandFilters(false);
      $('list').querySelector('.result')?.focus();
    }
  });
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
    expandFilters(false);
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
  updateToggle(filters);
}

function updateToggle(filters){
  const mobile=document.body.classList.contains('directory-only');
  const active=[filters.layer==='japan'?'jp':filters.origin,filters.city,filters.district].filter(v=>v!=='all');
  if(mobile){
    if(filters.segment!=='all')active.push(filters.segment);
    if(filters.status!=='all')active.push(filters.status);
    if(filters.sort!=='industry')active.push(filters.sort);
  }
  $('refine-count').hidden=!active.length;
  $('refine-count').textContent=String(active.length);
  const toggle=$('refine-toggle');
  if(mobile){
    toggle.title=local('篩選與排序','Filters and sorting','絞り込みと並べ替え');
    toggle.setAttribute('aria-label',toggle.title+(active.length?' ('+active.length+')':''));
  }else{
    toggle.removeAttribute('aria-label');
    toggle.title=active.map(v=>t(origins[v]||districts[v]||v)).join(' · ');
  }
}
