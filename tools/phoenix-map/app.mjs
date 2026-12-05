import {normalizeSeed,applyExpansion,ExplorerState,segmentLabel,statusLabel,positionLabel,LAYERS,COLORS} from './model.mjs';
import {taiwanExpansion} from './taiwan-expansion.mjs';
import {PhoenixScene} from './local-scene.mjs';
import {campusDistanceKm} from './model.mjs';
import {renderCampus} from './campus.mjs';
const $=id=>document.getElementById(id);
let state,scene,lastTrigger,listView;
let sceneGeneration=0;
const node=(tag,text,className)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(className)el.className=className;return el;};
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
  document.querySelector('.layers').setAttribute('aria-label',open?'據點圖層':'據點圖層，選取即可開啟探索面板');
  scene?.resize();
  if(open)updateResizeValue();
  if(focus)(open?$('search'):document.querySelector('[data-layer][aria-pressed=true]')).focus();
}
function renderList(){
  const visible=state.visible;
  const origin=state.filters.nearCampus && state.records.find(r=>r.id==='co:tsmc')?.position;
  $('count').textContent=String(state.records.length).padStart(2,'0');
  $('result-label').textContent=`${visible.length} 個結果 · ${visible.filter(r=>!r.position).length} 個尚未定位`;
  if(origin)$('result-label').textContent=`圖內 ${visible.length} 處 · 依距台積電園區遠近排列`;
  const fragment=document.createDocumentFragment();
  for(const r of visible){
    const b=node('button',undefined,'result');b.dataset.id=r.id;b.setAttribute('aria-label',`查看 ${r.name}`);
    const dot=node('span',undefined,'dot');dot.style.background=COLORS[r.layer];dot.setAttribute('aria-hidden','true');
    const content=node('span');content.append(node('strong',r.name));
    const category = r.segment ? segmentLabel(r.segment) : LAYERS[r.layer];
    const location = positionLabel(r);
    const distance=origin ? `直線約 ${campusDistanceKm(origin,r.position).toFixed(1)} 公里` : '';
    content.append(node('small', [category, location, distance].filter(Boolean).join(' · ')));
    b.append(dot,content,node('span','↗','arrow'));b.addEventListener('click',()=>{lastTrigger=b;select(r.id,true);});fragment.append(b);
  }
  if(!visible.length)fragment.append(node('p','沒有符合的據點。試試其他關鍵字，或清除篩選。','empty'));
  $('list').replaceChildren(fragment);scene?.setRecords(visible);scene?.select(state.selectedId);
}
const externalMap=$('external-map');
const cityMapUrl=externalMap.href;
function resetExternalMap(){
  externalMap.href=cityMapUrl;
  externalMap.textContent='在 Google 地圖開啟鳳凰城 ↗';
}
function hideDetail(focus=true){
  resetExternalMap();
  const returning=!$('detail').hidden;
  $('detail').hidden=true;$('back-list').hidden=true;
  if(returning){
    state.selectedId=null;scene?.select(null);
    scene?.flyToView(listView);listView=null;
    if(focus)reveal($('list'),-16);
  }
  if(focus)(lastTrigger?.isConnected?lastTrigger:$('search')).focus();
  $('explorer-panel').scrollTop=0;
}
function renderDetail(r,focus=false){
  const root=$('detail-content');root.replaceChildren();root.append(node('h2',r.name));
  if(r.segment)root.append(node('span',segmentLabel(r.segment),'badge'));
  if(r.status)root.append(node('span',statusLabel(r.status),'badge'));
  root.append(node('p',r.description||'此據點的詳細介紹尚待補充。','description'));
  if(r.id==='co:tsmc')renderCampus(root,node,exploreCampus);
  const dl=node('dl');
  const geoNote=!r.position?'沒有可用座標；不在地圖上推測位置。':r.geoTier==='office_only'?'僅代表辦公室位置，不能解讀為工廠或製造設施。':r.geoTier==='approximate'?'概略位置；不能解讀為設施的精確位置。':'沿用既有座標，精確位置仍待確認。';
  for(const [label,value] of [['地址',r.address||'尚未記錄'],...(r.position && r.geoTier === 'verified' ? [] : [['位置依據',r.geoNote||geoNote]]),['資料日期',r.asOf],['證據狀態',r.evidence||(r.tier==='verified'?'原資料標示已驗證':r.tier==='inference'?'推論，需與事實區分':'待確認')]]){dl.append(node('dt',label),node('dd',value));}
  root.append(dl);
  const mapPoint=r.geoTier==='outside'?r.facilityCoordinates:r.position;
  resetExternalMap();
  if(mapPoint){
    const [longitude,latitude]=mapPoint;
    const link=node('a','在 Google 地圖查看此據點 ↗','external-map-action');
    link.href=`https://www.google.com/maps/search/?api=1&query=${latitude}%2C${longitude}`;
    link.target='_blank';link.rel='noopener noreferrer';
    externalMap.href=link.href;
    externalMap.textContent=link.textContent;
    root.querySelector('h2').after(link);
  }
  root.append(node('h3','資料來源'));
  if(r.sources.length){const list=node('ul');for(const s of r.sources){const li=node('li'),a=node('a',s.label+' ↗');a.href=s.url;a.target='_blank';a.rel='noopener noreferrer';li.append(a);list.append(li);}root.append(list);}
  else root.append(node('p','原始資料未附可開啟的來源連結。','description'));
  root.append(node('p','地理位置與產業分類不代表已建立合作、客戶或供應關係。營運狀態以來源與最新公告為準。','caveat'));
  $('detail').hidden=false;$('back-list').hidden=false;$('detail').scrollTop=0;$('explorer-panel').scrollTop=0;
  reveal(root,16);
  if(focus)$('back-list').focus();
}
function select(id,manual=false){
  const r=state.select(id);if(!r)return;
  if($('detail').hidden)listView=scene?.getView();
  setExplorer(true);
  document.body.classList.add('exploring');scene?.select(id);scene?.flyTo(r);renderDetail(r,manual);
}
function exploreCampus(layer){
  $('search').value='';
  $('segment').value='all';
  $('status').value='all';
  document.querySelectorAll('[data-layer]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.layer===layer)));
  filter({layer,segment:'all',status:'all',query:'',nearCampus:true});
  $(layer==='supply'?'segment':'search').focus();
}
function filter(next){
  if(next.layer && next.nearCampus===undefined)next={...next,nearCampus:false};
  const previous=state.filters.layer;
  state.setFilters(next);hideDetail(false);setExplorer(true);renderList();
  if(previous!==state.filters.layer){
    const layers=Object.keys(LAYERS);
    reveal($('list'),layers.indexOf(state.filters.layer)>layers.indexOf(previous)?16:-16);
  }
}
function onStatus(s){
  if(s.ready)s.message='拖曳旋轉 · 滾輪縮放 · 點選據點探索';
  if(s.message)$('map-message').textContent=s.message;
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
async function readJson(url){const response=await fetch(url,{signal:AbortSignal.timeout(12000)});if(!response.ok)throw new Error('資料載入失敗');return response.json();}
async function init(){
  try{
    const data=await readJson('./data.json');state=new ExplorerState(applyExpansion(normalizeSeed(data.seed),taiwanExpansion));
    $('data-date').textContent=`資料日期 ${data.seed.meta?.data_date||'未記錄'}`;
    $('provenance-note').textContent=data.provenance.integrity==='verified'?'沿用既有地圖版本；未重新核實個別據點。':'開發預覽：使用本機備份資料，尚待與正式版本核對。';
    const segments=[...new Set(state.records.map(r=>r.segment).filter(Boolean))];
    for(const value of segments){const o=node('option',segmentLabel(value));o.value=value;$('segment').append(o);}
    for(const value of [...new Set(state.records.map(r=>r.status).filter(Boolean))]){const o=node('option',statusLabel(value));o.value=value;$('status').append(o);}
    renderList();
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
  void startScene();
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
  resizeEdge.setAttribute('aria-valuetext', `寬度 ${Math.round(width)} 像素`);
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
