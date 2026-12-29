import * as T from './vendor/three.module.js';
import {batch,bounds,parking} from './campus-geometry.mjs?v=places-5';

// 280 S 79th: KW Commercial's Stellar Airpark sale brochure, p. 2.
// Maricopa Aerials2026 for roof fields and setbacks. October 2026 street
// views for S 79th and Jupiter Way. Heights and unseen walls estimated.
// Local metres east and south from the S 79th address.
const wall=0xd9bd94,sand=0xd9ac85,coping=0xf2e8d5,terracotta=0xaf755a;
const bronze=0x55443b,steel=0x496274,glass=0x304e60,stone=0x927561;
function pane(b,x,y,z,w,h,color){
  const l=x-w/2,r=x+w/2;
  b.quad([l,y,z],[r,y,z],[r,y+h,z],[l,y+h,z],color);
}

// Faceted bow truss in front of the arched storefront. Put each glazing
// course inside the arch instead of clipping a rectangular curtain wall.
function arch(b,x,y,r,door,low,truss=true){
  const count=low?8:16;
  const h=t=>y+(truss?5.7:6.9)-t*t*(truss?3.83:4.8);
  const rib=(i,upper)=>[x+r*(2*i/count-1),h(2*i/count-1)+(upper?1.55:.24),upper?.47:1.12];
  for(let i=0;i<count;i++){
    const t=2*i/count-1,q=2*(i+1)/count-1;
    const a=x+r*t,c=x+r*q;
    const sill=y+(door&&Math.abs((t+q)/2)<.25?.04:.85);
    b.quad([a,sill,.26],[c,sill,.26],[c,h(q),.26],[a,h(t),.26],glass);
    b.quad([a,h(t),.26],[c,h(q),.26],[c,h(q)+.18,.26],[a,h(t)+.18,.26],bronze);
    pane(b,a,sill,.31,.086,h(t)-sill,bronze);
    if(!truss)continue;
    const l=rib(i,false),u=rib(i,true);
    b.rod(l,rib(i+1,false),.093,steel,4);
    b.rod(u,rib(i+1,true),.074,steel,4);
    b.rod(i%2?l:u,rib(i+1,i%2===1),.049,steel,4);
    if(!low&&i%2===0)b.rod(l,[a,h(t)+.23,.28],.072,steel,4);
  }
  for(const v of [1.8,3.28,4.46])
    pane(b,x,y+v,.33,r*2*Math.min(1,Math.sqrt((5.7-v)/3.83)),.112,bronze);
  if(!truss){
    for(const s of [-1,1])b.box(x+s*r*.32,y,.38,1.14,6.39,.44,stone);
    return;
  }
  if(!door)return;
  for(const side of [-1,1]){
    const u=x+side*r*.265;
    b.box(u,y,.47,1.29,5.66,.68,stone);
    if(!low)for(let j=1;j<19;j++)pane(b,u,y+j*.29,.82,1.3,.034,j%3?0xc0a484:bronze);
    pane(b,x+side*.27,y+1,.41,.085,.85,coping);
    b.box(x+side*1.13,y+.06,.43,2.14,.18,.13,bronze);
  }
  pane(b,x,y,.34,.13,3.3,bronze);
}

