import * as T from './vendor/three.module.js';
import {project} from './city-model.mjs?v=islands-5';

const tau=Math.PI*2;
const palette=new Map();
function color(hex){
  if(!palette.has(hex))palette.set(hex,new T.Color(hex));
  return palette.get(hex);
}

// Batch stationary details by tile. Each facade has its own basis so the
// cladding, ducts and signs follow the very slight rotation of each footprint.
export function batch(){
  const positions=[],colors=[],indices=[];
  let X=0,Z=0,c=1,s=0;
  function frame(x=0,z=0,angle=0){
    X=x;Z=z;c=Math.cos(angle);s=Math.sin(angle);
  }
  function quad(a,b,d,e,hex){
    const off=positions.length/3,{r,g,b:blue}=color(hex);
    for(const [x,y,z] of [a,b,d,e]){
      positions.push(X+c*x-s*z,y,Z+s*x+c*z);
      colors.push(r,g,blue);
    }
    indices.push(off,off+1,off+2,off,off+2,off+3);
  }
  function lid(x,y,z,w,d,hex){
    const a=x-w/2,b=x+w/2,l=z-d/2,r=z+d/2;
    quad([a,y,l],[a,y,r],[b,y,r],[b,y,l],hex);
  }
  function box(x,y,z,w,h,d,hex,bottom=false){
    const a=x-w/2,b=x+w/2,l=z-d/2,r=z+d/2,t=y+h;
    lid(x,t,z,w,d,hex);
    if(bottom)lid(x,y,z,w,d,hex);
    quad([a,y,r],[b,y,r],[b,t,r],[a,t,r],hex);
    quad([b,y,l],[a,y,l],[a,t,l],[b,t,l],hex);
    quad([b,y,r],[b,y,l],[b,t,l],[b,t,r],hex);
    quad([a,y,l],[a,y,r],[a,t,r],[a,t,l],hex);
  }
  function rod(a,b,r,hex,n=6){
    const axis=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)).normalize();
    const u=new T.Vector3(0,1,0);
    if(Math.abs(axis.y)>.97)u.set(1,0,0);
    u.cross(axis).normalize();
    const v=new T.Vector3().crossVectors(axis,u);
    const point=(p,k)=>new T.Vector3().fromArray(p).addScaledVector(u,r*Math.cos(k*tau/n))
      .addScaledVector(v,r*Math.sin(k*tau/n)).toArray();
    for(let k=0;k<n;k++)quad(point(a,k),point(a,k+1),point(b,k+1),point(b,k),hex);
  }
  function mesh(material,name,cast=true){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.setIndex(indices);geo.computeVertexNormals();geo.computeBoundingSphere();
    const object=new T.Mesh(geo,material);
    object.name=name;object.castShadow=cast;object.receiveShadow=true;
    return object;
  }
  return {box,quad,lid,frame,rod,mesh};
}

export function bounds(feature,origin,alignLongest=false){
  // Solar rows and angled buildings use the longest edge as their local axis.
  const p=feature.p[0].map(point=>{
    const [x,z]=project(point);
    return [(x-origin[0])*1000,(z-origin[1])*1000];
  });
  let angle=0,longest=0;
  for(let i=1;i<p.length;i++){
    const x=p[i][0]-p[i-1][0],z=p[i][1]-p[i-1][1];
    if(alignLongest){
      const length=Math.hypot(x,z);
      if(length>longest){angle=Math.atan2(z,x);longest=length;}
    }else if(Math.abs(x)>longest&&Math.abs(z)<Math.abs(x)*.05){
      angle=Math.atan(z/x);longest=Math.abs(x);
    }
  }
  const c=Math.cos(angle),s=Math.sin(angle);
  const xs=p.map(([x,z])=>x*c+z*s),zs=p.map(([x,z])=>z*c-x*s);
  const a=Math.min(...xs),b=Math.max(...xs),l=Math.min(...zs),r=Math.max(...zs);
  return {x:((a+b)*c-(l+r)*s)/2,z:((a+b)*s+(l+r)*c)/2,w:b-a,d:r-l,angle,ring:p};
}

