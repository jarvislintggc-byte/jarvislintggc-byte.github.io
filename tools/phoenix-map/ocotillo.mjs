import * as T from './vendor/three.module.js';
import {bounds,parking,createCampus} from './campus-geometry.mjs?v=places-5';

// Exterior profiles from Maricopa County Aerials2026 and the MobileSyrup
// Ocotillo photo tour (2025-10-22). The entries, curtain-wall divisions,
// mechanical screens and planting are visual approximations in metres.
const steel=0xb6c3ca,glass=0x294e64,cream=0xd4cfc1,trim=0xf3f2ed;
const graphite=0x405059,aluminium=0xc9cdd0,spandrel=0x82929b;
const wave='763246158',diagonal='204813986';
const west=new Set(['1396105323','1461250858','1461250859']);

// Face +z outwards at every edge, including the curved northern lobby.
// Draw thin joints as face strips so they need no hidden return faces.
function panel(b,x,y,z,w,h,color){
  const l=x-w/2,r=x+w/2;
  b.quad([l,y,z],[r,y,z],[r,y+h,z],[l,y+h,z],color);
}
// OC8, 4500 S Dobson Rd. The side elevation has pale block piers
// between reflective window pairs and taller, separate ground-floor panes.
function oc8Side(b,w,base,height,low){
  const step=(height-1)/4,count=Math.round(w/4.7);
  panel(b,0,base-1,.13,w,height+1,0xd1d4d3);
  panel(b,0,base+height-.75,.25,w,1.25,trim);
  if(w<3.4)return;
  const bay=w/count;
  for(let j=0;j<4;j++){
    const y=base+j*step+(j?1.43:.46),h=step*(j?.43:.69);
    const tone=[0x386783,0x357eb4,0x3789c2,0x468fca][j];
    if(!low)panel(b,0,y-.16,.18,w,.12,spandrel);
    for(let k=0;k<count;k++){
      const x=(k+.5)*bay-w/2,d=bay*(j?.72:.61);
      panel(b,x,y,.2,d,h,tone);
      if(low)continue;
      panel(b,x,y+h,.23,d+.1,.11,trim);
      if(j)panel(b,x,y,.24,.17,h,aluminium);
      else panel(b,x,y+h*.76,.24,d,.1,aluminium);
    }
  }
}
function facade(b,ring,top,height,role,low,id){
  const office=role==='admin',plant=role==='plant',base=top-height;
  const outward=ring.reduce((s,[x,z],i)=>i?s+ring[i-1][0]*z-ring[i-1][1]*x:0,0)>0?Math.PI:0;
  for(let i=1;i<ring.length;i++){
    const [x,z]=ring[i-1],[X,Z]=ring[i],w=Math.hypot(X-x,Z-z);
    if(w<.35)continue;
    b.frame((x+X)/2,(z+Z)/2,Math.atan2(Z-z,X-x)+outward);
    // Leave the short entrance segment behind the glazed vestibule intact.
    if(id===diagonal&&i!==5){
      oc8Side(b,w,base,height,low);
      continue;
    }
    const curved=id===wave&&i>=2&&i<=32;
    const skin=curved?glass:office?0xbfc2c3:west.has(id)?0xd2d4d1:cream;
    panel(b,0,base-1,.13,w,height+1,skin);
    if(low){
      panel(b,0,top-.75,.25,w,1.25,trim);
      if(office||curved){
        const n=office?4:6,step=(height-1)/n;
        for(let j=0;j<n;j++)panel(b,0,base+j*step+.88,.24,w,step-1,glass);
      }else if(plant&&w>8){
        panel(b,0,top-4.6,.2,w,1.8,spandrel);
        panel(b,0,base-.3,.2,w,2.4,0x948f82);
        // Preserve the tall panel rhythm without extruding the piers.
        const divisions=Math.ceil(w/20);
        for(let k=1;k<divisions;k++){
          const u=w*(k/divisions-.5);
          panel(b,u,base,.27,1.15,height-.6,aluminium);
          if(w/divisions>10)panel(b,u-w/divisions/2,base+4,.24,7.8,3.65,graphite);
        }
      }
      continue;
    }
    b.box(0,top-.75,0,w+.06,1.25,.72,trim);
    if(curved||office){
      // Darker spandrels under the pale sky-facing panes. The continuous
      // band at the curved lobby wraps each short OSM arc segment.
      const floors=curved?6:4,step=(height-1)/floors;
      for(let j=0;j<floors;j++){
        const y=base+j*step,tone=(curved?[0x1e435b,0x265875,0x2b658a,0x3677a0,0x458bb3,0x569ac2]:
          [0x254555,0x355b70,0x416982,0x507890])[j];
        const sill=curved?.32:1.56;
        panel(b,0,y+sill,.2,w,step-sill,tone);
        if(office){
          const panes=Math.ceil(w/2.25);
          for(let k=0;k<panes;k++){
            const u=w*((k+.5)/panes-.5);
            const tint=(k+j*3)%7;
            if(tint<2)panel(b,u,y+sill,.222,w/panes-.09,step-sill,tint?0x355366:0x42677d);
          }
        }
        b.box(0,y+sill-.16,.24,w,.19,curved?.15:.66,aluminium);
        panel(b,0,y+sill+(step-sill)*.72,.24,w,.085,graphite);
      }
      const count=Math.ceil(w/2.25);
      for(let j=0;j<count;j++){
        const u=w*(j/count-.5);
        if(!curved&&j%5===0)b.box(u,base,.23,.5,height-.72,.74,trim);
        else panel(b,u,base,.28,.101,height-1,graphite);
      }
      continue;
    }
    if(w<5)continue;
    const bays=Math.ceil(w/(plant?10:7));
    for(let j=1;j<bays;j++)
      panel(b,w*(j/bays-.5),base,.17,.09,height-1,spandrel);
    b.box(0,base-.3,.08,w,2.4,.45,0x948f82);
    if(!plant){
      panel(b,0,base+3,.22,w-.7,1.35,glass);
      continue;
    }
    // Largely opaque panelled fab envelope, darker recessed ventilation
    // banks and full-height vertical piers along the long elevations.
    if(w<21)continue;
    b.box(0,top-4.6,.16,w,1.8,.43,0x94a1a9);
    for(let j=0;j<bays;j+=2){
      const u=w*(j/bays-.5);
      b.box(u,base,.5,1.55,height-.6,1.2,aluminium);
      if(j+1>=bays)continue;
      const v=u+w/bays;
      panel(b,v,base+4,.2,8,3.65,graphite);
      for(let k=1;k<6;k++)panel(b,v,base+4+k*.57,.24,8,.1,spandrel);
      b.box(v,base+7.67,.31,8.6,.24,.86,steel);
    }
  }
}

