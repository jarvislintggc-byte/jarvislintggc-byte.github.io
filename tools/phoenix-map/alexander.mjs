import * as T from './vendor/three.module.js';
import {batch,parking} from './campus-geometry.mjs?v=places-5';

// The Alexander, 25 S Arizona Pl. Dimensions in metres, relative to the
// west entrance. +u is south along the street and +v faces the plaza.
// Reference: Chandler's "Why Choose Chandler" frontage photo, Industrious
// Chandler entrance photo, JLL leasing elevation and county Aerials2026.
// Side elevations and heights are estimates. No photographic textures.
const limestone=0xebe9e4, coping=0xf5f1e8, base=0x706b68, dark=0x302d30;
const steel=0x39373a, frame=0x86b4aa, joint=0xbdb7ae, reveal=0x837d74;
const pi=Math.PI;

// A shallow recessed head above the glazing, with a continuous curved lip.
function arch(b,x,y,z,w,h,color,n){
  const point=t=>[x+t*w/2,y+h*(1-t*t),z];
  for(let i=0;i<n;i++){
    const p=point(2*i/n-1),q=point(2*(i+1)/n-1);
    b.quad(p,q,[q[0],y+h+.12,z],[p[0],y+h+.12,z],color);
    b.quad(p,[p[0],p[1]-.09,z-.25],[q[0],q[1]-.09,z-.25],q,reveal);
  }
}

