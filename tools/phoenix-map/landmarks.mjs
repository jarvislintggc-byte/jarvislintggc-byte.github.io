import * as T from './vendor/three.module.js';
import {project,unproject} from './city-model.mjs?v=islands-5';

// Fixed drawing origin for the exterior model, in the map's kilometre grid.
export const FAB_ORIGIN=project([-112.1605611,33.7756382]);

export const INTEL_ORIGIN=project([-111.88146,33.24591]);
export const INTEL_CENTER=[INTEL_ORIGIN[0]-.4,INTEL_ORIGIN[1]+.35];

const plaza=project([-112.102326,33.50907]),essai=project([-111.913519,33.299429]);
export const sites={
  fab21:{origin:FAB_ORIGIN,center:[FAB_ORIGIN[0],FAB_ORIGIN[1]-.15],extent:[.85,.61]},
  intel:{origin:INTEL_ORIGIN,center:INTEL_CENTER,extent:[.58,.61]},
  plaza:{origin:plaza,center:plaza,extent:[.1,.08]},
  essai:{origin:essai,center:[essai[0]-.04,essai[1]-.04],extent:[.12,.17]}
};
export const siteViews={
  'jp:accretech':['plaza',-25,-12,.074,2.55,85],
  'jp:essai':['essai',9,41,.091,1.28,78],
  'jp:essai-2':['essai',-28,-60,.102,-.21,77],
  'jp:essai-3':['essai',8,-153,.085,2.79,72]
};
const offices=new Map([['151887239','plaza'],['151887241','plaza'],
  ['335911837','essai'],['essai-north','essai']]);
export const officeRole=id=>offices.get(id);

// Missing from the bundled OSM snapshot. Trace of the continuous north
// roof in Maricopa County Assessor Aerials2026, metres from 280 S 79th.
export function northRoof(){
  const outline=[[-92,-106],[-85,-106],[-85,-110],[-53,-110],[-53,-126],
    [-5,-126],[-5,-157],[23,-157],[23,-62],[-39,-62],[-39,-75],
    [-86,-75],[-92,-81],[-92,-106]];
  return {i:'essai-north',t:'industrial',p:[outline.map(([x,z])=>
    unproject([essai[0]+x*.001,essai[1]+z*.001]))]};
}

// Ocotillo building parts in the bundled OSM snapshot. Suppress parent
// outlines where individual structures already supply the same surfaces.
const ocotillo=new Map();
for(const [role,ids] of Object.entries({
  skip:[19998880,19998881,204820054,15627066],
  plant:[19998882,761542929,761542930,204822104,763246158,1396105322,1396105323,
    1396105324,1396105325,1461250858,1461250859,204813984,204813985,761542928],
  admin:[204813986,680754170,680754171],
  utility:[761545661,1461250860,1461250862,1461250863,1461250864,1461250865,
    1461250866,1461250867,1338697302,204813989,204814001]
}))for(const id of ids)ocotillo.set(String(id),role);

export function intelRole(f){
  const id=Number(f.i);
  if(f.t==='roof'&&((id>=753464840&&id<=753464952)||(id>=652057763&&id<=652057829)))return 'solar';
  return ocotillo.get(f.i);
}

// IDs in the local OSM snapshot. Keep the eight catalog landmarks distinct
// from the smaller supporting buildings and elevated links around them.
const campus=new Map([
  ['1159788411','office'],['1159788412','fab'],['1159821903','fab'],
  ['1426797051','frame'],['1426799140','frame'],['1502293706','pad'],
  ['1502340564','pad'],['1502340565','pad']
]);
const links=new Set([
  '1347196477','1347196478','1347196479','1347196480','1426572853','1426572854',
  '1426572855','1426581301','1477348841','1477348843','1477348844','1487555872',
  '1498666280','1498666281','1498666288','1498666278','1537529931'
]);
const annexes=new Set([
  '1159803557','1159803558','1159821904','1159821905','1159821906','1159787847',
  '1234285984','1234285985','1234285986','1234285987','1477348840','1477348842',
  '1477348845','1477348846','1477348847','1477348848','1477348849','1502293709',
  '1498666277','1498666279','1498666282','1498666283','1498666284','1498666285','1498666286'
]);
export function campusRole(id){
  if(links.has(id))return 'link';
  if(annexes.has(id))return 'annex';
  return campus.get(id);
}
export function landmarkKind(id){
  if(id==='1070097442')return 'pbc';
  if(campus.has(id))return 'tsmc';
}

// Visual estimates in metres. The source has level counts but no measured
// heights here. The taller industrial bays differ from residential floors.
export function campusHeight(f,role){
  if(f.h)return Number(f.h);
  if(role==='plaza')return 16.8;
  if(role==='essai')return f.i==='essai-north'?10:8.6;
  if(role==='plant')return 36;
  if(role==='admin')return 22;
  if(role==='utility')return 14;
  if(role==='solar')return 4.6;
  if(role==='fab')return (Number(f.l)||4)*11.5;
  if(role==='office')return (Number(f.l)||5)*4.6;
  if(role==='link')return 16;
  if(role==='annex')return (Number(f.l)||1.5)*8;
  return role==='frame'?3:1;
}
export function landmarkHeight(f){
  const kind=landmarkKind(f.i);
  if(!kind||f.h||f.l)return f;
  return {...f,h:kind==='pbc'?30:campusHeight(f,campusRole(f.i))};
}

