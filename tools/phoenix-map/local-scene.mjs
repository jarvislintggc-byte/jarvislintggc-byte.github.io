import {t,local} from './language.mjs?v=sort-1';
import * as THREE from './vendor/three.module.js';
import {OrbitControls} from './vendor/addons/controls/OrbitControls.js';
import {buildRealCity} from './real-city.mjs?v=fab-1';
import {createStreets,siteCoverage,FIFTH,fifthGround,onFifth} from './fifth-street.mjs?v=fab-1';
import {desertSky} from './downtown.mjs?v=street-3';
import {project,placePins,displayZ,CASA_SHIFT} from './city-model.mjs?v=islands-5';
import {CITIES,MOUNTAINS,AIRPORT} from './city-data.mjs';
import {COLORS,hasPin} from './model.mjs?v=fab-1';
import {coLocated,records} from './catalog.mjs?v=fab-1';
import {locationLabel} from './view-utils.mjs?v=fab-1';
const casaGrande={id:'casa-grande',name:'卡薩格蘭德',en:'CASA GRANDE',position:[-111.75,32.885]};
const cities=[...CITIES,casaGrande];
import {createCityCamera,createFlight,advanceFlight,MODEL_VIEW} from './camera-motion.mjs?v=flight-3';
import {FAB_ORIGIN as FAB,INTEL_CENTER,sites,siteViews} from './landmarks.mjs?v=places-5';
const coolSky=new THREE.Color('#15568d'),haze=new THREE.Color('#dec9ae');
const skyBlue=new THREE.Color('#9dc6dd');
const daylight=new THREE.Color('#fff4dc'),skyLight=new THREE.Color('#e0eeff');
const DESERT_HAZE='#adc9c7';
const cityFor=row=>cities.find(c=>c.id===row.city?.toLowerCase().replaceAll(' ','-'));
const shiftNote=()=>local('北移示意','Shifted north','北へ移動表示');
const MODEL_NOTE='道路、鐵路、水域與建築輪廓取自 OpenStreetMap；地形取自 USGS 3DEP。建築高度依可用標籤或估算，不含實景外牆貼圖。';

// In the close view anchor the label over the administrative building.
const intelOffice=[INTEL_CENTER[0]+.087,INTEL_CENTER[1]-.106];