function facade(b,glass,coarse){
  function window(x,y,z,w,h,cols,arched=false,lower=false){
    const color=lower?base:limestone;
    if(coarse){
      const a=x-w/2,c=x+w/2,v=z+.16;
      b.quad([a,y,v],[c,y,v],[c,y+h,v],[a,y+h,v],lower?0x23474a:0x436b79);
      return;
    }
    // Deep returns at the jambs, continuous sill and green metal dividers.
    const trim=lower?dark:reveal;
    for(const dx of [-1,1])b.box(x+dx*(w+.07)/2,y,z+.09,.07,h,.22,trim);
    b.box(x,y+h,z+.09,w+.14,.06,.22,trim);
    glass.quad([x-w/2,y,z+.17],[x+w/2,y,z+.17],[x+w/2,y+h,z+.17],[x-w/2,y+h,z+.17],0xffffff);
    b.box(x,y-.04,z+.17,w+.18,.095,.33,lower?base:coping);
    const sash=lower?0x85aaa1:0x47686b;
    for(let i=0;i<=cols;i++)b.box(x+w*(i/cols-.5),y,z+.21,.062,h,.075,sash);
    b.box(x,y+h*.35,z+.2,w,.055,.06,sash);
    if(arched){
      b.box(x,y+h,z+.025,w+.12,.65,.08,lower?0x4a4545:0xc9c1b4);
      arch(b,x,y+h+.02,z+.3,w+.14,.52,color,14);
    }
  }
  function block(l,r,back,front,y,h,col){
    b.box((l+r)/2,y,(front+back)/2,r-l,h,front-back,col,true);
  }
  // Terraces step down both in height and in plan. The northern return
  // is recessed further than the south wing, as seen from the street.
  for(const side of [-1,1]){
    const north=side<0,front=north?-5.9:0,back=north?-27:-24;
    const edge=north?36.6:37.2;
    const wing=(a,d,z,y,h,col)=>block(side<0?-d:a,side<0?-a:d,back,z,y,h,col);
    wing(8.25,edge,front,-.68,9.8,base);
    wing(8.25,edge,front,9.12,4.22,limestone);
    wing(8.25,34.1,front-.13,13.34,4.21,limestone);
    wing(8.25,29.95,front-.55,17.55,4.05,limestone);
    for(const [end,top,ret] of [[edge,13.34,0],[34.1,17.55,.13],[29.95,21.6,.55]]){
      wing(8.23,end+.1,front-ret+.18,top-.16,.25,coping);
      b.box(side*(end+8.25)/2,top-.32,front-ret+.02,end-8.25,.046,.09,joint);
    }
    for(let i=0;i<3;i++){
      const u=side*(12.86+i*8.35);
      window(u,.36,front,7.26,3.55,6,false,true);
      window(u,5.46,front,7.26,2.08,6,true,true);
      b.box(u,4.5,front+.12,8.2,.052,.22,dark);
    }
    window(side*35,.4,front,2.5,3.5,2,false,true);
    window(side*35,5.48,front,2.5,2.06,2,true,true);
    for(let i=0;i<6;i++){
      const u=side*(10.77+i*4.14);
      window(u,9.58,front,2.91,2.12,3);
      window(u,13.67,front-.13,2.91,2.12,3);
      if(i<5)window(u,17.92,front-.55,2.91,2.14,3,true);
      if(!coarse){
        b.box(u-side*2.04,9.14,front+.01,.024,4.18,.025,joint);
        b.box(u-side*2.04,13.37,front-.12,.024,4,.025,joint);
      }
    }
    // Windows and belt courses wrap the stepped end faces.
    for(const [edgeX,y,depth,count] of [[edge,.5,front,4],[edge,5.45,front,4],[edge,9.6,front,4],
      [34.1,13.67,front-.13,4],[29.95,17.92,front-.55,4]]){
      const width=(depth-back)/count;
      for(let j=0;j<count;j++){
        const v=back+width*(j+.5),u=side*edgeX;
        b.frame(u,v,-side*pi/2);glass.frame(u,v,-side*pi/2);
        window(0,y,0,width*.64,y<1?3.4:2.14,3,y>17,y<9);
      }
      b.frame();glass.frame();
    }
    // Rear bays follow the north/south setback, facing the service lane.
    for(let k=0;k<5;k++){
      const end=k===4?29.95:k===3?34.1:edge;
      b.frame(0,back,pi);glass.frame(0,back,pi);
      for(let j=0;j<5;j++)
        window(-side*(8.3+(end-8.3)*(j+.5)/5),[.6,5.46,9.58,13.67,17.92][k],0,2.9,k?2.1:3,3,k===4,k<2);
      b.frame();glass.frame();
    }
    // Terrace walls beside the projecting entrance.
    b.frame(side*8.43,front,-side*pi/2);glass.frame(side*8.43,front,-side*pi/2);
    for(let j=0;j<5;j++){
      const length=4-front;
      window(-side*length*.5,[.5,5.45,9.58,13.67,17.92][j],0,length*.63,j?2.12:3.45,3,false,j<2);
    }
    b.frame();glass.frame();
  }

  // Lower annexes at the north and south ends of the site.
  block(-48,-22,-46,-16,-.62,5.38,0xd0cbc2);
  block(36,46,-24,-14,-.6,5.35,0xc4bdb4);
  b.box(-35,4.77,-31,26.25,.23,30.2,coping);
  b.box(41,4.75,-19,10.3,.2,10.3,coping);
  for(let k=0;k<4;k++)window(-45+k*5.6,.44,-16,4.6,3.37,4,false,true);

  block(-8.43,8.43,-30.6,3.96,-.65,9.77,base);
  block(-8.43,8.43,-30.6,3.96,9.12,13.45,limestone);
  b.box(0,22.48,-13.3,17.2,.26,35.25,coping);
  b.box(0,22.32,4.03,17.1,.09,.21,0x9a8e7e);
  for(const y of [9.52,13.61,17.7]){
    for(const [x,w] of [[-5.62,3.35],[0,5.38],[5.62,3.35]])window(x,y,3.96,w,2.28,x?3:5,y>17);
    if(!coarse){
      b.box(0,y+2.97,3.98,16.84,.025,.02,joint);
      for(const x of [-8,-3.38,3.38,8]){
        b.box(x,y-.35,3.98,.024,4,.025,joint);
        b.quad([x-.15,y+3,4],[x,y+2.85,4],[x+.15,y+3,4],[x,y+3.15,4],coping);
      }
    }
  }
  for(const x of [-5.62,0,5.62]){
    window(x,.16,3.96,x?3.43:5.25,4.1,4,false,true);
    window(x,4.99,3.96,x?3.43:5.25,2.9,4,false,true);
  }
  if(!coarse)for(const x of [-1.52,0,1.52])b.box(x,.14,4.24,.1,2.74,.12,frame);
  b.box(0,2.85,4.24,3.15,.14,.12,frame);
  b.box(0,.09,4.24,3.15,.11,.12,frame);
  for(const x of [-.18,.18])b.box(x,1,4.35,.04,.74,.05,0xe8d9ba);
  for(const x of [-5.7,5.7])b.box(x,4.31,4.4,5.9,.44,1.35,steel,true);

  b.frame(0,-30.6,pi);glass.frame(0,-30.6,pi);
  for(const y of [.5,5.48,9.58,13.67,17.92])for(const x of [-5,0,5])window(x,y,0,3.5,2.1,3,false,y<9);
  b.frame();glass.frame();

  // Barrel roof with a split central mechanical well and a fine cap.
  b.box(0,21.36,-12.1,24,.29,27.04,limestone,true);
  for(const side of [-1,1])for(let j=0;j<16;j++){
    const u=(j+.5)*.75*side;
    const a=u-.375,c=u+.375;
    const h=x=>24.24-.0175*x*x;
    for(const [z,end] of [[-13.4,1.4],[-25.6,-17.8]]){
      const p=[a,h(a),z],q=[c,h(c),z],r=[c,h(c),end],s=[a,h(a),end];
      if(j!==0||end!==1.4)b.quad(p,s,r,q,0xdbcbb8);
      else b.quad(p,[a,h(a),.52],[c,h(c),.52],q,0xdbcbb8);
      for(const v of [z,end]){
        const notch=j===0&&v===1.4;
        const face=notch?v-.88:v;
        b.quad([a,21.52,face],[c,21.52,face],[c,h(c),face],[a,h(a),face],notch?joint:limestone);
        if(!notch)b.quad([a,h(a)-.22,v+.03],[c,h(c)-.22,v+.03],[c,h(c),v+.03],[a,h(a),v+.03],coping);
        else{
          const x=side*.75;
          b.quad([x,22.7,face],[x,22.7,v],[x,h(x),v],[x,h(x),face],reveal);
        }
      }
      if(j%4===0&&j>0)b.rod(p,s,.044,0xb7aa99,4);
    }
  }
  for(const x of [-5.3,5.3]){
    b.box(x,22.74,-15.6,9.5,1.05,3.85,0x94928e);
    for(const k of [-3,-1,1,3])b.lid(x+k,23.82,-15.6,1.6,2.9,shadowColor);
  }
}
const shadowColor=0x424649;

