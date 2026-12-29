import * as T from './vendor/three.module.js';
import {batch,bounds,parking,createCampus} from './campus-geometry.mjs?v=places-5';

// Fab 21 exterior study. Dimensions below are visual estimates in metres.
// Reference views: Hunter Trick's 2023 Fab 21 photograph (catalog),
// phoenix.gov/newsroom/ced-news/tsmc-announces-additional--100-billion-investment-in-arizona.html
// and tsmc.com/static/abouttsmcaz/index.htm (solar parking canopies).
// All floor plates and bridge alignments come from the local building tiles.
// No surveyed elevations, equipment layouts or as-built construction status.
const steel=0xc7d0d6, white=0xe3e6e6, shadow=0x404b56, glass=0x233541;
const tau=Math.PI*2;
// The city photograph shows a continuous rolled metal return, including
// the lower corners, with the darker base set back behind the lip.
function cladding({quad,box},w,d,y,top,sign){
  const z=sign*(d/2+.55),bottom=y+7.4,r=3.2,half=w/2;
  const left=-half+.06,right=half-.06;
  function band(lo,hi,offset,tint){
    const v=z+sign*offset;
    quad([left,lo,v],[right,lo,v],[right,hi,v],[left,hi,v],tint);
  }
  band(y-1,bottom,0,0x252b30);
  band(bottom,top-4.8,0,0x98a6b3);
  band(top-4.8,top,0,0x53606f);
  const step=(top-4.8-bottom)/5;
  for(let i=1;i<5;i++){
    const h=bottom+step*i;
    band(h,h+.12,.08,0xc2cdd4);
    band(h-.08,h,.08,0x788897);
  }
  for(const upper of [false,true]){
    const dir=upper?1:-1,h=upper?top:bottom;
    // Offset the bottom trim above the roof of the recessed ground floor.
    box(0,h-.34,z+sign*.35,w-r*2,.68,1.62,upper?0xb2c1cb:steel,true);
    const point=(side,i,offset,inset)=>{
      const a=i*tau/24;
      return [side*(half-r+Math.sin(a)*(r-inset)),h+dir*((r-inset)*Math.cos(a)-r),z+sign*offset];
    };
    for(const side of [-1,1]){
      for(let i=0;i<6;i++){
        const a=point(side,i,1.15,-.34),c=point(side,i+1,1.15,-.34);
        quad(a,c,point(side,i+1,1.15,.34),point(side,i,1.15,.34),steel);
        quad(a,c,point(side,i+1,-.85,-.34),point(side,i,-.85,-.34),steel);
      }
      if(upper)box(side*half,bottom+r,z+sign*.15,.68,top-bottom-r*2,2,steel);
    }
  }
  // Narrow sidelights and a concrete threshold along the lower storey.
  for(let x=-half+6;x<half;x+=14){
    box(x,y-.3,z+sign*.38,.66,7.6,.78,shadow);
    for(const off of [-3.65,3.65])box(x+off,y+.6,z+sign*.09,.12,5,.23,0x485865);
  }
  box(0,y-.24,z,w,.61,2.56,0x9e9e98);
  // The end elevation turns over in a much wider arc than the long face.
  const sideX=sign*(half+.75);
  box(sideX,y-1,0,1.8,8.5,d+.8,glass);
  box(sideX,y+7.5,0,2,top-y-10.6,d+1.3,0x75808c);
  for(let j=0;j<5;j++)box(sideX+sign*1.04,y+9+j*7.3,0,.25,.8,d-4,0x35424d);
  const edge=(i,v)=>[sign*(half+1.75-r+r*Math.cos(i*tau/24)),top-r+r*Math.sin(i*tau/24),v];
  for(let j=0;j<6;j++)quad(edge(j,-d/2),edge(j,d/2),edge(j+1,d/2),edge(j+1,-d/2),0xb4c1cd);
}