// The north hall has a glazed end facing Saturn, arches toward 79th
// and just one pedestrian entrance on Jupiter. All offsets are wall-local.
function northWall(b,a,c,w,y,top,low){
  const saturn=c<-156,jupiter=Math.abs(c+62)<.5,service=Math.abs(c+75)<.5;
  const east=a>22&&w>90;
  if(!saturn&&!jupiter&&!service&&!east)return;
  b.box(0,top-1,0,w,1.32,.67,sand);
  b.box(0,top-.99,0,w,.095,.77,terracotta);
  if(!low)for(const h of [0,.16])b.box(0,top+h,0,w,.07,.8,terracotta);
  const piers=east?[-42,-21,0,21,42]:saturn?[-11,0,11]:service?[-18,-4,17]:[-27,-16,-6,12,24];
  for(const x of piers){
    b.box(x,y,.24,1.32,top-y-1,.43,0xb39881);
    const h=top-.43;
    b.quad([x-.39,h,.4],[x,h-.39,.4],[x+.39,h,.4],[x,h+.39,.4],bronze);
    if(!low)for(let i=1;i<26;i++)pane(b,x,y+i*.33,.46,1.32,.046,i%3?0xd8c3a8:stone);
  }
  if(east){
    for(const x of [-31.5,-10.5,10.5,31.5])arch(b,x,y,8.9,false,low,false);
  }else if(service){
    for(const x of [-12,4]){
      pane(b,x,y+4.8,.21,3.4,3.1,bronze);
      const n=low?6:15;
      for(let i=0;i<n;i++)pane(b,x,y+4.9+i*2.87/n,.26,3.27,1.5/n,0x979485);
    }
  }else{
    const x=saturn?0:3,w=saturn?20:4.6,h=saturn?7.8:3.65,n=saturn?12:4;
    pane(b,x,y,.19,w,h,0x423f39);
    for(let j=0;j<=n;j++)pane(b,x+w*(j/n-.5),y,.24,.1,h,0x826f5d);
    for(const v of saturn?[2.45,4.25,6.08]:[2.3,3])pane(b,x,y+v,.25,w,.09,0x826f5d);
    for(const s of [-1,1])pane(b,x+s*.16,y+.85,.27,.05,.65,coping);
  }
}

function walls(b,ring,top,y,north,low){
  // Both source rings run clockwise in map coordinates (+z south).
  for(let i=1;i<ring.length;i++){
    const [x,z]=ring[i-1],[X,Z]=ring[i],w=Math.hypot(X-x,Z-z);
    const a=(x+X)/2,c=(z+Z)/2;
    b.frame(a,c,Math.atan2(z-Z,x-X));
    b.box(0,y-.6,0,w,top-y+.76,.31,north?sand:wall);
    b.box(0,top-.68,0,w+.08,.82,.5,terracotta);
    b.box(0,top+.14,0,w+.17,.19,.63,coping);
    b.box(0,y-.4,0,w,1.16,.42,stone);
    if(north){
      northWall(b,a,c,w,y,top,low);
      continue;
    }
    const bays=Math.ceil(w/11),step=w/bays;
    const front=a>10&&w>100;
    for(let k=0;k<bays;k++){
      const u=step*(k+.5)-w/2;
      const seam=u-step/2;
      if(!low){
        pane(b,seam,y+.76,.17,.045,top-y-1.5,stone);
        const h=top-.27;
        b.quad([u-.29,h,.28],[u,h-.29,.28],[u+.29,h,.28],[u,h+.29,.28],bronze);
      }
      if(front)continue;
      b.box(seam,y,.18,.58,top-y-.68,.46,stone);
      if(Math.abs(a+16)<1){
        b.box(u,y,.2,step-.87,6.8,.23,0xb7ad9f);
        if(!low)for(let j=1;j<=8;j++)pane(b,u,y+j*.75,.34,step-.87,.048,stone);
      }else if(w>14){
        pane(b,u,y+1,.2,step*.7,2.72,glass);
        pane(b,u,y+2.9,.26,step*.7,.09,bronze);
        for(let j=-1;j<=1;j++)pane(b,u+j*step*.175,y+1,.27,.11,2.72,bronze);
        b.box(u,y+3.74,.45,step*.77,.27,.95,terracotta,true);
        b.box(u,y+.87,.28,step*.73,.15,.56,coping);
      }
    }
    if(front){
      arch(b,0,y,10.7,true,low);
      for(const k of [-2,-1,1,2])arch(b,k*21.9,y,9.65,false,low);
    }
  }
}