// Western twin halls have uninterrupted roof membranes between the narrow
// mechanical galleries. Don't run the older diagonal halls' racks across them.
function westHall(b,id,top,low){
  const long=id==='1461250858';
  const half=long?216:id==='1396105323'?79:53;
  const offset=id==='1396105323'?-10:0;
  if(id==='1461250859')b.frame(-784,850,1.55);
  for(const side of [-1,1]){
    const v=side*(id==='1396105323'?60:55);
    b.box(offset,top,v,2*half,1.1,10,spandrel);
    for(const t of [-3.8,3.8])b.box(offset,top+1.1,v+t,2*half,.89,.74,aluminium);
    for(let u=offset-half+9;u<offset+half-6;u+=18){
      b.box(u,top+1.1,v,13,3.4,6,steel);
      b.lid(u,top+4.55,v,12,5,graphite);
      if(!low)for(const k of [-4,0,4])b.lid(u+k,top+4.6,v,3.4,4.4,0x8c9ba4);
      if(side<0){
        b.rod([u-7.6,top+1,v],[u-7.6,top+8.7,v],1.04,trim,6);
        b.lid(u-7.6,top+8.75,v,1.42,1.42,graphite);
      }
    }
  }
  for(const u of long?[-46,212]:[offset-5]){
    b.box(u,top,0,4,1.15,103,spandrel);
    for(const k of [-1,1])b.box(u+k,top+1.15,0,1.34,.91,103,trim);
  }
}

