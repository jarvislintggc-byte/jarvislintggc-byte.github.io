import {landmarkKind,landmarkHeight,landmarkMesh,campusRole,campusHeight,sites,officeRole,northRoof,intelRole} from './landmarks.mjs?v=places-5';
import {buildIslands} from './islands.mjs?v=islands-5';
import * as T from './vendor/three.module.js';
import {project,unproject,CASA_SHIFT} from './city-model.mjs?v=islands-5';
export function terrainSampler(dem){const {width:w,height:h,extent:e,values,datumOffset=300}=dem;return position=>{const fx=Math.max(0,Math.min(w-1,(position[0]-e.xmin)/(e.xmax-e.xmin)*w-.5)),fy=Math.max(0,Math.min(h-1,(e.ymax-position[1])/(e.ymax-e.ymin)*h-.5)),x=Math.floor(fx),y=Math.floor(fy),u=fx-x,v=fy-y;const at=(ix,iy)=>values[Math.min(h-1,iy)*w+Math.min(w-1,ix)];const nw=at(x,y),ne=at(x+1,y),sw=at(x,y+1),se=at(x+1,y+1),value=u+v<=1?nw+(ne-nw)*u+(sw-nw)*v:se+(sw-se)*(1-u)+(ne-se)*(1-v);return (value-datumOffset)/1000;};}
const area=ring=>ring.reduce((sum,p,i)=>{const q=ring[(i+1)%ring.length];return sum+p[0]*q[1]-q[0]*p[1];},0)/2;
function contains(ring,p){let inside=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const a=ring[i],b=ring[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])inside=!inside;}return inside;}
export function polygonGroups(parts){const rings=parts.map(r=>r.length>1&&r[0][0]===r.at(-1)[0]&&r[0][1]===r.at(-1)[1]?r.slice(0,-1):r).filter(r=>r.length>=3&&Math.abs(area(r))>1e-16);let outers=rings.filter(r=>area(r)<0);if(!outers.length)return rings.map(r=>({outer:r.slice().reverse(),holes:[]}));const groups=outers.map(outer=>({outer,holes:[]}));for(const hole of rings.filter(r=>area(r)>0)){const group=groups.filter(g=>contains(g.outer,hole[0])).sort((a,b)=>Math.abs(area(a.outer))-Math.abs(area(b.outer)))[0];if(group)group.holes.push(hole);}return groups;}
// A covered parking row is open below its fascia. Preserve the survey
// footprint and add posts to the same tile batch, without office windows.
function parkingCanopy(f,heightAt){
  const level=Math.max(...f.p.flat().map(p=>heightAt(p)))+.00332;
  const roof=footprintGeometry({...f,h:.21},()=>level);
  const {positions,indices}=roof;
  const points=f.p[0].slice(0,-1).map(p=>project(p));
  if(points.length!==4)return roof;
  for(const [x,z] of points){
    const start=positions.length/3;
    const base=heightAt(unproject([x,z]));
    for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      const X=x+u*.000082,Z=z+v*.000082;
      positions.push(X,base,Z,X,level,Z);
    }
    for(let i=0;i<4;i++){
      const a=start+2*i,c=start+2*((i+1)%4);
      indices.push(a,a+1,c+1,c+1,c,a);
    }
  }
  return roof;
}

