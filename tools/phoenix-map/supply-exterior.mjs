import * as T from './vendor/three.module.js';
import {batch,bounds,parking} from './campus-geometry.mjs?v=places-5';
import {frontage} from './frontage.mjs?v=places-5';
import {displayZ} from './city-model.mjs?v=islands-5';

const light=0xf3efe5,metal=0xb5bfc3,shadow=0x414952;
const inside=(p,x,z)=>{
  let hit=false;
  for(let i=0,j=p.length-1;i<p.length;j=i++){
    const [a,l]=p[i],[r,h]=p[j];
    if((l>z)!==(h>z)&&x<(r-a)*(z-l)/(h-l)+a)hit=!hit;
  }
  return hit;
};

// The original shell supplies depth. At block scale just follow its outline
// with flat cladding, ribbon glazing and a cap, without individual windows.
function streetBlock(b,ring,y,top,site,solid=false){
  const height=top-y;
  const clockwise=ring.slice(1).reduce((sum,[x,z],i)=>sum+ring[i][0]*z-x*ring[i][1],0)>0;
  const floors=site.heights&&height<7?1:site.front.floors;
  for(let i=1;i<ring.length;i++){
    const [x,z]=ring[i-1],[X,Z]=ring[i],w=Math.hypot(X-x,Z-z);
    if(w<.12)continue;
    b.frame((x+X)/2,(z+Z)/2,Math.atan2(Z-z,X-x)+(clockwise?Math.PI:0));
    const strip=(a,c,v,col)=>b.quad([-w/2,a,v],[w/2,a,v],[w/2,c,v],[-w/2,c,v],col);
    strip(y-1,top,.09,site.wall??0xd5caba);
    strip(top-.45,top+.35,.18,site.front.trim);
    if(solid||w<4||['solid','service'].includes(site.front.pattern))continue;
    for(let k=0;k<floors;k++){
      const base=y+k*height/floors;
      strip(base+.7,base+Math.min(3.5,height/floors*.76),.2,site.glass??0x395568);
    }
  }
}

function rooftop(b,ring,top,site,coarse){
  const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]);
  const left=Math.min(...xs),right=Math.max(...xs),north=Math.min(...zs),south=Math.max(...zs);
  b.frame();
  // Aerial-only outlines have no existing roof mesh. Triangulating the
  // contour also keeps concave roofs out of the open courtyards.
  const faces=T.ShapeUtils.triangulateShape(ring.slice(0,-1).map(([x,z])=>new T.Vector2(x,z)),[]);
  const profile=site.front.roof;
  const point=i=>[ring[i][0],top+.035,ring[i][1]];
  for(const [i,j,k] of faces)b.quad(point(i),point(k),point(j),point(j),profile==='hip'?0xb5a595:0xedece6);
  if(coarse)return {left,right,north,south};
  if(site.front.form==='shed'){
    const mid=(left+right)/2;
    for(const x of [left-.35,right+.35]){
      b.quad([x,top+.26,north-.5],[x,top+.26,south+.3],
        [mid,top+1.99,south+.3],[mid,top+1.99,north-.5],metal);
    }
    return {left,right,north,south};
  }
  const solar=profile==='solar',plant=profile==='plant';
  if(profile==='hip'){
    // Sloped perimeter of the low tile-roof office wings.
    const cx=(left+right)*.5,cz=(north+south)*.5;
    const p=([x,z],t)=>[x+(cx-x)*t,top+.34+t*5.2,z+(cz-z)*t];
    const gray=site.front.form==='lecota';
    const cap=ring.map(v=>p(v,.32));
    for(const [i,j,k] of faces)b.quad(cap[i],cap[k],cap[j],cap[j],gray?0xa49e8c:0xb58a70);
    for(let i=1;i<ring.length;i++){
      const a=ring[i-1],c=ring[i];
      b.quad(p(a,0),p(c,0),cap[i],cap[i-1],gray?0xa7a290:0xa37960);
      b.rod(cap[i-1],cap[i],.12,gray?0xc2bda9:0xbe9074,5);
      if(gray)for(let j=1;j<16;j++)b.rod(p(a,j*.02),p(c,j*.02),.028,0x898878,4);
    }
    return {left,right,north,south};
  }
  const spacing=solar?5:plant?14:23;
  for(let x=left+spacing*.53;x<right-2;x+=spacing)for(let z=north+spacing*.51;z<south-2;z+=spacing){
    if(![-2.5,2.5].every(dx=>[-2.5,2.5].every(dz=>inside(ring,x+dx,z+dz))))continue;
    if(solar){
      b.lid(x,top+.29,z,4.85,4.85,0x293e5b);
      b.lid(x,top+.31,z,.07,4.8,metal);
    }else{
      b.box(x,top+.05,z,plant?4.8:2.6,plant?1.75:1.05,2.12,metal);
      b.lid(x,top+(plant?1.82:1.12),z,plant?4:1.76,1.66,shadow);
      if(profile==='screen'){
        for(const k of [-1,1]){
          b.box(x,top+.04,z+k*1.6,4.86,1.86,.14,site.front.trim);
          b.box(x+k*2.4,top+.04,z,.14,1.86,3.25,site.front.trim);
        }
      }
      if(plant){
        for(const k of [-1,1]){
          b.rod([x+k,top+1.8,z],[x+k,top+1.96,z],.72,0x8697a2,8);
          b.rod([x+k,top+.2,z+1.52],[x+k,top+2.66,z+1.52],.18,0x95a0a7,6);
          b.box(x,top+.62,z+k*1.1,4.9,.34,.24,shadow);
        }
      }
    }
  }
  return {left,right,north,south};
}