// The older NW–SE pair shares one axis. The 2026 aerial shows two
// uninterrupted pale roof fields, a single cross connection and stepped
// equipment galleries on their long edges.
function diagonalHalls(b,top,low){
  b.frame(-600,135,.765);
  for(const side of [-1,1]){
    const row=side*39;
    b.box(110,top,row,216,1.1,12,spandrel);
    for(const k of [-4.7,-3.4,4.6])b.box(110,top+1.1,row+k,216,1.25,1,steel);
    for(let u=8;u<=214;u+=14){
      b.box(u,top+1.12,row,10.8,3.2,6,trim);
      b.lid(u,top+4.36,row,9.4,4.9,graphite);
      if(!low)for(const dx of [-2.35,2.35])b.lid(u+dx,top+4.42,row,4.1,4.4,steel);
      if(side>0){
        b.rod([u-6,top+1,row],[u-6,top+9,row],.98,aluminium);
        b.lid(u-6,top+9.04,row,1.4,1.4,graphite);
      }
    }
    b.box(125,top,side*57,80,3.2,19,steel);
    for(let u=91;u<=161;u+=14){
      b.box(u,top+3.2,side*57,12.4,2.9,17,trim);
      b.lid(u,top+6.15,side*57,9,12,aluminium);
    }
  }
  for(const u of [6,110,213]){
    b.box(u,top,0,4,1.12,66,spandrel);
    for(const k of [-1,1])b.box(u+k,top+1.12,0,1.4,.84,66,steel);
  }
}

function officeRoof(b,id,top){
  if(id===diagonal){
    // Three-sided raised screen, four parallel equipment runs and two
    // separate rooftop rooms seen above the chamfered rear elevation.
    b.box(30,top,-9,1.3,3.55,78,aluminium);
    for(const v of [-48,30])b.box(5,top,v,51,3.55,1.4,aluminium);
    for(const v of [-36,-25,5,16]){
      const w=v===-36?16:24;
      b.box(3,top,v,w,1.65,2.4,steel);
      b.lid(3,top+1.68,v,w-1,1.7,0x64747d);
    }
    b.box(26,top,-12,7,3.8,10,spandrel);
    b.box(-15,top,27,10,3.8,6,spandrel);
    for(let v=-13;v<31;v+=6)b.box(-40,top,v,6,1.25,4,0xb6a28a);
    return;
  }
  if(id==='680754170'){
    for(const u of [-60,-25,18,54]){
      b.box(u,top,0,14,2.85,16,0x939a9b);
      b.lid(u,top+2.88,0,13.6,15.6,trim);
    }
  }else for(let u=-29;u<=32;u+=12)b.box(u,top,15,9,2.3,14,steel);
}

// The diagonal office has a short enclosed connector to the main halls.
function connector(b,y){
  b.frame(-385.5,242.8,2.339);
  b.box(0,y+10,0,44,4.3,5.2,steel,true);
  b.box(0,y+11,0,44,2.65,5.38,glass);
  for(let x=-20;x<22;x+=4)b.box(x,y+10,0,.22,4.4,5.51,trim);
  for(let j=0;j<6;j++){
    const section=t=>[14.3+Math.cos(t)*1.3,Math.sin(t)*2.63];
    const [a,p]=section(j*Math.PI/6-Math.PI*.5);
    const [h,q]=section((j+1)*Math.PI/6-Math.PI*.5);
    b.quad([-22,y+a,p],[22,y+a,p],[22,y+h,q],[-22,y+h,q],0x90a9b9);
  }
}

