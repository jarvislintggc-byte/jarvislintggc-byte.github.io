import * as T from './vendor/three.module.js';
import {batch,bounds,parking} from './campus-geometry.mjs?v=places-5';

// Camelwest Plaza, 1951–2001 W Camelback Rd. Local metres from the catalog
// pin. OSM rings and county Aerials2026 for the two wings and visitor court.
// LoopNet 23475678 exterior for the bronze glass, ribbed fascia and terraces.
// Bay spacing, heights, reflections and details on the rear are estimates.
const trim=0xa88476,cap=0xceac97,frame=0x38292a,pi=Math.PI;

// One pass for the two mirrored wings. Approximate reflections with a
// sky gradient, opposite parapet and landscaping instead of a render target.
function curtain(glass,base){
  const mat=new T.ShaderMaterial({
    side:T.DoubleSide,uniforms:{base:{value:base}},
    vertexShader:`
      uniform float base;
      varying vec3 ray,n,p;
      void main(){
        ray=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;
        n=normal;
        p=position-vec3(0.,base,0.);
        gl_Position=projectionMatrix*(modelViewMatrix*vec4(position,1.));
      }`,
    fragmentShader:`
      varying vec3 ray,n,p;
      void main(){
        vec3 d=normalize(ray),r=reflect(d,normalize(n));
        float u=p.x+p.z+26.*(r.x+r.z);
        float y=p.y+26.*r.y;
        float trees=.86+.58*cos(.6*u)+.38*sin(2.6*u)+.29*sin(7.*u);
        vec3 sky=mix(vec3(.28,.195,.14),vec3(.098,.106,.235),smoothstep(8.,20.,y));
        float cloud=sin(.32*u+.6*y)+.54*sin(.71*u-y)+.26*sin(u+2.*y);
        sky+=vec3(.19,.14,.1)*smoothstep(.83,1.42,cloud);
        vec3 court=mix(vec3(.048,.023,.02),vec3(.20,.093,.055),smoothstep(.18,.93,fract(u*.12)));
        court*=.72+.28*step(.085,fract(y*.27));
        float line=9.8+.89*sin(.085*u)+.18*sin(.83*u);
        vec3 panel=mix(court,sky,smoothstep(line-.09,line+.09,y));
        panel=mix(mix(vec3(.092,.052,.024),vec3(.021,.022,.012),.5+.4*sin(1.7*u)),panel,smoothstep(trees-.4,trees+.4,y));
        panel+=vec3(.05,.035,.028)*step(.81,fract(u*.051))*step(.95,fract(y*.254));
        panel+=.08*pow(max(0.,1.-abs(dot(d,normalize(n)))),3.);
        gl_FragColor=vec4(panel,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const mesh=glass.mesh(mat,'plaza-curtain',false);
  mesh.geometry.addEventListener('dispose',()=>mat.dispose());
  return mesh;
}

function elevation(b,glass,ring,top,height,low){
  const y=top-height,rise=(height-1.15)/4;
  // Both source rings run clockwise in the east/south plane. Local +z
  // points into the forecourt on the two re-entrant elevations.
  for(let i=1;i<ring.length;i++){
    const [x,z]=ring[i-1],[X,Z]=ring[i],w=Math.hypot(X-x,Z-z);
    if(w<.2)continue;
    const u=(x+X)/2,v=(z+Z)/2,angle=Math.atan2(z-Z,x-X);
    const court=Math.abs(u)<23&&v<8,entry=court&&v>0;
    const terrace=v<-29&&w>9;
    b.frame(u,v,angle);glass.frame(u,v,angle);
    const front=(builder,l,r,h,t,depth,color)=>builder.quad(
      [l,h,depth],[r,h,depth],[r,t,depth],[l,t,depth],color);
    function fascia(mid,width,h,size,depth){
      b.box(mid,h,depth/2,width,size,depth,trim,true);
      b.box(mid,h,depth,width,.085,.09,cap);
      b.box(mid,h+size-.085,depth,width,.085,.09,cap);
      if(!low)for(let k=-width/2+.09;k<width/2;k+=.185)
        front(b,mid+k-.021,mid+k+.021,h+.085,h+size-.085,depth+.014,0x76564c);
    }
    b.box(0,y-.55,0,w+.05,height+.55,.21,frame);
    fascia(0,w+.15,top-1.12,1.91,terrace?2.26:1.38);
    b.box(0,top+.79,.46,w+.22,.23,2.31,cap,true);
    if(w<2)continue;
    const bays=Math.max(2,Math.round(w/1.73)),step=w/bays;
    for(let j=0;j<4;j++){
      const floor=y+j*rise+.12,high=y+(j+1)*rise;
      const depth=terrace?.27+j*.29:.27;
      front(glass,-w/2,w/2,floor,high,depth,0xffffff);
      b.box(0,floor-.08,depth,w,.092,.14,frame);
      if(!low)b.box(0,high-1.06,depth+.045,w,.074,.085,frame);
      if(!court&&j<3){
        const lip=terrace?1.88-j*.49:.46;
        fascia(0,w,high-1.26,1.39,lip);
        if(terrace){
          b.box(0,high+.48,lip,w,.067,.076,frame);
          for(let k=0;k<=bays;k+=2)b.box(k*step-w/2,high,lip,.055,.49,.066,frame);
        }
      }
      if(terrace)for(let k=1;k<bays;k++)b.box(k*step-w/2,floor,depth,.074,rise,.12,frame);
    }
    if(!terrace)for(let k=1;k<bays;k++)b.box(k*step-w/2,y,.29,.078,height-1,.14,frame);
    if(!entry){
      const edge=w/2-.38;
      b.box(edge,y-.38,.27,.78,height-.66,.98,trim);
      if(!low)for(let k=-3;k<=3;k++)
        front(b,edge+k*.1-.015,edge+k*.1+.015,y,top-1,.78,0x77554b);
      continue;
    }
    // Three-sided vestibule below a projecting double-height glazed bay.
    b.box(0,y-.06,1.2,9.15,.27,2.4,cap);
    b.box(0,y+4.1,1.14,8.6,.33,2.29,trim,true);
    b.box(0,y+8.12,1.15,8.8,.34,2.42,cap,true);
    for(const h of [0,4.26]){
      front(glass,-4.2,4.2,y+h+.18,y+h+4.1,2.18,0xffffff);
      for(const side of [-4.2,4.2])glass.quad([side,y+h,.24],[side,y+h,2.18],
        [side,y+h+4.1,2.18],[side,y+h+4.1,.24],0xffffff);
      for(let k=-3;k<=3;k++)b.box(k*1.4,y+h,2.22,.092,4.1,.14,frame);
      b.box(0,y+h+2.95,2.24,8.43,.092,.14,frame);
    }
    for(const side of [-1,1]){
      b.box(side*4.23,y,1.18,.21,8.23,2.21,frame);
      b.box(side*.16,y+1.11,2.36,.056,.9,.08,cap);
    }
  }
}

export function drawPlaza(entry,b,layer,origin,low){
  const glass=batch();
  for(const {feature,top,height} of entry.campus){
    const {ring,x,z,w,d,angle}=bounds(feature,origin);
    elevation(b,glass,ring,top,height,low);
    const west=x<0,mid=west?-36:37;
    b.frame(mid+(west?8:-8),15,pi/4);
    b.box(0,top,0,10,1.65,10,0x8c8077);
    b.lid(0,top+1.68,0,9.5,9.5,0x574e4d);
    b.frame();
    if(!low)for(const v of [-9,-5,-1])for(const dx of [-3,3]){
      b.box(mid+dx,top,v,2.33,1.29,1.65,0xb3b1ac);
      b.lid(mid+dx,top+1.31,v,1.35,1.08,0x505456);
    }
    layer.roofs.push({x,z,u:w/2,v:d/2,c:Math.cos(angle),s:Math.sin(angle),top:top+3});
  }
  const first=entry.campus[0];
  if(first)layer.add(curtain(glass,first.top-first.height));
}

export function plazaGround(ground,low,material){
  const b=batch(),cars=[],group=new T.Group();
  const point=(x,z,h)=>[x,ground(x,z)+h,z];
  const paint=[0xe6ded6,0x36424f,0xb4bdc1,0x536778,0x893f39];
  function paving(x,X,z,Z,h,tint){
    b.quad(point(x,z,h),point(x,Z,h),point(X,Z,h),point(X,z,h),tint);
  }
  function shrub(x,z,r){
    const y=ground(x,z)+.11;
    const p=(i,h,t)=>[x+t*r*Math.cos(i*pi/3),y+h*r,z+t*r*Math.sin(i*pi/3)];
    const color=[0x738339,0x506632,0x8a9845][Math.floor(Math.abs(x*7+z))%3];
    for(let i=0;i<6;i++){
      b.quad(p(i,0,.64),p(i+1,0,.64),p(i+1,.71,1),p(i,.71,1),color);
      b.quad(p(i,.71,1),p(i+1,.71,1),p(i+1,1.3,.53),p(i,1.3,.53),color);
    }
    for(let k=1;k<5;k+=2)b.quad(p(0,1.3,.53),p(k,1.3,.53),p(k+1,1.3,.53),p(k+2,1.3,.53),color);
  }
  function palm(x,z,h){
    const y=ground(x,z)+h;
    b.rod([x,y-h,z],[x,y,z],.13,0x7f6249,6);
    for(let k=0;k<(low?7:16);k++){
      const a=k*2.4+x,u=Math.cos(a),v=Math.sin(a),t=k%3;
      const leaf=(d,s,h)=>[x+d*u-s*v,y+h,z+d*v+s*u];
      const c=[0x718534,0x869445,0x54692d][t];
      for(const s of [-1,1]){
        b.quad(leaf(0,0,0),leaf(.66,s*.29,.79-t*.26),leaf(1.37,s*.21,.57-t*.46),leaf(1.04,0,.85-t*.33),c);
        b.quad(leaf(1.04,0,.85-t*.33),leaf(1.37,s*.21,.57-t*.46),leaf(1.74,0,-.15-t*.59),leaf(1.51,0,.46-t*.51),c);
      }
    }
  }
  for(const x of [-14,16]){
    const h=ground(x,-30);
    b.box(x,h-.12,-30,5.4,.92,.72,0xab8974);
    b.box(x,h+.8,-30,5.6,.12,.86,0xd5bca6);
    if(!low){
      b.rod([x,h,-30],[x,h+3.61,-30],.15,0x664332);
      for(let k=0;k<9;k++){
        const u=x+Math.cos(2.4*k)*1.18,z=-30+Math.sin(2.4*k);
        b.rod([x,h+2.31,-30],[u,h+3.88+.11*k,z],.94,0x607443,6);
      }
    }
  }
  paving(-21,22,-30,9,.12,0xc1a28c);
  paving(-11,13,9,31,.12,0xb4a393);
  for(let x=-18;x<22;x+=4)paving(x,x+.15,-30,7,.145,0xa47661);
  for(let z=-28;z<8;z+=4)paving(-20,21,z,z+.15,.15,0xa47661);
  // Fan-shaped strip of visitor stalls and brick joint bands.
  const fan=(a,r,h)=>point(1+Math.sin(a)*r,-46+Math.cos(a)*r,h);
  for(let i=-8;i<8;i++){
    const a=i*.113,c=a+.113;
    for(const [r,t,col] of [[14,24,0xb79f90],[24,24.4,0x965f49],[24.4,26,0xd4b7a3]]){
      b.quad(fan(a,r,.18),fan(c,r,.18),fan(c,t,.18),fan(a,t,.18),col);
    }
    if(i%2===0)b.quad(fan(a,18.7,.23),fan(a+.006,18.7,.23),fan(a+.006,24,.23),fan(a,24,.23),0xf6ead8);
    if([-7,-5,-3,5].includes(i)){
      const [x,y,z]=fan(a,21.2,.22);
      cars.push([x,y,z,paint[cars.length],-a]);
    }
  }
  // Curved gravel island at the north side of the visitor loop.
  for(let k=-12;k<12;k++){
    const a=k*.102,c=a+.102;
    b.quad(fan(a,.12,.12),fan(c,.12,.12),fan(c,8.9,.12),fan(a,8.9,.12),0xaf8d6b);
    b.quad(fan(a,8.9,.18),fan(c,8.9,.18),fan(c,9.15,.18),fan(a,9.15,.18),cap);
    const [x,,z]=fan(a,8.15,0);
    shrub(x,z,.54+.14*Math.sin(k));
  }
  for(const side of [-1,1]){
    const x=side<0?-16.8:18.7;
    for(const z of [-18,-12,-6]){
      paving(x-1.67,x+1.67,z-2.4,z+2.4,.19,0x876945);
      for(let k=0;k<(low?3:8);k++)shrub(x+Math.cos(k*2.4),z+Math.sin(k*2.4)*1.7,.55+.13*Math.cos(k));
    }
    palm(x,-6,2.68);palm(x+side*.74,-5.1,2.25);
    for(const z of [-4,4,16,25]){
      shrub(side*3+1,z,1.4);
      if(z>5)palm(side*3+1,z,5.1);
    }
    for(let k=0;k<10;k++)shrub(side*(23+k*3.3),-42,.93);
    for(let i=0;i<20;i++){
      const x=side*60,z=-30+3*i;
      paving(x-3,x+3,z-1.5,z+1.5,.10,0x787575);
      paving(x-3,x+3,z+1.37,z+1.47,.13,0xf3eada);
      if(i%4!==1&&!low)cars.push([x,ground(x,z)+.12,z,paint[i%5],pi/2]);
    }
  }
  b.rod(point(-4.1,-8,.1),point(-4.1,-8,13.8),.085,0x878281,6);
  group.add(b.mesh(material,'plaza-landscape'),parking(cars,material,low,'plaza'));
  return group;
}
