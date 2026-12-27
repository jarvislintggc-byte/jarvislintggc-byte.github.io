import {buildIslands} from './islands.mjs?v=islands-5';
import * as T from './vendor/three.module.js';
import {project,unproject,CASA_SHIFT} from './city-model.mjs?v=islands-5';
export function terrainSampler(dem){const {width:w,height:h,extent:e,values,datumOffset=300}=dem;return position=>{const fx=Math.max(0,Math.min(w-1,(position[0]-e.xmin)/(e.xmax-e.xmin)*w-.5)),fy=Math.max(0,Math.min(h-1,(e.ymax-position[1])/(e.ymax-e.ymin)*h-.5)),x=Math.floor(fx),y=Math.floor(fy),u=fx-x,v=fy-y;const at=(ix,iy)=>values[Math.min(h-1,iy)*w+Math.min(w-1,ix)];const nw=at(x,y),ne=at(x+1,y),sw=at(x,y+1),se=at(x+1,y+1),value=u+v<=1?nw+(ne-nw)*u+(sw-nw)*v:se+(sw-se)*(1-u)+(ne-se)*(1-v);return (value-datumOffset)/1000;};}
const area=ring=>ring.reduce((sum,p,i)=>{const q=ring[(i+1)%ring.length];return sum+p[0]*q[1]-q[0]*p[1];},0)/2;
function contains(ring,p){let inside=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const a=ring[i],b=ring[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])inside=!inside;}return inside;}
export function polygonGroups(parts){const rings=parts.map(r=>r.length>1&&r[0][0]===r.at(-1)[0]&&r[0][1]===r.at(-1)[1]?r.slice(0,-1):r).filter(r=>r.length>=3&&Math.abs(area(r))>1e-16);let outers=rings.filter(r=>area(r)<0);if(!outers.length)return rings.map(r=>({outer:r.slice().reverse(),holes:[]}));const groups=outers.map(outer=>({outer,holes:[]}));for(const hole of rings.filter(r=>area(r)>0)){const group=groups.filter(g=>contains(g.outer,hole[0])).sort((a,b)=>Math.abs(area(a.outer))-Math.abs(area(b.outer)))[0];if(group)group.holes.push(hole);}return groups;}
export function footprintGeometry(feature,heightAt,projection=project){
 const recorded=Number(feature.h)>0&&Number(feature.h)<1000,levels=Number(feature.l)>0&&Number(feature.l)<200,height=recorded?Number(feature.h):levels?Number(feature.l)*3.2:['industrial','warehouse'].includes(feature.t)?9:6;
 const rings=feature.p.flat(),base=rings.reduce((max,p)=>Math.max(max,heightAt(p)),-Infinity),top=base+height/1000,positions=[],indices=[];let roofArea=0;
 for(const g of polygonGroups(feature.p)){const all=[g.outer,...g.holes],flat=all.flat(),projected=flat.map(projection),contour=g.outer.map(p=>new T.Vector2(...projection(p))),holes=g.holes.map(r=>r.map(p=>new T.Vector2(...projection(p)))),faces=T.ShapeUtils.triangulateShape(contour,holes),offset=positions.length/3;for(const [x,z] of projected)positions.push(x,top,z);for(let [a,b,c] of faces){const p=projected[a],q=projected[b],r=projected[c],cross=(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);roofArea+=Math.abs(cross)/2;if(cross>0)[b,c]=[c,b];indices.push(offset+a,offset+b,offset+c);}
  for(let ri=0;ri<all.length;ri++){let ring=all[ri].slice(),local=ring.map(projection);if((ri===0&&area(local)<0)||(ri>0&&area(local)>0)){ring.reverse();local.reverse();}for(let i=0;i<ring.length;i++){const j=(i+1)%ring.length,a=local[i],b=local[j],k=positions.length/3;positions.push(a[0],heightAt(ring[i]),a[1],a[0],top,a[1],b[0],top,b[1],b[0],heightAt(ring[j]),b[1]);indices.push(k,k+1,k+2,k,k+2,k+3);}}
 }
 return {positions,indices,roofArea,top,heightMode:recorded?'recorded':levels?'levels-derived':'estimated'};
}
export function meshFrom(parts,material){const vertices=[],indices=[];for(const p of parts){const n=vertices.length/3;for(const v of p.positions)vertices.push(v);for(const i of p.indices)indices.push(n+i);}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();geo.computeBoundingSphere();const mesh=new T.Mesh(geo,material);mesh.receiveShadow=true;return mesh;}
export const roadWidth=type=>({motorway:.022,motorway_link:.009,trunk:.018,trunk_link:.009,primary:.014,primary_link:.009,secondary:.012,secondary_link:.008,tertiary:.009,tertiary_link:.007,residential:.007,living_street:.006,service:.005,unclassified:.007}[type]||.003);
export function lineRibbon(line,width,heightAt,lift=.0008){const coordinates=[line.g[0]];for(let i=1;i<line.g.length;i++){const a=project(line.g[i-1]),b=project(line.g[i]),steps=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.05));for(let k=1;k<=steps;k++)coordinates.push([line.g[i-1][0]+(line.g[i][0]-line.g[i-1][0])*k/steps,line.g[i-1][1]+(line.g[i][1]-line.g[i-1][1])*k/steps]);}const positions=[],indices=[];for(let i=0;i<coordinates.length;i++){const p=project(coordinates[i]),a=project(coordinates[Math.max(0,i-1)]),b=project(coordinates[Math.min(coordinates.length-1,i+1)]),length=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/length*width/2,nz=(b[0]-a[0])/length*width/2,layer=Math.max(0,Number(line.z)||0)*.004;for(const sign of [-1,1]){const x=p[0]+nx*sign,z=p[1]+nz*sign;positions.push(x,heightAt(unproject([x,z]))+lift+layer,z);}if(i){const k=i*2;indices.push(k-2,k-1,k,k-1,k+1,k);}}return {positions,indices};}
// Each request owns its retry budget. A missing road file must not cause its
// building geometry (or the same failed URL) to be fetched again every frame.
const retryDelays=[500,1500];
export function createTileQueue(onTileError=()=>{}) {
 const active=new Map(),failures=new Map();
 let visible=new Map(),lastCount=0,stopped=false;
 function report(){
   let count=0;
   for(const file of visible.keys())if(failures.get(file)?.attempts>retryDelays.length)count++;
   if(lastCount!==count){lastCount=count;onTileError(count);}
 }
 async function start(job){
   const {file}=job;
   const request=new AbortController();
   active.set(file,request);
   const timeout=setTimeout(()=>request.abort(),20000);
   try{
     await job.run(request.signal);
     if(active.get(file)!==request)return;
     failures.delete(file);
     job.loaded=true;
   }catch{
     // Leaving the view cancels a request. Only real failures consume attempts.
     if(active.get(file)!==request)return;
     const attempts=(failures.get(file)?.attempts||0)+1;
     const failure={attempts,timer:null};
     failures.set(file,failure);
     if(attempts<=retryDelays.length){
       failure.timer=setTimeout(()=>{failure.timer=null;pump();},retryDelays[attempts-1]);
     }else report();
   }finally{
     clearTimeout(timeout);
     if(active.get(file)===request){active.delete(file);pump();}
   }
 }
 function pump(){
   if(stopped)return;
   for(const [file,job] of visible){
     if(active.size>=4)break;
     const failure=failures.get(file);
     if(job.loaded||active.has(file)||failure?.timer||failure?.attempts>retryDelays.length)continue;
     void start(job);
   }
 }
 function setVisible(jobs){
   if(stopped)return;
   visible=new Map(jobs.map(job=>[job.file,job]));
   for(const [file,request] of active){
     if(!visible.has(file)){active.delete(file);request.abort();}
   }
   report();pump();
 }
 function retry(){
   for(const file of visible.keys()){
     if(failures.get(file)?.attempts>retryDelays.length)failures.delete(file);
   }
   report();pump();
 }
 function dispose(){
   stopped=true;
   for(const request of active.values())request.abort();
   for(const failure of failures.values())clearTimeout(failure.timer);
   active.clear();failures.clear();visible.clear();
 }
 return {setVisible,retry,dispose};
}