const finishes={plaza:0xc4b5ab,essai:0xeee9dd,plant:0xeeeae1,admin:0xe7e6df,utility:0xc2c6c7,solar:0x244667,
  office:0x365463,fab:0x98a2af,annex:0x67717b,link:0xabb6bf,frame:0xa79c8b,pad:0xbaa68c};

// Batch whole buildings in the tile's own coordinate system. The original
// roof polygons and heights are reused, not replaced with bounding boxes.
export function landmarkMesh(items,material,desktop=false){
  const vertices=[],colors=[],indices=[];
  const swatches=new Map();
  function color(hex,n){
    if(!swatches.has(hex))swatches.set(hex,new T.Color(hex));
    const {r,g,b}=swatches.get(hex);
    for(let i=0;i<n;i++)colors.push(r,g,b);
  }
  for(const {feature,geometry:g,role=campusRole(feature.i)} of items){
    const base=vertices.length/3;
    vertices.push(...g.positions);
    color(finishes[role]??0x456a72,g.positions.length/3);
    for(const i of g.indices)indices.push(base+i);
    if(role){
      // Mid-distance factory shells stay in the existing tile draw call.
      // Two flat strips per wall retain the dark base and roof trim.
      if(desktop&&['fab','plant','admin','office'].includes(role)){
        const ring=feature.p[0].map(project),office=role==='admin'||role==='office';
        const side=ring.slice(1).reduce((a,[x,z],i)=>a+ring[i][0]*z-x*ring[i][1],0)>0?1:-1;
        for(let i=1;i<ring.length;i++){
          const [x,z]=ring[i-1],[X,Z]=ring[i],w=Math.hypot(X-x,Z-z);
          if(w<.001)continue;
          const dx=side*(Z-z)/w*.00007,dz=side*(x-X)/w*.00007;
          const band=(a,b,hex)=>{
            const k=vertices.length/3,l=g.top-a*g.height*.001,h=g.top-b*g.height*.001;
            vertices.push(x+dx,l,z+dz,X+dx,l,Z+dz,X+dx,h,Z+dz,x+dx,h,z+dz);
            indices.push(k,k+1,k+2,k,k+2,k+3);
            color(hex,4);
          };
          if(office)for(let j=0;j<4;j++)band(j*.25+.19,j*.25+.04,0x345969);
          else band(1,.85,role==='fab'?0x2d3945:0x999385);
          band(.04,0,0xc3cbd0);
        }
      }
      if(role==='link'||role==='solar'){
        const bottom=g.top-(role==='solar'?.00032:.007);
        for(let i=base*3+1;i<vertices.length;i+=3)vertices[i]=Math.max(vertices[i],bottom);
      }
      continue;
    }
    const ring=feature.p[0].map(project);
    const y=g.top-g.height/1000,h=g.height/1000;
    for(let i=1;i<ring.length;i++){
      const [x,z]=ring[i-1],[X,Z]=ring[i];
      const dx=X-x,dz=Z-z,length=Math.hypot(dx,dz);
      if(length<.0005)continue;
      // Parallel cladding strips follow each individual wall segment.
      function band(a,b,start,end,width,hex){
        const ox=dz/length*width,oz=-dx/length*width;
        const point=(t,k,s)=>[x+dx*t+ox*s,y+k*h,z+dz*t+oz*s];
        const off=vertices.length/3;
        for(const s of [1,-1]){
          vertices.push(...point(start,a,s),...point(end,a,s),...point(end,b,s),...point(start,b,s));
        }
        for(const [i,j,k,l] of [[0,1,2,3],[7,6,5,4],[3,2,6,7],[1,0,4,5],[0,3,7,4],[1,5,6,2]])
          indices.push(off+i,off+j,off+k,off+i,off+k,off+l);
        color(hex,8);
      }
      band(.94,1.065,0,1,.0012,0xc5c6be);
      band(.09,.22,0,1,.0008,0xb96540);
      for(let j=1;j<7;j++)band(j/7,j/7+.022,0,1,.00094,0xc5c6be);
      for(let s=0;s+.001<length;s+=.0025){
        band(.16,1.035,s/length,Math.min(1,(s+.00029)/length),.00135,0x9c8e79);
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  const mesh=new T.Mesh(geo,material);
  mesh.castShadow=mesh.receiveShadow=true;
  const first=items[0];
  mesh.name=officeRole(first.feature.i)?'landmark-office':intelRole(first.feature)?'landmark-intel':
    campusRole(first.feature.i)?'landmark-tsmc':'landmark-pbc';
  return mesh;
}