// All parked cars share one body. Keep the per-space transform and paint
// on the GPU instead of copying the same geometry thousands of times.
export function parking(cars,material,low,name='fab21'){
  const b=batch();
  b.box(0,.16,0,1.93,.92,4.54,0xffffff);
  const pane=0x5d717f;
  for(const s of [-1,1]){
    b.quad([-.91,1.08,s*1.63],[.91,1.08,s*1.63],[.78,1.62,s*1.04],[-.78,1.62,s*1.04],pane);
    b.quad([s*.91,1.08,-1.63],[s*.91,1.08,1.63],[s*.78,1.62,1.04],[s*.78,1.62,-1.04],pane);
    if(!low)for(const z of [-1.51,1.51])
      b.quad([s*.973,0,z-.32],[s*.973,0,z+.32],[s*.973,.55,z+.32],[s*.973,.55,z-.32],0x24272a);
  }
  if(name==='storefront'){
    // Close views of short parking rows. Reuse the instanced body and tint.
    for(const s of [-1,1]){
      const z=s*2.29;
      b.box(0,.25,z,1.87,.14,.11,0x343c42);
      b.box(0,.46,z,.49,.24,.06,0xd2d4d3);
      for(const k of [-1,1]){
        b.box(.71*k,.76,z,.45,.18,.06,s===1?0xb32b2a:0xefefdb);
        b.rod([.92*k,.36,s*1.49],[.99*k,.36,s*1.49],.34,0x26292b,10);
      }
      b.box(s*.86,1.04,0,.17,.51,.08,0x3c434b);
      b.box(s*.98,1.11,-1.15,.26,.12,.22,0x555b61);
    }
  }
  b.lid(0,1.62,0,1.56,2.08,0xffffff);
  const body=b.mesh(material,'body').geometry;
  const mesh=new T.InstancedMesh(body,material,cars.length);
  const matrix=new T.Matrix4();
  for(const [i,[x,y,z,paint,angle=0]] of cars.entries()){
    mesh.setMatrixAt(i,matrix.makeRotationY(-angle).setPosition(x,y,z));
    mesh.setColorAt(i,color(paint));
  }
  mesh.name=name+'-cars';mesh.receiveShadow=true;mesh.castShadow=!low;
  return mesh;
}

// Far ridges use the same USGS elevation grid as the foreground. Sample
// the high points in each radial strip, with slight vertical exaggeration
// to keep the mountain profile readable at the map's small screen scale.
// Render behind the close-range patch without sacrificing depth precision.
function horizon(ground,low,name){
  const count=low?224:472;
  const pos=[],rgb=[],idx=[];
  const rings=[17000,15800,14600,13400,12200,11000,9800,8600,7400,6400,5400,4500,3700,3000,2400,1800,1100];
  const base=ground(0,0);
  for(const [row,r] of rings.entries()){
    const far=r/17000;
    for(let i=0;i<=count;i++){
      const angle=i/count*tau,x=Math.cos(angle),z=Math.sin(angle);
      let elevation=-Infinity;
      for(let step=0;step<4;step++){
        const d=r+step*180;
        elevation=Math.max(elevation,ground(x*d,z*d));
      }
      const y=base+(elevation-base)*1.75;
      const west=ground(x*r-320,z*r+250);
      const relief=T.MathUtils.clamp((elevation-west)*.0013,-.078,.086);
      const shade=new T.Color(0xc3a487).lerp(color(0x566c8b),T.MathUtils.smoothstep(r,3700,12200));
      shade.addScalar(relief);
      shade.lerp(color(0xdec9ae),1-T.MathUtils.smoothstep(r,5150,7950)*(.88-.19*far));
      pos.push(x*r,y,z*r);rgb.push(shade.r,shade.g,shade.b);
      const k=pos.length/3-1;
      if(row&&i)idx.push(k-count-2,k-count-1,k,k-count-2,k,k-1);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setIndex(idx);
  const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,depthWrite:false,fog:false,toneMapped:false});
  mat.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',
      '#include <project_vertex>\ngl_Position.z=gl_Position.w*.999999;');
  };
  const ridge=new T.Mesh(geo,mat);
  ridge.name=name+'-ridges';ridge.renderOrder=-90;
  return ridge;
}