function roofs(b,top,north,low){
  b.frame();
  const fields=north?
    [[-88,-103,33,25],[-50,-107,44,27],[-27,-79,21,13],[-3,-107,23,41],[-50,-124,43,11],[-1,-153,21,44]]:
    [[-14,-12,23,106],[-42,-12,24,21],[-42,74,24,20]];
  const vents=[];
  if(!north){
    for(const x of [-9,3])for(let z=-7;z<95;z+=11)vents.push([x,z]);
    for(const x of [-37,-25])for(const z of [-7,3,78,89])vents.push([x,z]);
  }
  for(const [x,z,w,d] of fields){
    const cols=Math.round(w/(low?4:2)),rows=Math.round(d/(low?3.1:1.45));
    for(let j=0;j<rows;j++){
      for(let i=0;i<cols;i++){
        const u=x+(i+.5)*w/cols,v=z+(j+.5)*d/rows;
        if(vents.some(([a,l])=>Math.abs(u-a)<1.3+w/(2*cols)&&Math.abs(v-l)<1.66+d/(2*rows)))continue;
        b.lid(u,top+.28,v,w/cols-.077,d/rows-.064,(i+j)%4?0x344b60:0x3f556a);
      }
    }
  }
  for(const [x,z] of vents){
    b.box(x,top,z,2.1,1.18,1.54,0xb0b2af);
    b.box(x,top+1.18,z,2.23,.12,1.65,coping);
    b.lid(x,top+1.32,z,1.24,1.12,0x4d585d);
    if(!low)for(let j=-2;j<=2;j++)b.lid(x+j*.21,top+1.34,z,.05,1.1,0xafbabd);
  }
}

export function drawEssai(entry,b,layer,origin,low){
  for(const {feature,top,height} of entry.campus){
    const {ring,x,z,w,d,angle}=bounds(feature,origin);
    const north=feature.i==='essai-north';
    walls(b,ring,top,top-height,north,low);
    roofs(b,top,north,low);
    layer.roofs.push({x,z,u:w/2,v:d/2,c:Math.cos(angle),s:Math.sin(angle),top:top+3});
  }
}

