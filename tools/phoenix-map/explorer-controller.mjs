import {local,locale,t} from './language.mjs?v=sort-1';
import {byId,latestMonth} from './catalog.mjs?v=fab-1';
import {LAYERS,defaultFilters,fabListLabels} from './model.mjs?v=fab-1';
import {readMapUrl,writeMapUrl} from './url-state.mjs?v=fab-1';
import {createPanel} from './panel.mjs?v=fab-1';
import {bindFilters,renderFilters,createMobileSummary,syncFilterLayout,expandFilters} from './filter-view.mjs?v=fab-1';
import {createList} from './list-view.mjs?v=fab-1';
import {showDetail,closeDetail} from './detail-view.mjs?v=fab-1';
import {showPhotoLicenses} from './photos.mjs?v=cards-5';
import {$,node,reveal} from './view-utils.mjs?v=fab-1';

export function createExplorer(state,scene){
  const panel=createPanel(scene.resize);
  const list=createList({select,onPreview:scene.preview});
  let returnId,summary;

  function syncLayout(){
    syncFilterLayout(state);
    if(!document.body.classList.contains('directory-only')){
      summary?.root.remove();
      summary=null;
      return;
    }
    if(summary)return;
    const root=createMobileSummary();
    summary={root};
    import('./mobile-insights.mjs?v=fab-1').then(({renderInsights})=>{
      if(summary?.root!==root)return;
      summary.update=()=>renderInsights(root,state.visible,{local,t});
      summary.update();
    }).catch(()=>root.remove());
  }

  // Keep shareable filters in the URL. Free text belongs only to this history
  // entry, so a refresh or WebGL retry can resume without publishing a search.
  function syncEntry({push=false,returning=false}={}){
    const url=writeMapUrl(location.href,state.filters,state.selectedId,state.records);
    if(returning)url.searchParams.set('lang',locale);
    const entry={...history.state,phoenixQuery:state.filters.query};
    if(push)entry.phoenixFromList=true;
    if(!state.selectedId)delete entry.phoenixFromList;
    const changed=url.href!==location.href;
    if(push)history.pushState(entry,'',url);
    else history.replaceState(entry,'',url);
    if(changed)document.dispatchEvent(new Event('mapurl'));
  }

  function render(previousQuery){
    renderFilters(state);
    summary?.update?.();
    list.render(state);
    scene.sync(previousQuery);
  }

  function open(){
    if($('explorer-panel').hidden)panel.setOpen(true);
  }

  function select(id,{push=true,initial=false}={}){
    const row=state.select(id);
    if(!row)return;
    const fromList=$('detail').hidden;
    if(fromList)returnId=id;
    if(document.body.classList.contains('directory-only'))expandFilters(false);
    list.clearPreview();
    open();
    syncEntry({push:push&&fromList});
    document.body.classList.add('exploring');
    showDetail(row,follow,{focus:!initial});
    // Initial URLs are handled by scene.start after the directory is ready.
    if(!initial)scene.show(row);
  }

  // Following an evidence link may leave the current filter set. Keep the
  // previous list in its own history entry so Back restores it exactly.
  function follow(id){
    if(!byId.has(id))return;
    if(!state.visible.includes(byId.get(id))){
      const previous=state.filters.query;
      state.setFilters(defaultFilters());
      render(previous);
    }
    select(id,{push:false});
  }

  function leave(){
    state.selectedId=null;
    closeDetail();
    scene.leave();
  }

  function back(){
    if(history.state?.phoenixFromList){
      history.back();
      return;
    }
    leave();
    syncEntry();
    list.focus(returnId);
  }

  function change(next){
    const {layer,query}=state.filters;
    if(state.selectedId)leave();
    state.setFilters(next);
    open();
    render(query);
    $('list').scrollTop=0;
    syncEntry();
    if(layer!==state.filters.layer){
      const layers=Object.keys(LAYERS);
      reveal($('list'),layers.indexOf(state.filters.layer)>layers.indexOf(layer)?16:-16);
    }
  }

  function restore(returning=false){
    const {filters,site}=readMapUrl(location.href,state.records);
    const previous=state.filters.query;
    const query=history.state?.phoenixQuery;
    if(state.selectedId)leave();
    state.setFilters({...filters,query:filters.query||(typeof query==='string'?query:'')});
    if(site&&!state.visible.includes(byId.get(site)))state.setFilters(filters);
    open();
    render(previous);
    if(site)select(site,{push:false,initial:!returning});
    else if(returning){
      reveal($('list'),-16);
      list.focus(returnId);
    }
    if(!site||returning)syncEntry({returning});
  }

  $('show-licenses').addEventListener('click',event=>{
    const dialog=$('license-template').content.querySelector('dialog').cloneNode(true);
    dialog.querySelector('h2').textContent=event.currentTarget.textContent;
    dialog.addEventListener('close',()=>dialog.remove(),{once:true});
    document.body.append(dialog);
    showPhotoLicenses(dialog,byId.values(),node,local);
  });
  function updateFooter(){
    $('show-licenses').textContent=local('影像授權','Photo licenses','写真ライセンス');
    const month=latestMonth?new Intl.DateTimeFormat(document.documentElement.lang,{
      year:'numeric',month:'long',timeZone:'UTC'
    }).format(new Date(latestMonth+'-01T00:00:00Z')):'';
    $('data-date').textContent=[local('最新收錄事件','Latest recorded event','最新の記録'),month].filter(Boolean).join(' · ');
  }

  document.addEventListener('maplanguage',()=>{
    updateFooter();
    if(new URL(location.href).searchParams.get('list')==='az-fab'&&Object.values(fabListLabels).includes(state.filters.query)){
      state.setFilters({query:local(fabListLabels.zh,fabListLabels.en,fabListLabels.ja)});
      syncEntry();
    }
    const scroll=$('list').scrollTop;
    render();
    $('list').scrollTop=scroll;
    scene.translate();
    if(state.selectedId)showDetail(byId.get(state.selectedId),follow,{translate:true});
    panel.updateResizeValue();
  });
  addEventListener('popstate',()=>restore(true));
  $('panel-close').addEventListener('click',()=>{
    list.clearPreview();
    panel.setOpen(false,true);
  });
  $('back-list').addEventListener('click',back);
  document.querySelectorAll('.skip').forEach(link=>link.addEventListener('click',e=>{
    e.preventDefault();
    if(link.hash==='#categories')document.querySelector('[data-layer][aria-pressed=true]').focus();
    else{
      if(state.selectedId){leave();syncEntry();}
      panel.setOpen(true,true);
    }
  }));
  bindFilters(state,change);
  updateFooter();
  restore();
  syncLayout();
  return {select,open,syncLayout};
}
