import {renderPhotos} from './photos.mjs?v=catalog-1';
import {renderHistory} from './history.mjs?v=catalog-1';
import {renderCampus} from './campus.mjs?v=catalog-1';
import {t,local} from './language.mjs?v=catalog-1';
import {records,byId,latestMonth} from './catalog.mjs';
import {allStatuses,groups,statuses} from './status.mjs';
import {isCasaQuery,ExplorerState,segmentLabel,LAYERS,COLORS,campusDistanceKm} from './model.mjs?v=catalog-1';
import {PhoenixScene} from './local-scene.mjs?v=catalog-1';
const $=id=>document.getElementById(id);
let state,scene,lastTrigger,listView;
let sceneGeneration=0;
const node=(tag,text,className)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=t(text);if(className)el.className=className;return el;};
const reducedMotion=matchMedia('(prefers-reduced-motion:reduce)');
function reveal(element,offset){
  element.getAnimations().filter(animation=>animation.id==='explorer-reveal').forEach(animation=>animation.cancel());
  if(reducedMotion.matches)return;
  const animation=element.animate(
    [{opacity:0,transform:`translateX(${offset}px)`},{opacity:1,transform:'translateX(0)'}],
    {duration:500,easing:'cubic-bezier(.22,1,.36,1)'}
  );
  animation.id='explorer-reveal';
}
function setExplorer(open,focus=false){
  const opening=open&&$('explorer-panel').hidden;
  $('explorer-panel').hidden=!open;
  if(opening)reveal($('explorer-panel'),16);
  document.querySelector('.layers').setAttribute('aria-label',t(open?'據點圖層':'據點圖層，選取即可開啟探索面板'));
  scene?.resize();
  if(open)updateResizeValue();
  if(focus)(open?$('search'):document.querySelector('[data-layer][aria-pressed=true]')).focus();
}
function renderStatusOptions(){
  const select=$('status');
  const options=[['all',allStatuses],...Object.entries(groups)]
    .filter(([key])=>key==='all'||state.counts[key])
    .map(([key,label])=>new Option(t(label)+' ('+state.counts[key]+')',key));
  select.replaceChildren(...options);
  select.value=state.filters.status;
}
function renderList(){
  renderStatusOptions();
  const visible=state.visible;
  const origin=state.filters.nearCampus && state.records.find(r=>r.id==='co:tsmc')?.position;
  const japan=state.filters.layer==='japan';
  $('count').textContent=String(japan ? state.records.filter(r=>r.japanese).length : state.records.length).padStart(2,'0');
  $('count').setAttribute('aria-label',japan?local('日商據點與計畫','Japanese sites and projects','日系企業の拠点・計画'):t('全部資料筆數'));
  const n=visible.length;
  $('result-label').textContent=local(n+' 個結果',n+(n===1?' result':' results'),n+'件');
  if(japan)$('result-label').textContent=local('日商 · '+n+' 筆','Japan · '+n+' results','日系企業 · '+n+'件');
  if(origin)$('result-label').textContent=`圖內 ${visible.length} 處 · 依距台積電園區遠近排列`;
  const fragment=document.createDocumentFragment();
  for(const r of visible){
    const b=node('button',undefined,'result');b.dataset.id=r.id;b.setAttribute('aria-label',local('查看 ','View ','詳細：')+t(r.name));
    const dot=node('span',undefined,'dot');dot.style.background=COLORS[r.layer];dot.setAttribute('aria-hidden','true');
    const content=node('span');content.append(node('strong',r.name));
    const category = r.segment ? segmentLabel(r.segment) : LAYERS[r.layer];
    const location = t(r.address).match(/\b(Chandler|Mesa|Tempe|Phoenix|Glendale|Avondale|Scottsdale|Queen Creek|Casa Grande|Gilbert)\b/i)?.[0] || r.city;
    const distance=origin ? `直線約 ${campusDistanceKm(origin,r.position).toFixed(1)} 公里` : '';
    content.append(node('small', [category, location, distance].filter(Boolean).map(t).join(' · ')));
    b.append(dot,content,node('span','↗','arrow'));b.addEventListener('click',()=>{lastTrigger=b;select(r.id,true);});fragment.append(b);
  }
  if(!visible.length)fragment.append(node('p','沒有符合的據點。試試其他關鍵字，或清除篩選。','empty'));
  $('list').replaceChildren(fragment);scene?.setRecords(visible);scene?.select(state.selectedId);
}
function setSiteLink(id){
  const url=new URL(location.href);
  if(id)url.searchParams.set('site',id);
  else url.searchParams.delete('site');
  if(url.href!==location.href)history.replaceState(history.state,'',url);
}
function hideDetail(focus=true){
  const returning=!$('detail').hidden;
  $('detail').hidden=true;$('back-list').hidden=true;
  if(returning){
    setSiteLink(null);
    state.selectedId=null;scene?.select(null);
    scene?.flyToView(listView);listView=null;
    if(focus)reveal($('list'),-16);
  }
  if(focus)(lastTrigger?.isConnected?lastTrigger:$('search')).focus();
  $('explorer-panel').scrollTop=0;
}
function renderDetail(r,focus=false,photoIndex=0){
  const root=$('detail-content');root.replaceChildren();
  renderPhotos(root,r,node,local,photoIndex);
  if(r.japanese)root.append(node('span',local('日商','Japanese company','日系企業'),'badge'));
  if(r.segment)root.append(node('span',segmentLabel(r.segment),'badge'));
  const {group,detail}=statuses[r.status]||{};
  if(group){
    const stage=node('span',groups[group],'badge stage');
    stage.dataset.stage=group;
    root.append(stage);
    if(detail && r.status!=='open')root.append(node('p',detail,'site-progress'));
    if(r.status==='open')stage.title=t(detail);
  }else if(detail)root.append(node('span',detail,'badge'));
  root.append(node('p',r.description,'description'));
  if(r.campus)renderCampus(root,node,r.campus);
  else if(r.events)renderHistory(root,node,r.events,local);
  if(r.address || r.city){
    const dl=node('dl');
    const label=r.address ? '地址' : local('地區','Area','地域');
    dl.append(node('dt',label),node('dd',r.address||r.city));
    root.append(dl);
  }
  $('detail').hidden=false;$('back-list').hidden=false;$('detail').scrollTop=0;$('explorer-panel').scrollTop=0;
  reveal(root,16);
  if(focus)$('back-list').focus();
}
function select(id,manual=false){
  const r=state.select(id);if(!r)return;
  setSiteLink(id);
  if($('detail').hidden)listView=scene?.getView();
  setExplorer(true);
  document.body.classList.add('exploring');scene?.select(id);scene?.flyTo(r);renderDetail(r,manual);
}
function filter(next){
  if(next.layer && next.nearCampus===undefined)next={...next,nearCampus:false};
  const previous=state.filters.layer;
  const wasCasa=isCasaQuery(state.filters.query);
  state.setFilters(next);hideDetail(false);setExplorer(true);renderList();
  const nowCasa=isCasaQuery(state.filters.query);
  if(nowCasa && !wasCasa)scene?.showCasaGrande();
  if(wasCasa && !nowCasa && scene?.inCasaGrande)scene.home();
  if(previous!==state.filters.layer){
    const layers=Object.keys(LAYERS);
    reveal($('list'),layers.indexOf(state.filters.layer)>layers.indexOf(previous)?16:-16);
  }
}
function onStatus(s){
  if(s.ready)s.message='拖曳旋轉 · 滾輪縮放 · 點選據點探索';
  if(s.message)$('map-message').textContent=t(s.message);
  if(s.ready)$('map-error').hidden=true;
  if(s.fatal){$('map-error').hidden=false;}
}
async function startScene(){
  listView=null;
  const generation=++sceneGeneration;scene?.destroy();$('map-error').hidden=true;$('map-message').textContent='正在準備地圖…';
  scene=new PhoenixScene($('map'),{onPick:id=>select(id,true),onInteract:()=>{document.body.classList.add('exploring');},onStatus:s=>{if(generation===sceneGeneration)onStatus(s);}});
  scene.setRecords(state.visible);scene.select(state.selectedId);
  try{await scene.init();}catch(error){console.error('城市模型啟動失敗',error);if(generation===sceneGeneration)onStatus({fatal:true,message:'此裝置暫時無法繪製 3D 模型；據點清單仍可使用。'});}
}
function init(){
  try{
    state=new ExplorerState(records);
    function refreshLanguage(){
      const month=latestMonth?new Intl.DateTimeFormat(document.documentElement.lang,{
        year:'numeric',month:'long',timeZone:'UTC'
      }).format(new Date(latestMonth+'-01T00:00:00Z')):'';
      $('data-date').textContent=[local('發展歷程','History','沿革'),month].filter(Boolean).join(' · ');
      const segment=$('segment');
      segment.replaceChildren(segment.options[0]);
      for(const value of new Set(state.records.map(r=>r.segment).filter(Boolean))){
        segment.append(new Option(t(segmentLabel(value)),value));
      }
      segment.value=state.filters.segment;
      const scroll=$('list').scrollTop;
      renderList();
      $('list').scrollTop=scroll;
      scene?.translateLabels();
      if(state.selectedId && !$('detail').hidden){
        const expanded=[...$('detail').querySelectorAll('details')].map(d=>d.open);
        const top=$('detail').scrollTop;
        const index=Number($('detail').querySelector('.site-photos')?.dataset.index||0);
        renderDetail(byId.get(state.selectedId),false,index);
        $('detail').querySelectorAll('details').forEach((d,i)=>d.open=expanded[i]);
        $('detail').scrollTop=top;
      }
      if(scene?.markerLayer && $('map-error').hidden)$('map-message').textContent=t('拖曳旋轉 · 滾輪縮放 · 點選據點探索');
      updateResizeValue();
    }
    document.addEventListener('maplanguage',refreshLanguage);
    refreshLanguage();

  }catch{$('list').replaceChildren(node('p','據點資料無法載入，請重新整理。','empty'));$('result-label').textContent='資料尚未載入';$('map-message').textContent='據點資料載入失敗';return;}
  $('search').addEventListener('input',e=>filter({query:e.target.value}));
  document.querySelectorAll('[data-layer]').forEach(b=>b.addEventListener('click',()=>{
    document.querySelectorAll('[data-layer]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    $('segment').value='all';filter({layer:b.dataset.layer,segment:'all'});
  }));
  $('segment').addEventListener('change',e=>filter({segment:e.target.value}));$('status').addEventListener('change',e=>filter({status:e.target.value}));
  $('clear-filters').addEventListener('click',()=>{$('search').value='';$('segment').value='all';$('status').value='all';document.querySelectorAll('[data-layer]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.layer==='all')));filter({query:'',layer:'all',status:'all',segment:'all'});});
  $('back-list').addEventListener('click',()=>{hideDetail();});
  $('retry').addEventListener('click',()=>void startScene());
  const params=new URLSearchParams(location.search);
  const target=byId.get(params.get('site'));
  if(params.get('layer')==='japan'&&(!target||target.japanese))document.querySelector('[data-layer="japan"]').click();
  void startScene();
  if(target)select(target.id);
}
$('panel-close').addEventListener('click',()=>{setExplorer(false,true);});
const explorerPanel = $('explorer-panel');
const resizeEdge = $('panel-resize');
let resizeDrag;

function panelWidthBounds() {
  return { min: 320, max: Math.min(800, window.innerWidth - 260) };
}

function updateResizeValue() {
  if (explorerPanel.hidden || !resizeEdge.getClientRects().length) return;
  const { min, max } = panelWidthBounds();
  const width = explorerPanel.getBoundingClientRect().width;
  const value = Math.round((width - min) / (max - min) * 100);
  resizeEdge.setAttribute('aria-valuenow', String(Math.min(100, Math.max(0, value))));
  resizeEdge.setAttribute('aria-valuetext', local(`寬度 ${Math.round(width)} 像素`,`Width ${Math.round(width)} pixels`,`幅 ${Math.round(width)} ピクセル`));
}

function resizePanel(width) {
  const { min, max } = panelWidthBounds();
  explorerPanel.parentElement.style.setProperty('--explorer-width', `${Math.min(max, Math.max(min, width))}px`);
  updateResizeValue();
  scene?.resize();
}

resizeEdge.addEventListener('pointerdown', event => {
  if (event.button !== 0 || resizeDrag) return;
  resizeDrag = { id: event.pointerId, x: event.clientX, width: explorerPanel.getBoundingClientRect().width };
  resizeEdge.focus({ preventScroll: true });
  resizeEdge.setPointerCapture(event.pointerId);
  explorerPanel.classList.add('is-resizing');
});
resizeEdge.addEventListener('pointermove', event => {
  if (resizeDrag?.id !== event.pointerId) return;
  resizePanel(resizeDrag.width + resizeDrag.x - event.clientX);
});
resizeEdge.addEventListener('lostpointercapture', () => {
  resizeDrag = undefined;
  explorerPanel.classList.remove('is-resizing');
});
resizeEdge.addEventListener('keydown', event => {
  const { min, max } = panelWidthBounds();
  const width = explorerPanel.getBoundingClientRect().width;
  const widths = { ArrowLeft: width + 24, ArrowRight: width - 24, Home: min, End: max };
  if (!Object.hasOwn(widths, event.key)) return;
  event.preventDefault();
  resizePanel(widths[event.key]);
});
addEventListener('resize', updateResizeValue);
updateResizeValue();
addEventListener('pagehide',()=>{sceneGeneration++;scene?.destroy();});
addEventListener('pageshow',e=>{if(e.persisted&&state)void startScene();});
void init();
