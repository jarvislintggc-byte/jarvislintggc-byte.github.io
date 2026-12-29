// Street details share the regional Three scene, depth buffer and camera.
// Local coordinates in metres keep the moving figures precise even at the
// far side of the Valley. Each neighbourhood owns just one moving buffer.
import * as T from './vendor/three.module.js';
import {project,displayZ} from './city-model.mjs?v=islands-5';
import {hasPin} from './model.mjs?v=sort-1';
import {roadWidth} from './real-city.mjs?v=places-5';

const {sin,cos,PI,sqrt,abs,min,max,pow,round,floor,hypot}=Math, tau=2*PI;
const clamp=(x,a,b)=>max(a,min(b,x)), lerp=(x,y,t)=>x+(y-x)*t,mod=(a,n)=>((a%n)+n)%n;
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const mix=(a,b,t)=>add(mul(a,1-t),mul(b,t)),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const unit=a=>mul(a,1/(sqrt(dot(a,a))||1)),Y=[0,1,0];

export const FIFTH=project([-112.067483,33.457263]);
export const onFifth=({x,z},r=.12)=>hypot(x-FIFTH[0],z-FIFTH[1])<r;
// First-order fit to the local 3DEP sample in the 5th Street block.
export const fifthGround=(x,z)=>.03173742+(x-FIFTH[0])*.0016+(z-FIFTH[1])*.00041;

// Project verified locations once, independent of temporary search filters.
// Camera and pin coordinates here use kilometres, including the Casa inset.
export function siteCoverage(rows,views){
 const points=rows.filter(hasPin).map(row=>{
   const [x,z]=views?.get(row.id)?.origin??project(row.position);
   return [x,displayZ(z)];
 });
 let lastX,lastZ,nearest=Infinity;
 function distanceToSite({x,z}){
   if(x!==lastX||z!==lastZ){
     lastX=x;lastZ=z;
     let squared=Infinity;
     for(const [u,v] of points)squared=min(squared,(x-u)**2+(z-v)**2);
     nearest=sqrt(squared);
   }
   return nearest;
 }
 return {
   // The 50 m margin avoids rebuilding all actor buffers at a boundary.
   street:(target,range,active=false)=>range<.64&&distanceToSite(target)<=(active?.35:.30),
   region:(target,range)=>range<=40&&distanceToSite(target)<=range*.75
 };
}