function fab(b,w,d,y,top,low,detail){
  const {lid,rod,box,quad}=b;
  // Enclosed parapet with rolled silver edges, a recessed dark plinth and
  // three projecting dark piers on the long south elevation.
  for(const sign of [-1,1]){
    const wall=(z,lo,hi,hex)=>quad([-w/2,lo,z],[w/2,lo,z],[w/2,hi,z],[-w/2,hi,z],hex);
    const z=sign*(d/2+.55);
    const x=sign*(w/2+.75);
    if(detail)cladding(b,w,d,y,top,sign);
    else{
      wall(z,y-1,y+7.4,glass);
      wall(z,y+7.4,top-1.15,0x9da8b6);
      wall(z+sign*.1,top-5.5,top-1.14,0x687786);
      for(let j=1;j<=5;j++)wall(z+sign*.16,y+7.3+j*6.45,y+7.47+j*6.45,0x828f9f);
      box(0,y+7,z,w+.8,.74,2.8,steel,true);
      for(let j=0;j<4;j++){
        const curve=t=>[z+sign*1.18*Math.cos(t*tau/16),top-1.15+2.95*Math.sin(t*tau/16)];
        const [a,m]=curve(j),[e,n]=curve(j+1);
        quad([-w/2,m,a],[w/2,m,a],[w/2,n,e],[-w/2,n,e],steel);
      }
      for(let u=-w/2+6;u<w/2;u+=14)box(u,y-.5,z+sign*.3,1,7.5,.8,shadow);
      box(x,y-1,0,1.8,8.5,d+.8,glass);
      box(x,y+7.5,0,2,top-y-7.6,d+1.3,0x687687);
      for(let j=0;j<5;j++)box(x+sign*1.04,y+9+j*7.3,0,.25,.8,d-4,0x323d49);
      rod([x,top-.34,-d/2],[x,top-.34,d/2],2.15,0xb3bfcd,10);
    }
    for(const t of [-.418,-.12,.245]){
      const x=w*t;
      box(x,y-1,z+sign*2.4,7.7,top-y-.5,5.3,0x475463);
      lid(x,top-1.42,z+sign*2.4,7.7,5.3,detail?0xc5b69f:0x969c9c);
      if(detail){
        box(x,y-.68,z+sign*2.4,8,.92,5.7,0xb7b4ab);
        for(const s of [-1,1])box(x+s*3.8,y+.2,z+sign*5,.12,top-y-1.7,.15,0x63717c);
        for(const s of [-1,1])box(x+s*1.84,top-1.4,z+sign*3,.32,1.74,.32,shadow);
      }
      for(let j=0;j<6;j++)box(x,y+5+j*6.35,z+sign*5.12,2.45,1.1,.25,0x192530);
    }
    for(const t of [-.37,.04,.411]){
      const h=t>.4?20:top-y-2;
      box(x+sign*2,y-1,d*t,5,h+1,7,shadow);
      for(let k=5;k<h;k+=6.35)box(x+sign*4.58,y+k,d*t,.32,1,2,0x253038);
    }
  }
  // Rooftop silhouettes only. Row spacing and counts are illustrative.
  lid(0,top+.04,0,w-1,d-1,0x586570);
  for(const sign of [-1,1]){
    const lip=detail?.31:1.8;
    box(0,top,sign*(d/2-3),w,lip,6,0xaab6be);
    box(sign*(w/2-3),top,0,5,lip+.02,d-1,0xaab6be);
    if(detail){
      // Open steel trestles below the silver perimeter ducts, visible
      // above the dark reveals on the long side.
      const v=sign*(d/2-6.8);
      rod([-104,top+3,v],[104,top+3,v],1.05,steel,8);
      for(let k=-100;k<=100;k+=10){
        box(k,top+.27,v,.33,2.55,.46,shadow);
        rod([k,top+3,v],[k+.22,top+3,v],1.1,0x909ea8);
      }
      for(let k=-96;k<95;k+=24){
        rod([k,top+1.35,v],[k+10,top+2.24,v],.12,shadow,3);
        rod([k+10,top+2.24,v],[k+20,top+1.35,v],.12,shadow,3);
      }
    }
    for(const x of [-54,54]){
      const z=sign*68;
      box(x,top,z,94,6,16,steel);
      box(x,top+1,z+sign*8,93,5,.44,0x58636b);
      box(x,top+6,z,95,.62,16.6,white);
      if(!low)for(let k=-45;k<46;k+=4)box(x+k,top+.8,z+sign*8.26,.35,5.4,.45,0x97a4ac);
    }
    for(const t of [17,43,88,100]){
      const z=t*sign,level=top+(t<50?6:3);
      for(const x of [-54,54]){
        box(x,top,z,98,level-top-1,7,0x74818d);
        rod([x-49,level,z],[x+49,level,z],2,steel,8);
        for(const off of [-49,49]){
          rod([x+off,top,z],[x+off,level,z],1.96,0xaab7be);
          box(x+off,level-.72,z,3.55,1.55,3.58,steel);
        }
        if(!low)for(let k=-41;k<48;k+=12)rod([x+k,level,z],[x+k+.45,level,z],2.12,0x85919e);
      }
    }
    for(const x of [-81,-26,26,81]){
      box(x,top,sign*31,47,4,13,0x929ea9);
      for(let i=0;i<(low?3:6);i++){
        const u=x-19+i*(low?15:7.5),z=sign*31,h=i%3?10:12;
        rod([u,top+4,z],[u,top+h,z],1.38,white);
        lid(u,top+h,z,2,2,0x56616b);
        if(!low){
          rod([u,top+h-.5,z],[u,top+h,z],1.58,0xb3becd);
          // Rounded elbows break the straight outline along the roof edge.
          const k=sign*(i%2?1:-1),p=[u,top+4,z+k*4];
          for(const [dy,dz] of [[6,4],[7.45,4.62],[8,6],[8,11],[7.5,12.4],[6,13]]){
            const q=[u,top+dy,z+k*dz];
            rod(p,q,.86,steel);
            p[1]=q[1];p[2]=q[2];
          }
        }
      }
    }
  }
  for(let x=-100;x<=100;x+=17)box(x,top+.1,0,11,3.8,16,0x99a6b1);
}