export function createCampus({origin,ground,low,material,desktop=false,name,terrain,site=new T.Group(),draw,cleanup}){
  const group=new T.Group(),details=new Map();
  group.name=name+'-exterior';
  group.position.set(origin[0],0,origin[1]);group.scale.setScalar(.001);
  site.add(horizon(ground,low,name));
  group.add(site);
  // Only the desktop factory campuses opt in. Keep infrastructure separate
  // so a change of focus never rebuilds the carports, cars or landscaping.
  let disposed=false,focusX,focusZ,limit,dirty=false;
  function release(layer){
    layer.traverse(o=>{if(o.isInstancedMesh)o.dispose();o.geometry?.dispose();});
    layer.removeFromParent();
  }
  function build(layer,parts,selected){
    const b=batch();
    layer.roofs=[];
    draw({campus:parts},b,layer,selected);
    layer.add(b.mesh(material,name+'-buildings'));
  }
  function focus(target,count){
    if(!dirty&&limit===count&&Math.hypot(target.x-focusX,target.z-focusZ)<.025)return;
    limit=count;focusX=target.x;focusZ=target.z;dirty=false;
    const ranked=[];
    for(const layer of details.values()){
      if(!layer.visible)continue;
      for(const item of layer.candidates){
        const bias=layer.selected?.has(item.id) ? .025 : 0;
        item.score=Math.hypot(focusX-item.x,focusZ-item.z)-bias;
        ranked.push(item);
      }
    }
    ranked.sort((a,b)=>a.score-b.score);
    const chosen=new Set(ranked.slice(0,count).map(c=>c.id));
    const changed=[];
    for(const layer of details.values()){
      if(!layer.candidates.length)continue;
      if(layer.selected&&layer.candidates.every(c=>layer.selected.has(c.id)===chosen.has(c.id)))continue;
      if(layer.main)release(layer.main);
      layer.selected=chosen;
      changed.push(layer);
    }
    for(const layer of changed){
      layer.main=new T.Group();
      build(layer.main,layer.candidates.map(c=>c.part),chosen);
      layer.add(layer.main);
      layer.collision=layer.roofs.concat(layer.main.roofs);
    }
  }
  function add(entry){
    if(details.has(entry)||disposed)return;
    const layer=new T.Group(),other=[];
    layer.candidates=[];
    for(const part of entry.campus){
      if(!desktop||!['fab','office','plant','admin'].includes(part.role)){
        other.push(part);continue;
      }
      const {x,z}=bounds(part.feature,origin,true);
      layer.candidates.push({part,id:part.feature.i,x:origin[0]+x*.001,z:origin[1]+z*.001});
    }
    layer.roofs=[];
    if(other.length)build(layer,other);
    dirty=true;
    layer.visible=entry.group.visible;
    group.add(layer);details.set(entry,layer);
  }
  function cameraFloor(worldX,worldZ){
    const x=(worldX-origin[0])*1000,z=(worldZ-origin[1])*1000;
    let floor=-Infinity;
    for(const layer of details.values()){
      if(!layer.visible)continue;
      for(const b of layer.collision??layer.roofs){
        const dx=x-b.x,dz=z-b.z;
        const gap=Math.max(Math.abs(dx*b.c+dz*b.s)-b.u,Math.abs(-dx*b.s+dz*b.c)-b.v);
        if(gap<26)floor=Math.max(floor,b.top+1.7-Math.max(0,gap-3)*3);
      }
    }
    return floor*.001;
  }
  function setVisible(entry,visible){
    const layer=details.get(entry);
    if(layer&&layer.visible!==visible){layer.visible=visible;dirty=true;}
  }
  function remove(entry){
    const layer=details.get(entry);
    if(!layer)return;
    release(layer);details.delete(entry);dirty=true;
  }
  function dispose(){
    if(disposed)return;
    disposed=true;
    for(const entry of details.keys())remove(entry);
    group.removeFromParent();
    site.traverse(o=>{
      if(o.isInstancedMesh)o.dispose();
      o.geometry?.dispose();
      if(o.material&&o.material!==material){o.material.map?.dispose();o.material.dispose();}
    });
    terrain.dispose();cleanup?.();
  }
  return {group,terrain,add,setVisible,remove,dispose,cameraFloor,focus};
}
