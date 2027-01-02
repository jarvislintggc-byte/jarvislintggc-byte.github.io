import {directoryOnly} from './device.mjs?v=atlas-2';
import {t} from './language.mjs?v=sort-1';
import {byId} from './catalog.mjs?v=fab-1';
import {isCasaQuery,isFabListQuery} from './model.mjs?v=fab-1';
import {$,measure} from './view-utils.mjs?v=fab-1';

// The directory can run without a WebGL context, including while the renderer restarts.
export function createSceneController(state,{onPick,onFailure,onModeChange}){
  let scene, listView, preview;
  let sceneGeneration=0,loadingScene=null,overlayFailed=false;
  const directoryMode=()=>document.body.classList.contains('directory-only');

  // A map gesture or a user selection starts a single shared mobile scene.
  let activated=false;
  const params=new URL(location.href).searchParams;
  const downtown=params.get('street')==='downtown';
  document.body.classList.toggle('downtown-start',downtown);
  function syncMobile(){
    const inline=directoryMode()&&(activated||(!state.selectedId&&innerHeight>=720));
    document.body.classList.toggle('inline-map',inline);
    document.body.classList.toggle('map-poster',inline&&!activated);
    return inline;
  }
  function activate(){
    if(!directoryMode()||activated)return;
    activated=true;
    void startScene();
  }
  $('map').addEventListener('pointerdown',activate);
  $('map').addEventListener('keydown',activate);

  function stopScene(){
    sceneGeneration++;
    loadingScene?.destroy();scene?.destroy();
    loadingScene=scene=listView=null;
    overlayFailed=false;
    $('tile-warning').hidden=$('map-error').hidden=true;
    document.body.classList.remove('map-loading','map-failed');
  }
  function mapFailure(){
    stopScene();
    onFailure();
    $('map-error').hidden=false;
    document.body.classList.add('map-failed');
    measure('map_fallback');
  }
  function onStatus(s){
    if(s.fatal)return mapFailure();
    if(s.overlayFailed)overlayFailed=true;
    if(s.tileErrors!==undefined || s.overlayFailed){
      const missing=overlayFailed || s.tileErrors>0;
      if(missing && $('tile-warning').hidden)measure('tile_failure');
      $('tile-warning').hidden=!missing;
    }
  }
  let moduleFailed=false;

  async function startScene(){
    stopScene();
    const inline=syncMobile();
    if(directoryMode()&&!activated)return;
    const generation=sceneGeneration;
    // Only an initial deep link should skip the flight. A company picked
    // during the terrain download still gets the normal approach.
    const initial=byId.get(state.selectedId)??(state.filters.query&&state.visible.length===1?state.visible[0]:null);
    document.body.classList.add('map-loading');
    $('map-message').textContent=t('正在準備城市與據點…');
    try{
      const {PhoenixScene}=await import('./local-scene.mjs?v=tour-1').catch(error=>{moduleFailed=true;throw error;});
      if(generation!==sceneGeneration)return;
      const instance=loadingScene=new PhoenixScene($('map'),{
        onPick,onInteract:()=>document.body.classList.add('exploring'),
        onStatus:s=>{if(generation===sceneGeneration)onStatus(s);}
      });
      await instance.init(initial,{downtown,inline});
      if(generation!==sceneGeneration)return;
      // Replay the latest directory state, including changes during loading.
      scene=instance;loadingScene=null;
      scene.setRecords(state.visible);scene.select(state.selectedId);
      if(isFabListQuery(state.filters.query))scene.frameSuppliers(true);
      if(state.selectedId){listView=scene.getView();scene.flyTo(byId.get(state.selectedId),!inline&&initial?.id===state.selectedId);}
      else if(!inline&&state.visible.length===1&&state.filters.query)scene.flyTo(state.visible[0],initial?.id===state.visible[0].id);
      else if(isCasaQuery(state.filters.query))scene.showCasaGrande();
      if(preview)scene.preview(preview);
      $('map-message').textContent=t('拖曳旋轉 · 滾輪縮放 · 點選據點探索');
      document.body.classList.remove('map-loading');
      measure('map_ready');
    }catch(error){
      if(generation!==sceneGeneration)return;
      console.error('3D model unavailable',error);
      mapFailure();
    }
  }

  // Failed module loads are cached for this document. Selection and filters
  // are already reflected in the address bar and the current history entry.
  $('retry').addEventListener('click',()=>moduleFailed?location.reload():void startScene());
  $('retry-tiles').addEventListener('click',()=>{
    if(overlayFailed)location.reload();
    else scene?.retryTiles();
  });
  addEventListener('resize',()=>{
    if(directoryOnly()===directoryMode()){syncMobile();return;}
    document.body.classList.toggle('directory-only',directoryOnly());
    onModeChange();
    void startScene();
  });
  addEventListener('pagehide',stopScene);
  addEventListener('pageshow',e=>{if(e.persisted)void startScene();});

  return {
    start:startScene,
    resize:()=>scene?.resize(),
    preview(row){
      preview=row;
      scene?.preview(row);
    },
    sync(previousQuery=state.filters.query){
      if(!scene)return;
      scene.setRecords(state.visible);
      scene.select(state.selectedId);
      if(state.selectedId)return;
      // Mobile search hides the map. Reserve the approach and orbit for the tap.
      if(state.visible.length===1&&state.filters.query){
        if(!directoryMode())scene.flyTo(state.visible[0]);
        return;
      }
      const wasCasa=isCasaQuery(previousQuery), nowCasa=isCasaQuery(state.filters.query);
      const wasFab=isFabListQuery(previousQuery), nowFab=isFabListQuery(state.filters.query);
      if(nowCasa&&!wasCasa)scene.showCasaGrande();
      else if(nowFab&&!wasFab)scene.frameSuppliers();
      else if((wasCasa&&!nowCasa&&scene.inCasaGrande)||(wasFab&&!nowFab))scene.home();
    },
    show(row){
      if(!scene){
        if(row.precision!=='unknown')activate();
        return;
      }
      // A filtered list hides the map. Measure the restored view before framing.
      if(directoryMode())scene.resize();
      listView??=scene.getView();
      scene.select(row.id);
      scene.flyTo(row);
    },
    leave(){
      syncMobile();
      scene?.select(null);
      scene?.flyToView(listView);
      listView=null;
    },
    translate(){
      scene?.translateLabels();
      if(scene?.markerLayer)$('map-message').textContent=t('拖曳旋轉 · 滾輪縮放 · 點選據點探索');
    }
  };
}