function office(b,w,d,y,top,detail){
  const {box,lid}=b;
  box(0,top,0,w+1,1.4,d+1,white);
  lid(0,top+1.46,0,w-4,d-4,0xabb4ba);
  for(let j=1;j<=5;j++)box(0,y+(top-y)*j/5-1.45,0,w+1.6,1.44,d+1.6,0xc4cbd0);
  for(const sign of [-1,1]){
    for(let x=-w/2;x<w/2;x+=4.2)box(x,y,sign*(d/2+.33),.28,top-y,1,0x81969e);
    for(let z=-d/2;z<d/2;z+=4.2)box(sign*(w/2+.36),y,z,1,top-y,.32,0x8da0a4);
    box(sign*46,top+1.46,0,20,2.35,d-17,0xe1e4e3);
    for(let k=-20;k<=20;k+=8)box(sign*46,top+3.81,k,12,1.1,4,0x8899a1);
    box(sign*13,y,d/2+5,.9,5,1,0xc7c5ba);
  }
  box(0,y+4.8,d/2+3,33,.85,7.7,steel,true);
  if(detail){
    // Keep the bands of the blue-green glazing visible between mullions.
    const front=d/2,level=(top-y)/5;
    for(let i=0;i<5;i++){
      const h=y+i*level;
      box(0,h+.12,0,w+.52,level-1.65,d+.52,i<2?0x2b434e:0x486675);
      box(0,h+level-1.47,0,w+1.95,.16,d+1.95,white);
      box(0,h+level-.34,0,w+1.9,.14,d+1.9,0x869599);
    }
    box(0,y,front+.84,24,4.8,1.15,0x243847);
    for(let i=-5;i<=5;i++)box(i*2.4,y,front+1.49,.13,4.81,.16,steel);
    box(0,y+3.15,front+1.5,24,.15,.17,steel);
    box(0,y+4.8,front+6.9,33,.46,.17,shadow);
    for(const x of [-13,13])box(x,y-.25,front+5,1.26,1,1.38,white);
  }
}

function annex(b,w,d,y,top,link){
  const {box,lid}=b;
  if(link){
    box(0,top-7,0,w+.28,.54,d+.28,shadow,true);
    box(0,top,0,w+.42,.38,d+.42,white);
    box(0,top-2,0,w+.24,.2,d+.24,steel);
    return;
  }
  box(0,y+1,0,w+.48,3.7,d+.48,0x344049);
  box(0,top,0,w+.6,.7,d+.6,0x9aa6ae);
  if(w<20||d<18)return;
  lid(0,top+.74,0,w-2,d-2,0xd4d8d7);
  for(const sign of [-1,1]){
    box(w/2*sign,y,0,1.7,top-y+1,3.5,shadow);
    box(0,y,sign*d/2,4,top-y+1,1.4,shadow);
  }
  if(w*d>20000){
    box(0,top+.8,0,w-15,1.6,d-20,0xced0ca);
    for(let z=-d/2+15;z<d/2-8;z+=18)box(0,top+2.44,z,w-23,.35,1.1,0xb1b8b7);
    return;
  }
  box(0,top+.78,0,w*.49,1.95,d*.82,0x8998a2);
  for(let z=-d*.35;z<d*.4;z+=10){
    box(0,top+2.8,z,w*.39,1.25,6,0xbecad1);
    if(top-y>20)for(const sign of [-1,1])b.rod([sign*6,top+4,z],[sign*6,top+7,z],2.1,steel);
  }
}