function entrance(b,y,x,z,angle,lobby,sign){
  b.frame(x,z,angle);
  const width=lobby?15:12;
  b.box(0,y-.35,1,width,.5,5,0xb69f89);
  b.box(0,y,1.05,width-1,5,2.6,glass);
  for(let j=-3;j<=3;j++)b.box(j*1.5,y,2.42,.105,5.1,.19,aluminium);
  b.box(0,y+3.45,2.46,width-1,.17,.16,aluminium);
  b.box(0,y+5.1,2.3,width+3,.61,6,trim,true);
  b.box(0,y+5.08,5.3,width+3,.22,.12,graphite);
  for(const side of [-1,1]){
    b.box(side*width*.46,y-.4,4.3,.42,5.7,.42,steel);
    const u=side*(width/2+4);
    b.box(u,y-.45,4,5,.86,3,0xa48f77);
    b.box(u,y+.4,4,4.65,.09,2.68,0xac8f67);
    b.rod([u,y+.48,4],[u,y+4.8,4],.32,0x487350);
    for(const dir of [-1,1]){
      b.rod([u,y+2,4],[u+dir*.78,y+2.35,4],.18,0x487350);
      b.rod([u+dir*.78,y+2.35,4],[u+dir*.78,y+3.5+dir*.36,4],.18,0x487350);
    }
  }
  if(lobby){
    b.box(11,y-.4,4,3.6,3.95,3.6,0x0274bc);
    sign(x,z,angle,11,y+1.78,5.82,3.16);
  }else sign(x,z,angle,0,y+17.4,1.1,10.5);
}

// Intersect a roof-parallel line with the actual polygon. Keep the long
// equipment banks on the inset spans of stepped and diagonal roofs.
function roof(b,shape,top,plant,low,id){
  const {x,z,angle,ring,d,w}=shape,c=Math.cos(angle),s=Math.sin(angle);
  const points=ring.map(([u,v])=>[(u-x)*c+(v-z)*s,(v-z)*c-(u-x)*s]);
  b.frame(x,z,angle);
  if(west.has(id))return westHall(b,id,top,low);
  if(id==='19998882')return diagonalHalls(b,top,low);
  if(id===wave)return;
  function spans(row,points,visit){
    const cuts=[];
    for(let i=1;i<points.length;i++){
      const [a,l]=points[i-1],[r,h]=points[i];
      if((l>row)!==(h>row))cuts.push(a+(row-l)*(r-a)/(h-l));
    }
    cuts.sort((a,b)=>a-b);
    for(let i=1;i<cuts.length;i+=2)visit(cuts[i-1],cuts[i]);
  }
  if(plant&&!low){
    const across=points.map(([a,l])=>[l,a]);
    for(let u=-w/2+18;u<w/2-8;u+=72)spans(u,across,(start,end)=>{
      if(end-start<38)return;
      const mid=(start+end)/2;
      for(let v=start+6;v<end-3;v+=11)b.box(u,top,v,5,5.3,.9,steel);
      b.box(u,top+5,mid,5,.5,end-start-4,0x73848c);
      for(const k of [-1,0,1])b.box(u+k*1.48,top+5.5,mid,1.12,1.15,end-start-4,trim);
    });
  }
  for(const v of (plant?[-.32,.32]:[0])){
    const row=d*v;
    spans(row,points,(a,l)=>{
      const start=a+8,end=l-8;
      if(end-start<12)return;
      const mid=(end+start)/2;
      b.box(mid,top,row,end-start,.72,9,0x87959b);
      if(low) return;
      if(plant)for(const offset of [-3.7,-2.65])
        b.box(mid,top+.75,row+offset,end-start,1,.84,steel);
      for(let u=start+6;u<end-5;u+=15){
        b.box(u,top+.7,row+1,10,plant?3.2:2,5.4,steel);
        b.lid(u,top+(plant?3.95:2.75),row+1,8.6,4,0x586a72);
        for(const k of [-2,2])b.rod([u+k,top+2,row+1],[u+k,top+(plant?4.1:3),row+1],1.55,0x87959b,8);
        if(plant&&v<0){
          b.box(u-5.8,top+.7,row,2.5,4,3,trim);
          b.rod([u-5.8,top+4,row],[u-5.8,top+10,row],.94,steel,8);
          b.box(u-5.8,top+10,row,1.65,.14,1.65,0x46555c);
        }
      }
    });
  }
}

