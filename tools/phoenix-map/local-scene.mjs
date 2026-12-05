import {buildMunicipalBoundaries} from './municipal-boundaries.mjs';
import * as THREE from './vendor/three.module.js';
import {OrbitControls} from './vendor/addons/controls/OrbitControls.js';
import {buildRealCity} from './real-city.mjs';
import {project,clusterMarkers} from './city-model.mjs';
import {CITIES,MOUNTAINS,AIRPORT} from './city-data.mjs';
import {COLORS} from './model.mjs';
import {createCityCamera,createFlight,sampleFlight,MODEL_VIEW} from './camera-motion.mjs';
import {buildDesert,DESERT_HAZE} from './desert-art.mjs';
import {buildRealTraffic} from './real-traffic.mjs';
const MODEL_NOTE='道路、鐵路、水域與建築輪廓取自 OpenStreetMap；地形取自 USGS 3DEP。建築高度依可用標籤或估算，不含實景外牆貼圖。';



export class PhoenixScene {
  constructor(container,{onPick,onInteract,onStatus}){
    this.container=container;this.onPick=onPick;this.onInteract=onInteract;this.onStatus=onStatus;
    this.records=[];this.selectedId=null;this.destroyed=false;this.mode='3d';this.cleanup=[];
    this.lowQuality=matchMedia('(max-width:640px)').matches;this.reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
    this.width=1;this.height=1;this.needsRender=true;this.markers=new Map();this.labels=[];this.frameId=null;
    this.tmp=new THREE.Vector3();
  }
  async init(){
    if(this.destroyed)return;
    const scene=this.world=new THREE.Scene();scene.background=new THREE.Color(DESERT_HAZE);scene.fog=new THREE.Fog(DESERT_HAZE,150,340);
    const renderer=this.renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
    renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.02;
    renderer.shadowMap.enabled=!this.lowQuality;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate=false;
    renderer.domElement.setAttribute('aria-label','以真實地理資料建立的鳳凰城三維模型');renderer.domElement.setAttribute('role','img');
    this.container.append(renderer.domElement);
    const camera=this.camera=createCityCamera();camera.position.set(20,27,33);
    const controls=this.controls=new OrbitControls(camera,renderer.domElement);
    controls.enableDamping=!this.reduced;controls.dampingFactor=.07;controls.minDistance=.18;controls.maxDistance=160;
    controls.minPolarAngle=MODEL_VIEW.minPolar;controls.maxPolarAngle=MODEL_VIEW.maxPolar;controls.target.set(6,0,-4);controls.screenSpacePanning=false;
    controls.mouseButtons={LEFT:THREE.MOUSE.ROTATE,MIDDLE:THREE.MOUSE.DOLLY,RIGHT:THREE.MOUSE.PAN};
    this.shadowLight=new THREE.DirectionalLight('#fff0d1',3.6);this.shadowLight.position.set(-24,48,21);this.shadowLight.castShadow=true;
    this.shadowLight.shadow.mapSize.set(2048,2048);Object.assign(this.shadowLight.shadow.camera,{left:-48,right:48,top:48,bottom:-48,near:1,far:150});
    this.shadowLight.shadow.bias=-.00003;this.shadowLight.shadow.normalBias=.0003;scene.add(this.shadowLight,this.shadowLight.target);
    scene.add(new THREE.HemisphereLight('#e5f0ea','#ad8764',2.1));
    const fill=new THREE.DirectionalLight('#c2dedb',1.2);fill.position.set(24,15,-30);scene.add(fill);
    this.geoAbort=new AbortController();
    const city=await buildRealCity({signal:this.geoAbort.signal,onTile:()=>{if(this.destroyed)return;this.needsRender=true;this.renderer.shadowMap.needsUpdate=true;}});if(this.destroyed){city.dispose();return;}this.realCity=city;scene.add(city.group);this.buildingCount=city.manifest.counts.buildings;
    void buildMunicipalBoundaries(city, this.geoAbort.signal).then(boundaries => {
      if (this.destroyed) {
        boundaries.geometry.dispose();
        boundaries.material.map.dispose();
        boundaries.material.dispose();
        return;
      }
      scene.add(boundaries);
      this.needsRender = true;
    }).catch(error => {
      if (error.name !== 'AbortError') console.warn('無法顯示市界', error);
    });
    this.infrastructure=buildRealTraffic(city);scene.add(this.infrastructure.group);this.infrastructure.setPaused(this.reduced);
    scene.add(buildDesert());
    const ringGeo=new THREE.RingGeometry(.13,.18,48);ringGeo.rotateX(-Math.PI/2);
    this.selectionRing=new THREE.Mesh(ringGeo,new THREE.MeshBasicMaterial({color:'#bc6d31',transparent:true,opacity:.95,depthTest:false}));this.selectionRing.renderOrder=9;this.selectionRing.visible=false;scene.add(this.selectionRing);
    this.markerLayer=document.createElement('div');this.markerLayer.className='site-markers';this.container.append(this.markerLayer);
    this.cityLayer=document.createElement('div');this.cityLayer.className='city-labels';this.container.append(this.cityLayer);
    for(const city of CITIES){
      const b=document.createElement('button');b.className='city-label';const name=city.id==='phoenix'?'鳳凰城':city.name;b.textContent=name;b.setAttribute('aria-label',`前往${name}`);
      const small=document.createElement('small');small.textContent=city.id==='phoenix'?'PHOENIX':city.en;b.append(small);
      b.addEventListener('click',()=>{this.interrupt();this.flyToPosition(city.position,city.id==='phoenix'?8:12);});
      this.cityLayer.append(b);this.labels.push({element:b,position:project(city.position),height:.025});
    }
    for(const land of [...MOUNTAINS,AIRPORT]){
      const e=document.createElement('span');e.className='terrain-label';e.textContent=land.name;this.cityLayer.append(e);
      this.labels.push({element:e,position:project(land.position),height:.035});
    }
    const change=()=>{this.needsRender=true;};controls.addEventListener('change',change);this.cleanup.push(()=>controls.removeEventListener('change',change));
    const start=()=>this.interrupt();controls.addEventListener('start',start);this.cleanup.push(()=>controls.removeEventListener('start',start));
    const context=e=>e.preventDefault();renderer.domElement.addEventListener('contextmenu',context);this.cleanup.push(()=>renderer.domElement.removeEventListener('contextmenu',context));
    // OrbitControls damps rotation, but applies wheel zoom immediately. Route
    // wheel input through the same continuous camera flight as the zoom buttons.
    const wheel=e=>{if(e.ctrlKey||!e.deltaY)return;e.preventDefault();e.stopImmediatePropagation();this.closeCluster();this.onInteract();const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?this.height:1);this.zoomBy(Math.exp(THREE.MathUtils.clamp(delta,-150,150)*.0016));};
    renderer.domElement.addEventListener('wheel',wheel,{passive:false,capture:true});this.cleanup.push(()=>renderer.domElement.removeEventListener('wheel',wheel,true));
    const keyboard=e=>{
      if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','_'].includes(e.key)||e.target!==this.container)return;
      e.preventDefault();this.interrupt();const distance=camera.position.distanceTo(controls.target),step=distance*.035;
      if(['+','=','-','_'].includes(e.key))this.zoom(e.key==='+'||e.key==='='?1:-1);
      else {const shift=new THREE.Vector3(e.key==='ArrowLeft'?-step:e.key==='ArrowRight'?step:0,0,e.key==='ArrowUp'?-step:e.key==='ArrowDown'?step:0);camera.position.add(shift);controls.target.add(shift);this.needsRender=true;}
    };
    this.container.addEventListener('keydown',keyboard);this.cleanup.push(()=>this.container.removeEventListener('keydown',keyboard));
    this.resizeObserver=new ResizeObserver(()=>this.resize());this.resizeObserver.observe(this.container);
    const explorerPanel=document.getElementById('explorer-panel');
    if(explorerPanel){this.panelObserver=new ResizeObserver(()=>this.resize());this.panelObserver.observe(explorerPanel);}
    const lost=e=>{e.preventDefault();this.onStatus({fatal:true,message:'顯示裝置暫時中斷；據點清單仍可使用，請重新載入模型。'});};
    renderer.domElement.addEventListener('webglcontextlost',lost);this.cleanup.push(()=>renderer.domElement.removeEventListener('webglcontextlost',lost));
    const visibility=()=>{this.interrupt(false);if(!document.hidden)this.needsRender=true;};document.addEventListener('visibilitychange',visibility);this.cleanup.push(()=>document.removeEventListener('visibilitychange',visibility));
    this.resize();this.setQuality(this.lowQuality);this.setRecords(this.records);this.select(this.selectedId);
    this.onStatus({ready:true,mode:'3d',surface:'自建 3D 城市 · 無需金鑰',message:'拖曳旋轉城市、滾輪靠近；點選據點探索。道路與建築輪廓使用開放地理資料；建築高度含估算。'});
    this.animate(performance.now());
  }
  interrupt(notify=true){if(this.destroyed)return;this.closeCluster();this.cancelFlight();if(notify)this.onInteract();}
  resize(){
    if(this.destroyed||!this.renderer)return;const r=this.container.getBoundingClientRect();this.width=Math.max(1,r.width);this.height=Math.max(1,r.height);
    this.camera.aspect=this.width/this.height;
    const panel=document.getElementById('explorer-panel');
    if(this.width>760&&panel&&!panel.hidden)this.camera.setViewOffset(this.width,this.height,panel.getBoundingClientRect().width*.5,0,this.width,this.height);
    else this.camera.clearViewOffset();
    this.camera.updateProjectionMatrix();this.renderer.setSize(this.width,this.height,false);this.needsRender=true;
  }
  setRecords(records){
    this.records=records;this.closeCluster();if(this.destroyed||!this.markerLayer)return;
    for(const b of this.markers.values())b.remove();this.markers.clear();this.needsRender=true;
  }
  select(id){
    this.selectedId=id;if(this.destroyed||!this.selectionRing)return;
    const record=this.records.find(r=>r.id===id),p=record?.position&&project(record.position);
    this.selectionRing.visible=Boolean(p);if(p)this.selectionRing.position.set(p[0],(this.realCity?.heightAtWorld(p[0],p[1])||0)+.005,p[1]);this.needsRender=true;
  }
  screenPoint(x,z,height=.15){
    this.tmp.set(x,height+(this.realCity?.heightAtWorld(x,z)||0),z).applyMatrix4(this.camera.matrixWorldInverse);
    if(this.tmp.z>=-.025)return null;this.tmp.applyMatrix4(this.camera.projectionMatrix);
    if(this.tmp.z>1||this.tmp.z< -1)return null;
    return {x:(this.tmp.x*.5+.5)*this.width,y:(-.5*this.tmp.y+.5)*this.height};
  }
  updateLabels(){
    const labelBoxes = [];
    for (const label of this.labels) {
      const p = this.screenPoint(...label.position, label.height);
      const show = p && p.x > 35 && p.x < this.width - 80 && p.y > 38 && p.y < this.height - 85;
      label.element.hidden = !show;
      if (!show) continue;
      label.element.style.transform = `translate(${p.x}px,${p.y}px) translate(-50%,-50%)`;
      const width = label.element.offsetWidth, height = label.element.offsetHeight;
      labelBoxes.push({ left:p.x-width/2, right:p.x+width/2, top:p.y-height/2, bottom:p.y+height/2 });
    }
    labelBoxes.sort((a, b) => b.top - a.top);
    const projected=[];
    for(const r of this.records){const p=r.position&&project(r.position);if(!p)continue;const screen=this.screenPoint(...p,.035);if(screen)projected.push({...screen,id:r.id});}
    const groups=clusterMarkers(projected,this.width,this.height,this.selectedId),seen=new Set();
    for(const group of groups){
      const key=group.ids.join('|');seen.add(key);let b=this.markers.get(key);
      if(!b){b=document.createElement('button');b.className='site-pin';b.dataset.ids=key;
        if(group.ids.length===1){const row=this.records.find(r=>r.id===group.ids[0]);b.style.setProperty('--pin',COLORS[row.layer]);b.setAttribute('aria-label',`地圖據點：${row.name}`);const text=document.createElement('span');text.textContent=row.name;b.append(text);b.title=row.name;}
        else {b.classList.add('cluster');b.textContent=String(group.ids.length);b.setAttribute('aria-label',`放大這 ${group.ids.length} 個據點`);}
        b.addEventListener('click',()=>{this.interrupt();if(group.ids.length===1)this.onPick(group.ids[0]);else this.showCluster(b.markerGroup);});
        this.markerLayer.append(b);this.markers.set(key,b);
      }
      const radius = group.ids.length === 1 ? 15 : 17;
      const clearance = radius + 4;
      let y = group.y;
      for (const box of labelBoxes) {
        if (group.x + clearance > box.left && group.x - clearance < box.right &&
            y + clearance > box.top && y - clearance < box.bottom) {
          y = box.top - clearance;
        }
      }
      b.markerGroup = { ...group, y };
      b.classList.toggle('selected',group.ids.includes(this.selectedId));b.style.transform=`translate(${group.x}px,${y}px) translate(-50%,-50%)`;
    }
    for(const [key,b] of this.markers)if(!seen.has(key)){b.remove();this.markers.delete(key);}
  }
  closeCluster(){this.clusterMenu?.remove();this.clusterMenu=null;}
  showCluster(group){
    this.closeCluster();if(this.destroyed)return;
    const menu=document.createElement('section');menu.className='cluster-menu';menu.setAttribute('aria-label','此區域的據點');
    menu.style.left=`${Math.max(10,Math.min(this.width-280,group.x))}px`;menu.style.top=`${Math.max(10,Math.min(this.height-230,group.y))}px`;
    const close=document.createElement('button');close.textContent='關閉 ×';close.className='cluster-close';close.addEventListener('click',()=>this.closeCluster());menu.append(close);
    for(const id of group.ids){const row=this.records.find(r=>r.id===id);if(!row)continue;const b=document.createElement('button');b.textContent=row.name;b.addEventListener('click',()=>{this.interrupt();this.onPick(id);});menu.append(b);}
    const zoom=document.createElement('button');zoom.textContent='放大此區域 ↗';zoom.addEventListener('click',()=>{this.closeCluster();this.focusCluster(group.ids);});menu.append(zoom);
    this.container.append(menu);this.clusterMenu=menu;close.focus();
  }
  focusCluster(ids){
    const positions=this.records.filter(r=>ids.includes(r.id)).map(r=>project(r.position)).filter(Boolean);if(!positions.length)return;
    const target=new THREE.Vector3(positions.reduce((s,p)=>s+p[0],0)/positions.length,0,positions.reduce((s,p)=>s+p[1],0)/positions.length);
    const spread=Math.max(...positions.map(p=>Math.hypot(p[0]-target.x,p[1]-target.z)),.4);
    this.moveTo(target,Math.max(1.5,Math.min(this.camera.position.distanceTo(this.controls.target)*.55,spread*4+1)));
  }
  moveTo(target,distance,{heading=null,top=this.mode==='2d',duration=1300,preservePitch=false}={}){
    if(this.destroyed||!this.camera)return;
    const offset=this.camera.position.clone().sub(this.controls.target);
    if(top)offset.set(.0001,1,.0001);
    else {const s=new THREE.Spherical().setFromVector3(offset);s.theta=heading??s.theta;s.phi=preservePitch?THREE.MathUtils.clamp(s.phi,MODEL_VIEW.minPolar,MODEL_VIEW.maxPolar):Math.PI*50/180;s.radius=1;offset.setFromSpherical(s);}
    offset.normalize().multiplyScalar(distance);
    this.flyToView({position:target.clone().add(offset),target},duration);
  }
  getView(){
    if(this.destroyed||!this.camera)return null;
    return {position:this.camera.position.clone(),target:this.controls.target.clone()};
  }
  flyToView(view,duration=1300){
    if(!view||this.destroyed||!this.camera)return;
    this.zooming=false;
    // Flush pending control inertia through its public API, then restore the
    // current pose so a click mid-drag cannot kick the beginning of a flight.
    const position=this.camera.position.clone(),previousTarget=this.controls.target.clone(),damping=this.controls.enableDamping;
    this.controls.enableDamping=false;this.controls.update();this.camera.position.copy(position);this.controls.target.copy(previousTarget);this.controls.update();this.controls.enableDamping=damping;
    this.transition=createFlight(position,previousTarget,view.position,view.target,performance.now(),this.reduced?0:duration);this.needsRender=true;
  }
  flyToPosition(position,distance=5){const p=project(position);if(p)this.moveTo(new THREE.Vector3(p[0],(this.realCity?.heightAtWorld(p[0],p[1])||0)+.03,p[1]),distance);}
  flyTo(row){if(row.position)this.flyToPosition(row.position,4.5);}
  home(){if(!this.destroyed&&this.camera)this.moveTo(new THREE.Vector3(5,0,-7),this.width<640?105:85,{heading:.2});}
  setMode(mode){
    if(this.destroyed||!this.camera)return false;this.closeCluster();this.cancelFlight();this.mode=mode==='2d'?'2d':'3d';this.controls.enableRotate=this.mode==='3d';
    this.controls.minPolarAngle=this.mode==='2d'?.0001:MODEL_VIEW.minPolar;
    const distance=this.camera.position.distanceTo(this.controls.target);this.moveTo(this.controls.target.clone(),distance,{top:this.mode==='2d'});
    this.onStatus({mode:this.mode,surface:this.mode==='2d'?'自建城市 · 俯視模式':'自建 3D 城市 · 無需金鑰',message:this.mode==='2d'?'俯視模式；城市、道路與建築均為本機模型。':'拖曳旋轉城市、滾輪靠近；城市外觀為人工／程序化示意。'});return true;
  }
  zoom(direction){
    this.zoomBy(direction>0?.8:1.25);
  }
  zoomBy(factor){
    if(this.destroyed||!this.camera)return;const distance=this.zooming&&this.transition?this.transition.to.radius:this.camera.position.distanceTo(this.controls.target);
    this.moveTo(this.controls.target.clone(),THREE.MathUtils.clamp(distance*factor,.18,160),{duration:320,preservePitch:true});this.zooming=true;
  }
  rotate(){if(this.destroyed||!this.camera||this.mode==='2d')return;const t=this.controls.target.clone(),d=this.camera.position.distanceTo(t),offset=this.camera.position.clone().sub(t);this.moveTo(t,d,{heading:Math.atan2(offset.x,offset.z)+Math.PI/5,preservePitch:true});}
  tilt(){if(this.destroyed||!this.camera)return;this.setMode(this.mode==='3d'?'2d':'3d');}
  setQuality(low){
    this.infrastructure?.setLow(low);this.realCity?.setLow(low);
    this.lowQuality=low;if(this.destroyed||!this.renderer)return;this.renderer.setPixelRatio(Math.min(devicePixelRatio,low?1:1.7));this.renderer.shadowMap.enabled=!low;this.renderer.shadowMap.needsUpdate=!low;this.resize();
  }
  cancelFlight(){this.transition=null;this.zooming=false;}
  animate(now){
    if(this.destroyed)return;this.frameId=requestAnimationFrame(t=>this.animate(t));if(document.hidden)return;
    const elapsed=this.lastFrame===undefined?1/60:Math.min(.05,(now-this.lastFrame)/1000);this.lastFrame=now;
    this.controls.dampingFactor=1-Math.pow(1-.07,elapsed*60);
    let moving=false;
    if(this.transition){const pose=sampleFlight(this.transition,now);this.camera.position.copy(pose.position);this.controls.target.copy(pose.target);this.camera.lookAt(pose.target);if(pose.done)this.cancelFlight();moving=true;}
    const changed=moving?false:this.controls.update();
    const viewDistance=this.camera.position.distanceTo(this.controls.target),near=Math.min(.3,Math.max(.002,viewDistance/100));if(Math.abs(this.camera.near-near)>near*.05){this.camera.near=near;this.camera.updateProjectionMatrix();this.needsRender=true;}if(this.shadowLight&&!this.lowQuality){const radius=THREE.MathUtils.clamp(viewDistance*.8,1.2,48),focus=this.controls.target;if(!this.shadowFocus||this.shadowFocus.distanceTo(focus)>radius*.15||Math.abs(radius-(this.shadowRadius||0))>radius*.15){this.shadowFocus=focus.clone();this.shadowRadius=radius;this.shadowLight.position.set(focus.x-24,focus.y+48,focus.z+21);this.shadowLight.target.position.copy(focus);Object.assign(this.shadowLight.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius});this.shadowLight.shadow.camera.updateProjectionMatrix();this.renderer.shadowMap.needsUpdate=true;}}this.realCity?.updateView(this.controls.target,viewDistance);this.infrastructure?.updateView(this.controls.target,viewDistance);
    const trafficMoving=this.infrastructure?.update(elapsed);
    if(this.followRail&&!this.transition&&this.infrastructure?.railFocus){const next=this.infrastructure.railFocus.clone();next.y+=.03;const shift=next.clone().sub(this.controls.target);this.controls.target.copy(next);this.camera.position.add(shift);this.camera.lookAt(next);}
    if(this.needsRender||changed||moving||trafficMoving){this.camera.updateMatrixWorld();this.renderer.render(this.world,this.camera);this.updateLabels();this.needsRender=false;}
  }
  destroy(){
    if(this.destroyed)return;this.destroyed=true;this.geoAbort?.abort();this.realCity?.dispose();this.closeCluster();this.cancelFlight();if(this.frameId!==null)cancelAnimationFrame(this.frameId);
    this.resizeObserver?.disconnect();this.panelObserver?.disconnect();for(const remove of this.cleanup.splice(0))remove();this.controls?.dispose();
    const geometries=new Set(),materials=new Set(),textures=new Set(),instances=new Set(),shadows=new Set();
    this.world?.traverse(o=>{if(o.isInstancedMesh)instances.add(o);if(o.isLight&&o.shadow)shadows.add(o.shadow);if(o.geometry)geometries.add(o.geometry);for(const mat of (Array.isArray(o.material)?o.material:[o.material]).filter(Boolean)){materials.add(mat);for(const value of Object.values(mat))if(value?.isTexture)textures.add(value);}});
    instances.forEach(m=>m.dispose());shadows.forEach(s=>s.dispose());textures.forEach(t=>t.dispose());materials.forEach(m=>m.dispose());geometries.forEach(g=>g.dispose());this.renderer?.dispose();
    this.renderer?.domElement.remove();this.markerLayer?.remove();this.cityLayer?.remove();this.markers.clear();
  }
}
export {MODEL_NOTE};