export function footprintGeometry(feature,heightAt,projection=project){
 const recorded=Number(feature.h)>0&&Number(feature.h)<1000,levels=Number(feature.l)>0&&Number(feature.l)<200,height=recorded?Number(feature.h):levels?Number(feature.l)*3.2:['industrial','warehouse'].includes(feature.t)?9:6;
 const rings=feature.p.flat(),base=rings.reduce((max,p)=>Math.max(max,heightAt(p)),-Infinity),top=base+height/1000,positions=[],indices=[];let roofArea=0;
 for(const g of polygonGroups(feature.p)){const all=[g.outer,...g.holes],flat=all.flat(),projected=flat.map(projection),contour=g.outer.map(p=>new T.Vector2(...projection(p))),holes=g.holes.map(r=>r.map(p=>new T.Vector2(...projection(p)))),faces=T.ShapeUtils.triangulateShape(contour,holes),offset=positions.length/3;for(const [x,z] of projected)positions.push(x,top,z);for(let [a,b,c] of faces){const p=projected[a],q=projected[b],r=projected[c],cross=(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);roofArea+=Math.abs(cross)/2;if(cross>0)[b,c]=[c,b];indices.push(offset+a,offset+b,offset+c);}
  for(let ri=0;ri<all.length;ri++){let ring=all[ri].slice(),local=ring.map(projection);if((ri===0&&area(local)<0)||(ri>0&&area(local)>0)){ring.reverse();local.reverse();}for(let i=0;i<ring.length;i++){const j=(i+1)%ring.length,a=local[i],b=local[j],k=positions.length/3;positions.push(a[0],heightAt(ring[i]),a[1],a[0],top,a[1],b[0],top,b[1],b[0],heightAt(ring[j]),b[1]);indices.push(k,k+1,k+2,k,k+2,k+3);}}
 }
 return {positions,indices,roofArea,top,height,heightMode:recorded?'recorded':levels?'levels-derived':'estimated'};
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

// Illustrative window patterns on real walls. Store metric coordinates
// in the existing merged mesh rather than creating objects for each floor.
function facadeMesh(parts,material){
 const mesh=meshFrom(parts,material);
 const uv=new Float32Array(mesh.geometry.attributes.position.count*2);
 let k=0;
 for(const part of parts){
   const p=part.positions,base=part.top-part.height*.001;
   for(let i=0;i<p.length;i+=3){
     uv[k++]=(p[i]+p[i+2])*1000;
     uv[k++]=(p[i+1]-base)*1000;
   }
 }
 mesh.geometry.setAttribute('street',new T.BufferAttribute(uv,2));
 return mesh;
}
function shadeFacades(material){
 material.customProgramCacheKey=()=> 'valley-facades-v1';
 material.onBeforeCompile=shader=>{
   shader.vertexShader='attribute vec2 street; varying vec2 facade; varying float wall;\n'+
     shader.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       facade=street;
       wall=1.0-abs(normal.y);
     `);
   shader.fragmentShader='varying vec2 facade; varying float wall;\n'+
     shader.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       if(wall>0.8){
         vec2 panel=fract(facade/vec2(3.25,3.35));
         float ink=smoothstep(.09,.14,panel.x)*(1.-smoothstep(.87,.91,panel.x))
                  *smoothstep(.19,.24,panel.y)*(1.-smoothstep(.76,.82,panel.y));
         float nearWall=1.-smoothstep(.27,1.2,vViewPosition.z);
         vec3 finish=mix(vec3(.63,.43,.31),vec3(.63,.62,.53),smoothstep(3.,12.,facade.y));
         vec3 glass=mix(vec3(.045,.104,.121),vec3(.156,.292,.32),panel.y);
         diffuseColor.rgb=mix(diffuseColor.rgb,mix(finish,glass,ink),nearWall);
       }
     `);
 };
}