// Front walk and planting beds between the diagonal office and its
// drop-off loop. Local offsets follow the footpaths on tile -5595_1662.
// Planting is illustrative. Sample the slope instead of floating a flat pad.
function forecourt(b,ground){
  const a=-2.373,c=Math.cos(a),s=Math.sin(a);
  const level=(x,z)=>ground(-289.5+c*x-s*z,203.2+s*x+c*z);
  const point=(x,z,h)=>[x,level(x,z)+h,z];
  b.frame(-289.5,203.2,a);
  function strip(l,r,v,w,h,col){
    b.quad(point(l,v,h),point(l,w,h),point(r,w,h),point(r,v,h),col);
  }
  for(let i=-7;i<5;i++){
    const l=i*10;
    strip(l,l+10,.6,13.3,.10,0xba9a7c);
    strip(l,l+10,1,3.1,.14,0xe1d6be);
    strip(l,l+10,13.2,16.1,.14,0xd6cabc);
    strip(l,l+10,16.1,16.35,.16,trim);
    strip(l,l+.06,13.2,16,.165,0x9d938b);
  }
  strip(-7,7,1,16.1,.19,0xe3dbca);
  for(let k=-4;k<=4;k++)strip(k*1.14-.36,k*1.14+.36,17.5,25.2,.28,0xeeeae0);
  for(const x of [-63,-51,-39,-27,-15,14,26,38]){
    const z=8+Math.sin(x)*1.3,y=level(x,z);
    b.rod([x,y,z],[x+.35,y+4.1,z],.23,0x725845,6);
    for(let k=0;k<7;k++){
      const u=x+Math.cos(k*2.4)*1.65,v=z+Math.sin(k*2.4)*1.45,h=y+3.45+k*.26;
      b.rod([x,y+1.75,z],[u,h+.38,v],.085,0x725845,4);
      const edge=(j,r,t)=>[u+r*Math.cos(j*Math.PI/3),h+t,v+r*Math.sin(j*Math.PI/3)];
      const col=[0x556336,0x708044,0x7a8f56,0x687d4e][k%4];
      for(let j=0;j<6;j++){
        b.quad(edge(j,.48,-.68),edge(j+1,.48,-.68),edge(j+1,1.8,.48),edge(j,1.8,.48),col);
        b.quad(edge(j,1.8,.48),edge(j+1,1.8,.48),edge(j+1,.12,1.76),edge(j,.12,1.76),col);
      }
    }
    for(const dx of [-3.4,-1.8,1.8,3.4]){
      const u=x+dx,l=level(u,11.2);
      b.rod([u,l,11.2],[u,l+.98,11.2],.83,0x66723c,6);
      b.lid(u,l+1,11.2,1.22,1.22,0x818d50);
    }
  }
}

const paints=[0xffffff,0xaeb7ba,0x424a59,0x84665e,0xf6f3e7,0x355a78];
function canopy(b,{x,z,w,d,angle},top,ground,cars,low){
  const c=Math.cos(angle),s=Math.sin(angle);
  b.frame(x,z,angle);
  for(let u=-w/2+3;u<w/2;u+=9){
    const y=ground(x+u*c,z+u*s);
    b.box(u,y-.4,0,.44,top-y,.44,steel);
    b.lid(u,top+.045,0,.16,d,steel);
  }
  b.lid(0,top+.05,0,w,.22,steel);
  for(let i=0;i<Math.floor(w/3);i++){
    if(i%5===2||low&&i%2)continue;
    const u=3*i-w/2+1.5;
    for(const v of d>9?[-2.6,2.6]:[0]){
      const X=x+u*c-v*s,Z=z+u*s+v*c;
      cars.push([X,ground(X,Z)+.08,Z,paints[(i+Math.round(Math.abs(x)))%paints.length],angle]);
    }
  }
  for(const k of [-1,1]){
    const u=k*(w/2+2),y=ground(x+u*c,z+u*s);
    b.box(u,y,0,.45,4.48,.45,0x73543c);
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3,h=a+Math.PI/3;
      const edge=t=>[u+3.1*Math.cos(t),y+4.4,3.1*Math.sin(t)];
      if(!low)b.quad(edge(h),edge(a),[u,y+2.7,.05],[u,y+2.7,-.05],0x596b38);
      b.quad(edge(a),edge(h),[u+1.4*Math.cos(h),y+6.8,1.4*Math.sin(h)],
        [u+1.4*Math.cos(a),y+6.8,1.4*Math.sin(a)],0x738444);
    }
    b.lid(u,y+6.8,0,2.5,2.5,0x899553);
  }
}