function arcade(b){
  // Black steel eyebrow at number 25 and open trellises over the walks.
  b.box(0,7.58,7.85,20.9,.56,.46,steel,true);
  b.box(0,7.61,4.33,19.8,.29,.24,steel);
  for(const s of [-1,1]){
    b.box(s*10.32,4.2,7.65,.36,3.9,.36,steel);
    b.box(s*8.27,-.18,7.35,.26,7.96,.26,steel);
    for(let j=0;j<9;j++)b.box(s*10.32,4.38+j*.38,5.7,.19,.14,3.75,steel);
  }
  const slats=46;
  for(let i=0;i<=slats;i++)b.box(-10.25+20.5*i/slats,7.38,6.13,.118,.24,3.95,steel,true);
  for(const s of [-1,1]){
    const length=s<0?32:30;
    for(let i=0;i<3;i++)b.box(s*(9+length*.5),3.28,4.66+i*1.47,length,.24,.15,steel);
    for(let i=0;i<=length*2;i++)b.box(s*(9+i*.5),3.52,6.15,.09,.16,3.3,steel);
    for(let j=0;j<=length/4;j++){
      const x=s*(9+4*j);
      for(const v of [4.85,7.58]){
        b.rod([x,.18,v],[x,3.21,v],.215,coping,10);
        b.box(x,.05,v,.64,.42,.64,base);
        b.box(x,3.02,v,.62,.23,.62,coping);
        b.box(x,2.95,v,.5,.1,.5,limestone);
      }
    }
  }
}