// Sparse ground cover follows the terrain. Parcel dimensions are an
// approximate envelope only, with no invented future structures.
function parcel(b,site,ground,coarse){
  const [w,d]=site.lot;
  if(site.land==='farm'){
    for(let x=-w*.5;x<w*.5-5;x+=6){
      const point=(u,v)=>[u,ground(u,v)+.11,v];
      for(let z=-d/2;z<d/2;z+=26){
        const next=Math.min(z+26,d/2);
        b.quad(point(x,z),point(x,next),point(x+4,next),point(x+4,z),0xb69765);
      }
    }
    return;
  }
  const step=coarse?36:site.style==='construction'?17:11;
  for(let i=0;i<w/step;i++)for(let j=0;j<d/step;j++){
    const t=Math.sin(i*93.7+j*3.4),x=(i+.45+Math.sin(i*23+j*73)*.48)*step-w/2,
      z=(j+.5+Math.cos(j*53+i*9)*.48)*step-d/2;
    if(t<.08)continue;
    const y=ground(x,z),r=.9+t*.65;
    b.lid(x,y+.075,z,2.9*r,2.2*r,0xc49968);
    b.rod([x,y-.24,z],[x,y+r*.7,z],r,site.style==='construction'?0xb3986e:t>.14?0x818247:0x9e945a,5);
  }
}

// Peoria grading and stockpiles from the 2026 construction aerial.
function earthworks(b,y){
  b.frame();
  for(const [x,z,w,d] of [[-135,-180,232,7],[-217,-92,7,154],[-123,-64,175,7],
    [-19,-71,9,186],[-142,-9,228,8],[-155,-139,120,6]]){
    b.lid(x,y+.12,z,w,d,0xd3b18b);
  }
  for(const [x,z] of [[-14,-110],[-50,-94],[-156,-75],[-245,-32],[-80,-55],[-135,-15]]){
    for(let i=0;i<6;i++)b.box(x+i*1.6,y+.14,z,1.3,1.4,11,0x867970);
  }
  for(const [x,z] of [[-76,-87],[-146,-144],[-92,-120],[-216,-110],[-63,-17],[-27,-119]]){
    b.box(x,y+.16,z,5.2,1.25,2.5,shadow);
    b.box(x,y+1.4,z,4.1,1.43,2.25,0xd59533);
    b.box(x-.7,y+2.85,z,1.74,1.39,2,0x465566);
    b.rod([x+1,y+2,z],[x+4,y+5.7,z],.41,0xd59533);
    b.rod([x+4,y+5.7,z],[x+6.5,y+.9,z],.3,0xd59533);
    b.box(x+6.5,y+.2,z,1.75,1.12,1.43,shadow);
  }
}