function construction(b,w,d,y,frame,low){
  const {box,lid,rod}=b;
  lid(0,y+.1,0,w-3,d-3,0xc3b29d);
  for(let x=-w/2+8;x<w/2;x+=16)lid(x,y+.15,0,1.6,d-6,0x9c9287);
  for(let z=-d/2+8;z<d/2;z+=16)lid(0,y+.19,z,w-6,1.6,0x9c9287);
  if(!frame)return;
  const span=w*.45,depth=d*.42;
  for(let i=-5;i<=5;i++){
    const z=depth*i/5;
    for(let k=-5;k<=5;k++){
      const x=span*k/5;
      if(!low||k%2||Math.abs(i)===5)box(x,y,z,1.3,19,1.3,0xac9782);
    }
    for(const h of [8,16]){
      box(0,y+h,z,w*.92,1.35,1.25,0x855d47);
      box(span*i/5,y+h,0,1.4,1.5,d*.86,0xa9866a);
    }
  }
  box(-span*.32,y+7,0,span,1.1,d*.84,0xb8bab5);
  // Generic silhouettes on construction-tagged footprints only.
  const x=span*.67,z=depth*.42,t=y+(w>160?74:56),red=0xbb5032;
  for(const s of [-1,1]){
    for(const f of [-1,1])box(x+s*1.55,y,z+f*1.55,.56,t-y,.56,red);
    for(let i=0;y+i*4<t-3;i++){
      const a=i%2?1.55:-1.55;
      rod([x+a,y+i*4,z+1.55*s],[x-a,y+i*4+4,z+1.55*s],.19,red,3);
    }
  }
  box(x,t,z,5.4,3.6,5.4,white);
  box(x-25,t+4,z,102,1.6,2.8,red);
  box(x-25,t+6.5,z,102,.47,1.2,red);
  box(x+22,t,z,6,4.5,5,0x62646a);
  box(x,t+4,z,1.7,13,1.7,red);
  for(const off of [-70,-32,23])rod([x,t+17,z],[x+off,t+6,z],.17,shadow,3);
  rod([x-57,t+5,z],[x-57,t-23,z],.13,shadow,3);
}