function landscape(b,ground){
  // Each strip is draped over the local elevation grid, including the
  // parking forecourt. Leave the through lanes to the map's traffic layer.
  function paving(l,r,v,w,lift,color){
    const corner=(x,z)=>[x,ground(x,z)+lift,z];
    b.quad(corner(l,v),corner(l,w),corner(r,w),corner(r,v),color);
  }
  paving(-45,47,-9,13,.055,0xc6b7a6);
  paving(-44,47,13,17.8,.083,0x8e8180);
  paving(-44,47,17.8,22.8,.09,0x8e8180);
  paving(-45,47,22.8,40.2,.09,0x8e8180);
  paving(-44,47,12.77,13.04,.13,coping);
  function stripe(x,z,dx){
    const a=ground(x,z)+.135,c=ground(x+dx,z+4.64)+.135;
    b.quad([x,a,z],[x+.095,a,z],[x+.095+dx,c,z+4.64],[x+dx,c,z+4.64],coping);
  }
  for(let i=-13;i<=14;i++){
    const x=i*3;
    if(Math.abs(i)>=3)stripe(x,13.08,Math.sign(x)*2.25);
    if(i<-5||i>=-1){
      stripe(x,22.96,2.25);
      stripe(x,28.36,-2.25);
      stripe(x,35.42,2.25);
    }
  }
  for(const [l,r] of [[-44,-16],[-4,45]]){
    paving(l,r,27.62,28.32,.14,0xccc1b3);
    for(let i=l+4;i<r;i+=9){
      const y=ground(i,28);
      b.box(i,y+.07,28,2.5,.15,2.5,limestone);
      b.lid(i,y+.23,28,2.26,2.26,0x846c53);
      sapling(i,28,y+.19,.82);
    }
  }
  paving(-8.6,8.6,4.15,15.05,.17,0xd8d0c4);
  for(let j=1;j<11;j++)paving(-8.35,8.35,4+j,4.022+j,.18,0xa8998c);
  for(const s of [-1,1]){
    const x=s*5.9;
    b.box(x,.04,13.42,5.5,1.08,2.36,0xc8b5a0);
    for(let j=1;j<6;j++)b.box(x,.16+j*.16,14.609,5.5,.016,.02,0xa99581);
    b.box(x,1.1,13.42,5.57,.1,2.43,limestone);
    b.lid(x,1.22,13.42,5.27,2.15,0x554d32);
    for(let j=0;j<14;j++)shrub(x-2.29+j*.35,13.48+.4*Math.sin(j*4),.36+.12*Math.sin(j),1.15,j);
    sapling(x-s*.6,13.16,1.15,1);
    for(let j=0;j<6;j++)shrub(x-2.14+j*.86,14.98,.32,.08,j);
    for(let j=0;j<6;j++){
      const u=s*(11.4+j*4.6);
      b.box(u,-.13,10.3,3.4,.36,4.95,0xada497);
      b.lid(u,.24,10.3,3.12,4.63,0x826f5b);
      for(let k=0;k<12;k++){
        const a=k*2.4+j;
        shrub(u+Math.cos(a),10.3+Math.sin(a)*1.7,.43+.16*Math.sin(k+j),.21,k);
      }
    }
    for(const u of [16,31]){
      b.box(u*s,0,12.2,.12,3.4,.12,0x4d5456);
      b.box(u*s,3.37,12.2,.92,.12,.44,steel);
      for(const d of [-.32,.32])b.box(u*s+d,3.03,12.2,.19,.34,.19,0xffebbc);
    }
  }

  function sapling(x,z,y,size){
    const top=y+2.12*size;
    b.rod([x,y,z],[x,top,z],.085*size,0x625444,5);
    for(let k=0;k<9;k++){
      const a=k*2.4+x,r=size*(.9-.09*k);
      const u=x+Math.cos(a)*r,v=z+Math.sin(a)*r,h=top+size*(k*.19-.83);
      b.rod([x,top-.98*size,z],[u,h+.5*size,v],.045,0x625444,4);
      shrub(u,v,size*(.7+.2*Math.sin(a)),h,k);
    }
  }
  function shrub(u,v,r,y,j){
    const green=[0x516737,0x798c41,0x708438,0x627937,0x445c30][j%5];
    const edge=(k,h)=>[u+Math.cos(k*pi/3)*r*Math.sin(pi*h),y+r*h*1.66,v+Math.sin(k*pi/3)*r*Math.sin(pi*h)];
    for(let k=0;k<6;k++){
      b.quad(edge(k,.08),edge(k+1,.08),edge(k+1,.48),edge(k,.48),green);
      b.quad(edge(k,.48),edge(k+1,.48),edge(k+1,.8),edge(k,.8),green);
    }
    for(const k of [1,3])b.quad(edge(0,.8),edge(k,.8),edge(k+1,.8),edge(k+2,.8),green);
  }
  function palm(x,z,h,lean){
    const X=x+lean;
    b.rod([x,0,z],[X,h,z],.204,0x806149,9);
    for(let j=1;j<h-.25;j+=.37)
      b.rod([x+lean*j/h,j,z],[x+lean*j/h,j+.063,z],.214,0x5c4737,8);
    b.rod([X,h-.86,z],[X,h+.48,z],.38,0x665035,7);
    for(let j=0;j<23;j++){
      const a=j*2.4+x,dx=Math.cos(a),dz=Math.sin(a),k=j%5;
      const length=2.55+.72*Math.cos(x+j*.81),rise=2.88-.55*k;
      const col=[0x708744,0x49602f,0x526b28,0x3b542b,0x687237][k];
      const point=(t,s)=>[X+t*length*dx-dz*s,h+rise*t-(1.06+.48*k)*t*t-Math.abs(s)*.73,z+t*length*dz+dx*s];
      const count=11;
      for(let i=0;i<count;i++){
        const t=i/count,r=(i+1)/count;
        for(const side of [-1,1]){
          const width=side*.47*Math.sin(pi*(t+.06));
          b.quad(point(t,0),point(t+.055,width),point(r+.03,width*.82),point(r,0),col);
        }
      }
    }
  }
  for(const [x,h,lean] of [[-34,15.5,-.6],[-30,14,.2],[-25.3,16,1.1],[-20.6,13.9,.8],
      [-15.6,16.2,.4],[-11.2,13.6,1.15],[11,16.3,-.7],[16.4,14.2,.95],
      [21,15.8,1.22],[25.8,14.3,.22],[30.7,15.6,.84],[35.1,14.1,.5]])palm(x,10.22,h,lean);
  const cars=[];
  for(const x of [-39,-30,-21,21,33,39]){
    const u=x+Math.sign(x)*2.56;
    cars.push([u,ground(u,15.5)+.12,15.5,[0x484c54,0xd9d9da,0x6f757e][cars.length%3],-Math.sign(x)*.44]);
  }
  return cars;
}