export async function buildRealCity({desktop=false,supply,signal,onProgress=()=>{},onTile=()=>{},onTileError=()=>{}}={}){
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
 // The precomputed texture contains the exact same RGBA bytes as the
 // original density/landcover calculation. Retain those inputs for recovery.
 async function ground(manifest,precomputed){
   if(precomputed?.byteLength===manifest.density.width*manifest.density.height*4)
     return new Uint8Array(precomputed);
   signal?.throwIfAborted();
   const [data,cover]=await Promise.all([binary(manifest.density.file),
     manifest.landcover?binary(manifest.landcover.file):null]);
   const density=new Float32Array(data),landcover=cover?new Uint8Array(cover):null;
   const pixels=new Uint8Array(density.length*4);
   for(let i=0;i<density.length;i++){
     const f=Math.min(.85,density[i]/manifest.density.pixelAreaM2);
     const j=i*4;
     if(landcover?.[i]){pixels[j]=179+f*60;pixels[j+1]=206+f*35;pixels[j+2]=159+f*70;}
     else{pixels[j]=230+f*20;pixels[j+1]=225+f*23;pixels[j+2]=210+f*36;}
     pixels[j+3]=255;
   }
   return pixels;
 }
 const {manifest,dem,casaDem,tiles}=await get('surface/index.json.gz');
 signal?.throwIfAborted();
 const north=terrainSampler(dem), south=terrainSampler(casaDem);
 const heightAt=point=>point[1]<33.05?south(point):north(point);
 const group=new T.Group();group.name='real-geographic-city';
 const material=(color)=>new T.MeshStandardMaterial({color,roughness:.92,metalness:0,side:T.DoubleSide});const groundMat=material('#c5b18c'),buildingMat=material('#d5c1a7'),roadMat=material('#656365'),shoulderMat=material('#c4a484'),waterMat=new T.MeshStandardMaterial({color:'#749f9e',roughness:.3,metalness:.2,side:T.DoubleSide});for(const m of [roadMat,shoulderMat,waterMat]){m.polygonOffset=true;m.polygonOffsetFactor=-1;m.polygonOffsetUnits=-2;}
 waterMat.onBeforeCompile=shader=>{shader.uniforms.geoTime={value:0};waterMat.userData.shader=shader;shader.vertexShader='uniform float geoTime;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.y += sin(position.x*450.0+geoTime)*0.00003+cos(position.z*380.0+geoTime*.8)*0.00002;');};waterMat.customProgramCacheKey=()=> 'real-water-v1';
 groundMat.vertexColors=true;groundMat.color.set('#ffffff');
 // In a street view the global mask, municipal bevels and density texture
 // are off screen. Build only the relevant 3DEP cells, using the exact same
 // diagonal as terrainSampler so the kerbs stay level with the ground.
 const localMat=material('#cfaa82'),region=new T.Group(),regionalDetails=new T.Group();
 region.add(regionalDetails);
 let distantRoads;
 group.add(region);
 let patch,anchor,overview,overviewPromise;
 function rebuildGround(target,inTransit){
   if(anchor&&Math.hypot(anchor.x-target.x,anchor.z-target.z)<(inTransit?5:1))return;
   anchor={x:target.x,z:target.z};
   const inset=supply&&target.z>35&&target.z<48;
   const {width,height,extent}=inset?casaDem:dem;
   const [x0,z0]=project([extent.xmin,extent.ymax]),[x1,z1]=project([extent.xmax,extent.ymin]);
   const dx=(x1-x0)/width,dz=(z1-z0)/height;
   const left=x0+(Math.floor((target.x-x0)/dx)+.5)*dx;
   const top=z0+(Math.floor((target.z+(inset?CASA_SHIFT:0)-z0)/dz)+.5)*dz;
   const n=48,positions=[],indices=[];
   for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){
     const x=left+i*dx,z=top+j*dz,k=positions.length/3;
     positions.push(x,heightAt(unproject([x,z])),z);
     if(i<n&&j<n)indices.push(k,k+n*2+1,k+1,k+1,k+n*2+1,k+n*2+2);
   }
   if(patch){patch.geometry.dispose();group.remove(patch);}
   patch=meshFrom([{positions,indices}],localMat);
   if(inset)patch.position.z=-CASA_SHIFT;
   group.add(patch);
 }
 function clip(mesh,channel){overview?.clip(mesh,channel);}
 function loadOverview(){
   if(overview)return Promise.resolve();
   overviewPromise??=Promise.all([
     binary('ground-rgba.bin.gz').catch(()=>null).then(packed=>ground(manifest,packed)),
     get('islands.json.gz'),get('surface/overview.json.gz').catch(()=>[])
   ]).then(([rgba,islands,lines])=>{
     signal?.throwIfAborted();
     const texture=new T.DataTexture(rgba,manifest.density.width,manifest.density.height);
     texture.colorSpace=T.SRGBColorSpace;texture.needsUpdate=true;groundMat.map=texture;
     overview=buildIslands(islands,dem,heightAt,groundMat);
     region.add(overview.terrain);
     const vertices=[];
     for(const line of lines){
       let last;
       for(let i=0;i<line.length;i+=2){
         const x=line[i]*.01,z=line[i+1]*.01;
         const point=[x,heightAt(unproject([x,z]))+.004,z];
         if(last)vertices.push(...last,...point);
         last=point;
       }
     }
     const geometry=new T.BufferGeometry();
     geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
     distantRoads=new T.LineSegments(geometry,new T.LineBasicMaterial({color:'#a89375'}));
     clip(distantRoads);region.add(distantRoads);
     onTile();
   }).finally(()=>{overviewPromise=null;});
   return overviewPromise;
 }
 shadeFacades(buildingMat);
 buildingMat.polygonOffset=true;buildingMat.polygonOffsetFactor=-1;buildingMat.polygonOffsetUnits=-2;
 const landmarkMat=material('#ffffff');landmarkMat.vertexColors=true;
 const shellMat=supply&&material('#dfd6c6');
 const supplyDetails=supply&&(await import('./supply-index.mjs?v=places-5')).supplyLayer(
   supply,group,landmarkMat,(x,z)=>heightAt(unproject([x,z])),onTile);
 const queue=createTileQueue(onTileError);
 let buildingCount=0,recordedHeights=0,estimatedHeights=0;
 let overviewMesh,low=false,detail=false,disposed=false;
 let roads=[],rails,paths,traffic,trafficReady,trafficCancel;
 const cache=new Map();
 // The inexpensive OSM shells travel with the normal building tiles. Only
 // load the architectural detailing and landscaping at campus scale.
 let active='fab21';
 const siteNames=desktop?Object.keys(sites):['fab21'];
 let campus,loadingCampus,showCampus=false;
 function hideCampus(){
   showCampus=false;
   loadingCampus=null;
   if(!campus)return;
   if(patch)patch.material=localMat;
   campus.dispose();campus=null;
 }
 function updateCampus(target,distance){
   let next, gap=Infinity;
   for(const name of siteNames){
     const {center:[x,z],extent:[w,d]}=sites[name];
     const delta=Math.hypot(Math.max(0,Math.abs(target.x-x)-w),Math.max(0,Math.abs(target.z-z)-d));
     if(delta<gap){gap=delta;next=name;}
   }
   if(next!==active){hideCampus();active=next;}
   const {origin}=sites[active];
   const small=active==='essai'||active==='plaza';
   // Middle distance uses the colored tile geometry without the campus
   // module. Leave a little room on exit to avoid rebuilding on wheel jitter.
   const near=small ? .38 : active==='intel' ? 2.05 : 1.68;
   const cutoff=desktop ? near*(showCampus?1.09:1) : 3.5;
   const margin=small?Math.max(.08,distance*.5):Math.max(.24,Math.min(1.12,distance*.66));
   showCampus=distance<cutoff&&gap<margin;
   if(!showCampus){
     if(desktop){hideCampus();return;}
     if(campus){
       campus.group.visible=false;
       if(distance>4.2||gap>Math.max(.5,Math.min(1.45,distance)))hideCampus();
     }
     return;
   }
   function focus(){
     if(desktop&&!small)campus.focus(target,low?0:supply.detailLimit);
   }
   if(campus){campus.group.visible=true;focus();return;}
   if(loadingCampus)return;
   const pending=small?import('./office-sites.mjs?v=places-5').then(m=>m.createOfficeSite)
     :active==='intel'?import('./ocotillo.mjs?v=places-5').then(m=>m.createOcotillo)
     :import('./fab21.mjs?v=places-5').then(m=>m.createFab21);
   loadingCampus=pending;
   pending.then(create=>{
     if(loadingCampus!==pending)return;
     if(disposed||!showCampus){loadingCampus=null;return;}
     campus=create({name:active,origin,low,desktop,material:landmarkMat,onTile,
       ground:(x,z)=>heightAt(unproject([origin[0]+x*.001,origin[1]+z*.001]))*1000});
     group.add(campus.group);
     if(patch)patch.material=campus.terrain;
     for(const entry of cache.values())if(entry.campus&&entry.site===active)campus.add(entry);
     focus();
     onTile();
   }).catch(error=>{
     // The normal building tiles remain usable if the optional chunk fails.
     if(loadingCampus!==pending)return;
     console.warn('Campus detail unavailable',error);
     campus?.dispose();campus=null;
     if(patch)patch.material=localMat;
   });
 }
 let streetRevision=0;
 function streetsNear(target,radius){
   const lines=new Set(),segments=[];
   for(const entry of cache.values())if(entry.group.visible&&entry.roads)
     for(const road of entry.roads)lines.add(road);
   for(const {t:type,z:layer,g} of lines){
     if(Number(layer)>0||['track','steps','cycleway','path'].includes(type))continue;
     let [x,z]=project(g[0]);
     for(let i=1;i<g.length;i++){
       const [u,v]=project(g[i]),l=Math.hypot(u-x,v-z);
       if(l>.006){
         const dx=(u-x)/l,dz=(v-z)/l;
         const t=Math.max(0,Math.min(l,(target.x-x)*dx+(target.z-z)*dz));
         const dist=Math.hypot(x+t*dx-target.x,z+t*dz-target.z);
         if(dist<radius){
           const start=Math.max(0,t-radius),end=Math.min(l,t+radius);
           segments.push({type,dx,dz,dist,length:(end-start)*1000,
             x:(x+dx*start-target.x)*1000,z:(z+dz*start-target.z)*1000});
         }
       }
       x=u;z=v;
     }
   }
   return segments.sort((a,b)=>a.dist-b.dist).slice(0,180);
 }

 let layers=[],nearby=[];
 function job(file,install){
   return {file,async run(requestSignal){
     const data=await get(file,requestSignal);
     requestSignal.throwIfAborted();
     await install(data,requestSignal);
     onTile();
   }};
 }
 function addMesh(mesh,channel='r'){
   clip(mesh,channel);regionalDetails.add(mesh);
 }
 // Break the largest overlay into short batches. Keep the original geometry
 // and ordering, and only attach the two finished meshes together.
 async function addRoads(lines,requestSignal){
   const list=lines.roads.filter(r=>r.g.length>1&&r.tunnel!=='T'&&Number(r.z)>=0);
   const edges=[],pavement=[];
   let start=performance.now();
   for(const r of list){
     edges.push(lineRibbon(r,roadWidth(r.t)+.002,heightAt,.000025));
     pavement.push(lineRibbon(r,roadWidth(r.t),heightAt,.000075));
     if(performance.now()-start>12){
       if(globalThis.scheduler?.yield)await scheduler.yield();
       else await new Promise(resolve=>setTimeout(resolve,0));
       requestSignal.throwIfAborted();
       start=performance.now();
     }
   }
   const shoulder=meshFrom(edges,shoulderMat);
   const surface=meshFrom(pavement,roadMat);
   roads=list;streetRevision++;
   addMesh(shoulder);addMesh(surface);
   rails=lines.rails;
   if(paths)trafficReady();
 }
 let localCasaRoads;
 const casaRoadJob=job('casa-roads.json.gz',addCasaRoads);
 function addCasaRoads(data){
   const widths={S1100:.028,S1200:.019,S1400:.009,S1630:.012};
   const streets=data.lines.filter(([,g])=>g.length>1).map(([type,g])=>lineRibbon({g},widths[type],heightAt,.002));
   const southernRoads=meshFrom(streets,roadMat.clone());
   southernRoads.position.z=-CASA_SHIFT;
   addMesh(southernRoads,'g');
   if(supply){
     localCasaRoads=new T.Mesh(southernRoads.geometry,roadMat);
     localCasaRoads.position.z=-CASA_SHIFT-.0019;
     localCasaRoads.visible=false;group.add(localCasaRoads);
   }
 }
 // The two shallow basins south of the solar lot appear dry in the
 // reference aerial. Keep their mapped outlines on the terrain.
 const basinMat=material('#917d52');
 Object.assign(basinMat,{transparent:true,opacity:.3,depthWrite:false,side:T.FrontSide});
 function addWater(areas,parent){
   const parts=[],basins=[];
   for(const f of areas.water){
     // The 2026 county aerial shows paving in Camelwest's former pools.
     if(desktop&&(f.i==='469290920'||f.i==='470473706'))continue;
     if(parent?.isGroup&&(f.i==='1427334694'||f.i==='1427334695')){
       const g=footprintGeometry({...f,h:.01},heightAt);
       for(let i=0;i<g.positions.length;i+=3)
         g.positions[i+1]=heightAt(unproject([g.positions[i],g.positions[i+2]]))+.00018;
       basins.push(g);
       continue;
     }
     const points=f.p.flat(),flatY=points.reduce((sum,p)=>sum+heightAt(p),0)/points.length+.0015;
     parts.push(footprintGeometry({...f,h:.01},()=>flatY));
   }
   if(basins.length)parent.add(meshFrom(basins,basinMat));
   if(parts.length){
     const water=meshFrom(parts,waterMat);
     if(parent?.isGroup)parent.add(water);else addMesh(water);
   }
 }
 function addOverview(features){
   if(!features.length)return;
   const material=buildingMat.clone();
   material.polygonOffset=false;
   overviewMesh=meshFrom(features.map(f=>footprintGeometry(f,heightAt)),material);
   overviewMesh.name='real-building-overview';
   overviewMesh.visible=!low&&lastRadius>1;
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
     casaRoadJob
   ];
   queue.setVisible([...nearby,...layers]);
   return traffic;
 }
 // Separate pale pedestrian paths from the asphalt parking aisles on
 // the two southern campus tiles. Keep the same two batched road meshes.
 const pavingMat=roadMat.clone();
 pavingMat.color.set('#ffffff');pavingMat.vertexColors=true;
 const paving={footway:new T.Color('#d6d0c3'),service:new T.Color('#666468'),
   kerb:new T.Color('#a9a396'),edge:new T.Color('#68676a')};
 function campusRoads(lines,shoulder){
   const parts=[],colors=[];
   for(const r of lines){
     const walk=r.t==='footway'||r.t==='pedestrian';
     const width=roadWidth(r.t)+(shoulder?(walk?.0006:.0015):0);
     const part=lineRibbon(r,width,heightAt,shoulder?.000025:.000075);
     parts.push(part);
     const tint=shoulder?(walk?paving.kerb:paving.edge):(walk?paving.footway:paving.service);
     for(let i=0;i<part.positions.length;i+=3)colors.push(tint.r,tint.g,tint.b);
   }
   const mesh=meshFrom(parts,pavingMat);
   mesh.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   return mesh;
 }
 function createTile(tile){
   const entry={group:new T.Group(),count:0,recorded:0,estimated:0,jobs:[]};
   cache.set(tile.id,entry);
   group.add(entry.group);
   if(tile.file)entry.jobs.push(job(tile.file,features=>{
     const landmarks=[],shells=[];
     const parts=[];
     let recorded=0;
     if(desktop&&tile.id==='-5596_1665')features=[...features,northRoof()];
     for(const f of features){
       const office=desktop?officeRole(f.i):undefined;
       const kind=desktop?office||intelRole(f):undefined;
       if(kind==='skip')continue;
       const role=kind||campusRole(f.i);
       const spec=supply?.byBuilding.get(f.i);
       if(supply&&!role&&!spec&&f.t==='carport'){
         shells.push(parkingCanopy(f,heightAt));
         continue;
       }
       const height=spec?.heights?.[spec.buildings.indexOf(f.i)]??spec?.height;
       const adjusted=spec&&!f.h&&!f.l?{...f,h:height}:landmarkHeight(f);
       const g=footprintGeometry(role?{...f,h:campusHeight(f,role)}:adjusted,heightAt);
       if(spec&&g.positions.length){
         // Stepped models replace the whole extrusion while in range.
         const shell=spec.load?meshFrom([g],shellMat):null;
         if(shell){shell.castShadow=true;entry.group.add(shell);}
         else shells.push(g);
         supplyDetails.register(entry,f,g,shell);
         if(f.h)recorded++;
         continue;
       }
       if(g.positions.length&&(role||landmarkKind(f.i))){
         if(role)entry.site=office||(kind?'intel':'fab21');
         if(role)(entry.campus??=[]).push({feature:f,role,top:g.top*1000,height:g.height});
         landmarks.push({feature:f,geometry:g,role});
         if(f.h)recorded++;
         continue;
       }
       if(!g.positions.length)continue;
       parts.push(g);if(g.heightMode==='recorded'&&f.h)recorded++;
     }
     if(landmarks.length){
       const exterior=landmarkMesh(landmarks,landmarkMat,desktop);
       entry.group.add(exterior);
       if(entry.campus&&entry.site===active)campus?.add(entry);
       if(exterior.name==='landmark-pbc'){entry.pbc=exterior;exterior.visible=!detail;}
     }
     // Plain shells avoid drawing the city-wide window shader through
     // the detailed facade as the camera approaches a supply site.
     if(shells.length){
       const shell=meshFrom(shells,shellMat);
       shell.castShadow=true;entry.group.add(shell);
     }
     if(!parts.length&&!landmarks.length&&!entry.supply)return;
     if(parts.length){
       const mesh=facadeMesh(parts,buildingMat);
       mesh.name='osm-buildings-'+tile.id;mesh.castShadow=true;
       entry.group.add(mesh);
     }
     entry.count=parts.length+landmarks.length+(entry.supply?.length??0);entry.recorded=recorded;entry.estimated=entry.count-recorded;
     buildingCount+=entry.count;recordedHeights+=entry.recorded;estimatedHeights+=entry.estimated;
     onProgress(buildingCount,manifest.counts.buildings);
   }));
   if(tile.roadFile||tile.sceneFile)entry.jobs.push(job(tile.roadFile||tile.sceneFile,data=>{
     if(tile.sceneFile)addWater(data,entry.group);
     const features=tile.sceneFile?data.roads:data;
     const visibleRoads=features.filter(r=>r.g.length>1&&r.tunnel!=='T'&&Number(r.z)>=0);
     if(!visibleRoads.length)return;
     // The service line in this OSM snapshot cuts into the newer Alameda
     // hall. Carry both the road ribbon and local traffic around its east side.
     if(supply&&tile.id==='-5605_1685'){
       const drive=visibleRoads.find(r=>r.i==='1286988380');
       if(drive?.g.length===4){
         const [start,a,c,end]=drive.g;
         const [east]=project(a),[,z]=project(c);
         drive.g=[start,a,unproject([east,z]),unproject([east,z+.033]),end];
       }
     }
     entry.roads=visibleRoads;streetRevision++;
     if(tile.id==='-5609_1688'||tile.id==='-5608_1688'){
       entry.group.add(campusRoads(visibleRoads,true),campusRoads(visibleRoads,false));
       return;
     }
     const shoulder=meshFrom(visibleRoads.map(r=>lineRibbon(r,roadWidth(r.t)+.0015,heightAt,.000025)),shoulderMat);
     const surface=meshFrom(visibleRoads.map(r=>lineRibbon(r,roadWidth(r.t),heightAt,.000075)),roadMat);
     entry.group.add(shoulder,surface);
   }));
   return entry;
 }
 // Project the index once. Keep features attached only while in range.
 const bounds=[...manifest.tiles,...tiles].map(tile=>{
   const [west,south,east,north]=tile.bbox;
   const [left,top]=project([west,north]),[right,bottom]=project([east,south]);
   return {tile,left,right,top,bottom};
 });
 let lastX,lastZ,lastRadius=0,lastRegional;
 function updateView(target,distance,detailedFifth=false,inTransit=false,selectedId){
   const inset=supply&&target.z>35&&target.z<48&&distance<3.5;
   const regional=!!overview&&!inset&&(distance>=3.5||target.z>27);
   if(localCasaRoads)localCasaRoads.visible=!!inset;
   region.visible=regional;
   regionalDetails.visible=distance<=40;
   if(distantRoads)distantRoads.visible=distance>40||!roads.length;
   if(!regional)rebuildGround(target,inTransit);
   if(patch)patch.visible=!regional;
   if(inTransit||disposed)return;
   updateCampus(target,distance);
   supplyDetails?.update(target,distance,low,selectedId,showCampus);
   if(patch)patch.material=showCampus&&campus?campus.terrain:localMat;
   if(overviewMesh)overviewMesh.visible=!low&&distance>3&&distance<65;
   if(detail!==detailedFifth){
     detail=detailedFifth;
     for(const item of cache.values())if(item.pbc)item.pbc.visible=!detail;
   }
   const radius=distance<12?Math.max(.64,Math.min(low?1.65:2.7,distance*.76)):0;
   if(lastRegional===regional&&Math.abs(radius-lastRadius)<.03&&Boolean(radius)===Boolean(lastRadius)&&(!radius||Math.hypot(lastX-target.x,lastZ-target.z)<.06))return;
   lastRegional=regional;streetRevision++;
   lastX=target.x;lastZ=target.z;lastRadius=radius;
   const desired=new Set(),candidates=[];
   if(radius)for(const {tile,left,right,top,bottom} of bounds){
     const dx=Math.max(left-target.x,0,target.x-right),dz=Math.max(top-target.z,0,target.z-bottom);
     const d=Math.hypot(dx,dz);
     if(tile.sceneFile&&regional)continue;
     if(d<(tile.sceneFile?radius*2:radius)){desired.add(tile.id);candidates.push({tile,d});}
   }
   for(const [id,entry] of cache){
     entry.group.visible=desired.has(id);
     if(entry.campus)campus?.setVisible(entry,entry.group.visible);
   }
   nearby=candidates.sort((a,b)=>a.d-b.d).flatMap(({tile})=>(cache.get(tile.id)||createTile(tile)).jobs);
   if(inset&&!layers.includes(casaRoadJob))nearby.push(casaRoadJob);
   queue.setVisible([...nearby,...layers]);
   if(cache.size>(low?12:24))for(const [id,entry] of cache){
     if(cache.size<=(low?10:18))break;
     if(desired.has(id))continue;
     supplyDetails?.release(entry);
     if(entry.campus)campus?.remove(entry);
     entry.group.traverse(o=>o.geometry?.dispose());
     group.remove(entry.group);cache.delete(id);
     buildingCount-=entry.count;recordedHeights-=entry.recorded;estimatedHeights-=entry.estimated;
   }
 }
 function dispose(){
   if(disposed)return;
   disposed=true;queue.dispose();shellMat?.dispose();supplyDetails?.dispose();campus?.dispose();overview?.mask.dispose();
   trafficCancel?.(new DOMException('Scene disposed','AbortError'));
   signal?.removeEventListener('abort',dispose);
 }
 signal?.addEventListener('abort',dispose,{once:true});
 return {group,get terrain(){return overview?.terrain||patch;},get regional(){return region.visible;},clip,manifest,loadOverview,loadTraffic,retryTiles:queue.retry,
   hideCampus(){hideCampus();supplyDetails?.clear();},get atSupply(){return supplyDetails?.visible;},
   get atCampus(){return showCampus;},
   cameraFloor:(x,z)=>Math.max(showCampus&&campus?campus.cameraFloor(x,z):-Infinity,
     supplyDetails?.cameraFloor(x,z)??-Infinity),
   streetsNear,get streetRevision(){return streetRevision;},
   get hasDowntown(){return !!cache.get('-5604_1672')?.pbc;},
   get roads(){return roads;},get paths(){return paths;},get rails(){return rails;},
   setLow(v){if(desktop&&v!==low)hideCampus();low=v;if(overviewMesh)overviewMesh.visible=!v;},
   heightAt,updateView,dispose,get buildingCount(){return buildingCount;},
   get heightStats(){return {recordedHeights,estimatedHeights};},
   heightAtWorld:(x,z)=>heightAt(unproject([x,z])),waterMat};
}