export class PhoenixScene {
  constructor(container,{onPick,onInteract,onStatus}){
    this.container=container;this.onPick=onPick;this.onInteract=onInteract;this.onStatus=onStatus;
    this.records=[];this.selectedId=null;this.destroyed=false;this.mode='3d';this.cleanup=[];
    this.lowQuality=matchMedia('(max-width:760px)').matches||navigator.hardwareConcurrency<=4||navigator.deviceMemory<=4;this.reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
    this.width=1;this.height=1;this.needsRender=true;this.markers=new Map();this.labels=[];this.frameId=null;
    this.tmp=new THREE.Vector3();
  }
  async init(initial,{downtown=false,inline=false}={}){
    this.inline=inline;
    if(this.destroyed)return;
    const scene=this.world=new THREE.Scene();scene.background=new THREE.Color(DESERT_HAZE);scene.fog=new THREE.Fog(DESERT_HAZE,150,340);
    const renderer=this.renderer=new THREE.WebGLRenderer({antialias:!this.lowQuality,powerPreference:'high-performance'});
    renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.88;
    renderer.shadowMap.enabled=!this.lowQuality;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate=false;
    renderer.domElement.setAttribute('aria-label','以真實地理資料建立的鳳凰城三維模型');renderer.domElement.setAttribute('role','img');
    this.container.append(renderer.domElement);
    const camera=this.camera=createCityCamera();camera.position.set(26,107,125);
    const controls=this.controls=new OrbitControls(camera,renderer.domElement);
    controls.enableDamping=!this.reduced;controls.dampingFactor=.07;controls.minDistance=.009;controls.maxDistance=160;
    controls.minPolarAngle=MODEL_VIEW.minPolar;controls.maxPolarAngle=MODEL_VIEW.maxPolar;controls.target.set(5,0,13);controls.screenSpacePanning=false;
    controls.mouseButtons={LEFT:THREE.MOUSE.ROTATE,MIDDLE:THREE.MOUSE.DOLLY,RIGHT:THREE.MOUSE.PAN};
    this.shadowLight=new THREE.DirectionalLight('#ffcc96',2.7);this.shadowLight.position.set(-24,48,21);this.shadowLight.castShadow=true;
    this.shadowLight.shadow.mapSize.set(2048,2048);Object.assign(this.shadowLight.shadow.camera,{left:-48,right:48,top:48,bottom:-48,near:1,far:150});
    this.shadowLight.shadow.bias=-.00027;this.shadowLight.shadow.normalBias=.0003;scene.add(this.shadowLight,this.shadowLight.target);
    this.ambient=new THREE.HemisphereLight('#ffebdb','#bb8b69',1.85);
    this.sky=desertSky();scene.add(this.ambient,this.sky);
    this.world.fog.color.set('#ffcc9a');
    this.sky.material.uniforms.horizon.value.copy(this.world.fog.color);
    this.sky.material.uniforms.zenith.value.set('#9b7992');
    const fill=new THREE.DirectionalLight('#c2dedb',.68);fill.position.set(24,15,-30);scene.add(fill);
    this.geoAbort=new AbortController();
    const {supplyIndex}=await import('./supply-index.mjs?v=fab-1');
    if(this.destroyed)return;
    this.supply=supplyIndex(records);
    this.coverage=siteCoverage(records,this.supply?.byId);
    this.streets=createStreets(this.supply?.sites);
    scene.add(this.streets.group);
    this.credit=document.createElement('span');
    document.querySelector('.data-attribution').prepend(this.credit);
    this.cleanup.push(()=>this.credit.remove());
    this.resize();
    // Keep the original Valley camera as the list view. Only load the
    // overview up front when no destination will replace it on frame one.
    const fifth=initial?this.isPBC(initial):downtown;
    if(fifth)await this.loadFifth();
    else await this.loadRegion();
    if(this.destroyed)return;
    if(fifth)this.setDowntown(true);
    else if(inline&&!initial)this.setCampus(true);
    else{
      controls.update();
      if(!initial){
        await this.realCity.loadOverview();
        if(this.destroyed)return;
        this.overviewStarted=true;
      }
    }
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
    // Card and keyboard actions also end the orbit. Capture before a new
    // selection starts its own flight, and ignore passive pointer movement.
    const stopOrbit=event=>{
      if(this.inline&&!this.container.contains(event.target))return;
      const flight=this.transition;
      if(flight?.showcase&&flight.lastFrame-flight.at>=flight.duration)this.cancelFlight();
    };
    for(const event of ['pointerdown','wheel','keydown','click']){
      document.addEventListener(event,stopOrbit,{capture:true,passive:true});
      this.cleanup.push(()=>document.removeEventListener(event,stopOrbit,true));
    }
    const context=e=>e.preventDefault();renderer.domElement.addEventListener('contextmenu',context);this.cleanup.push(()=>renderer.domElement.removeEventListener('contextmenu',context));
    // Smooth wheel zoom while keeping OrbitControls’ native Ctrl + drag pan.
    const wheel=e=>{if(e.ctrlKey||!e.deltaY)return;e.preventDefault();e.stopImmediatePropagation();this.onInteract();const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?this.height:1);this.zoomBy(Math.exp(THREE.MathUtils.clamp(delta,-150,150)*.0039));};
    renderer.domElement.addEventListener('wheel',wheel,{passive:false,capture:true});this.cleanup.push(()=>renderer.domElement.removeEventListener('wheel',wheel,true));
    const keyboard=e=>{
      if(e.altKey||e.ctrlKey||e.metaKey||e.target!==this.container)return;
      const key=e.key.toLowerCase();
      const steps={arrowleft:[-1,0],arrowright:[1,0],arrowup:[0,-1],arrowdown:[0,1]};
      if(Object.hasOwn(steps,key))this.step(...steps[key]);
      else if(['+','=','-','_'].includes(key))this.zoom(key==='+'||key==='='?1:-1);
      else return;
      e.preventDefault();
    };
    const focus=()=>this.container.focus({preventScroll:true});
    renderer.domElement.addEventListener('pointerdown',focus);
    this.container.addEventListener('keydown',keyboard);
    this.cleanup.push(()=>{
      renderer.domElement.removeEventListener('pointerdown',focus);
      this.container.removeEventListener('keydown',keyboard);
    });
    this.resizeObserver=new ResizeObserver(()=>this.resize());this.resizeObserver.observe(this.container);
    const explorerPanel=document.getElementById('explorer-panel');
    if(explorerPanel){this.panelObserver=new ResizeObserver(()=>this.resize());this.panelObserver.observe(explorerPanel);}
    const lost=e=>{e.preventDefault();this.onStatus({fatal:true,message:'顯示裝置暫時中斷；據點清單仍可使用，請重新載入模型。'});};
    renderer.domElement.addEventListener('webglcontextlost',lost);this.cleanup.push(()=>renderer.domElement.removeEventListener('webglcontextlost',lost));
    const visibility=()=>{this.interrupt(false);if(!document.hidden)this.needsRender=true;};document.addEventListener('visibilitychange',visibility);this.cleanup.push(()=>document.removeEventListener('visibilitychange',visibility));
    this.resize();this.setQuality(this.lowQuality);this.setRecords(this.records);this.select(this.selectedId);
    this.onStatus({ready:true,mode:'3d',surface:'自建 3D 城市 · 無需金鑰',message:'拖曳旋轉城市、滾輪靠近；點選據點探索。道路與建築輪廓使用開放地理資料；建築高度含估算。'});
    this.frameId=requestAnimationFrame(t=>this.animate(t));
    if(this.pendingPreview){
      this.preview(...this.pendingPreview);
      this.pendingPreview=null;
    }
  }
  async loadFifth(){
    if(this.streets.downtown)return;
    this.tilePromise??=fetch(new URL('./geodata/fifth-street.json',import.meta.url),{signal:this.geoAbort.signal})
      .then(response=>{if(!response.ok)throw Error('5th Street');return response.json();})
      .then(block=>{
        if(this.destroyed)return;
        this.streets.install(block);
        this.needsRender=this.renderer.shadowMap.needsUpdate=true;
      }).finally(()=>{this.tilePromise=null;});
    return this.tilePromise;
  }
  async loadRegion(){
    if(this.realCity)return;
    this.regionPromise??=buildRealCity({
      desktop:true,supply:this.supply,signal:this.geoAbort.signal,
      onTileError:count=>{if(!this.destroyed)this.onStatus({tileErrors:count});},
      onTile:()=>{if(this.destroyed)return;this.needsRender=this.renderer.shadowMap.needsUpdate=true;}
    }).then(city=>{
      if(this.destroyed){city.dispose();return;}
      this.realCity=city;
      // A destination chosen before its terrain arrived was initially
      // framed at the opening block's elevation. Rebase before departure.
      if(this.transition?.waitBase&&(!this.transition.region||this.controls.target.z>35)){
        const p=this.transition.targetTo;
        p.y+=this.ground(p.x,p.z)-.03174;
      }
      city.setLow(this.lowQuality);
      this.world.add(city.group);
      this.buildingCount=city.manifest.counts.buildings;
      this.needsRender=this.renderer.shadowMap.needsUpdate=true;
      this.onStatus({tileErrors:0});
    }).finally(()=>{this.regionPromise=null;});
    return this.regionPromise;
  }
  requestLayer(fifth=false){
    if(this.destroyed||this.layerFailure)return;
    if(fifth?this.tilePromise||this.streets.downtown:this.regionPromise||this.realCity)return;
    (fifth?this.loadFifth():this.loadRegion()).catch(error=>{
      if(this.destroyed||error.name==='AbortError')return;
      this.layerFailure=fifth?'fifth':'region';
      if(this.transition?.waitBase||this.transition?.waitFifth){
        this.failedMove=this.transition;
        this.cancelFlight();
      }
      this.onStatus({tileErrors:1});
    });
  }
  retryTiles(){
    const layer=this.layerFailure;this.layerFailure=null;
    if(layer){
      if(this.failedMove){this.transition=this.failedMove;this.failedMove=null;}
      this.requestLayer(layer==='fifth');
    }
    else this.realCity?.retryTiles();
  }
  ground(x,z){
    if(onFifth({x,z},.12))return fifthGround(x,z)+.00016;
    if(this.supply&&z>35&&z<48)z+=CASA_SHIFT;
    return this.realCity?.heightAtWorld(x,z)??.03174;
  }
  isPBC(row){return row.id==='venue:0'||row.id==='tw:smart-health';}
  setCampus(immediate=false){
    const [x,z]=FAB;
    const ratio=this.height/Math.max(this.mapRight,1);
    const distance=this.inline?THREE.MathUtils.clamp(ratio*.77,.674,1.6):THREE.MathUtils.clamp(ratio*.51,.448,1.22);
    this.moveTo(new THREE.Vector3(x+.256,this.ground(x,z)+.005,z+.099),distance,
      {heading:.65,pitch:73.5,immediate});
  }
  setDowntown(immediate=false){
    if(!immediate)this.requestLayer(true);
    const [x,z]=FIFTH;
    const target=new THREE.Vector3(x-.012,.037,z-.0045);
    const position=target.clone().add(new THREE.Vector3(.056,.059,.065));
    if(immediate){
      this.camera.position.copy(position);this.controls.target.copy(target);
      this.controls.update();
    }else this.flyToView({target,position});
  }
  step(side,front){
    this.interrupt();
    const v=this.camera.position.clone().sub(this.controls.target);
    const length=Math.max(.0008,v.length()*.075);
    v.y=0;v.normalize();
    const shift=new THREE.Vector3(v.z*side+v.x*front,0,-v.x*side+v.z*front).multiplyScalar(length);
    this.camera.position.add(shift);this.controls.target.add(shift);
    this.needsRender=true;
  }
  async loadOverlays(city){
    try{
      await city.loadTraffic();
      if(this.destroyed)return;
      const {buildRealTraffic}=await import('./real-traffic.mjs?v=fab-1');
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
    const scale=Math.min(devicePixelRatio,this.lowQuality?1:1.55,Math.sqrt((this.lowQuality?520000:1800000)/(this.width*this.height)));
    // Changing the drawing buffer clears it. Resize only in the frame that
    // replaces its pixels, never between two paints or for a panel-only change.
    this.pixelRatio=scale;
    this.camera.aspect=this.width/this.height;
    const panel=document.getElementById('explorer-panel');
    this.mapRight=!this.inline&&this.width>760&&panel&&!panel.hidden?panel.offsetLeft:this.width;
    this.previewObstacles=null;
    const offset=!this.inline&&this.width>760&&panel&&!panel.hidden?panel.getBoundingClientRect().width*.5:0;
    if(!this.reduced&&this.panelOffset!==undefined&&!!offset!==!!this.panelOffset){
      this.offsetChange={from:this.camera.view?.enabled?this.camera.view.offsetX:0,at:performance.now()};
    }
    this.panelOffset=offset;
    this.framePanel(performance.now());
    this.camera.updateProjectionMatrix();this.needsRender=true;
  }
  framePanel(now){
    let offset=this.panelOffset;
    if(this.offsetChange){
      const {from,at}=this.offsetChange;
      const progress=THREE.MathUtils.smoothstep(now-at,0,520);
      offset=THREE.MathUtils.lerp(from,offset,progress);
      if(progress===1)this.offsetChange=null;
    }
    if(offset)this.camera.setViewOffset(this.width,this.height,offset,0,this.width,this.height);
    else this.camera.clearViewOffset();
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
    this.previewPoint=hasPin(row) ? project(this.supply?.byId.get(row.id)?.position??row.position) : project(city?.position);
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
    this.previewObstacles??=[...document.querySelectorAll('.apex-dock-language,.identity,.access-announcement,.data-attribution')]
      .map(element=>element.getBoundingClientRect());
    const overlaps=(x,y,w,h)=>this.previewObstacles.some(box=>
      x+w>box.left && x-w<box.right && y+h>box.top && y-h<box.bottom);
    const visible=p && p.x>24 && p.x<right-24 && p.y>24 && p.y<this.height-24 &&
      !overlaps(p.x,p.y,22,22);
    // At street scale an off-screen hover must not move the camera across
    // the state or start any downloads. Show a name without a map pin.
    const offscreen=!visible&&this.controls.getDistance()<=2;
    el.classList.toggle('offscreen',offscreen);
    if(offscreen){
      el.hidden=false;
      el.style.transform='translate('+right/2+'px,'+Math.min(this.height/2,126)+'px)';
      return;
    }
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
    }else if(!this.transition && !this.previewTimer&&this.controls.getDistance()>2){
      // Skip transient rows during quick scrolling. Only pan for an obscured site.
      this.previewTimer=setTimeout(()=>{
        if(!el.hidden || this.transition){this.previewTimer=null;return;}
        this.previewOrigin??=this.getView();
        const [x,z]=this.previewPoint;
        const target=new THREE.Vector3(x,this.ground(x,z)+.005,displayZ(z));
        this.moveTo(target,Math.max(.42,this.controls.getDistance()),{preservePitch:true,duration:420});
        this.transition.previewOrigin=this.previewOrigin;
      },160);
    }
  }
  screenPoint(x,z,height=.15){
    this.tmp.set(x,height+this.ground(x,z),displayZ(z)).applyMatrix4(this.camera.matrixWorldInverse);
    if(this.tmp.z>=-.0005)return null;this.tmp.applyMatrix4(this.camera.projectionMatrix);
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
    this.credit.textContent=local('外觀與人車為示意','Illustrative facades and traffic','外観や人・車はイメージです');
    this.setRecords(this.records);
    this.needsRender=true;
  }
  updateLabels(){
    const labelBoxes = [];
    const pinBoxes = [];
    for (const label of this.labels) {
      const p = this.screenPoint(...label.position, label.height);
      const show = this.controls.getDistance()>1 && p && p.x > 35 && p.x < this.width - 80 && p.y > 38 && p.y < this.height - 85;
      label.element.hidden = !show;
      if (!show) continue;
      label.element.style.transform = `translate(${p.x}px,${p.y}px) translate(-50%,-50%)`;
      const width = label.element.offsetWidth, height = label.element.offsetHeight;
      if(p.x-width/2<6 || p.x+width/2>this.mapRight-6){label.element.hidden=true;continue;}
      labelBoxes.push({ element:label.element, left:p.x-width/2, right:p.x+width/2, top:p.y-height/2, bottom:p.y+height/2 });
    }

    const projected=[],distance=this.controls.getDistance();
    for (const row of this.records) {
      if(!hasPin(row))continue;
      const site=this.supply?.byId.get(row.id);
      const point=project(site?.position??row.position);
      if (!point) continue;
      // Blend the regional pin into its close-up door or roof anchor.
      let [x,z]=point,height=.005;
      const office=siteViews[row.id];
      if(row.id==='co:intel-ocotillo'){
        const mix=1-THREE.MathUtils.smoothstep(distance,1.35,3.5);
        x+=(intelOffice[0]-x)*mix;z+=(intelOffice[1]-z)*mix;height+=.058*mix;
      }else if(office){
        const [name,dx,dz]=office,origin=sites[name].origin;
        const mix=1-THREE.MathUtils.smoothstep(distance,.38,.95);
        x+=(origin[0]+dx*.001-x)*mix;z+=(origin[1]+dz*.001-z)*mix;
        height+=((name==='plaza'?.024:.017)-height)*mix;
      }else if(this.isPBC(row)){
        const mix=1-THREE.MathUtils.smoothstep(distance,.48,1);
        x+=(FIFTH[0]-.012-x)*mix;z+=(FIFTH[1]-.0045-z)*mix;height-=.0003*mix;
      }else if(row.id==='co:tsmc'){
        height+=.027*(1-THREE.MathUtils.smoothstep(distance,3.5,7));
      }else if(site){
        const mix=1-THREE.MathUtils.smoothstep(distance,.67,1.4);
        if(site.approach){
          x+=(site.entrance.x-x)*mix;z+=(site.origin[1]+site.approach[1]*.001-z)*mix;
        }
        if(site.pinHeight)height+=(site.pinHeight*.001-height)*mix;
      }
      if(distance<1.5&&Math.hypot(x-this.controls.target.x,displayZ(z)-this.controls.target.z)>Math.max(distance*2.8,.135))continue;
      const screen=this.screenPoint(x,z,height);
      if (screen) projected.push({...screen,id:row.id,row});
    }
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
        if(this.isPBC(row))button.classList.add('pbc-pin');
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
      button.classList.toggle('campus-pin',id==='co:tsmc'&&!this.selectedId&&distance<1.7);
      button.classList.toggle('front-door',this.isPBC(row)&&distance<.48);
      if(this.isPBC(row))button.firstElementChild.textContent=distance<.48?'850 PBC · '+coLocated(row).length:t(row.name);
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
  moveTo(target,distance,{heading=null,pitch=50,immediate=false,top=this.mode==='2d',duration,preservePitch=false}={}){
    if(this.destroyed||!this.camera)return;
    const offset=this.camera.position.clone().sub(this.controls.target);
    if(top)offset.set(.0001,1,.0001);
    else {const s=new THREE.Spherical().setFromVector3(offset);s.theta=heading??s.theta;s.phi=preservePitch?THREE.MathUtils.clamp(s.phi,MODEL_VIEW.minPolar,1.51):Math.PI*pitch/180;s.radius=1;offset.setFromSpherical(s);}
    offset.normalize().multiplyScalar(distance);
    if(immediate){
      this.controls.target.copy(target);
      this.camera.position.copy(target).add(offset);
      this.adaptCamera(distance);
      this.controls.update();
    }else this.flyToView({position:target.clone().add(offset),target},duration);
  }
  getView(){
    if(this.destroyed||!this.camera)return null;
    if(this.previewOrigin)return this.previewOrigin;
    return {position:this.camera.position.clone(),target:this.controls.target.clone()};
  }
  flyToView(view,duration){
    if(!view||this.destroyed||!this.camera)return;
    this.failedMove=null;
    const span=view.position.distanceTo(view.target);
    const regional=span>=3.5||(view.target.z>27&&(!this.supply||view.target.z<35));
    if(view.position.distanceTo(view.target)>.168||!onFifth(view.target,.091))this.requestLayer();
    else this.requestLayer(true);
    this.zooming=false;
    // Flush pending control inertia through its public API, then restore the
    // current pose so a click mid-drag cannot kick the beginning of a flight.
    const position=this.camera.position.clone(),previousTarget=this.controls.target.clone(),damping=this.controls.enableDamping;
    this.controls.enableDamping=false;this.controls.update();this.camera.position.copy(position);this.controls.target.copy(previousTarget);this.controls.update();this.controls.enableDamping=damping;
    this.transition=createFlight(position,previousTarget,view.position,view.target,performance.now(),this.reduced?0:duration);
    this.transition.region=regional;
    this.transition.crossCity=this.transition.automatic&&this.transition.travel>5;
    // Approach the same ground-relative height used by idle controls.
    if(span<.8&&this.transition.automatic)this.transition.targetTo.y=this.focusLevel(view.target,span);
    this.transition.waitBase=!this.realCity&&(span>.168||!onFifth(view.target,.091));
    this.transition.waitFifth=!this.streets.downtown&&onFifth(view.target,.41)&&this.coverage.street(view.target,span);
    if(this.transition.waitFifth)this.requestLayer(true);
    this.needsRender=true;
  }
  flyToPosition(position,distance=5){const p=project(position);if(p)this.moveTo(new THREE.Vector3(p[0],this.ground(...p)+.005,displayZ(p[1])),distance);}
  showCasaGrande(){
    this.interrupt();
    this.moveTo(new THREE.Vector3(28,0,63-CASA_SHIFT),46,{heading:.12});
  }
  frameSuppliers(immediate=false){
    const points=this.records.filter(hasPin).map(r=>project(r.position));
    if(points.length<2)return;
    const xs=points.map(p=>p[0]),zs=points.map(p=>p[1]);
    const west=Math.min(...xs),north=Math.min(...zs);
    const width=Math.max(...xs)-west,depth=Math.max(...zs)-north;
    // Leave room for the panel, and move the target south to balance perspective.
    const top=this.mode==='2d';
    const span=Math.max(4,depth*(top?2.4:1.95),width*2.75*this.height/this.mapRight);
    const target=new THREE.Vector3(west+width/2,0,north+depth*(top?.5:.59));
    this.interrupt(false);
    this.moveTo(target,span,{heading:0,pitch:42,immediate});
  }
  flyTo(row,instant=false){
    if(!instant&&this.transition?.siteId===row.id)return;
    const previous=this.transition;
    this.navigateTo(row);
    if(!this.transition||previous===this.transition)return;
    this.transition.siteId=row.id;
    if(instant)this.transition.duration=0;
    else if(this.transition.automatic&&this.mode==='3d'&&row.id===this.selectedId&&hasPin(row)&&this.transition.to.radius<3.5){
      this.transition.showcase=true;
    }
  }
  navigateTo(row){
    if(this.isPBC(row))return this.setDowntown();
    const site=this.supply?.byId.get(row.id);
    if(site&&hasPin(row)){
      if(!site.buildings.length&&!site.outlines&&!site.lot)return this.flyToPosition(row.position,1.35);
      const {x,z,span,pitch}=site.entrance??site;
      const {heading,height}=site;
      const distance=span*THREE.MathUtils.clamp(this.height/Math.max(this.mapRight,1),.97,1.65);
      const aim=site.aim?site.aim*.001:Math.max(.004,height*.00052);
      return this.moveTo(new THREE.Vector3(x,this.ground(x,z)+aim,z),
        distance,{heading,pitch:pitch??(site.lot?48:span>.25?57:65)});
    }
    if(siteViews[row.id]&&hasPin(row)){
      const [site,dx,dz,span,heading,pitch]=siteViews[row.id];
      const x=sites[site].origin[0]+dx*.001,z=sites[site].origin[1]+dz*.001;
      const distance=span*THREE.MathUtils.clamp(this.height/Math.max(this.mapRight,1),.92,1.8);
      return this.moveTo(new THREE.Vector3(x,this.ground(x,z)+.006,z),distance,{heading,pitch});
    }
    if(row.id==='co:intel-ocotillo'&&hasPin(row)){
      const [x,z]=intelOffice;
      const distance=THREE.MathUtils.clamp(this.height/Math.max(this.mapRight,1)*.302,.252,.55);
      return this.moveTo(new THREE.Vector3(x,this.ground(x,z)+.013,z),distance,{heading:2.08,pitch:78});
    }
    if(row.id==='co:tsmc'&&hasPin(row))return this.setCampus();
    if(hasPin(row))this.flyToPosition(row.position,row.city==='Casa Grande'?9:.265);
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
    this.zoomBy(direction>0?.55:1/.55);
  }
  zoomBy(factor){
    if(this.destroyed||!this.camera)return;const distance=this.zooming&&this.transition?this.transition.to.radius:this.camera.position.distanceTo(this.controls.target);
    const next=THREE.MathUtils.clamp(distance*factor,.009,160);
    const target=this.controls.target.clone();
    target.y=this.ground(target.x,target.z)+THREE.MathUtils.clamp(next*.065,.0012,.005);
    const off=this.camera.position.clone().sub(this.controls.target);
    const spherical=new THREE.Spherical().setFromVector3(off);
    const tilt=d=>THREE.MathUtils.smoothstep(Math.log(d),Math.log(.009),Math.log(.085));
    spherical.phi=THREE.MathUtils.clamp(spherical.phi+(tilt(off.length())-tilt(next))*.76,MODEL_VIEW.minPolar,next<.09?1.51:MODEL_VIEW.maxPolar);
    spherical.radius=next;
    const position=target.clone().add(off.setFromSpherical(spherical));
    this.flyToView({target,position},270);
    this.zooming=true;
  }
  rotate(){if(this.destroyed||!this.camera||this.mode==='2d')return;const t=this.controls.target.clone(),d=this.camera.position.distanceTo(t),offset=this.camera.position.clone().sub(t);this.moveTo(t,d,{heading:Math.atan2(offset.x,offset.z)+Math.PI/5,preservePitch:true});}
  tilt(){if(this.destroyed||!this.camera)return;this.setMode(this.mode==='3d'?'2d':'3d');}
  setQuality(low){
    this.lowQuality=low;
    this.infrastructure?.setLow(low);this.realCity?.setLow(low);
    if(this.destroyed||!this.renderer)return;
    this.renderer.shadowMap.enabled=!low;
    this.renderer.shadowMap.needsUpdate=!low;
    this.streets.invalidate();
    this.resize();
  }
  cancelFlight(){this.transition=null;this.zooming=false;}
  focusLevel(focus,distance){
    const site=this.supply?.byId.get(this.selectedId);
    const center=site?.entrance??site;
    const framing=site?.aim?1-THREE.MathUtils.smoothstep(Math.hypot(focus.x-center.x,focus.z-center.z),.01,.065):0;
    const eye=THREE.MathUtils.clamp(distance*.065,.0012,.005);
    return this.ground(focus.x,focus.z)+THREE.MathUtils.lerp(eye,(site?.aim||0)*.001,framing);
  }
  adaptCamera(distance,elapsed=0){
    const camera=this.camera,focus=this.controls.target;
    const nearestCampus=Math.min(this.realCity?.atSupply?0:Infinity,Math.hypot(focus.x-FAB[0],focus.z-FAB[1]),
      Math.hypot(focus.x-sites.plaza.center[0],focus.z-sites.plaza.center[1]),
      Math.hypot(focus.x-sites.essai.center[0],focus.z-sites.essai.center[1]),
      Math.hypot(focus.x-INTEL_CENTER[0],focus.z-INTEL_CENTER[1]));
    const desiredLight=(1-THREE.MathUtils.smoothstep(nearestCampus,.98,2.25))*
      (1-THREE.MathUtils.smoothstep(distance,2.65,4.6));
    // Detailed facades may arrive between frames. Keep that asynchronous
    // change from switching the sky and the sun in a single frame.
    const step=Math.min(elapsed,.05)*2.4;
    const daylightMix=this.reduced||this.daylight===undefined||!elapsed?desiredLight:
      THREE.MathUtils.clamp(desiredLight,this.daylight-step,this.daylight+step);
    if(this.daylight!==daylightMix){
      this.daylight=daylightMix;
      this.needsRender=true;
      this.shadowLight.color.set('#ffcc96').lerp(daylight,daylightMix);
      this.ambient.color.set('#ffebdb').lerp(skyLight,daylightMix);
      this.world.fog.color.set('#ffcc9a').lerp(haze,daylightMix);
      this.sky.material.uniforms.horizon.value.copy(this.world.fog.color).lerp(skyBlue,daylightMix);
      this.sky.material.uniforms.zenith.value.set('#9b7992').lerp(coolSky,daylightMix);
    }
    const fov=THREE.MathUtils.lerp(56,32,THREE.MathUtils.smoothstep(Math.log(distance),-2.5,2.2));
    const near=Math.min(.3,Math.max(.000085,distance/110));
    const range=Math.max(distance*3,1.05)+daylightMix*Math.min(distance*1.62,1.5);
    const far=Math.max(2.5,range*1.15);
    if(Math.abs(camera.near-near)>near*.02||Math.abs(camera.fov-fov)>.02||Math.abs(camera.far-far)>far*.02){
      camera.near=near;camera.fov=fov;camera.far=far;
      camera.updateProjectionMatrix();this.needsRender=true;
    }
    this.world.fog.near=Math.max(distance*.78,.062);
    this.world.fog.far=range;
    this.sky.position.copy(camera.position);
    this.sky.scale.setScalar(camera.far*.92);
    this.controls.maxPolarAngle=THREE.MathUtils.lerp(1.51,MODEL_VIEW.maxPolar+daylightMix*.056,THREE.MathUtils.smoothstep(distance,.028,.9));
    if(distance<.8&&!this.transition){
      const level=this.focusLevel(focus,distance);
      const delta=level-focus.y;
      camera.position.y+=delta;focus.y=level;
      camera.position.y=Math.max(camera.position.y,this.ground(camera.position.x,camera.position.z)+.00176);
      camera.lookAt(focus);
    }
    if((this.realCity?.atCampus||this.realCity?.atSupply)&&distance<.85){
      const lift=this.realCity.cameraFloor(camera.position.x,camera.position.z)-camera.position.y;
      if(lift>0){camera.position.y+=lift;focus.y+=lift;}
    }
    if(this.lowQuality)return;
    const radius=THREE.MathUtils.clamp(distance*(1.16-daylightMix*.36),.069,48);
    if(!this.shadowFocus||this.shadowFocus.distanceTo(focus)>radius*.18||Math.abs(radius-(this.shadowRadius||0))>radius*.22||Math.abs(daylightMix-this.shadowDaylight)>.18){
      this.shadowFocus=focus.clone();this.shadowRadius=radius;
      const s=Math.max(.38,radius*2);
      const lamp=this.shadowLight;
      this.shadowDaylight=daylightMix;
      lamp.position.set(focus.x+s*(.68-1.17*daylightMix),focus.y+s*.71,focus.z+s*(.54+.16*daylightMix));
      lamp.target.position.copy(focus);
      lamp.shadow.normalBias=.000005;
      Object.assign(lamp.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,near:.0005,far:4*s});
      lamp.shadow.camera.updateProjectionMatrix();
      this.renderer.shadowMap.needsUpdate=true;
    }
  }
  animate(now){
    if(this.destroyed)return;
    this.frameId=requestAnimationFrame(t=>this.animate(t));
    if(document.hidden)return;
    const interval=now-(this.lastFrame??now-17);
    if(this.offsetChange){this.framePanel(now);this.needsRender=true;}
    if(!this.needsRender&&!this.transition&&interval<(this.lowQuality?47:30))return;
    const elapsed=Math.min(.12,interval/1000);this.lastFrame=now;
    this.controls.dampingFactor=1-Math.pow(1-.07,elapsed*60);
    let moving=false;
    const wait=this.transition&&(
      (this.transition.waitBase&&!this.realCity)||(this.transition.waitFifth&&!this.streets.downtown));
    if(wait)this.transition.at=this.transition.lastFrame=now;
    else if(this.transition){
      const pose=advanceFlight(this.transition,now);
      this.camera.position.copy(pose.position);this.controls.target.copy(pose.target);
      if(pose.done)this.cancelFlight();
      this.camera.lookAt(pose.target);moving=true;
    }
    const changed=moving?false:this.controls.update();
    const target=this.controls.target,distance=this.controls.getDistance();
    this.adaptCamera(distance,elapsed);
    const inTransit=!!this.transition&&!this.zooming&&this.transition.targetTo.distanceTo(target)>.18;
    const usingBlock=distance<=.172&&onFifth(target,.094);
    this.streetActive=(!inTransit||usingBlock)&&this.coverage.street(target,distance,this.streetActive);
    const close=this.streetActive&&onFifth(target,.41);
    if(close)this.requestLayer(true);
    if(distance>.168||!onFifth(target,.091))this.requestLayer();
    const city=this.realCity;
    const regionalLife=!!city&&!inTransit&&distance>=.64&&this.coverage.region(target,distance);
    // Do not fetch every intervening district during a cross-city flight.
    if(city){
      city.group.visible=!usingBlock;
      if(city.group.visible)city.updateView(target,distance,close&&this.streets.downtown,inTransit,this.selectedId);
      else city.hideCampus();
      if(!this.overviewStarted&&(this.transition?.crossCity||(this.transition?.region??(distance>=3.5||target.z>27)))){
        this.overviewStarted=true;
        city.loadOverview().catch(error=>{
          if(!this.destroyed&&error.name!=='AbortError')this.onStatus({overlayFailed:true});
        });
      }
      if(!this.overlaysStarted&&city.regional&&!this.transition&&regionalLife){
        this.settledAt??=now;
        if(now-this.settledAt>400){this.overlaysStarted=true;void this.loadOverlays(city);}
      }else this.settledAt=null;
    }
    const runTraffic=regionalLife&&city.regional;
    if(this.infrastructure){
      this.infrastructure.group.visible=runTraffic;
      this.infrastructure.setHidden(!runTraffic);
      if(runTraffic)this.infrastructure.updateView(target,distance);
    }
    const traffic=runTraffic&&this.infrastructure?.update(elapsed);
    const walking=this.streets.update(city,target,this.camera.position,this.streetActive,elapsed,this.lowQuality,this.reduced,changed||moving);
    if(this.needsRender||changed||moving||walking||traffic){
      const canvas=this.renderer.domElement;
      if(canvas.width!==Math.floor(this.width*this.pixelRatio)||canvas.height!==Math.floor(this.height*this.pixelRatio)){
        this.renderer.setDrawingBufferSize(this.width,this.height,this.pixelRatio);
      }
      this.camera.updateMatrixWorld();
      this.renderer.render(this.world,this.camera);
      if(this.needsRender||changed||moving){
        this.updateLabels();
      }
      this.needsRender=false;
      if(!this.reduced&&!this.lowQuality){
        this.slow=interval>65?(this.slow||0)+1:Math.max(0,(this.slow||0)-1);
        if(this.slow>=10)this.setQuality(true);
      }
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