// Tinted glazing with view-dependent sky, tree line and forecourt.
// Analytical reflection avoids another render of the city per frame.
function windowMaterial(){
  return new T.ShaderMaterial({
    side:T.DoubleSide,
    vertexShader:`
      varying vec3 ray, n, pos;
      void main(){
        vec4 world=modelMatrix*vec4(position,1.);
        pos=position;
        vec3 d=world.xyz-cameraPosition;
        ray=vec3(d.z,d.y,-d.x);
        n=normal;
        gl_Position=projectionMatrix*(modelViewMatrix*vec4(position,1.));
      }`,
    fragmentShader:`
      varying vec3 ray, n, pos;
      void main(){
        vec3 d=normalize(ray),r=reflect(d,normalize(n));
        float fresnel=pow(max(0.,1.-abs(dot(d,normalize(n)))),4.);
        vec3 sky=mix(vec3(.14,.31,.39),vec3(.026,.12,.25),smoothstep(.0,.5,r.y));
        vec3 pane=mix(vec3(.035,.086,.095),sky,smoothstep(-.14,.20,r.y)*.78);
        float u=pos.x+pos.z*.21+18.*r.x;
        float y=pos.y+18.*r.y;
        float trees=2.1+1.4*sin(u*.72)+.9*cos(1.5*u)+.55*sin(u*5.);
        float shade=1.-smoothstep(trees-.2,trees+.6,y);
        float x=mod(pos.x+8.*r.x,5.)-2.5;
        float h=pos.y+8.*r.y;
        float trunk=(1.-smoothstep(.08,.145,abs(x-.05*h)))*(1.-smoothstep(12.,13.,h));
        float crown=length(vec2(x,h-13.))+.41*sin(13.*atan(h-13.,x));
        shade=max(shade,max(trunk,1.-smoothstep(1.35,1.58,crown)));
        pane=mix(pane,vec3(.019,.047,.029),shade*.47);
        pane+=.04*fresnel+.009*cos(floor(u*.79)*6.63);
        pane=mix(pane,vec3(.026,.07,.076),.20);
        if(pos.y<4.15&&abs(pos.x)<2.7){
          pane+=vec3(.026,.033,.019);
          pane+=vec3(.30,.18,.065)*(1.-smoothstep(.0,.13,abs(pos.y-3.27)));
        }
        gl_FragColor=vec4(pane,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
}

function signage(mesh,resources){
  if(typeof document==='undefined')return;
  const canvas=document.createElement('canvas');
  canvas.width=1536;canvas.height=512;
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const ink=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false});
  resources.push(map,ink);
  function sign(text,i,x,y,z,w,h,color){
    const v=i*128;
    ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='bold 110px Georgia, serif';
    ctx.save();ctx.translate(768,v+65);
    ctx.scale(1500/ctx.measureText(text).width,1.23);
    ctx.fillText(text,0,0);ctx.restore();
    const panel=new T.PlaneGeometry(w,h),uv=panel.attributes.uv;
    for(let j=0;j<uv.count;j++)uv.setY(j,(uv.getY(j)+3-i)*.25);
    const letters=new T.Mesh(panel,ink);
    letters.position.set(x,y,z);mesh.add(letters);
  }
  sign('THE ALEXANDER',0,0,8.19,8.14,6.85,.76,'#fff7e6');
  sign('25',1,9.7,7.86,8.17,.84,.57,'#fff7e6');
  sign('C H A N D L E R       A R I Z O N A',2,0,21.48,4.04,12.4,.46,'#928979');
  sign('ALEXANDER',3,5.9,.64,14.68,4.12,.51,'#332c28');
  map.needsUpdate=true;
}

export function drawExterior(site,parts,material,heightAt,coarse){
  const [ox,oz]=site.origin,west=ox-.026,center=oz+.012;
  const y=heightAt(west,center);
  const ground=(u,v)=>(heightAt(west-v*.001,center+u*.001)-y)*1000;
  const b=batch(),glass=batch();
  facade(b,glass,coarse);
  if(coarse){
    b.box(0,7.55,6,20.9,.65,4.15,steel);
    for(const side of [-1,1])b.box(side*24,3.28,6.15,30,.34,3.3,steel);
  }else arcade(b);
  const cars=coarse?null:landscape(b,ground);
  const mesh=b.mesh(material,'the-alexander');
  mesh.position.set(west,y,center);
  mesh.rotation.y=-pi/2;
  mesh.scale.setScalar(.001);
  const resources=[];
  if(!coarse){
    const glazing=windowMaterial();
    resources.push(glazing);
    mesh.add(glass.mesh(glazing,'alexander-glass',false),parking(cars,material,false,'alexander'));
    signage(mesh,resources);
  }
  const roofs=[[-8.5,8.5,-31,4,24.3],[-37,-8,-27,-5.9,21.6],[8,37,-24,0,21.6],
    [-48,-22,-46,-16,5],[36,46,-24,-14,5]].map(([a,c,l,r,h])=>({
    left:west-r*.001,right:west-l*.001,north:center+a*.001,south:center+c*.001,top:y+(h+1.8)*.001
  }));
  return {mesh,roofs,dispose(){for(const resource of resources)resource.dispose();}};
}