export async function buildRealCity({signal,onProgress=()=>{},onTile=()=>{},onTileError=()=>{}}={}){
 async function asset(name,requestSignal=signal){
   const version=name==='islands.json.gz'?'?v=2c4cf7f1de1e':'';
   const response=await fetch(new URL('./geodata/'+name+version,import.meta.url),{signal:requestSignal});
   if(!response.ok)throw Error('真實地理資料未能載入：'+name);
   return name.endsWith('.gz')?new Response(response.body.pipeThrough(new DecompressionStream('gzip'))):response;
 }
 const get=async (name,requestSignal)=>(await asset(name,requestSignal)).json();
 const binary=async name=>(await asset(name)).arrayBuffer();
 // Start the terrain textures as soon as the manifest arrives. Street meshes,
 // water, overview buildings and vehicles are optional after the first paint.
 const base=get('manifest.json').then(async manifest=>{
   const [density,cover]=await Promise.all([binary(manifest.density.file),
     manifest.landcover?binary(manifest.landcover.file):null]);
   return {manifest,density:new Float32Array(density),landcover:cover?new Uint8Array(cover):null};
 });
 const [{manifest,density,landcover},dem,casaDem,islands]=await Promise.all([
   base,get('terrain.json'),get('casa-dem.json'),get('islands.json.gz')
 ]);
 signal?.throwIfAborted();
 const north=terrainSampler(dem), south=terrainSampler(casaDem);
 const heightAt=point=>point[1]<33.05?south(point):north(point);
 const group=new T.Group();group.name='real-geographic-city';
 const material=(color)=>new T.MeshStandardMaterial({color,roughness:.92,metalness:0,side:T.DoubleSide});const groundMat=material('#c5b18c'),buildingMat=material('#ded6c2'),roadMat=material('#64716c'),shoulderMat=material('#bbb5a2'),waterMat=new T.MeshStandardMaterial({color:'#749f9e',roughness:.3,metalness:.2,side:T.DoubleSide});for(const m of [roadMat,shoulderMat,waterMat]){m.polygonOffset=true;m.polygonOffsetFactor=-1;m.polygonOffsetUnits=-2;}
 waterMat.onBeforeCompile=shader=>{shader.uniforms.geoTime={value:0};waterMat.userData.shader=shader;shader.vertexShader='uniform float geoTime;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.y += sin(position.x*450.0+geoTime)*0.00003+cos(position.z*380.0+geoTime*.8)*0.00002;');};waterMat.customProgramCacheKey=()=> 'real-water-v1';
 groundMat.vertexColors=true;groundMat.color.set('#ffffff');
 const rgba=new Uint8Array(density.length*4);
 for(let i=0;i<density.length;i++){
   const f=Math.min(.85,density[i]/manifest.density.pixelAreaM2);
   const j=i*4;
   if(landcover?.[i]){rgba[j]=179+f*60;rgba[j+1]=206+f*35;rgba[j+2]=159+f*70;}
   else{rgba[j]=230+f*20;rgba[j+1]=225+f*23;rgba[j+2]=210+f*36;}
   rgba[j+3]=255;
 }
 const texture=new T.DataTexture(rgba,manifest.density.width,manifest.density.height);
 texture.colorSpace=T.SRGBColorSpace;texture.needsUpdate=true;groundMat.map=texture;
 const {terrain,clip,mask}=buildIslands(islands,dem,heightAt,groundMat);
 group.add(terrain);
 buildingMat.polygonOffset=true;buildingMat.polygonOffsetFactor=-1;buildingMat.polygonOffsetUnits=-2;
 const queue=createTileQueue(onTileError);
 let buildingCount=0,recordedHeights=0,estimatedHeights=0;
 let overviewMesh,low=false,disposed=false;
 let roads=[],rails,paths,traffic,trafficReady,trafficCancel;
 const cache=new Map();
 let layers=[],nearby=[];
 function job(file,install){
   return {file,async run(requestSignal){
     const data=await get(file,requestSignal);
     requestSignal.throwIfAborted();
     install(data);
     onTile();
   }};
 }
 function addMesh(mesh,channel='r'){
   clip(mesh,channel);group.add(mesh);
 }
 function addRoads(lines){
   roads=lines.roads.filter(r=>r.g.length>1&&r.tunnel!=='T'&&Number(r.z)>=0);
   const shoulder=meshFrom(roads.map(r=>lineRibbon(r,roadWidth(r.t)+.002,heightAt)),shoulderMat);
   const surface=meshFrom(roads.map(r=>lineRibbon(r,roadWidth(r.t),heightAt,.001)),roadMat);
   addMesh(shoulder);addMesh(surface);
   rails=lines.rails;
   if(paths)trafficReady();
 }
 function addCasaRoads(data){
   const widths={S1100:.028,S1200:.019,S1400:.009,S1630:.012};
   const streets=data.lines.filter(([,g])=>g.length>1).map(([type,g])=>lineRibbon({g},widths[type],heightAt,.002));
   const southernRoads=meshFrom(streets,roadMat.clone());
   southernRoads.position.z=-CASA_SHIFT;
   addMesh(southernRoads,'g');
 }
 function addWater(areas){
   const parts=[];
   for(const f of areas.water){
     const points=f.p.flat(),flatY=points.reduce((sum,p)=>sum+heightAt(p),0)/points.length+.0015;
     parts.push(footprintGeometry({...f,h:.01},()=>flatY));
   }
   if(parts.length)addMesh(meshFrom(parts,waterMat));
 }
 function addOverview(features){
   if(!features.length)return;
   const material=buildingMat.clone();
   material.polygonOffset=false;
   overviewMesh=meshFrom(features.map(f=>footprintGeometry(f,heightAt)),material);
   overviewMesh.name='real-building-overview';
   overviewMesh.visible=!low;
   addMesh(overviewMesh);
 }
 // Keep the same promise through manual retries. Traffic needs both paths and
 // rail lines. Other layers can finish independently of those two files.
 function loadTraffic(){
   if(disposed)return Promise.reject(new DOMException('Scene disposed','AbortError'));
   if(traffic)return traffic;
   traffic=new Promise((resolve,reject)=>{trafficReady=resolve;trafficCancel=reject;});
   layers=[
     job('major-lines.json.gz',addRoads),
     job('water.json.gz',addWater),
     job('overview-buildings.json.gz',addOverview),
     job('traffic-paths.json.gz',data=>{paths=data;if(rails)trafficReady();}),
     job('casa-roads.json.gz',addCasaRoads)
   ];
   queue.setVisible([...layers,...nearby]);
   return traffic;
 }
 function createTile(tile){
   const entry={group:new T.Group(),count:0,recorded:0,estimated:0,jobs:[]};
   cache.set(tile.id,entry);
   group.add(entry.group);
   if(tile.file)entry.jobs.push(job(tile.file,features=>{
     const parts=[];
     let recorded=0;
     for(const f of features){
       const g=footprintGeometry(f,heightAt);
       if(!g.positions.length)continue;
       parts.push(g);if(g.heightMode==='recorded')recorded++;
     }
     if(!parts.length)return;
     const mesh=meshFrom(parts,buildingMat);
     mesh.name='osm-buildings-'+tile.id;mesh.castShadow=true;
     clip(mesh);entry.group.add(mesh);
     entry.count=parts.length;entry.recorded=recorded;entry.estimated=parts.length-recorded;
     buildingCount+=entry.count;recordedHeights+=entry.recorded;estimatedHeights+=entry.estimated;
     onProgress(buildingCount,manifest.counts.buildings);
   }));
   if(tile.roadFile)entry.jobs.push(job(tile.roadFile,features=>{
     const visibleRoads=features.filter(r=>r.tunnel!=='T'&&Number(r.z)>=0);
     if(!visibleRoads.length)return;
     const shoulder=meshFrom(visibleRoads.map(r=>lineRibbon(r,roadWidth(r.t)+.0015,heightAt)),shoulderMat);
     const surface=meshFrom(visibleRoads.map(r=>lineRibbon(r,roadWidth(r.t),heightAt,.001)),roadMat);
     clip(shoulder);clip(surface);entry.group.add(shoulder,surface);
   }));
   return entry;
 }
 // Pre-project bounding boxes once rather than projecting all 2,199 every frame.
 const bounds=manifest.tiles.map(tile=>{
   const [west,south,east,north]=tile.bbox;
   const [left,top]=project([west,north]),[right,bottom]=project([east,south]);
   return {tile,left,right,top,bottom};
 });
 let lastX,lastZ,lastRadius=0;
 function updateView(target,distance){
   if(disposed)return;
   const radius=distance<12?Math.max(.6,Math.min(3,distance*.35)):0;
   if(radius===lastRadius&&(!radius||(lastX===target.x&&lastZ===target.z)))return;
   lastX=target.x;lastZ=target.z;lastRadius=radius;
   const desired=new Set(),candidates=[];
   if(radius)for(const {tile,left,right,top,bottom} of bounds){
     const dx=Math.max(left-target.x,0,target.x-right),dz=Math.max(top-target.z,0,target.z-bottom);
     const d=Math.hypot(dx,dz);
     if(d<radius){desired.add(tile.id);candidates.push({tile,d});}
   }
   for(const [id,entry] of cache)entry.group.visible=desired.has(id);
   nearby=candidates.sort((a,b)=>a.d-b.d).flatMap(({tile})=>(cache.get(tile.id)||createTile(tile)).jobs);
   queue.setVisible([...layers,...nearby]);
   if(cache.size>30)for(const [id,entry] of cache){
     if(cache.size<=24)break;
     if(desired.has(id))continue;
     entry.group.traverse(o=>o.geometry?.dispose());
     group.remove(entry.group);cache.delete(id);
     buildingCount-=entry.count;recordedHeights-=entry.recorded;estimatedHeights-=entry.estimated;
   }
 }
 function dispose(){
   if(disposed)return;
   disposed=true;queue.dispose();mask.dispose();
   trafficCancel?.(new DOMException('Scene disposed','AbortError'));
   signal?.removeEventListener('abort',dispose);
 }
 signal?.addEventListener('abort',dispose,{once:true});
 return {group,terrain,clip,manifest,loadTraffic,retryTiles:queue.retry,
   get roads(){return roads;},get paths(){return paths;},get rails(){return rails;},
   setLow(v){low=v;if(overviewMesh)overviewMesh.visible=!v;},
   heightAt,updateView,dispose,get buildingCount(){return buildingCount;},
   get heightStats(){return {recordedHeights,estimatedHeights};},
   heightAtWorld:(x,z)=>heightAt(unproject([x,z])),waterMat};
}