export function createStreets(sites=[]){
 // A divided road can be mapped as two lines. Keep automatic sidewalk
 // planting out of the full carriageway when a place models it explicitly.
 const paved=sites.filter(site=>site.roadbed).map(({origin:[x,z],roadbed:[l,n,r,s]})=>
   [x+l*.001,displayZ(z)+n*.001,x+r*.001,displayZ(z)+s*.001]);
 const group=new T.Group(),material=new T.MeshStandardMaterial({
   side:T.DoubleSide,vertexColors:true,roughness:.83
 });
 group.name='street-details';
 // Procedural variety is restricted to plant shapes and gravel.
 let seed=3217;
const random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296),rnd=(a,b)=>lerp(a,b,random()),pick=a=>a[floor(random()*a.length)];
 const channel=Array.from({length:256},(_,i)=>new T.Color(i*0x010101).r);
 const batch=(size=72000)=>({data:new Float32Array(size),index:0});
 const staging=batch();
 let mesh=staging,live;
 function geometry(source,dynamic=false){
   const geo=new T.BufferGeometry();
   const buffer=new T.InterleavedBuffer(dynamic?source.data:source.data.slice(0,source.index),9);
   if(dynamic)buffer.setUsage(T.DynamicDrawUsage);
   for(const [i,name] of ['position','normal','color'].entries())
     geo.setAttribute(name,new T.InterleavedBufferAttribute(buffer,3,i*3));
   if(dynamic)geo.setDrawRange(0,0);
   return geo;
 }
 function finish(parent,cast=true){
   const m=new T.Mesh(geometry(mesh),material);
   m.castShadow=cast;m.receiveShadow=true;
   parent.add(m);
   mesh=batch();
   return m;
 }
 function disposal(layer){
   layer.traverse(o=>{if(o.isInstancedMesh)o.dispose();o.geometry?.dispose()});
   layer.removeFromParent();
 }
 function vert(p,n,c){
   const b=mesh.data;let i=mesh.index;
   b[i++]=p[0];b[i++]=p[1];b[i++]=p[2];b[i++]=n[0];b[i++]=n[1];b[i++]=n[2];
   b[i++]=channel[c>>16];b[i++]=channel[(c>>8)&255];b[i++]=channel[c&255];mesh.index=i;
 }
 function tri(a,b,c,col,k=0,d=null){
   if(mesh.index+60>=mesh.data.length){const bigger=new Float32Array(mesh.data.length*2);bigger.set(mesh.data);mesh.data=bigger}
   const n=unit(cross(sub(b,a),sub(c,a)));
   vert(a,n,col,k);vert(b,n,col,k);vert(c,n,col,k);
   if(d){vert(c,n,col,k);vert(d,n,col,k);vert(a,n,col,k)}
 }
 const quad=(a,b,c,d,col,k)=>tri(a,b,c,col,k,d);
 const slab=(x,y,z,w,l,col,k=0)=>quad([x-w/2,y,z-l/2],[x+w/2,y,z-l/2],[x+w/2,y,z+l/2],[x-w/2,y,z+l/2],col,k);
 function prism(B,T,col,k=0){
  for(let i=0;i<4;i++){let j=(i+1)%4;quad(B[i],B[j],T[j],T[i],col,k)}
  quad(...T,col,k);quad(...B,col,k);
 }
 function box(x,y,z,w,h,l,c,k=0,tw=w,tl=l,tz=z){
   const ring=(y,w,l,z)=>[[x-w/2,y,z-l/2],[x+w/2,y,z-l/2],[x+w/2,y,z+l/2],[x-w/2,y,z+l/2]];
   prism(ring(y,w,l,z),ring(y+h,tw,tl,tz),c,k);
 }
 function rod(a,b,r,c,r2=r,n=7,k=0){
   const d=unit(sub(b,a)),u=unit(cross(d,abs(d[0])>.8?Y:[1,0,0])),v=cross(d,u);
   let A=add(a,mul(u,r)),B=add(b,mul(u,r2));
   for(let i=1;i<=n;i++){
     let ang=tau*i/n,off=add(mul(u,cos(ang)),mul(v,sin(ang))),C=add(a,mul(off,r)),D=add(b,mul(off,r2));
     quad(A,B,D,C,c,k);tri(b,B,D,c,k);A=C;B=D;
   }
 }
 function post(x,y,z,r,h,c,top=r,n=7){rod([x,y,z],[x,y+h,z],r,c,top,n)}
 function orb(x,y,z,w,h,l,c,n=6,levels=4){
   const p=(v,i)=>[x+w*cos(tau*i/n)*sin(v),y+h*cos(v),z+l*sin(tau*i/n)*sin(v)];
   for(let j=0;j<levels;j++){
     const a=j*PI/levels,b=(j+1)*PI/levels;
     for(let i=0;i<n;i++){
       if(j===0)tri(p(a,i),p(b,i),p(b,i+1),c);
       else if(j===levels-1)tri(p(a,i),p(a,i+1),p(b,i),c);
       else quad(p(a,i),p(b,i),p(b,i+1),p(a,i+1),c);
     }
   }
 }
 const cream=0xffedcd,sand=0xe3ad7a,rust=0xc26842,turq=0x23756b,iron=0x3a464b,asphalt=0x716e73,pave=0xf0d6b4,glass=0x305465;

 function downtown(block){
   seed=3217;
   const layer=new T.Group(),neighbours=new T.Group();
   layer.name='osm-850-pbc';layer.add(neighbours);
   layer.matrixAutoUpdate=false;
   layer.matrix.set(.001,0,0,FIFTH[0], .0000016,.001,.00000041,.03189742, 0,0,.001,FIFTH[1], 0,0,0,1);
   layer.matrixWorldNeedsUpdate=true;
   group.add(layer);
 // The mountain silhouettes use the three depth bands of the local 3DEP
 // profile. Vertical relief is exaggerated for legibility at street level.
 for(let j=2;j>=0;j--){
   const distance=345+j*137,colors=[0x9e5d50,0xaf6860,0xb17a7d];
   let previous;
   for(const [i,slope] of block.ridge.entries()){
     const a=(i-86)*PI/180,h=(2*slope[j]+(block.ridge[i-1]||slope)[j]+(block.ridge[i+1]||slope)[j])*distance*.000113;
     const point=[distance*sin(a),h,-distance*cos(a)];
     const bottom=[point[0]*.87,-5,point[2]*.87];
     if(previous)quad(previous[0],point,bottom,previous[1],colors[j],4);
     previous=[point,bottom];
   }
 }
 slab(0,-.05,0,1800,1740,0xcd9d74);
 for(const [name,points] of block.streets){
   if(['North 5th Street','East McKinley Street','East Garfield Street','East Roosevelt Street'].includes(name))continue;
   for(let i=1;i<points.length;i++){
     const [x,z]=points[i-1],[X,Z]=points[i],length=hypot(X-x,Z-z)||1;
     const dx=(Z-z)*4/length,dz=(x-X)*4/length;
     quad([x+dx,0,z+dz],[x-dx,0,z-dz],[X-dx,0,Z-dz],[X+dx,0,Z+dz],asphalt,3);
   }
 }
   finish(neighbours,false);
 // Build the actual OSM rings, including concavities and courtyard holes.
 // Only the 850 building has independently verified facade features.
 const landmark='1070097442';
   for(const special of [false,true]){
 for(const {id,rings,faces,metres} of block.frontages){
   if((id===landmark)!==special)continue;
   const height=special?30:metres;
   const roof=rings.flat().map(([x,z])=>[x,height,z]);
   for(const [a,b,c] of faces)tri(roof[a],roof[b],roof[c],0xe9dfcd);
   for(const ring of rings)for(let i=0;i<ring.length;i++){
     const [x,z]=ring[i],[X,Z]=ring[(i+1)%ring.length];
     const length=hypot(X-x,Z-z);
     const east=special&&x>-15&&X>-15;
     const bottom=east?4.63:0;
     quad([x,bottom,z],[X,bottom,Z],[X,height,Z],[x,height,z],
       special?0x2f5966:metres>=12?0xb3b2a9:0xd7ae91,special?1:0);
     if(special||length<4||hypot(x,z)>160)continue;
     const ox=(Z-z)*.045/length,oz=(x-X)*.045/length;
     // Generic glazing on unsurveyed buildings is an illustrative material.
     for(let y=1;y<height-1.5;y+=3.4){
       const a=[x+.04*(X-x)+ox,y,z+.04*(Z-z)+oz],b=[X+.04*(x-X)+ox,y,Z+.04*(z-Z)+oz];
       quad(a,b,add(b,[0,1.35,0]),add(a,[0,1.35,0]),0x416576,1);
     }
   }
 }
   if(!special)finish(neighbours);
   }
 // Seven storeys with a glazed podium, metal fins and a folded copper portal.
 // Storey heights and facade spacing are visual estimates, not a survey.
 for(let i=0;i<7;i++){
   box(-30.45,4.62+i*3.6,13.77,19.91,.34,2.11,0x8a8277);
 }
 box(-56.8,29.92,-7.2,87.8,.7,36.7,0xddd9cf);
 box(-57,30.62,-7.2,68,3,25,0xb1b4ac);
 for(let story=0;story<7;story++){
   const y=4.62+story*4.15;
   box(-13.52,y,-7.1,.68,.53,36.55,0xc5cbca);
   box(-57.7,y,10.97,87.94,.55,.48,0x637276);
 }
 for(let z=-25;z<11;z+=1.32)box(-13.38,4.8,z,1.19,26.7,.13,0x958878);
 for(let x=-101;x<-14.5;x+=1.58)box(x,4.8,11.32,.15,26.4,1.29,0x958b80);
 box(-15.92,0,-7.1,.32,4.75,36.3,glass,1);
 for(let z=-24.9;z<11;z+=1.55)box(-15.66,.15,z,.19,4.55,.075,iron);
 for(const z of [-23,-16,-10,1.2,8.7])post(-13.48,.15,z,.35,4.64,0xddc7a8,.35,12);
 box(-14.6,4.53,-7,3.2,.26,36,0x966448);
 for(const s of [-1,1]){
   const side=-4.5+s*3.68;
   quad([-12.43,.15,side],[-12.43,3.64,side+.91*s],[-15.64,4.42,side+1.13*s],[-15.64,.15,side+.6*s],0xaf5233);
   quad([-12.43,.15,side],[-12.43,3.64,side+.91*s],[-12.43,3.64,side+1.45*s],[-12.43,.15,side+.48*s],rust);
 }
 box(-13.99,3.62,-4.5,3.22,.81,10.31,0xb05735);
 function digits(x,y,z,s){
  let a=0;
  for(const letter of ['abcdefg','acdfg','abcdef']){
   let p=z-a*s*1.56;
   for(const [id,v,h,t] of [['a',2,0,1],['b',1.5,.5,0],['c',.5,.5,0],['d',0,0,1],['e',.5,-.5,0],['f',1.5,-.5,0],['g',1,0,1]]){
     if(letter.includes(id))box(x,y+(v-(t?.06:.5))*s,p-h*s,.1,(t?.13:1)*s,(t?1:.14)*s,cream,2);
   }
   a++;
  }
 }
 box(-14.36,2.85,-4.5,.27,.49,4.08,0x285350);
 digits(-14.15,2.934,-4.25,.16);
 for(const s of [-1,1]){
   const cz=-4.5+s*.72;
   box(-15.48,.16,cz,.32,3.12,1.43,0x2d4943);
   box(-15.307,.25,cz,.04,2.94,1.27,0x306679,1);
   box(-15.268,1.16,cz,.054,.085,1.31,0xb3a781);
   box(-15.255,.16,cz,.075,.19,1.3,0x80745e);
   post(-15.18,.924,-4.5+s*.18,.024,.72,0xffcc74);
   for(const y of [1.03,1.55])box(-15.238,y,-4.5+s*.18,.12,.028,.033,0xffcc74);
   box(-15.09,.15,-4.5+s*1.77,1.25,3.19,.43,0xd9905c);
   box(-14.42,2.36,-4.5+s*1.77,.1,.34,.185,0xffe6aa,2);
   box(-14.38,.16,-4.5+s*2.58,.84,.65,.81,0xbc6444,0,1,1);
   box(-14.38,.81,-4.5+s*2.58,1.03,.059,1.03,0xf6c698);
   for(let j=0;j<14;j++){
    const a=j*2.4,tip=[-14.38+.51*cos(a),1.34+.4*cos(2.3*j),-4.5+s*2.58+.51*sin(a)];
    const m=[-14.38,1,-4.5+s*2.58],o=[-.12*sin(a),0,.12*cos(a)];
    quad(sub(m,o),[-14.38,.83,-4.5+s*2.58],add(m,o),tip,j%2?0x6e9561:0x366a53);
   }
 }
 box(-15.08,3.15,-4.5,1.4,.18,3.98,0x93673e);
 slab(-14.3,.165,-4.5,1.93,2.88,0x395956);

 // Align N 5th Street and the three cross streets to the OSM centre lines.
 slab(0,.002,0,12.2,540,asphalt,3);
 const crossing=-39.8;
 for(const z of [crossing,-155.4,76.8]){
   slab(0,.014,z,480,11,asphalt,3);
   for(let i=-6;i<6;i++){
    slab(i+.50,.023,z+7,.56,2.65,0xf7e9ce);
    slab(i+.50,.023,z-7,.56,2.65,0xf7e9ce);
    slab(-7.45,.023,z+i+.5,2.89,.49,0xf7e9ce);
    slab(7.45,.023,z+i+.5,2.89,.49,0xf7e9ce);
   }
   for(const s of [-1,1]){
    slab(2.85*s,.022,z-9.5*s,5.44,.26,0xfff9e9);
    for(let i=0;i<28;i++)slab(s*(12+i*6),.022,z,2.8,.1,0xeac975);
   }
 }
 for(const [a,b] of [[-269,-165.4],[-145.4,-49.8],[-29.8,66.8],[86.8,268]]){
   const z=(a+b)/2,l=b-a;
   for(const s of [-1,1]){
    slab(s*.125,.015,z,.104,l,0xefbd58);
    slab(s*4.3,.014,z,.095,l,0xf5e8ce);
    for(let j=a;j<b-1;j+=6)slab(s*5.2,.016,j,1.5,.06,0xf7e4c1);
   }
 }
 for(const s of [-1,1]){
  for(const [a,b] of [[-223,-160.9],[-149.9,-45.3],[-34.3,71.3],[82.3,240]]){
   const z=(a+b)/2,l=b-a;
   box(s*11.15,-.01,z,10.3,.16,l,pave);
   box(s*6.15,.13,z,.30,.043,l,cream);
   slab(s*6.55,.164,z,.5,l,0xd39b72);
   if(a<-90||a>58)continue;
   for(let j=a+1.8;j<b;j+=1.8)slab(s*12.7,.157,j,12.8,.021,0xd5b595);
   for(let j=6.95;j<=14.9;j+=1.8)slab(s*j,.158,z,.017,l,0xd2b291);
  }
 }

   finish(layer);
   function tree(x,z,h){treeModel(x,z,h)}
 for(const s of [-1,1]){
  for(const z of [-16,-4,10,25,38,51]){
   if(s<0&&z===10)continue;
   bed(s*7.05,z,1.64,4.7);
   palm(s*7.06,z,rnd(6.9,9.35));
  }
  for(let i=0;i<5;i++)palm(s*7.1,-51-i*10,rnd(6.6,10.5),false);
  for(let i=0;i<6;i++)tree(s*13.8,-48-i*6,rnd(3,6));
  for(let i=0;i<6;i++)tree(s*18.6,26+i*5,rnd(4,6));
  for(let i=0;i<4;i++)palm(s*11,-100-12*i,rnd(6,10),false);
 }
 bed(-7,3.9,1.56,4.5,true);bed(-12.69,6.2,1.3,4,true);
 bed(-12.86,-15,1.25,3.1,true);bed(7.2,2.4,1.68,5,true);
 bed(14.08,-9,3,15,true);bed(17,12,4,16,true);
 for(const z of [-14,-4,3,16,23])tree(15,z,rnd(3.4,5.9));
 for(const z of [21,29,35])tree(-13.7,z,rnd(3.3,5.2));
 for(let z of [-74,-50,-11,21,43])for(const s of [-1,1])lamp(s,z+(s===1?3:0));
 for(const z of [-46.8,-32.8])for(const s of [-1,1]){
    post(s*6.5,.16,z,.1,5.36,iron);
    box(s*5.02,5.08,z,3.32,.095,.12,iron);
    box(s*3.39,4.37,z,.35,.96,.34,iron);
    for(let i=0;i<3;i++)rod([s*3.39,4.56+i*.285,z+.14],[s*3.39,4.56+i*.285,z+.19],.108,i===0?0x4df5ac:0x483535,.108,9,2);
    box(s*5.35,4.64,z,1.76,.39,.13,turq);
 }
 bench(-7.22,-9.77);bench(7.25,6.41);bench(-7.1,14.75);bed(-7.12,10,1.52,2.9);
 for(let i=0;i<5;i++){
   const x=12.18,z=-6+i*6,col=i%2?0xd9643f:0xe6a445;
   post(x,.18,z,.058,2.73,0x72583c);
   post(x,2.44,z,1.95,.56,col,.18,10);
   post(x,.81,z,.72,.075,cream,.72,10);
   for(let s of [-1,1]){
    box(x,.57,z+s,.53,.1,.52,turq);box(x,.61,z+s*1.22,.54,.57,.072,turq);
    for(let t of [-1,1])post(x+t*.18,.16,z+s,.032,.43,iron);
   }
 }
   finish(layer);
   return {layer,neighbours};
 }
 const olive=[0x577647,0x597848,0x739049,0x769350,0x476542,0x96a451],yucca=[0x567659,0x799664,0x416d5e,0x739d88];
 function palm(x,z,h,near=true){
   const a=[x,.15,z],b=[x+rnd(-.52,.52),h,z+rnd(-.42,.42)],m=mix(a,b,.54);m[0]+=.14;
   rod(a,m,.223,0x966a49,.13,8);rod(m,b,.13,0x966a49,.19,8);
   if(near)for(let i=0;i<24;i++){
    const t=i/24,u=add(mul(a,1-t),mul(b,t));u[0]+=sin(t*PI)*.14;
    post(...u,.147+.083*abs(t-.53)*2,.10,0xab805d,.159+.09*abs(t-.5)*2);
   }
   rod(add(b,[0,-.84,0]),b,.26,0x654b38,.37);
   const num=near?22:13;
   for(let i=0;i<num;i++){
    const ang=i*2.4,dx=cos(ang),dz=sin(ang),up=i/num,k=rnd(.78,1.14),color=pick(olive);
    const tip=t=>[b[0]+dx*t*(3.1-up*1.85)*k,b[1]+k*(t*(.72+up*3)-t*t*(2.27-up*1.1)),b[2]+dz*t*(3.1-up*1.85)*k];
    const steps=near?10:4;
    let A=tip(0);
    for(let j=1;j<=steps;j++){
     const t=j/steps,B=tip(t),w=sin((t-.5/steps)*PI)*k*.43+.016;
     for(let s of [-1,1]){
       let side=[-dz*s*w,-w*.43,dx*s*w];
       let C=add(tip(t+.04),side),D=add(tip(t-.77/steps),mul(side,.77));
       quad(A,B,C,D,s===1?color:olive[(i+2)%6]);
     }
     A=B;
    }
   }
 }
 function agave(x,z,h){
  for(let i=0;i<14;i++){
   let a=i*2.40,r=h*(.18+i/15),p=[x,.32,z],end=[x+cos(a)*r,.32+h*(1.06-i/22),z+sin(a)*r],m=mix(p,end,.37),off=[-sin(a)*h*.22,0,cos(a)*h*.22];
   m[1]-=.053;
   quad(p,sub(m,off),end,add(m,off),pick(yucca));
  }
 }
 function cactus(x,z,h){
  let r=.047*h,c=0x4a8462;
  post(x,.19,z,r,h,c,r*.93,10);orb(x,h+.17,z,r*.94,.17,r*.94,c,8);
  for(const s of [-1,1]){
   const a=[x,.21+h*(s===1?.38:.59),z],b=add(a,mul([.105,.02,.07],h*s)),d=add(b,mul([.051*s,.058,.032*s],h)),e=add(d,[0,h*(s===1?.36:.16),0]);
   rod(a,b,r*.7,c);rod(b,d,r*.69,c);rod(d,e,r*.69,c);orb(...e,r*.69,.09,r*.69,c);
  }
 }
 function bed(x,z,w,l,withCactus=false){
  box(x,.151,z,w,.15,l,0xcc885b);slab(x,.305,z,w-.17,l-.2,0xb77149);
  for(let i=0;i<l*2;i++){
   const px=x+rnd(-.38,.38)*w,pz=z+rnd(-.41,.41)*l;
   if(i%3===0)agave(px,pz,rnd(.34,.63));
   else {const r=rnd(.08,.26);orb(px,.32,pz,r,r*.62,r*.86,pick([0xaa7155,0xdaa375,0xe5b589,0x805947]),4,2)}
  }
  if(withCactus)cactus(x,z,rnd(2.48,3.41));
 }
 function treeModel(x,z,h){
  const c=0x7c5c41;
  post(x,.15,z,.13,h*.57,c,.084);
  for(let j=0;j<5;j++){
   let a=j*2.4,v=[x+cos(a)*h*.25,h*(.75+rnd(-.13,.2)),z+sin(a)*h*.26];
   rod([x,h*.37,z],v,.082,c,.042,5);
   orb(...v,h*.37,h*.284,h*.37,pick(olive),7,4);
  }
 }
 function lamp(s,z){
   const x=s*6.58;
   post(x,.16,z,.089,6.18,iron,.062);
   post(x,.16,z,.18,.53,iron,.12);
   rod([x,6.23,z],[x-s*1.61,6.48,z],.063,iron,.05);
   box(x-s*1.6,6.37,z,1,.13,.35,iron);
   box(x-s*1.6,6.32,z,.94,.05,.32,cream,2);
   box(x+s*.63,3.56,z,.98,1.99,.043,s===1?turq:rust);
   rod([x+s*.63,4.76,z-.033],[x+s*.63,4.76,z+.033],.32,0xffca6c,.32,15,2);
   for(const d of [-1,1]){
    let u=z+d*.04;tri([x+s*.14,3.56,u],[x+s*.86,4.67,u],[x+s*1.12,3.56,u],0x173f43);
    tri([x+s*.14,3.56,u],[x+s*.35,4.18,u],[x+s*.91,3.56,u],sand);
   }
 }
 function bench(x,z){
   for(let i=0;i<4;i++){
    box(x-.26+i*.155,.59,z,.137,.073,2.12,0xad6640);
    box(x+.27,.74+i*.13,z,.076,.104,2.12,0xad6640);
   }
   for(const s of [-1,1]){box(x,.15,z+s*.8,.39,.43,.089,iron);box(x+.29,.25,z+s*.8,.069,.96,.096,iron)}
 }
 const outfits=[
 [0xe39032,0x33445c,0x7a462d,0x302630,0x326967],
 [0x2e7d80,0x344153,0xc17b52,0x482e22,0xf8deac],
 [0xf2e1cb,0x347373,0xe6ab79,0x77452e,0xc4623a],
 [0xca4f35,0x2f3a4f,0x934e30,0x281e24,0xf8c254],
 [0x3b536a,0xb58a5c,0xe7a37d,0x603825,0xb6482a],
 [0xe7b945,0x384950,0xa96040,0x2c2124,0x446c78],
 [0x597160,0x252e47,0xedb180,0x633b23,0xf1d9ac]
 ];
 function walker(x,z,dir,t,i,s,speed,near){
  const [shirt,pants,skin,hair,bag]=outfits[i%outfits.length];
  const ground=abs(z+39.8)<5.5?.028:.16,stride=1.34*s,phase=mod(t*speed/stride+i*.14,1),angle=phase*tau;
  const sway=sin(angle)*.034,hip=.902-.035*cos(angle*2);
  const P=(a,b,c)=>[x+(a+sway)*s,ground+b*s,z+dir*c*s];
  const part=(a,b,c,w,h,l,color,wt=w,lt=l)=>box(...P(a,b,c),w*s,h*s,l*s,color,0,wt*s,lt*s);
  const ball=(a,b,c,w,h,l,col)=>orb(...P(a,b,c),w*s,h*s,l*s,col,7,4);
  const link=(p,q,r,col,r2=r)=>rod(p,q,r*s,col,r2*s,near?7:4);
  part(0,hip-.065,0,.32,.18,.235,pants,.29,.20);
  part(0,hip+.045,.01,.353,.468,.237,shirt,.412,.252);
  part(0,hip+.51,.027,.114,.123,.127,skin);
  if(near){
   ball(0,hip+.71,.041,.115,.154,.123,skin);
   ball(0,hip+.77,.011,.131,.121,.14,hair);
   ball(0,hip+.694,-.045,.124,.117,.086,hair);
   if(i%3===0)ball(0,hip+.856,-.086,.075,.084,.081,hair);
   if(i%4===1){
    ball(0,hip+.797,.023,.14,.113,.145,bag);
    part(0,hip+.77,.133,.225,.017,.172,bag);
   }
   if(i%4===2)part(0,hip+.5,-.09,.241,.244,.114,hair);
   if(dir===1){
    part(0,hip+.716,.149,.21,.038,.022,iron);
    part(0,hip+.673,.152,.034,.04,.027,skin);
   }
   if(i%3!==1){
    part(0,hip+.104,-.18,.31,.356,.166,bag,.272,.13);
    part(0,hip+.146,-.265,.225,.13,.061,bag);
    part(0,hip+.282,-.265,.18,.021,.02,cream);
    for(let sign of [-1,1]){
     part(.128*sign,hip+.37,.045,.042,.15,.22,bag);
     part(.128*sign,hip+.141,.129,.039,.295,.036,bag);
    }
   }
  }else{
   part(0,hip+.584,.028,.217,.205,.218,skin);
   part(0,hip+.76,.015,.249,.111,.234,hair);
  }
  for(const sign of [-1,1]){
   const a=mod(phase+(sign===1?0:.5),1),swing=clamp((a-.5)*2,0,1);
   const foot=a<.5?.335-a*1.34:-.335+.67*swing*swing*(3-2*swing);
   const lift=.157*sin(swing*PI),side=sign*.106,dy=hip-.10-lift;
   const dist=hypot(dy,foot),k=sqrt(max(0,.446*.446-dist*dist*.25));
   const pelvis=P(side,hip,0),knee=P(side,hip-dy*.5+k*foot/dist,foot*.5+k*dy/dist),ankle=P(side,.10+lift,foot);
   if(near){link(pelvis,knee,.096,pants,.075);link(knee,ankle,.078,pants,.055)}
   else link(pelvis,ankle,.084,pants,.065);
   part(side,.009+lift,foot+.051,.14,.098,.253,0xf9eee1,.117,.174);
   let swingArm=-.257*cos(angle)*sign;
   const shoulder=P(sign*.206,hip+.441,0),elbow=P(sign*.246,hip+.153+abs(swingArm)*.22,swingArm*.56-.05),hand=P(sign*.246,hip-.105+abs(swingArm)*.33,swingArm+.06);
   link(shoulder,elbow,.073,skin,.054);
   link(shoulder,mix(shoulder,elbow,.61),.091,shirt,.084);
   link(elbow,hand,.06,skin,.041);
   if(near)ball(sign*.246,hip-.11+abs(swingArm)*.33,swingArm+.06,.05,.076,.053,skin);
  }
 }
 const carColors=[0xeba755,0xddd9ce,0x21717b,0xb54531,0x65697c,0xf0ebe1,0x2e4756,0xb4997d];
 function car(x,z,d,i){
  const paint=carColors[i%8],h=i%3?.76:.95;
  box(x,.23,z,1.86,.29,4.42,iron);
  box(x,.36,z,1.92,h-.05,4.53,paint,0,1.89,4.20);
  box(x,h+.31,z-d*.10,1.83,.62,3.02,0x264756,1,1.48,1.79,z-d*.24);
  box(x,h+.913,z-d*.24,1.5,.086,1.87,paint,0,1.38,1.72);
  for(let s of [-1,1]){
   for(let e of [-1,1]){
    const R=x+.92*s,Z=z+e*1.42;
    rod([R-.135*s,.337,Z],[R+.085*s,.337,Z],.332,0x27272e,.332,10);
    rod([R+.081*s,.337,Z],[R+.103*s,.337,Z],.18,0xb2b1ab,.18,8);
   }
   box(x+.641*s,.60,z+d*2.224,.48,.164,.087,0xfff9db,2);
   box(x+.63*s,.57,z-d*2.242,.47,.185,.09,0xd53623,2);
   box(x+s*.812,h+.32,z-d*.17,.087,.60,.13,iron);
   box(x+s*.986,h+.37,z+d*.68,.23,.126,.19,paint);
  }
  box(x,.494,z+d*2.243,.7,.205,.11,0x302e36);
  box(x,.47,z-d*2.273,.35,.131,.05,0xffefca);
 }

 // One batch each for the four vehicle styles, regardless of traffic density.
 const matrix=new T.Matrix4();
 let actors,moving,vehicles;
 function makeActors(){
   live=batch(540000);
   actors=new T.Group();actors.name='street-actors';group.add(actors);
   moving=new T.Mesh(geometry(live,true),material);
   moving.frustumCulled=false;moving.receiveShadow=true;actors.add(moving);
   vehicles=[1,0,3,2].map(i=>{
     car(0,0,1,i);
     const model=new T.InstancedMesh(geometry(mesh),material,32);
     mesh.index=0;model.count=0;model.frustumCulled=false;model.receiveShadow=true;
     model.instanceMatrix.setUsage(T.DynamicDrawUsage);
     actors.add(model);return model;
   });
 }
 function releaseActors(){
   if(!actors)return;
   disposal(actors);
   actors=moving=vehicles=live=null;
 }
 function vehicle(x,y,z,angle,i){
   const m=vehicles[i%vehicles.length];
   if(m.count>=m.instanceMatrix.count)return;
   m.setMatrixAt(m.count++,matrix.makeRotationY(angle).setPosition(x,y,z));
 }
 function contact(x,z,y,w,h,angle=0){
   const point=a=>[x+w*cos(a)*cos(angle)+h*sin(a)*sin(angle),y,z+h*sin(a)*cos(angle)-w*cos(a)*sin(angle)];
   let a=point(0);
   for(let i=1;i<=9;i++){
     const b=point(i*tau/9);
     tri([x,y,z],a,b,h<1?0x997c69:0x494548);
     a=b;
   }
 }
 function promenade(t,eye,low){
   for(let l=0;l<4;l++){
     let direction=l%2?-1:1,spacing=l<2?11.4:15.6;
     const lane=[-11.56,-9.31,8.94,10.54][l];
     let speed=[1.34,1.21,1.26,1.48][l];
     for(let i=0;i<10;i++){
       const j=7*i+l*3+i%6;
       let z=mod([.55,9.07,3.7,10.8][l]+i*spacing+direction*speed*t+65,10*spacing)-65;
       if(abs(z-eye[2])>(low?76:155))continue;
       let approach=max(0,1-(max(0,abs(z+39.8)-5.5)/3.5));
       const path=lerp(lane,[-7.66,-7.04,7.04,7.66][l],approach*approach*(3-2*approach));
       const dist=hypot(eye[0]-path,eye[1],z-eye[2]);
       const ground=abs(z+39.8)<5.5?.028:.16;
       contact(path-.11,z,ground+.014,.34,.215);
       if(dist<1.35)continue;
       if(dist>(low?23:44)){
         box(path,ground,z,.25,.91,.2,outfits[j%7][1]);
         box(path,ground+.91,z,.42,.55,.24,outfits[j%7][0]);
         box(path,ground+1.46,z,.22,.24,.2,outfits[j%7][2]);
       }else walker(path+.08*sin(i*3+t*.47),z,direction,t,j,.94+mod(j*.303,.11),speed,dist<(low?14:23));
     }
   }
   for(let i=0;i<7;i++)for(const d of [-1,1]){
     let z=mod((d===1?1:-11)+i*34+t*(d===1?7.43:8.61)*d+147,238)-147;
     if(abs(z-eye[2])>(low?125:200))continue;
     const x=-2.51*d;
     contact(x-.22,z,.032,1.48,2.55);
     vehicle(x,0,z,d===1?0:PI,(d>0?0:2)+i%2);
   }
 }
 // Every street, including outside Downtown, uses the actual local road
 // geometry. Only its near field gets furniture, lane paint and moving actors.
 let nearby,anchor,streets=[],version;
 function surroundings(city,target,low){
   if(nearby)disposal(nearby);
   seed=3217;
   anchor=target.clone();version=city.streetRevision;
   nearby=new T.Group();group.add(nearby);
   nearby.position.set(anchor.x,0,anchor.z);nearby.scale.setScalar(.001);
   streets=city.streetsNear(target,low?.16:.30).filter(({x,z,dx,dz,length})=>{
     if(!fifth?.layer.visible)return true;
     const X=(anchor.x-FIFTH[0])*1000+x+dx*length/2;
     const Z=(anchor.z-FIFTH[1])*1000+z+dz*length/2;
     return !(abs(X)<17&&abs(Z)<245);
   });
   let trees=0;
   const ground=(x,z)=>city.heightAtWorld(anchor.x+x/1000,anchor.z+z/1000)*1000;
   for(const segment of streets){
     const {x,z,dx,dz,length,type}=segment;
     const w=roadWidth(type)*500;
     const p=(t,offset,y)=>{
       const X=x+dx*t+dz*offset,Z=z+dz*t-dx*offset;
       return [X,ground(X,Z)+y,Z];
     };
     segment.point=p;
     if(type==='footway'||type==='pedestrian')continue;
     function ribbon(a,b,u,v,y,col){
       quad(p(a,u,y),p(b,u,y),p(b,v,y),p(a,v,y),col);
     }
     for(let i=0;i<length;i+=12){
       const end=min(length,i+12);
       if(w>=3.5)ribbon(i,min(end,i+5),-.072,.072,.112,0xf2cb7c);
       for(const sign of [-1,1]){
         const side=w*sign;
         if(w>4)ribbon(i,end,side-sign*.42,side-sign*.52,.117,cream);
         if(i>4&&i<length-6&&w>=5)
           ribbon(i,min(end,i+3),side*.53,side*.53+sign*.094,.12,cream);
         if(end>5&&i<length-5&&w>=3&&type!=='motorway'&&type!=='trunk'&&length>15){
           ribbon(max(5,i),min(length-5,end),side,side+sign*2.6,.151,pave);
           ribbon(max(5,i),min(length-5,end),side,side+sign*.22,.17,cream);
         }
       }
     }
     if(city.atCampus||w<3||type==='motorway'||type==='trunk')continue;
     for(let t=12;t<length-8&&trees<(low?38:95);t+=23)for(const side of [-1,1]){
       const [X,Y,Z]=p(t,side*(w+.74),0);
       if(hypot(X,Z)>(low?115:205))continue;
       const wx=anchor.x+X*.001,wz=anchor.z+Z*.001;
       if(paved.some(([l,n,r,s])=>wx>l&&wx<r&&wz>n&&wz<s))continue;
       const start=mesh.index;
       if(trees%5===2)treeModel(X,Z,4.4);
       else if(trees%5===3)cactus(X,Z,2.75);
       else palm(X,Z,6+trees%4,false);
       for(let k=start+1;k<mesh.index;k+=9)mesh.data[k]+=Y;
       trees++;
     }
   }
   if(mesh.index)finish(nearby);
 }
 function traffic(t,low,actorX,actorZ){
   let people=0,cars=0;
   for(const {point,length,type,dx,dz} of streets){
     if(length<16||type==='motorway'||type==='trunk')continue;
     const path=['footway','pedestrian'].includes(type);
     const w=roadWidth(type)*500;
     const angle=Math.atan2(dx,dz);
     if((path||w>=3)&&people<(low?12:30)){
       const dir=people%2?1:-1;
       const d=mod(t*1.26+people*18,length-5)+2.5;
       const [x,y,z]=point(dir===1?d:length-d,path?.32*dir:(w+1.78)*dir,path?.092:.16);
       if(hypot(x-actorX,z-actorZ)<1.45){people++;continue;}
       const first=mesh.index;
       walker(0,0,dir,t,people,.99,1.26,hypot(x,z)<(low?16:35));
       for(let k=first;k<mesh.index;k+=9){
         const X=mesh.data[k],Z=mesh.data[k+2],nx=mesh.data[k+3],nz=mesh.data[k+5];
         mesh.data[k]=x+X*dz+Z*dx;mesh.data[k+1]+=y-.16;mesh.data[k+2]=z+Z*dz-X*dx;
         mesh.data[k+3]=nx*dz+nz*dx;mesh.data[k+5]=nz*dz-nx*dx;
       }
       contact(x,z,y+.015,.33,.21,angle);people++;
     }
     if(path||length<26||cars>=(low?10:30))continue;
     for(const dir of [-1,1]){
       const d=mod(t*(dir===1?7.3:8.1)+cars*32,length);
       const [x,y,z]=point(dir===1?d:length-d,-dir*w*.51,.09);
       vehicle(x,y,z,angle+(dir===1?0:PI),cars++);
       contact(x,z,y+.031,1.16,2.22,angle);
     }
   }
 }
 let fifth,block,time=0,dirty=true,previous=false;
 function install(data){
   block=data;
   if(!fifth)fifth=downtown(block);
   dirty=true;
 }
 function update(city,target,eye,close,dt,low,paused,moved){
   const central=close&&onFifth(target,.41);
   if(central&&block&&!fifth)install(block);
   if(fifth){
     fifth.layer.visible=central||!city;
     fifth.neighbours.visible=!city?.group.visible||!city.hasDowntown;
     if(city&&!central&&(!close||!onFifth(target,1))){
       disposal(fifth.layer);fifth=null;
     }
   }
   const local=central&&!!fifth&&onFifth(target,.115);
   const active=close&&(local||!!city?.group.visible);
   const changed=previous!==active;
   previous=active;
   if(!active||!city?.group.visible){
     if(nearby){disposal(nearby);nearby=null;streets=[];}
     if(!active){releaseActors();return changed;}
   }else if(!nearby||version!==city.streetRevision||anchor.distanceTo(target)>.045){
     surroundings(city,target,low);dirty=true;
   }
   if(!dirty&&!changed&&!moved&&paused&&local===lastLocal)return false;
   if(!actors)makeActors();
   lastLocal=local;dirty=false;
   if(!paused)time+=dt;
   for(const car of vehicles)car.count=0;
   mesh=live;mesh.index=0;
   actors.matrixAutoUpdate=false;
   if(local){
     actors.matrix.copy(fifth.layer.matrix);
     promenade(time,[(eye.x-FIFTH[0])*1000,(eye.y-.0319)*1000,(eye.z-FIFTH[1])*1000],low);
   }else{
     actors.matrix.makeScale(.001,.001,.001).setPosition(anchor.x,0,anchor.z);
     traffic(time,low,(eye.x-anchor.x)*1000,(eye.z-anchor.z)*1000);
   }
   actors.matrixWorldNeedsUpdate=true;
   const buffer=moving.geometry.attributes.position.data;
   if(buffer.array!==live.data){
     moving.geometry.dispose();
     moving.geometry=geometry(live,true);
   }
   const current=moving.geometry.attributes.position.data;
   current.clearUpdateRanges();
   if(live.index){current.addUpdateRange(0,live.index);current.needsUpdate=true;}
   moving.geometry.setDrawRange(0,live.index/9);
   for(const car of vehicles)car.instanceMatrix.needsUpdate=true;
   mesh=staging;mesh.index=0;
   return true;
 }
 let lastLocal;
 return {group,install,update,get downtown(){return !!block},invalidate(){dirty=true;version=-1;}};
}