// The footprint positions are fixed. Only the colours and spacing of
// illustrative parked cars and desert plants use a deterministic sequence.
function landscape(ground,low,material,detail){
  const b=batch(),{box,quad,lid}=b;
  let seed=2121;
  function pick(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  function strip(x,z,w,d,hex,h=.05){
    const at=(u,v)=>[u,ground(u,v)+h,v];
    for(let i=x;i<x+w;i+=24)for(let j=z;j<z+d;j+=24){
      const a=Math.min(x+w,i+24),c=Math.min(z+d,j+24);
      quad(at(i,j),at(i,c),at(a,c),at(a,j),hex);
    }
  }
  function shrub(x,z,r,tree=false){
    const base=ground(x,z),y=base+(tree?1.56*r:.35*r);
    if(tree)box(x,base-.2,z,.34,y-base+.25,.34,0x655440);
    const greens=[0x647346,0x768153,0x8c904e,0x535f3e,0x787b45];
    const tint=greens[Math.floor(pick()*greens.length)];
    const edge=(i,k,h)=>[x+k*r*Math.cos(i*tau/5),y+r*h,z+k*r*Math.sin(i*tau/5)];
    const top=edge(0,0,1);
    for(let i=0;i<5;i++){
      quad(edge(i,1,0),edge(i+1,1,0),edge(i+1,.61,.77),edge(i,.61,.77),tint);
      quad(edge(i,.61,.77),edge(i+1,.61,.77),top,top,tint);
      if(tree)quad(edge(i,1,0),edge(i+1,1,0),edge(i+1,.35,-.49),edge(i,.35,-.49),0x536041);
    }
  }
  const points=[],uv=[],indices=[];
  // Aisle centres are measured from the OSM service roads. Their very
  // shallow west-east slope keeps the solar arrays parallel to the aisles.
  const aisles=[145,165,190,210,230,251,272,296,315,340];
  const columns=[53,145,262,377,493,608,722];
  const cars=[];
  const paint=[0xdce1df,0x28373e,0x96a3ac,0xc3c1b6,0x46556b,0xedeeea,0x7b3432];
  for(let i=1;i<columns.length;i++){
    const l=columns[i-1]+5,r=columns[i]-5;
    for(let j=1;j<aisles.length;j++){
      const mid=(aisles[j-1]+aisles[j])/2;
      const solar=i<=3||(i===4&&j<8)||(i===5&&j>=5);
      for(let k=0;k<2;k++){
        const a=k?(l+r)/2+2:l,e=k?r:(l+r)/2-2;
        const z=mid-((a+e)/2-52)*.0036;
        if(solar){
          strip(a+.5,z-6,e-a,12,0x454949,.105);
          const corner=(x,d)=>[x,ground(x,z)+4.26-d*.095,z+d];
          const off=points.length/3;
          for(const [x,d] of [[a,-6],[a,6],[e,6],[e,-6]]){
            points.push(...corner(x,d));uv.push((x-a)/2,(d+6)/1.2);
          }
          indices.push(off,off+1,off+2,off,off+2,off+3);
          for(const f of [-6,6])quad(corner(a,f),corner(e,f),
            [e,ground(e,z)+3.98-f*.095,z+f],[a,ground(a,z)+3.98-f*.095,z+f],0x8c9ca9);
          for(let x=a+3;x<e;x+=12)box(x,ground(x,z),z,.48,4.22,.48,0x889092);
        }
        for(let x=a+1.5;x<e-1;x+=low?6:3){
          const g=ground(x,z);
          if(!solar&&!low)lid(x-1.45,g+.1,z,.11,12,0xe0d9c5);
          for(const sign of [-1,1]){
            if(pick()>(solar?.76:.53))continue;
            const v=z+sign*3.45,tint=paint[Math.floor(pick()*paint.length)];
            // Sparsify only cars obscured by an inner canopy. Keep the
            // perimeter rows and the seeded layout of the visible lot.
            if(detail&&solar&&j>1&&j<7&&x>a+4&&x<e-4&&Math.floor(x/3+sign+j)%3)continue;
            cars.push([x,ground(x,v)+.08,v,tint]);
          }
        }
      }
    }
  }
  for(let x=55;x<715;x+=low?30:15){
    shrub(x,128,1.7+pick()*.65,true);
    if(!low)shrub(x+4,129,1.07);
  }
  for(let x=130;x<368;x+=11){
    shrub(x,100,1.65+pick()*.86,true);
    shrub(x-4,97,.8+pick()*.51);
    if(!low)for(let i=0;i<5;i++)shrub(x+pick()*9,96.7+pick()*5,.33+pick()*.55);
  }
  // Pale concrete walks through gravel beds at the south facade.
  strip(120,104,259,3.8,0xe4dfd3,.16);
  for(const x of [146,185,226,266,306,346])strip(x,94,2.1,10,0xe4dfd3,.16);
  for(const x of [122,366])strip(x,94,1.2,10,0xd4d1ca,.15);
  if(detail){
    // Gravel planting beds and the narrow edge of the concrete walk.
    strip(120,94,248,10,0xafa794,.095);
    strip(120,107.72,259,.28,0xeceae1,.22);
    strip(119,94,249,.4,0x92948c,.19);
    for(const x of [146,185,226,266,306,346]){
      for(let i=0;i<4;i++)strip(x-.33,94.4+i*.46,2.79,.48,0xcfcbbf,.41-i*.06);
      for(const u of [x-.25,x+2.35]){
        const y=ground(u,96);
        for(const v of [94.3,96.6])box(u,y+.16,v,.08,1.15,.09,shadow);
        b.rod([u,y+1.34,94.3],[u,y+1.34,96.6],.055,shadow,5);
      }
    }
    strip(-16,12,31,9,0xe3dfd1,.16);
    for(let x=-14;x<15;x+=2)strip(x,12,.04,9,0xbab2a7,.205);
  }
  strip(120,121,604,3,0xd5d1c5,.17);
  for(let x=124;x<726;x+=14)strip(x,112+(x-112)*.006,6,.21,0xe6ca88,.18);
  for(let x=136;x<724;x+=42){
    const y=ground(x,121);
    box(x,y,121,.19,8,.19,shadow);
    box(x,y+8,120,.3,.29,2.5,shadow);
  }
  for(let x=-84;x<96;x+=10){
    if(Math.abs(x)<21)continue;
    shrub(x,24,1.97+pick(),true);
    shrub(x,32,1.1+pick()*.7);
  }
  for(const x of [-31,14,39,99])for(let z=48;z<127;z+=12)shrub(x,z,2+pick(),true);
  for(let x=-91;x<86;x+=24)if(Math.abs(x)>19)strip(x,24,3.3,105,0xd0c7b6,.128);
  for(let z=56;z<356;z+=9)strip(2,z,.36,4,0xe9e1ce,.18);
  shrub(2,35,3.35,true);
  for(let i=0;i<10;i++)shrub(2+Math.sin(i*tau/10)*7,35+Math.cos(i*tau/10)*7,1.15);
  // Graded shoulders, native scrub and the arroyo between the parking
  // area and the freeway. Leave the street and channel meshes unobstructed.
  for(let i=0;i<(low?160:680);i++){
    const x=pick()*2520-1260,z=pick()*1790-1210;
    if(x>=-819&&x<=823&&z>=-720&&z<395)continue;
    if(z>455&&x<-800||Math.abs(x-840)<26||Math.abs(z+1100)<35)continue;
    shrub(x,z,1.2+pick()*2.5);
  }
  // Loose clusters of desert scrub on the low ground alongside Loop 303.
  for(let i=0;i<(low?29:73);i++){
    const x=-90+pick()*789,z=441+pick()*114;
    for(let j=0;j<4;j++)shrub(x+pick()*23,z+pick()*14,.62+pick()*1.45);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(indices);geo.computeVertexNormals();
  const pixels=new Uint8Array(32*32*4);
  for(let y=0;y<32;y++)for(let x=0;x<32;x++){
    const edge=x===0||y===0,cell=x%8===0||y%8===0;
    pixels.set(edge?[164,177,190,255]:cell?[52,73,91,255]:[20,43,66,255],(y*32+x)*4);
  }
  const map=new T.DataTexture(pixels,32,32);
  map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;
  map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;
  map.anisotropy=4;map.needsUpdate=true;
  const panels=new T.Mesh(geo,new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.49}));
  panels.name='fab21-solar';panels.castShadow=true;panels.receiveShadow=true;
  const layer=b.mesh(material,'fab21-grounds');
  layer.add(panels,parking(cars,material,low));
  return layer;
}