export function essaiGround(ground,low,material){
  const b=batch(),cars=[],group=new T.Group();
  function palm(x,z,h){
    const y=ground(x,z);
    b.rod([x,y-.2,z],[x,y+h,z],.24,0x795941);
    b.rod([x,y+h-.82,z],[x,y+h+.18,z],.42,0x655236);
    const count=low?8:17;
    for(let i=0;i<count;i++){
      const a=i*2.4+x,dx=Math.cos(a),dz=Math.sin(a),r=2.6+i%3*.48;
      const mid=y+h+1.15-i%3*.53;
      const leaf=(d,v,t)=>[x+dx*d-dz*v,t,z+dz*d+dx*v];
      const tint=[0x5b7538,0x839441,0x47623c][i%3];
      const left=leaf(r*.49,.48,mid),right=leaf(r*.49,-.48,mid);
      b.quad(leaf(0,0,y+h),left,leaf(r,0,mid-1.42),right,tint);
      if(!low)b.quad(left,leaf(r*.68,.24,mid-.87),leaf(r,0,mid-1.42),right,0x506a34);
    }
  }
  function plant(x,z,r){
    const y=ground(x,z);
    for(let j=0;j<7;j++){
      const a=j*2.4+x,h=r*(1.16+.51*Math.cos(j));
      const leaf=(d,v,t)=>[x+Math.cos(a)*d-Math.sin(a)*v,y+t,z+Math.sin(a)*d+Math.cos(a)*v];
      b.quad(leaf(0,0,0),leaf(.4*r,.31*r,h*.7),leaf(r,0,h),leaf(.4*r,-.31*r,h*.7),j%2?0x55764a:0x7e9550);
    }
  }
  function spaces(x,z,count,angle){
    for(let i=0;i<count;i++){
      const X=x+Math.cos(angle)*i*2.85,Z=z+Math.sin(angle)*i*2.85,y=ground(X,Z);
      b.frame(X,Z,angle);
      b.lid(1.4,y+.1,0,.11,5.25,coping);
      b.box(0,y+.04,2,.96,.15,.21,0xccc8b9);
      if(i%4!==1&&(!low||i%2===0))cars.push([X,y+.09,Z,[0xe6ded6,0x536778,0x893f39,0x36424f,0xb4bdc1][i%5],angle]);
    }
    b.frame();
  }
  // Keep the walk from 79th to the bow truss clear through both palm rows.
  for(let z=-155;z<=96;z+=13)if((z<-49||z>-21)&&Math.abs(z-41)>5)palm(34,z,6.8+Math.sin(z));
  for(let z=-9;z<96;z+=9){
    if(Math.abs(z-41)<6)continue;
    palm(15.6,z,7.2+Math.cos(z));
    if(!low)for(const dz of [-2.8,-1.2,1.35,2.82])plant(14.13,z+dz,.86);
  }
  for(let x=-61;x<28;x+=10)palm(x,-24,7);
  for(let x=-84;x<24;x+=low?4:2){
    if(Math.abs(x+5)<4||Math.abs(x+52)<5)continue;
    plant(x,-56+Math.sin(x)*1.8,.91);
    if(!low)plant(x,-59,.68);
  }
  for(let z=-164;z<-62;z+=low?5:2.5)plant(27+Math.sin(z),z,1.1);
  for(const [x,z] of [[-77,-58],[-65,-55],[-18,-56],[2,-56],[14,-58],[27,-160],[26,-151],[28,-135],[26,-85]]){
    const y=ground(x,z);
    b.rod([x,y,z],[x,y+3,z],.13,bronze,5);
    const n=low?5:8;
    for(let i=0;i<n;i++){
      const point=(j,r)=>[x+Math.cos(j*2*Math.PI/n)*r,y+3.4+.35*Math.sin(j),z+Math.sin(j*2*Math.PI/n)*r];
      b.quad([x,y+1.8,z],point(i,2.4),[x,y+5.55,z],point(i+1,2.4),i%2?0x698049:0x788851);
    }
  }
  spaces(28,-13,16,Math.PI/2);
  spaces(28,50,13,Math.PI/2);
  spaces(-20,22,14,Math.PI/2);
  spaces(24,-198,11,Math.PI/2);
  spaces(-2,-196,10,1.84);
  for(const x of [-39,-33,-27]){
    const y=ground(x,19);
    b.box(x,y+.84,19,2.65,3.13,11,coping);
    b.box(x,y+.71,19,2.67,.2,11,bronze);
    for(const z of [15,22])b.rod([x-1.36,y+.48,z],[x+1.36,y+.48,z],.48,0x33373b);
  }
  for(const side of [-1,1]){
    for(const x of [16,32]){
      const z=41+side*6.5,y=ground(x,z);
      b.box(x,y-.2,z,2.4,.91,4.8,stone);
      b.box(x,y+.71,z,2.54,.13,4.94,coping);
      plant(x,z,1.22);
    }
    b.box(-52+side*3.85,ground(-52,-64),-64,.28,.19,21,0xb54b40);
  }
  for(const [x,z,w,d] of [[15,41,7,8],[22,41,7,8],[29,41,7,8],[36,41,7,8],
      [9,-160,21,6],[-5,-57,5,10],[-52,-64,7.6,21]]){
    b.lid(x,ground(x,z)+.08,z,w,d,0xd9c7ad);
    if(!low)for(let u=-w/2+2;u<w/2;u+=2)b.lid(x+u,ground(x,z)+.1,z,.035,d,0x9f8d7e);
  }
  group.add(b.mesh(material,'essai-landscape'),parking(cars,material,low,'essai'));
  return group;
}