// Parking endpoints are in local metres, traced from Aerials2026.
// 1 = covered stalls, 2 = photovoltaic canopy. Parked cars are illustrative.
function parkingRows(b,rows,ground,coarse,rings,sparse){
  const cars=[],paint=[0xadaeb0,0xffffff,0x6f413f,0x424c55,0x9faeb9,0xebece6];
  for(const [x,z,X,Z,cover] of rows){
    const angle=Math.atan2(Z-z,X-x),length=Math.hypot(X-x,Z-z);
    const count=Math.floor(length/2.95);
    if(coarse){
      if(cover){
        b.frame((X+x)/2,(Z+z)/2,angle);
        b.lid(0,ground((X+x)/2,(Z+z)/2)+3.65,0,length,5.43,cover===2?0x274762:0xe6e2d6);
      }
      continue;
    }
    for(let i=0;i<count;i++){
      const t=(i+.5)/count,u=x+t*(X-x),v=z+t*(Z-z);
      const dx=Math.sin(angle)*2.56,dz=Math.cos(angle)*2.56;
      if(rings.some(r=>inside(r,u,v)||inside(r,u-dx,v+dz)||inside(r,u+dx,v-dz)))continue;
      const y=ground(u,v);
      b.frame(u,v,angle);
      b.box(0,y-.18,0,length/count+.01,.27,5.55,0x848485);
      b.lid(0,y+.027,0,length/count+.04,9.8,0x777574);
      b.lid(length/count*.5,y+.12,0,.12,5.5,light);
      if(cover){
        b.box(0,y+3.45,0,length/count,.22,5.43,cover===2?0x274762:0xe6e2d6,true);
        if(i%3===1)b.box(0,y,2.52,.24,3.5,.24,metal);
      }
      if(sparse?i%5===1:i%5!==2)cars.push([u,y+.1,v,paint[(i+count)%paint.length],angle]);
    }
  }
  b.frame();
  return cars;
}

// Exterior silhouettes visible from Pecos, Watkins and Clayton roads.
// Individual wing heights are estimated, with geodata taking precedence.
function plantYard(b,form,ground){
  b.frame();
  const white=0xecece8;
  function cylinder(x,z,r,h){
    const y=ground(x,z);
    b.rod([x,y,z],[x,y+h,z],r,white,20);
    const point=i=>[x+r*Math.cos(i*Math.PI/10),y+h,z+r*Math.sin(i*Math.PI/10)];
    const cap=[x,y+h+r*.13,z];
    for(let i=0;i<20;i++)b.quad(point(i+1),point(i),cap,cap,white);
  }
  if(form==='pecos'){
    // The two large circular footprints are already in the city tiles.
    const y=ground(-35,86);
    b.box(-35,y-.15,86,12.6,2.22,.64,0xd6c3a3);
    b.box(-35,y+2.07,86,12.7,.23,.75,0x978165);
    b.box(-14,y-.2,86,16,2.34,.62,0xd6c3a3);
    b.box(-14,y+2.14,86,16.1,.24,.71,0x978165);
    for(let x=-28.6;x<-22;x+=.19)b.box(x,y,86,.05,1.98,.06,metal);
    for(const h of [.14,1.98])b.box(-25.3,y+h,86,6.7,.08,.07,metal);
    for(let z=-43;z<=110;z+=9)b.lid(-25.3,ground(-25.3,z)+.07,z,7.7,9.2,0x999892);
    for(const z of [12,36,59,81]){
      const t=ground(-19,z);
      b.rod([-19,t,z],[-19,t+6.1,z],.086,shadow,6);
      b.box(-19.31,t+6.1,z,.82,.16,.38,shadow,true);
    }
    const t=ground(23,-15);
    b.box(23,t,-15,5.34,31.5,5.9,white);
    for(let k=0;k<6;k++)b.box(23,t+7+k*4.84,-15,5.68,.2,6.21,metal);
    cylinder(31,-39,1.86,25.5);
    for(const [x,z] of [[18,-53],[19,-29]]){
      const base=ground(x,z)+17;
      cylinder(x,z,6.49,17.2);
      b.rod([x,base,z],[x,base+.2,z],6.54,metal,20);
    }
  }else if(form==='shed'){
    for(const [x,h] of [[-3,9.2],[-8,11.1],[-13,9.3]])cylinder(x,-93,1.49,h);
    for(let z=-144;z<=-93;z+=8)b.lid(-6,ground(-6,z)+.09,z,20,8.4,0x818285);
  }else if(form==='hall'){
    const t=ground(8,-6);
    b.box(8,t+10.41,-6,268,6.7,70,0x90969b);
    b.box(8,t+16.87,-6,269,.43,71,0xd7d9d8);
    for(let x=-126;x<=142;x+=4)b.box(x,t+10.61,29.13,.14,6.21,.34,metal);
  }else if(form==='works'){
    for(let i=0;i<4;i++)cylinder(272,13+i*11,4.72,14.8);
    for(let x=202;x<=262;x+=5)b.lid(x,ground(x,110)+.072,110,5.2,9.6,0x9e968b);
    const t=ground(245,52);
    for(let i=0;i<3;i++){
      b.box(232+i*11,t+19.36,28,11,2.43*i+.28,34,white);
      b.box(232+i*11,t+19.64+2.43*i,28,11.35,.16,34.24,metal);
    }
  }
}