// Tint the existing DEM surface directly. This avoids coplanar meshes over
// the roads and keeps the lot markings stable when zooming or orbiting.
function campusTerrain(origin){
  const mat=new T.MeshStandardMaterial({roughness:1,side:T.DoubleSide});
  mat.onBeforeCompile=shader=>{
    shader.uniforms.fabOrigin={value:new T.Vector2(...origin)};
    shader.vertexShader='varying vec2 localXZ; uniform vec2 fabOrigin;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\nlocalXZ=(position.xz-fabOrigin)*1000.;');
    shader.fragmentShader=`
      varying vec2 localXZ;
      float grain(vec2 x){
        vec3 p=fract(vec3(x.xyx)*.1031);
        p+=dot(p,p.yzx+33.33);
        return fract((p.x+p.y)*p.z);
      }
      float fleck(vec2 p){
        vec2 i=floor(p),f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(grain(i),grain(i+vec2(1.,0.)),f.x),
                   mix(grain(i+vec2(0.,1.)),grain(i+1.),f.x),f.y);
      }
      bool pad(vec2 p,vec4 b){return p.x>b.x && p.y>b.y && p.x<b.z && p.y<b.w;}
    `+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 p=localXZ;
      float dust=fleck(p*.035)*.53+fleck(p*.32)*.35+grain(floor(p*2.1))*.12;
      vec3 sand=mix(vec3(.38,.212,.117),vec3(.77,.60,.394),dust);
      if(pad(p,vec4(-1085.,-1070.,816.,381.))){
        sand=vec3(.56,.381,.236)*(1.+.09*fleck(vec2(p.x*.19,p.y*.005)));
        if(pad(p,vec4(-763.,-458.,-107.,125.))||pad(p,vec4(-189.,-448.,102.,-161.)))
          sand=vec3(.53,.415,.33)+.055*fleck(vec2(p.x*.009,p.y*.23));
        if(pad(p,vec4(103.,-453.,552.,116.))||pad(p,vec4(569.,-322.,730.,112.))
          ||pad(p,vec4(-97.,-88.,105.,24.)))sand=vec3(.404,.4,.37);
        if(pad(p,vec4(115.,91.,385.,109.)))sand=vec3(.72,.675,.56);
        if(pad(p,vec4(-95.,23.,102.,131.)))sand=vec3(.53,.47,.324);
        if(pad(p,vec4(23.,140.,735.,351.)))sand=vec3(.161,.17,.184);
        if(pad(p,vec4(417.,-926.,733.,-483.))){
          sand=vec3(.21,.21,.20);
          if(fract(p.y/18.)<.6 && fract(p.x/3.)<.69 && fract(p.x/110.)>.08)
            sand+=.25*grain(floor(p/vec2(3.,5.)));
        }
        if(pad(p,vec4(-762.,146.,-126.,355.))){
          float tracks=fract(p.y/48.);
          sand*=.8+fleck(vec2(p.x*.14,p.y*.82))*.24;
          if(tracks<.18 || fract(p.x/135.)<.06)sand*=1.17;
        }
      }
      if(p.y>389. && p.y<580. && p.x>-155. && p.x<780.){
        float wash=fleck(p*.018);
        sand=mix(sand,vec3(.46,.354,.205),smoothstep(.29,.91,wash));
      }
      sand*=.81+.38*dust;
      diffuseColor.rgb=mix(sand,vec3(.624,.402,.223),smoothstep(2100.,3700.,length(p)));
    `);
  };
  mat.customProgramCacheKey=()=> 'fab21-terrain';
  return mat;
}

export function createFab21({origin,ground,low,material,onTile,desktop=false}){
  const detail=desktop&&!low;
  let signMaterial,disposed=false;
  function draw(entry,b,layer,selected){
    for(const {feature,role,top,height} of entry.campus){
      const near=detail&&(!selected||selected.has(feature.i));
      const {x,z,w,d,angle}=bounds(feature,origin);
      const y=top-height;
      // Keep a zoom or orbit from putting the camera inside a closed shell.
      // The extra clearance includes the tallest roof detail in each family.
      const up={fab:14,office:6,annex:9,frame:21,pad:1,link:1}[role];
      layer.roofs.push({x,z,u:w/2,v:d/2,c:Math.cos(angle),s:Math.sin(angle),top:top+up});
      b.frame(x,z,angle);
      if(role==='fab'){
        fab(b,w,d,y,top,low||(desktop&&!near),near);
        if(feature.i==='1159788412'&&(!desktop||near)&&typeof document!=='undefined'){
          if(!signMaterial){
            const map=new T.TextureLoader().load(new URL('./photos/identity-co-tsmc.png',import.meta.url).href,
              ()=>{if(!disposed)onTile();});
            map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
            signMaterial=new T.MeshBasicMaterial({map,transparent:true,toneMapped:false,depthWrite:false});
          }
          const sign=new T.Mesh(new T.PlaneGeometry(14.5,11.3),signMaterial);
          const u=w/2-12,v=d/2+1.05;
          sign.position.set(x+u*Math.cos(angle)-v*Math.sin(angle),top-10.2,z+v*Math.cos(angle)+u*Math.sin(angle));
          sign.rotation.y=-angle;sign.name='fab21-wordmark';layer.add(sign);
        }
      }else if(role==='office')office(b,w,d,y,top,near);
      else if(role==='pad'||role==='frame')construction(b,w,d,top,role==='frame',low);
      else annex(b,w,d,y,top,role==='link');
    }
  }
  return createCampus({origin,ground,low,material,desktop,name:'fab21',draw,
    site:landscape(ground,low,material,detail),terrain:campusTerrain(origin),
    cleanup(){disposed=true;signMaterial?.map.dispose();signMaterial?.dispose();}
  });
}