function terrainMaterial(origin){
  const mat=new T.MeshStandardMaterial({roughness:1,side:T.DoubleSide});
  mat.onBeforeCompile=shader=>{
    shader.uniforms.siteOrigin={value:new T.Vector2(...origin)};
    shader.vertexShader='varying vec2 siteXZ; uniform vec2 siteOrigin;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\nsiteXZ=(position.xz-siteOrigin)*1000.;');
    shader.fragmentShader='varying vec2 siteXZ;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      vec2 p=siteXZ;
      float grain=fract(dot(fract(floor(p*.7)*vec2(.1031,.1137)),vec2(31.3,37.1)));
      float edge=max(max(-1080.-p.x,p.x-388.),max(-190.-p.y,p.y-1030.));
      float lot=max(max(-245.-p.y,p.y-582.),max(p.x-320.,p.y-p.x-595.));
      vec3 paving=mix(vec3(.27,.285,.292),vec3(.52,.475,.397),smoothstep(0.,8.,lot));
      vec3 sand=mix(vec3(.52,.396,.25),vec3(.28,.334,.155),smoothstep(360.,540.,p.x));
      diffuseColor.rgb=mix(paving,sand,smoothstep(-25.,135.,edge))*(.95+.10*grain);
    `);
  };
  return mat;
}

export function createOcotillo({origin,ground,low,material,onTile,desktop=false}){
  let signMaterial,disposed=false;
  function draw(entry,b,layer,selected){
    const cars=[];
    function sign(x,z,angle,u,y,v,w){
      if(typeof document==='undefined')return;
      if(!signMaterial){
        const src=new URL('./photos/identity-co-intel-ocotillo.png',import.meta.url);
        const map=new T.TextureLoader().load(src.href,()=>{if(!disposed)onTile?.();});
        map.colorSpace=T.SRGBColorSpace;
        // Crop the existing catalogue image to the wordmark. Keep one
        // texture and material shared by both signs across tile changes.
        map.offset.set(.235,.283);map.repeat.set(.566,.448);
        signMaterial=new T.MeshBasicMaterial({map,toneMapped:false});
      }
      const plate=new T.Mesh(new T.PlaneGeometry(w,w*.446),signMaterial);
      const c=Math.cos(angle),s=Math.sin(angle);
      plate.position.set(x+u*c-v*s,y,z+u*s+v*c);
      plate.rotation.y=-angle;
      plate.name='ocotillo-wordmark';
      layer.add(plate);
    }
    for(const {feature,role,top,height} of entry.campus){
      const shape=bounds(feature,origin,true);
      // Several of the diagonal halls are split across the short axis.
      if(role==='plant'&&!west.has(feature.i)&&shape.w<shape.d){
        [shape.w,shape.d]=[shape.d,shape.w];
        shape.angle+=Math.PI/2;
      }
      if(role==='solar'){
        canopy(b,shape,top,ground,cars,low);
        continue;
      }
      const {x,z,w,d,angle,ring}=shape;
      layer.roofs.push({x,z,u:w/2,v:d/2,c:Math.cos(angle),s:Math.sin(angle),top:top+(role==='plant'?11:4)});
      const id=feature.i;
      const simple=low||(selected&&!selected.has(id));
      facade(b,ring,top,height,role,simple,id);
      if(role==='admin'){
        b.frame(x,z,angle);
        officeRoof(b,id,top);
      }else roof(b,shape,top,role==='plant',simple,id);
      if(id===diagonal){
        connector(b,top-height);
        if(!simple){
          forecourt(b,ground);
          entrance(b,top-height,-289.5,203.2,-2.373,false,sign);
        }
      }else if(id===wave&&!simple)entrance(b,top-height,-767.7,44.5,Math.PI,true,sign);
    }
    if(cars.length)layer.add(parking(cars,material,low,'ocotillo'));
  }
  return createCampus({origin,ground,low,material,desktop,name:'ocotillo',draw,terrain:terrainMaterial(origin),
    cleanup(){disposed=true;signMaterial?.map.dispose();signMaterial?.dispose();}
  });
}
