import {t,local} from './language.mjs?v=explorer-1';
import * as THREE from './vendor/three.module.js';
import {OrbitControls} from './vendor/addons/controls/OrbitControls.js';
import {buildRealCity} from './real-city.mjs?v=az-local-1';
import {project,placePins,displayZ,CASA_SHIFT} from './city-model.mjs?v=islands-5';
import {CITIES,MOUNTAINS,AIRPORT} from './city-data.mjs';
import {COLORS,hasPin} from './model.mjs?v=explorer-1';
import {coLocated} from './catalog.mjs?v=az-local-1';
import {locationLabel} from './view-utils.mjs?v=locations-1';
const casaGrande={id:'casa-grande',name:'卡薩格蘭德',en:'CASA GRANDE',position:[-111.75,32.885]};
const cities=[...CITIES,casaGrande];
import {createCityCamera,createFlight,sampleFlight,MODEL_VIEW} from './camera-motion.mjs';
const DESERT_HAZE='#adc9c7';
const cityFor=row=>cities.find(c=>c.id===row.city?.toLowerCase().replaceAll(' ','-'));
const shiftNote=()=>local('北移示意','Shifted north','北へ移動表示');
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
    const camera=this.camera=createCityCamera();camera.position.set(26,107,125);
    const controls=this.controls=new OrbitControls(camera,renderer.domElement);
    controls.enableDamping=!this.reduced;controls.dampingFactor=.07;controls.minDistance=.18;controls.maxDistance=160;
    controls.minPolarAngle=MODEL_VIEW.minPolar;controls.maxPolarAngle=MODEL_VIEW.maxPolar;controls.target.set(5,0,13);controls.screenSpacePanning=false;
    controls.mouseButtons={LEFT:THREE.MOUSE.ROTATE,MIDDLE:THREE.MOUSE.DOLLY,RIGHT:THREE.MOUSE.PAN};
    this.shadowLight=new THREE.DirectionalLight('#fff0d1',3.6);this.shadowLight.position.set(-24,48,21);this.shadowLight.castShadow=true;
    this.shadowLight.shadow.mapSize.set(2048,2048);Object.assign(this.shadowLight.shadow.camera,{left:-48,right:48,top:48,bottom:-48,near:1,far:150});
    this.shadowLight.shadow.bias=-.00003;this.shadowLight.shadow.normalBias=.0003;scene.add(this.shadowLight,this.shadowLight.target);
    scene.add(new THREE.HemisphereLight('#e5f0ea','#ad8764',2.1));
    const fill=new THREE.DirectionalLight('#c2dedb',1.2);fill.position.set(24,15,-30);scene.add(fill);
    this.geoAbort=new AbortController();
    const city=await buildRealCity({
      signal:this.geoAbort.signal,
      onTileError:count=>{if(!this.destroyed)this.onStatus({tileErrors:count});},
      onTile:()=>{if(this.destroyed)return;this.needsRender=true;this.renderer.shadowMap.needsUpdate=true;}
    });
    if(this.destroyed){city.dispose();return;}
    this.realCity=city;scene.add(city.group);this.buildingCount=city.manifest.counts.buildings;
    this.markerLayer=document.createElement('div');this.markerLayer.className='site-markers';this.container.append(this.markerLayer);
    this.cityLayer=document.createElement('div');this.cityLayer.className='city-labels';this.container.append(this.cityLayer);
    for(const city of cities){
      const b=document.createElement('button');b.className='city-label';const name=city.id==='phoenix'?'鳳凰城':city.name;b.textContent=name;b.setAttribute('aria-label',`前往${name}`);
      const small=document.createElement('small');small.textContent=city.id==='phoenix'?'PHOENIX':city.en;b.append(small);
      b.tabIndex=-1;
      if(city===casaGrande)b.classList.add('shifted');
      b.addEventListener('click',()=>{this.interrupt();this.flyToPosition(city.position,city.id==='phoenix'?8:12);});
      this.cityLayer.append(b);this.labels.push({element:b,name,position:project(city.position),height:.025});
    }
    for(const land of [...MOUNTAINS,AIRPORT]){
      const e=document.createElement('span');e.className='terrain-label';e.textContent=land.name;this.cityLayer.append(e);
      this.labels.push({element:e,name:land.name,position:project(land.position),height:.035});
    }
    this.translateLabels();
    const change=()=>{this.needsRender=true;};controls.addEventListener('change',change);this.cleanup.push(()=>controls.removeEventListener('change',change));
    const start=()=>this.interrupt();controls.addEventListener('start',start);this.cleanup.push(()=>controls.removeEventListener('start',start));
    const context=e=>e.preventDefault();renderer.domElement.addEventListener('contextmenu',context);this.cleanup.push(()=>renderer.domElement.removeEventListener('contextmenu',context));
    // OrbitControls damps rotation, but applies wheel zoom immediately. Route
    // wheel input through the same continuous camera flight as the zoom buttons.
    const wheel=e=>{if(e.ctrlKey||!e.deltaY)return;e.preventDefault();e.stopImmediatePropagation();this.onInteract();const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?this.height:1);this.zoomBy(Math.exp(THREE.MathUtils.clamp(delta,-150,150)*.0016));};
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
    // Let the base map paint before requesting secondary layers and traffic.
    requestAnimationFrame(()=>{if(!this.destroyed)void this.loadOverlays(city);});
    if(this.pendingPreview){
      this.preview(...this.pendingPreview);
      this.pendingPreview=null;
    }
  }
  async loadOverlays(city){
    try{
      await city.loadTraffic();
      if(this.destroyed)return;
      const {buildRealTraffic}=await import('./real-traffic.mjs?v=az-local-1');
      if(this.destroyed)return;
      this.infrastructure=buildRealTraffic(city);
      this.world.add(this.infrastructure.group);
      this.infrastructure.setPaused(this.reduced);
      this.infrastructure.setLow(this.lowQuality);
      city.clip(this.infrastructure.group);
      this.needsRender=true;
    }catch(error){
      if(!this.destroyed && error.name!=='AbortError')this.onStatus({overlayFailed:true});
    }
  }
  interrupt(notify=true){if(this.destroyed)return;this.cancelFlight();if(notify)this.onInteract();}
  resize(){
    if(this.destroyed||!this.renderer)return;const r=this.container.getBoundingClientRect();this.width=Math.max(1,r.width);this.height=Math.max(1,r.height);
    this.camera.aspect=this.width/this.height;
    const panel=document.getElementById('explorer-panel');
    this.mapRight=panel && !panel.hidden ? panel.offsetLeft : this.width;
    this.previewObstacles=null;
    if(this.width>760&&panel&&!panel.hidden)this.camera.setViewOffset(this.width,this.height,panel.getBoundingClientRect().width*.5,0,this.width,this.height);
    else this.camera.clearViewOffset();
    this.camera.updateProjectionMatrix();this.renderer.setSize(this.width,this.height,false);this.needsRender=true;
  }
  setRecords(records){
    this.records=records;if(this.destroyed||!this.markerLayer)return;
    for(const b of this.markers.values())b.remove();this.markers.clear();this.needsRender=true;
  }
  select(id){
    this.selectedId=id;
    this.needsRender=true;
  }
  preview(row){
    if(this.destroyed)return;
    if(!this.markerLayer){this.pendingPreview=row ? [row] : null;return;}
    clearTimeout(this.previewTimer);
    this.previewTimer=null;
    this.previewElement?.remove();
    this.previewElement=null;
    this.markerLayer.classList.remove('previewing');
    // A new row can take over a preview pan or its return trip, never a user flight.
    if(this.transition?.previewOrigin){
      this.previewOrigin=this.transition.previewOrigin;
      this.cancelFlight();
    }
    if(!row){
      if(this.previewOrigin){
        this.flyToView(this.previewOrigin,380);
        this.transition.previewOrigin=this.previewOrigin;
      }
      this.previewOrigin=null;
      return;
    }

    // Use the location itself, before placePins spreads overlapping dots apart.
    const city=cityFor(row);
    this.previewPoint=hasPin(row) ? project(row.position) : project(city?.position);
    this.previewObstacles=null;
    const el=this.previewElement=document.createElement('div');
    el.className='site-preview';
    el.dataset.id=row.id;
    el.setAttribute('aria-hidden','true');
    el.style.setProperty('--pin',COLORS[row.layer]);
    const label=document.createElement('span');
    label.textContent=t(row.name);
    const notes=[];
    if(!hasPin(row)){
      el.classList.add(city?'area':'unlocated');
      notes.push(city ? row.city+' · '+local('僅標示城市','City only','都市のみ表示')
        : local('尚無位置資料','Location unavailable','位置情報なし'));
    }
    if(row.historicAddress||row.addressKind)notes.push(locationLabel(row));
    if(city===casaGrande)notes.push(shiftNote());
    const shared=coLocated(row).length;
    if(shared>1)notes.push(local('同座標 '+shared+' 筆',shared+' at these coordinates','同じ座標に'+shared+'件'));
    if(notes.length){
      const note=document.createElement('small');
      note.textContent=notes.join(' · ');
      label.append(note);
    }
    el.append(label);
    this.markerLayer.append(el);
    this.updatePreview();
  }
  updatePreview(){
    const el=this.previewElement;
    if(!el)return;
    const right=this.mapRight;
    el.style.setProperty('--label-width',Math.min(290,Math.max(120,right-24))+'px');
    if(!this.previewPoint){
      el.style.transform='translate('+right/2+'px,'+this.height/2+'px)';
      return;
    }
    const p=this.screenPoint(...this.previewPoint,.005);
    this.previewObstacles??=[...document.querySelectorAll('.apex-dock-language,.identity,.access-announcement,.pan-hint,.data-attribution')]
      .map(element=>element.getBoundingClientRect());
    const overlaps=(x,y,w,h)=>this.previewObstacles.some(box=>
      x+w>box.left && x-w<box.right && y+h>box.top && y-h<box.bottom);
    const visible=p && p.x>24 && p.x<right-24 && p.y>24 && p.y<this.height-24 &&
      !overlaps(p.x,p.y,22,22);
    el.hidden=!visible;
    this.markerLayer.classList.toggle('previewing',!!visible);
    if(visible){
      el.style.transform='translate('+p.x+'px,'+p.y+'px)';
      const label=el.firstElementChild;
      const half=label.offsetWidth/2, height=label.offsetHeight;
      const x=THREE.MathUtils.clamp(p.x,half+12,right-half-12);
      const above=p.y-38-height/2;
      el.classList.toggle('below',above<height/2+10 || overlaps(x,above,half+6,height/2+6));
      el.style.setProperty('--shift',x-p.x+'px');
    }else if(!this.transition && !this.previewTimer){
      // Skip transient rows during quick scrolling. Only pan for an obscured site.
      this.previewTimer=setTimeout(()=>{
        if(!el.hidden || this.transition){this.previewTimer=null;return;}
        this.previewOrigin??=this.getView();
        const [x,z]=this.previewPoint;
        const target=new THREE.Vector3(x,this.realCity.heightAtWorld(x,z)+.005,displayZ(z));
        this.moveTo(target,this.camera.position.distanceTo(this.controls.target),{preservePitch:true,duration:420});
        this.transition.previewOrigin=this.previewOrigin;
      },160);
    }
  }
  screenPoint(x,z,height=.15){
    this.tmp.set(x,height+(this.realCity?.heightAtWorld(x,z)||0),displayZ(z)).applyMatrix4(this.camera.matrixWorldInverse);
    if(this.tmp.z>=-.025)return null;this.tmp.applyMatrix4(this.camera.projectionMatrix);
    if(this.tmp.z>1||this.tmp.z< -1)return null;
    return {x:(this.tmp.x*.5+.5)*this.width,y:(-.5*this.tmp.y+.5)*this.height};
  }
  get inCasaGrande(){
    const {x,z}=this.controls.target;
    return z>50-CASA_SHIFT && (x<34 || z>34);
  }
  translateLabels(){
    for(const {element,name} of this.labels){
      element.firstChild.nodeValue=t(name);
      if(element.classList.contains('shifted'))element.querySelector('small').textContent=local('CASA GRANDE · 北移示意','Shifted north','CASA GRANDE · 北へ移動表示');
      if(element.tagName==='BUTTON')element.setAttribute('aria-label',local('前往','Go to ','移動：')+t(name));
    }
    this.renderer?.domElement.setAttribute('aria-label',t('以真實地理資料建立的鳳凰城三維模型'));
    this.needsRender=true;
  }
  updateLabels(){
    const labelBoxes = [];
    const pinBoxes = [];
    for (const label of this.labels) {
      const p = this.screenPoint(...label.position, label.height);
      const show = p && p.x > 35 && p.x < this.width - 80 && p.y > 38 && p.y < this.height - 85;
      label.element.hidden = !show;
      if (!show) continue;
      label.element.style.transform = `translate(${p.x}px,${p.y}px) translate(-50%,-50%)`;
      const width = label.element.offsetWidth, height = label.element.offsetHeight;
      if(p.x-width/2<6 || p.x+width/2>this.mapRight-6){label.element.hidden=true;continue;}
      labelBoxes.push({ element:label.element, left:p.x-width/2, right:p.x+width/2, top:p.y-height/2, bottom:p.y+height/2 });
    }

    const projected=[];
    for (const row of this.records) {
      if(!hasPin(row))continue;
      const point=project(row.position);
      if (!point) continue;
      const screen=this.screenPoint(...point,.005);
      if (screen) projected.push({...screen,id:row.id,row});
    }
    const distance=this.camera.position.distanceTo(this.controls.target);
    const size=THREE.MathUtils.clamp(10+Math.log2(100/distance),9,14);
    this.markerLayer.style.setProperty('--diameter',size+'px');
    const pins=placePins(projected,this.width,this.height,size,this.selectedId);
    const seen=new Set();
    for (const {record,x,y} of pins) {
      const {row,id}=record;
      seen.add(id);
      let button=this.markers.get(id);
      if (!button) {
        button=document.createElement('button');
        button.className='site-pin';
        button.tabIndex=-1;
        button.dataset.id=id;
        button.setAttribute('aria-label',local('地圖據點：','Map site: ','地図上の拠点：')+t(row.name));
        button.style.setProperty('--pin',COLORS[row.layer]);
        const label=document.createElement('span');
        label.textContent=t(row.name)+(cityFor(row)===casaGrande?' · '+shiftNote():'');
        button.append(label);
        button.addEventListener('click',()=>{this.interrupt();this.onPick(id);});
        this.markerLayer.append(button);
        this.markers.set(id,button);
      }
      const dx=record.x-x, dy=record.y-y;
      button.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-50%)';
      button.style.setProperty('--leader',Math.hypot(dx,dy)+'px');
      button.style.setProperty('--angle',Math.atan2(dy,dx)+'rad');
      button.classList.toggle('selected',id===this.selectedId);
      button.classList.toggle('below',y<55);
      button.style.setProperty('--offset',THREE.MathUtils.clamp(x,130,this.width-130)-x+'px');
      const clear=size/2+3;
      pinBoxes.push({left:x-clear,right:x+clear,top:y-clear,bottom:y+clear});
    }
    for (const box of labelBoxes) {
      const step=box.bottom-box.top+5;
      const shift=[0,-step,step,-2*step,2*step].find(dy=>
        box.top+dy>10 && box.bottom+dy<this.height-10 &&
        !pinBoxes.some(pin=>pin.left<box.right && pin.right>box.left &&
          pin.top<box.bottom+dy && pin.bottom>box.top+dy));
      if (shift===undefined) box.element.hidden=true;
      else {
        box.element.style.transform+=' translateY('+shift+'px)';
        pinBoxes.push({...box,top:box.top+shift,bottom:box.bottom+shift});
      }
    }
    for(const [key,b] of this.markers)if(!seen.has(key)){b.remove();this.markers.delete(key);}
    this.updatePreview();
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
    if(this.previewOrigin)return this.previewOrigin;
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
  flyToPosition(position,distance=5){const p=project(position);if(p)this.moveTo(new THREE.Vector3(p[0],(this.realCity?.heightAtWorld(p[0],p[1])||0)+.03,displayZ(p[1])),distance);}
  showCasaGrande(){
    this.interrupt();
    this.moveTo(new THREE.Vector3(28,0,63-CASA_SHIFT),46,{heading:.12});
  }
  flyTo(row){
    if(hasPin(row))this.flyToPosition(row.position,row.city==='Casa Grande'?9:4.5);
    else if(row.precision==='city' && cityFor(row))this.flyToPosition(cityFor(row).position,22);
  }
  home(){if(!this.destroyed&&this.camera)this.moveTo(new THREE.Vector3(5,0,13),this.width<640?160:156,{heading:.2});}
  setMode(mode){
    if(this.destroyed||!this.camera)return false;this.cancelFlight();this.mode=mode==='2d'?'2d':'3d';this.controls.enableRotate=this.mode==='3d';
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
    if(this.needsRender||changed||moving||trafficMoving){
      this.camera.updateMatrixWorld();
      this.renderer.render(this.world,this.camera);
      if(this.needsRender||changed||moving)this.updateLabels();
      this.needsRender=false;
    }
  }
  destroy(){
    clearTimeout(this.previewTimer);
    if(this.destroyed)return;this.destroyed=true;this.geoAbort?.abort();this.realCity?.dispose();this.cancelFlight();if(this.frameId!==null)cancelAnimationFrame(this.frameId);
    this.resizeObserver?.disconnect();this.panelObserver?.disconnect();for(const remove of this.cleanup.splice(0))remove();this.controls?.dispose();
    const geometries=new Set(),materials=new Set(),textures=new Set(),instances=new Set(),shadows=new Set();
    this.world?.traverse(o=>{if(o.isInstancedMesh)instances.add(o);if(o.isLight&&o.shadow)shadows.add(o.shadow);if(o.geometry)geometries.add(o.geometry);for(const mat of (Array.isArray(o.material)?o.material:[o.material]).filter(Boolean)){materials.add(mat);for(const value of Object.values(mat))if(value?.isTexture)textures.add(value);}});
    instances.forEach(m=>m.dispose());shadows.forEach(s=>s.dispose());textures.forEach(t=>t.dispose());materials.forEach(m=>m.dispose());geometries.forEach(g=>g.dispose());this.renderer?.dispose();
    this.renderer?.domElement.remove();this.markerLayer?.remove();this.cityLayer?.remove();this.markers.clear();
  }
}
export {MODEL_NOTE};