export function drawExterior(site,parts,material,heightAt,coarse,limit=Infinity,wall,above){
  const b=batch(),roofs=[],rings=[];
  const [ox,oz]=site.origin,shown=displayZ(oz);
  const ground=(x,z)=>heightAt(ox+x*.001,oz+z*.001)*1000;
  const facade=!coarse&&site.front?frontage(b,site,ground,wall):null;
  function building(ring,top,height,hero){
    rings.push(ring);
    const y=top-height;
    if(site.style==='construction'){
      if(!coarse&&site.ids[0]==='co:amkor-peoria')earthworks(b,top);
      for(let i=1;i<ring.length;i++){
        const [x,z]=ring[i-1],[X,Z]=ring[i];
        b.frame((x+X)/2,(z+Z)/2,Math.atan2(Z-z,X-x));
        b.box(0,y,0,Math.hypot(X-x,Z-z),height+.1,.46,0xb29c81);
      }
      b.frame();return;
    }
    const secondary=site.heights&&!hero;
    const simple=!facade||rings.length>limit||secondary;
    const tank=site.front.form==='pecos'&&ring.length>12;
    if(tank){
      b.frame();
      for(let i=1;i<ring.length;i++){
        const [x,z]=ring[i-1],[u,v]=ring[i];
        b.quad([x,y,z],[x,top,z],[u,top,v],[u,y,v],light);
      }
    }else if(simple)streetBlock(b,ring,y,top,site,secondary&&site.style!=='office');
    else facade.draw(ring,y,top,hero);
    const {left,right,north,south}=rooftop(b,ring,top,site,simple||site.front.roof==='plain');
    if(above)above(b,site,y,top,simple,roofs,ox,shown);
    const roof={left:ox+left*.001,right:ox+right*.001,north:shown+north*.001,south:shown+south*.001,top:(top+3.6)*.001};
    // A shopping plaza's bounding rectangle often encloses its parking lot.
    if(site.fronts)roof.covers=(x,z)=>inside(ring,(x-ox)*1000,(z-shown)*1000);
    roofs.push(roof);
  }
  // A neighboring tile can arrive before the entrance wing. Match by
  // source ID, never by the order in which the requests completed.
  const principal=site.front?.part??0;
  const buildings=parts.map(({feature,top,height})=>({
    ring:bounds(feature,site.origin).ring,top,height,hero:site.buildings[principal]===feature.i
  }));
  for(const [i,outline] of (site.outlines||[]).entries()){
    const base=Math.max(...outline.map(([x,z])=>ground(x,z)));
    const height=site.heights?.[i]??site.height;
    buildings.push({ring:[...outline,outline[0]],top:base+height,height,hero:principal===i});
  }
  buildings.sort((a,b)=>Number(b.hero)-Number(a.hero));
  for(const {ring,top,height,hero} of buildings)building(ring,top,height,hero);
  if(facade&&buildings[0]?.hero)plantYard(b,site.front.form,ground);
  if(site.lot)parcel(b,site,ground,coarse);
  const cars=parkingRows(b,site.parking||[],ground,coarse,rings,site.front?.form==='lecota');
  const mesh=b.mesh(material,'supply-'+site.ids[0]);
  if(cars.length)mesh.add(parking(cars,material,coarse,site.fronts?'storefront':'supply'));
  mesh.position.set(ox,0,shown);mesh.scale.setScalar(.001);
  return {mesh,roofs,dispose:facade?.finish(mesh)};
}
