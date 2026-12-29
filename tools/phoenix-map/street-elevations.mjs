// Street-facing elevations. Distances are in the same local metre frame
// as frontage.mjs. Use the site's two batches for masonry and glass.
const graphite=0x333e44,aluminium=0xc3c9c9,ivory=0xf1eee6;

export function panel(b,x,y,z,w,h,color){
  const l=x-w/2,r=x+w/2;
  b.quad([l,y,z],[r,y,z],[r,y+h,z],[l,y+h,z],color);
}

export function glazing(b,g,x,y,w,h,depth,spacing,trim,frame=graphite){
  panel(g,x,y,depth,w,h,0xffffff);
  const panes=Math.max(1,Math.round(w/spacing));
  for(let k=0;k<=panes;k++)b.box(x+w*(k/panes-.5),y,depth+.043,.065,h,.095,frame);
  b.box(x,y-.07,depth,w+.13,.13,.37,trim);
  b.box(x,y+h,depth,w+.1,.095,.18,frame);
  if(h>2)panel(b,x,y+h*.66,depth+.064,w,.059,aluminium);
}

// 3133 W Frye. A projecting glass joint, framed office wings, then
// the continuous penthouse behind a thin cantilevered roof.
function atrium(b,g,w,y,h,front,site){
  const {base,trim}=site.front;
  const storey=h/6,stone=site.wall;
  b.box(0,y+h-.18,.83,w+.22,.33,2.72,trim,true);
  if(front){
    const span=w*.72;
    for(let k=0;k<6;k++){
      const t=y+k*storey;
      glazing(b,g,0,t+.06,span,storey-.14,1.58,1.48,aluminium,aluminium);
      b.box(0,t,1.65,span,.15,.16,aluminium);
    }
    for(const side of [-1,1]){
      b.box(side*(span/2+.2),y,.85,.43,h,1.86,ivory);
      b.box(side*(span/2+1),y,.24,1.26,h,.36,trim);
      b.box(side*1.27,y,1.74,.1,2.94,.13,ivory);
    }
    b.box(0,y+3.04,2.19,5.2,.23,2.84,trim,true);
    return {x:0};
  }
  const bays=Math.max(1,Math.round(w/8));
  panel(b,0,y,.19,w,h,base);
  for(let k=0;k<6;k++){
    const t=y+k*storey,outer=k===0||k===5;
    glazing(b,g,0,t+(outer?.12:.48),w-.12,storey*(outer?.88:.53),.29,1.46,trim);
    if(!outer)for(let j=0;j<7;j++)panel(b,0,t+storey-(j+1)*.17,.21,w,.046,trim);
  }
  for(let i=0;i<=bays;i++)b.box((i/bays-.5)*(w-1.08),y+storey,.53,1.08,storey*4,.91,stone);
  for(const k of [1,5])b.box(0,y+k*storey-.52,.48,w,.91,1.08,stone,true);
  return false;
}

// 22601 N 19th. The glass curves back behind a squared concrete portal.
function lobby(b,g,w,y,h){
  const r=w*.424,n=14;
  const pt=(j,v)=>{const u=2*j/n-1;return [u*r,y+v,.43+1.21*u*u];};
  for(let j=0;j<n;j++){
    g.quad(pt(j,0),pt(j+1,0),pt(j+1,h-.5),pt(j,h-.5),ivory);
    b.rod(pt(j,0),pt(j,h-.5),.06,aluminium,4);
    for(const v of [2.83,h*.42,h*.51,h*.84])b.rod(pt(j,v),pt(j+1,v),.062,aluminium,4);
  }
  for(const side of [-1,1]){
    const u=side*(r+.41);
    b.box(u,y,1.18,.99,h+.82,2.55,ivory);
    for(let k=1;k<8;k++)panel(b,u,y+k*h/8,2.48,1,.048,aluminium);
    b.box(side*1.41,y,.59,.12,2.81,.13,ivory);
  }
  b.box(0,y+h-.65,1.2,w,1.55,2.67,ivory,true);
  b.box(0,y+3.03,1.74,r*1.32,.23,3.48,aluminium,true);
  return {x:0,y:y+h-.01,z:2.59,dark:true};
}

// Spring line, intrados and deep metal returns of a shallow arcade.
function arcade(b,g,w,y,h,site){
  const {bay,trim,base,offset}=site.front;
  const n=Math.max(1,Math.round(w/bay)),step=w/n;
  const span=step-.67,rise=Math.min(.95,h*.147),line=y+h*.59;
  const at=(u,v)=>[u,line+rise*(1-(2*u/span)**2),v];
  const entry=Math.floor(n*(.5+offset));
  for(let i=0;i<n;i++){
    const x=(i+.5)*step-w/2;
    b.box(x-step/2,y,.45,.71,h,.97,trim);
    glazing(b,g,x,y+.17,span,line-y+rise-.18,.35,1.34,base);
    for(let j=0;j<10;j++){
      const pt=k=>{const [u,v,z]=at((k/10-.5)*span,.99);return [x+u,v,z];};
      const a=pt(j),c=pt(j+1);
      b.quad(a,c,[c[0],y+h-.12,c[2]],[a[0],y+h-.12,a[2]],site.wall);
      b.quad(a,[a[0],a[1],.33],[c[0],c[1],.33],c,base);
    }
    if(i===entry)for(const side of [-1,1])b.box(x+side*1.14,y,.58,.095,2.53,.08,aluminium);
  }
  return {x:(entry+.5)*step-w/2};
}

function seamRoof(b,w,y,trim){
  const point=(x,z)=>[x,y+2.08-1.01*z,z];
  for(let i=0;i<32;i++){
    const u=(i/32-.5)*w;
    b.quad(point(u,.15),point(u,2),point(u+w/32,2),point(u+w/32,.15),trim);
    b.rod(point(u,.15),point(u,2),.046,0x4e6073,4);
  }
  b.box(0,y,1.14,w,.16,1.84,graphite,true);
}

// The signed north gable on Watkins is distinct from the side loading apron.
function showroom(b,w,y,h,site){
  const x=w*site.front.offset,deck=y+.81;
  for(const side of [-1,1]){
    const u=side*w/2;
    b.quad([0,y+h,.41],[u,y+h,.41],[u,y+h+.11,.41],[0,y+h+1.91,.41],site.wall);
    b.rod([0,y+h+1.91,.44],[u,y+h+.11,.44],.12,site.front.trim,5);
  }
  for(let u=-w/2;u<w/2;u+=.24)panel(b,u,y,.35,.032,h,site.front.trim);
  b.box(0,y,.42,w,.86,.22,site.front.base);
  b.box(x,deck,.41,1.41,2.34,.24,0x2c4661);
  b.box(x,deck+2.45,1.38,4.22,.21,2.87,0x394e76,true);
  for(let j=0;j<5;j++)b.box(x,y,1.04+j*.34,2.48,.81-.16*j,.36,aluminium);
  for(const u of [x-1.18,x+1.18]){
    b.rod([u,deck+1,.88],[u,y+1.13,2.7],.04,0xe3b839);
    for(const z of [1,2.5])b.box(u,y,z,.076,z===1?1.85:1.24,.076,0xe3b839);
  }
  return {x,y:y+4.81,z:.5,width:7.8,dark:true};
}

// Address-specific profiles, in metres from the front edge.
function galleries(b,g,w,y,h,site){
  const {base,trim}=site.front,span=w*.375,left=-w*.5+3;
  const right=left+span,top=y+h;
  for(const side of [-1,1]){
    const end=side*(w/2-1.43),leg=side*(w/2-2.92);
    b.box(end,y,1.48,3.22,h,3.27,trim,true);
    panel(b,end,y+.53,3.13,2.28,h-1.28,0x43423e);
    for(let i=1;i<3;i++)b.box(end,y+i*4.01,3.2,2.39,.38,.32,trim);
    b.box(leg,y,1.92,.69,h+.37,3.95,trim,true);
    b.box(side*10.7,y+3.13,1.7,23.8,1.95,3.64,site.wall,true);
    glazing(b,g,side*12.5,y+1.06,w*.375,1.87,.44,1.53,base);
    b.box(side*3.13,y,1.59,1.17,4.01,3.42,trim);
  }
  glazing(b,g,0,y+.12,5.05,3.05,.48,1.28,trim);
  glazing(b,g,left+span/2,y+5.08,span,5.97,3.07,span/5,trim,aluminium);
  for(let j=1;j<6;j++)b.box(left+span/2,y+5.08+j,3.17,span,.057,.08,aluminium);
  const width=w/2-3-right,u=right+width/2;
  panel(b,u,y+5.07,.32,width,6.2,0x312e29);
  for(let k=0;k<2;k++){
    const t=y+5.08+3*k;
    glazing(b,g,w/2-6.43,t+.07,6.44,2.82,.54,1.45,base);
    b.box(u,t,1.89,width,.26,3.98,base,true);
    b.box(u,t+.22,3.57,width,.8,.26,trim,true);
    b.box(u,t+1.07,3.57,width,.084,.36,aluminium);
  }
  for(let k=0;k<4;k++)b.box(right+width*k/4,y+5,2.93,.44,6.1,1.25,trim);
  b.box(0,top-1.17,1.97,w-5.8,1.14,4.05,trim,true);
  b.box(-w*.26,top-.09,1.98,w*.41,.48,4.05,site.wall,true);
  return {x:0};
}

function aggregate(b,g,w,y,h,site){
  const {base,trim,offset}=site.front,x=w*offset;
  for(let i=0;i<2;i++){
    const t=y+i*h*.5;
    glazing(b,g,0,t+.97,w-.23,2.21,.34,1.6,base);
    b.box(0,t+3.17,.58,w,1.02,1.05,site.wall,true);
    for(const j of [3.42,3.52,4.02])panel(b,0,t+j,1.12,w,.039,base);
    for(const k of [-.46,-.22,.02,.26,.47]){
      b.box(w*k,t,.6,2.54,3.17,1.11,base);
      for(let a=-5;a<=5;a++)panel(b,w*k+a*.22,t,1.17,.052,3.15,trim);
    }
  }
  for(const side of [-1,1]){
    b.box(x+side*2.52,y,1.54,.93,3.49,2.52,base);
    b.rod([x+side*1.31,y+1.43,2.13],[x+side*1.31,y+1.01,4.11],.048,graphite,6);
    for(const z of [2.13,4.11])b.box(x+side*1.31,y,z,.066,z>3?1:1.43,.066,graphite);
  }
  b.box(x,y+3.19,1.63,5.99,1,2.61,site.wall,true);
  glazing(b,g,x,y+.48,4.09,2.67,.58,1.03,base);
  for(let j=0;j<4;j++)b.box(x,y,1.75+j*.62,3.86,.49-.12*j,j===0?2.11:.66,trim);
  return {x};
}

// West address panel and south door meet at a single glazed corner.
function wrap(b,g,e,y,h,site){
  const west=e.index===0,{base,trim}=site.front;
  const side=west?1:-1,c=side*(e.w/2-5.36),outer=c-side*5.48;
  b.box(c,y+4.74,.65,11.35,h-4.49,1.91,trim,true);
  b.box(outer,y,.58,1.95,h+.25,2.04,trim,true);
  for(let j=1;j<11;j++)panel(b,outer,y+j*.71,1.61,1.95,.033,base);
  for(const t of [4.86,6.64,h+.09])panel(b,c,y+t,1.62,11.53,.057,base);
  glazing(b,g,c+side*.33,y+.78,10.82,3.85,.41,1.31,base,aluminium);
  if(west){
    for(let i=0;i<4;i++)glazing(b,g,outer-2.29-i*1.77,y+1.04,1.02,1.75,.27,1.2,trim);
    b.box((outer-e.w/2)/2,y+5.13,.29,outer+e.w/2,.84,.67,base);
    return {x:c,label:{x:c+3.37,y:y+7.42,z:1.68,width:2.88}};
  }
  glazing(b,g,c+1.44,y+.11,2.67,3.01,.64,1.31,aluminium,aluminium);
  b.box(c+1.44,y-.14,1.79,3.32,.26,3.48,ivory);
  return false;
}

function lecota(b,g,w,y,h,site,front){
  const n=Math.max(1,Math.round(w/site.front.bay)),dx=w/n;
  const entry=Math.floor(n*.4);
  b.box(0,y+h-.28,.51,w+.82,.35,1.5,ivory,true);
  for(let j=1;j<39;j++)panel(b,0,y+j*h/39,.156,w,.013,0xbdbbb7);
  for(let i=0;i<n;i++){
    const u=(i+.5)*dx-w/2;
    const door=front&&(i===entry||i===2||i===entry+2);
    for(let k=0;k<2;k++){
      const t=y+k*h*.5;
      const width=dx*([0,2].includes(i%3)?.44:.34);
      const bottom=t+(door&&!k?.11:.78),high=t+3.11;
      panel(b,u,bottom-.09,.22,width+.23,high-bottom+.21,0xa29f99);
      glazing(b,g,u,bottom,width,high-bottom,.31,.91,graphite);
      panel(b,u,high-.93,.42,width,.15,graphite);
    }
    if(front&&i===entry)for(const d of [-1,1])b.box(u+d*2.33,y,.75,.85,h,1.73,site.wall);
  }
  return front?{x:(entry+.5)*dx-w/2}:false;
}

function reveals(b,g,w,y,h,site){
  const {base,trim}=site.front,x=-w*.1;
  for(const u of [-.419,-.068,.168,.378]){
    const span=w*(u<0?.129:.19),a=w*u;
    glazing(b,g,a,y+.18,span,3.14,.37,1.28,base);
    if(u<0)continue;
    for(let j=0;j<12;j++){
      const pt=i=>[a+span*(i/12-.5),y+2.94+.43*Math.sin(i*Math.PI/12),.99];
      const p=pt(j),q=pt(j+1);
      b.quad(p,q,[q[0],y+4.01,.99],[p[0],y+4.01,.99],site.wall);
      b.quad(p,[p[0],p[1],.32],[q[0],q[1],.32],q,base);
    }
    for(const d of [-1,1])b.box(a+d*span/2,y,.57,.45,4.02,1.03,site.wall);
  }
  b.box(-.22*w,y+h-.27,.41,w*.56,.79,.87,site.wall,true);
  b.box(-.22*w,y+h+.49,.42,w*.56,.13,.98,trim,true);
  b.box(x,y+3.4,1.12,5.68,.59,2.37,site.wall,true);
  return {x,label:{x:-.187*w,y:y+2.93,z:.41,width:1.28,dark:true}};
}

export function streetWall(b,g,e,y,h,site,front,hero){
  if(!hero)return;
  const {w,index}=e;
  const {form,trim,base,offset}=site.front;
  if(form==='alameda'&&(front||index===1)){
    const d=1.95;
    b.box(0,y+h*.46,d/2,w+d,h*.54,d+.21,site.wall,true);
    glazing(b,g,0,y+5.4,w-.47,2.88,d+.19,1.47,base);
    glazing(b,g,0,y+.41,w-.72,3.59,.34,1.51,trim);
    if(front){
      for(const side of [-1,1])for(let k=0;k<8;k++)
        b.box(side*w*.28,y+5.47+k*.35,d+.52,w*.206,.11,.76,aluminium,true);
      glazing(b,g,w*offset,y+.12,4.88,3.85,.69,1.22,trim);
    }
    for(const k of [-1,1])b.box(k*(w/2-.61),y,.62,.76,4.53,1.56,base);
    return front?{x:w*offset}:false;
  }
  if(form==='slate'&&index===1)panel(b,-w*.5+7.11,y,.19,14.22,h,0x515b64);
  if(form==='lecota')return lecota(b,g,w,y,h,site,front);
  if(form==='wrap'&&(index===0||index===3))return wrap(b,g,e,y,h,site);
  if(form==='atrium')return atrium(b,g,w,y,h,front,site);
  if(form==='twin'&&[9,11,13].includes(index)){
    if(index===11){
      for(const u of [-3,-1.8,1.8,3])glazing(b,g,u,y+1.12,.65,3.54,.39,1,trim);
    }else{
      const width=w-.84;
      glazing(b,g,0,y+.11,width,4.1,.41,1.27,base);
      b.box(0,y+4.24,.36,.92,h-4,.69,site.wall);
      for(const side of [-1,1]){
        b.box(side*width*.26,y+4.18,.83,width*.456,.74,1.98,trim,true);
        b.box(side*1.32,y,.57,.1,2.9,.14,ivory);
      }
      return {x:0,y:y+5.74,z:.77,dark:true,width:5.6};
    }
    return false;
  }
  if(form==='bend'&&(front||index>=12&&index<=16)){
    glazing(b,g,0,y+.19,w-.09,h-.5,.34,1.53,base);
    b.box(0,y+h*.53,.44,w,.14,.28,trim);
    if(front){
      b.box(0,y+3.46,1.34,5.4,.22,2.71,base,true);
      return {x:0};
    }
    return false;
  }
  if(form==='shed'&&index===5){
    for(let j=0;j<8;j++){
      const u=w*((j+.5)/8-.5);
      panel(b,u,y+.48,.33,w/8-.45,h-.99,j<5?0x393d41:0x546887);
      b.box(u+w/16,y,.47,.29,h,.48,site.wall);
    }
    b.box(0,y+h-.47,1.54,w,.29,3.18,site.wall,true);
    return false;
  }
  if(form==='cap'&&index===0){
    const u=12.5-w*.5;
    b.box(6.25-w*.5,y+h-.17,.31,12.5,.78,.84,0x275242);
    for(const k of [-1,1])glazing(b,g,u-6.3+k*2.52,y+.67,4.4,2.19,.48,1.44,ivory,aluminium);
    for(const k of [u-12,u-.5])b.box(k,y,.46,1.01,h,.82,base);
    panel(b,u*.5+6,y,.18,w-12.5,3.22,base);
    for(let j=1;j<5;j++)panel(b,0,y+j*2.16,.18,w,.035,base);
    return false;
  }
  if(form==='solarCourt'&&[1,2,3].includes(index)){
    for(let j=0;j<24;j++)panel(b,0,y+j*.206,.17,w,.015,0xc08c66);
    b.box(0,y+2.84,.23,w,.4,.31,trim);
    if(index===2)return false;
    if(index===3){
      glazing(b,g,w*.073,y+.9,w*.78,1.84,.33,1.7,base);
      b.box(-w*.14,y+h-.14,.13,w*.72,.48,.39,site.wall,true);
      return {label:{x:-w*.16,y:y+3.93,z:.5,width:7.83,dark:true,color:'#285288'}};
    }
    const x=-w*.234;
    glazing(b,g,x,y+.12,3.91,2.64,.34,1,trim);
    glazing(b,g,w*.201,y+.91,4.93,1.84,.33,1.64,base);
    for(const k of [-1,1])b.box(x+k*2.13,y,.51,.41,3.18,.99,base);
    b.box(x,y+2.83,.64,4.66,.42,1.42,trim,true);
    b.box(x,y-.12,2.29,3.57,.24,4.44,ivory);
    return {x};
  }
  if(form==='terrace'&&index===8){
    glazing(b,g,-1.3,y+.13,3.8,2.72,.34,1.26,base);
    b.box(-1.3,y+2.94,.97,5,.5,2.19,base,true);
    return false;
  }
  if(form==='chamfer'){
    if(index===3)for(let k=-2;k<=2;k++)glazing(b,g,k*4.7,y+5.34,2.32,1.48,.29,1.16,trim);
    if(front)glazing(b,g,0,y+5.57,w-.86,3.1,.31,1.34,graphite);
  }
  if(form==='spandrel'){
    if(index===17)for(let i=0;i<4;i++){
      const u=(i-1.5)*8;
      b.box(u,y,.36,4.16,4.68,.48,0x818789);
      for(let k=0;k<15;k++)panel(b,u,y+.3*k,.63,4.06,.041,graphite);
    }
    if(index===26){
      b.box(-w*.32,y,.31,w*.36,h+.3,.64,base);
      for(let i=0;i<4;i++){
        const u=w*(-.47+i*.094);
        b.box(u,y,.91,.67,h+.56,1.94,trim,true);
        glazing(b,g,u+1.8,y+.99,2.74,5.22,.51,1.4,trim);
      }
    }
  }
  if(form==='paired'&&front){
    const arch=site.front.entry==='arch';
    const width=w*(arch?.372:.291),at=w*.259;
    const column=arch?trim:base;
    b.box(0,y,.16,w,h*.37,.32,arch?site.wall:base);
    for(const side of [-1,1]){
      const x=side*at;
      const line=y+h*.52;
      glazing(b,g,x,y+.17,width,h*.54,.39,1.36,column);
      for(const k of [-1,1]){
        const u=x+k*(width*.5+.71);
        b.box(u,y,1.07,1.46,h*.9,2.32,column);
        b.box(x+k*1.21,y,.57,.09,2.79,.13,aluminium);
      }
      if(arch){
        const pt=i=>[x+width*(i/16-.5),line+.96*Math.sin(i*Math.PI/16),2.28];
        for(let i=0;i<16;i++){
          const a=pt(i),c=pt(i+1);
          b.quad(a,c,[c[0],y+h,2.28],[a[0],y+h,2.28],site.wall);
          b.quad(a,[a[0],a[1],.39],[c[0],c[1],.39],c,column);
        }
        b.box(x,y+h-.14,1,width+.18,.16,2.65,ivory);
      }else{
        const pt=(i,k)=>[x+k*width/2,line+Math.cos(i*Math.PI/16)*1.01,.51+1.93*Math.sin(i*Math.PI/16)];
        for(let i=0;i<8;i++)b.quad(pt(i,-1),pt(i,1),pt(i+1,1),pt(i+1,-1),trim);
        b.box(x,line-.41,2.42,width,.44,.13,trim,true);
      }
    }
    return {x:-at};
  }
  if(form==='crown'&&front){
    const line=y+h-.29;
    for(let j=0;j<3;j++){
      const t=y+j*h/3;
      glazing(b,g,0,t+.31,w-.45,h/3-1.47,.36,1.54,trim);
      b.box(0,t+h/3-1.22,.54,w+.12,1.32,1.35,trim,true);
    }
    glazing(b,g,0,y+.09,6.42,h-.42,1.41,1.31,ivory,aluminium);
    for(let k=1;k<6;k++)b.box(0,y+h*k/6,1.53,6.55,.09,.11,aluminium);
    for(const k of [-1,1])b.box(3.65*k,y,1.23,.92,h+.91,2.63,ivory,true);
    const pt=(i,v)=>[8.2*(i/20-.5),line+1.55*Math.sin(i*Math.PI/20),v];
    for(let i=0;i<20;i++){
      b.quad(pt(i,0),pt(i,2.68),pt(i+1,2.68),pt(i+1,0),trim);
      b.rod(pt(i,2.68),pt(i+1,2.68),.19,trim,6);
    }
    return {x:0};
  }
  if(form==='tempe'&&front){
    for(const k of [-.35,-.088]){
      for(let j=-1;j<=1;j++)glazing(b,g,w*k+j*1.42,y+.88,1.17,2.04,.46,1.34,trim);
    }
    glazing(b,g,w*.306,y+.09,w*.37,3.81,.4,1.43,base);
    b.box(0,y+h-1.86,.21,w,.88,.52,trim);
    b.box(0,y+h-1,.21,w,1.18,.57,base);
    return {x:.26*w};
  }
  if(!front)return;
  switch(form){
    case 'galleries':return galleries(b,g,w,y,h,site);
    case 'aggregate':return aggregate(b,g,w,y,h,site);
    case 'reveals':return reveals(b,g,w,y,h,site);
    case 'spandrels':{
      for(let j=0;j<5;j++){
        const u=(j-2)*w/5;
        glazing(b,g,u,y+.45,w*.163,2.38,.36,1.51,ivory,aluminium);
        glazing(b,g,u,y+4.82,w*.163,2.29,.36,1.51,ivory,aluminium);
      }
      for(const u of [-.15,-.07,.01])b.box(w*u,y,.47,1.22,h*.55,1.07,0x806e60);
      for(const u of [.084,.415])glazing(b,g,w*u,y+.06,2.49,2.66,.56,1.19,ivory,ivory);
      return {x:w*.415,label:{x:w*.438,y:y+h-.75,z:.46,dark:true}};
    }
    case 'arcade':return arcade(b,g,w,y,h,site);
    case 'shed':return showroom(b,w,y,h,site);
    case 'lobby':return lobby(b,g,w,y,h);
    case 'standingSeam':{
      for(const k of [-.34,-.18,.045])glazing(b,g,w*k,y+.16,.42,3.41,.34,1,base);
      const x=w*offset;
      glazing(b,g,x,y+.1,4.22,3.57,.35,1.1,base);
      seamRoof(b,w+.61,y+3.63,trim);
      b.box(0,y+2.15,.34,1.07,.4,.12,ivory);
      return {x,label:{x:0,y:y+2.27,z:.44,dark:true,width:1.04}};
    }
    case 'slot':{
      glazing(b,g,-w*.41,y+.26,6.2,3.24,.43,1.22,ivory);
      for(const k of [-.21,.015,.41]){
        b.box(k*w,y,.28,1.01,h,.59,trim);
        panel(b,k*w,y+2.32,.59,.36,h*.41,graphite);
      }
      const x=.235*w;
      b.box(x,y,.29,2.14,2.85,.41,trim);
      panel(b,x,y+.04,.52,1.76,2.48,0x9a4133);
      return {x,label:{x:-w*.414,y:y+h-1.49,z:.34,dark:true,width:3.3}};
    }
    case 'pecos':{
      for(let i=0;i<4;i++)glazing(b,g,w*(i/4-.375),y+h*.53,4.42,1.36,.37,2.25,base);
      for(let j=0;j<=4;j++)b.box(w*(j/4-.5),y,.33,.21,h,.35,trim);
      return false;
    }
  }
}

// Additional relief sits over the ordinary window grid. A separate label
// anchor keeps the approach and footpath at the door when numbers sit high.
export function streetTrim(b,g,e,y,h,site,door){
  const {form,base,trim,width}=site.front;
  const {w}=e,top=y+h,x=door?.x??0;
  const label=(u,v,z,dark=true)=>{door.label={x:u,y:v,z,dark};};
  switch(form){
    case 'clerestory':
      b.box(-w*.236,top-2.04,.27,6.13,1.32,.31,base);
      break;
    case 'navy':
      b.box(0,y,.43,24,h+.69,1.01,trim,true);
      glazing(b,g,0,y+.09,8.43,5.38,1.12,1.42,base);
      b.box(0,y+5.71,1.67,10,.21,3.32,ivory,true);
      for(const k of [-1,1])b.box(12.42*k,y,.7,.72,h+.74,1.58,ivory);
      break;
    case 'copper':
      panel(b,0,y,.26,w,h,0x976855);
      for(let u=-w/2;u<w/2;u+=.36)panel(b,u,y,.3,.083,h,0x865841);
      b.box(0,y,.39,w,2.85,.35,0xd9bc8a);
      b.box(0,y+2.86,.44,w,.54,.53,graphite);
      break;
    case 'baseline':
      for(let j=0;j<6;j++)glazing(b,g,(j-2.5)*3.23,y+h*.624,1.65,1.51,.41,2,trim);
      break;
    case 'hood':
      for(let j=-24;j<=24;j++){
        const u=w*.24+j*width/46;
        b.rod([u,y+3.59,3.99],[u,top+.18,1.35],.097,trim,4);
      }
      break;
    case 'salmon':
      for(let j=1;j<9;j++)panel(b,0,y+j*h/9,.21,w,.054,base);
      for(const j of [-.25,-.19])b.box(j*w,y,.42,1.48,h,.72,0x74859b);
      for(const k of [-1,1])b.box(x+k*width*.5,y,.86,.69,h,1.89,0xc38072);
      b.box(x,top-.52,.86,width+.69,.69,1.91,0xc38072,true);
      break;
    case 'nrs':
      b.box(-w*.1,top-1.07,1.54,w*.98,.98,3.36,graphite,true);
      break;
    case 'visor':
      b.box(0,top-1.16,.88,w,.21,1.91,aluminium,true);
      break;
    case 'corner':
      glazing(b,g,x,y+.12,width,h+.14,1.51,1.42,ivory,ivory);
      b.box(x,top+.28,.9,width+.3,.2,1.91,ivory);
      for(const side of [-1,1])b.box(x+side*width/2,y,.87,.17,h+.41,1.67,ivory);
      break;
    case 'veranda':
      b.box(0,y+h*.61,1.37,w,.86,2.96,base,true);
      for(let u=-w/2;u<=w/2;u+=w/5)b.box(u,y,2.63,.27,h*.62,.27,base);
      break;
    case 'canopies':
    case 'ribs':{
      const rust=form==='canopies',n=Math.round(w/site.front.bay);
      for(let i=0;i<n;i++){
        const u=((i+.5)/n-.5)*w;
        if(Math.abs(u-x)<width/2)continue;
        if(rust)b.box(u,y+3.72,.32,w/n-.65,h-3.77,.46,i%3===0?base:site.wall);
        else for(let k=-3;k<=3;k++)b.box(u-w/n*.5+k*.14,y,.48,.11,h-.53,.76,trim);
        b.box(u,y+3.64,1,w/n-.37,.28,2.1,rust?0xae593e:graphite,true);
      }
      if(!rust)label(x,y+5,.72,false);
      break;
    }
    case 'plum':
      for(const k of [-1,1]){
        const u=k*(w/2-3.51);
        b.quad([u-4,top-1.08,1.65],[u+4,top-1.08,1.65],[u+2,top+.55,0],[u-2,top+.55,0],0x663949);
        b.box(u,top-1.21,1.67,8,.17,.25,0x834d54);
      }
      for(let u=-w/2;u<w/2;u+=.26)panel(b,u,top-.82,.31,.06,.82,0x52513e);
      break;
    case 'works':
      b.box(0,top-1.49,.44,w,1.64,.88,ivory);
      for(const side of [-1,1])b.box(x+side*width/2,y,1.02,.69,h+.69,2.13,0x964d3a);
      b.box(x,top-.22,1.04,width+.7,.91,2.18,0x964d3a,true);
      break;
    case 'portalSign':
      b.box(x,y+4.73,.88,width+.61,h-3.96,1.47,ivory,true);
      b.box(x,y+4.46,1.32,width+1.08,.31,2.62,base,true);
      label(x,y+h*.72,1.67);
      break;
    case 'squares':
      for(const k of [.07,.18])glazing(b,g,k*w,y+2.27,1.42,1.41,.38,2,base);
      b.box(x,y+4.51,.52,width+2.1,h-4.46,.82,base);
      break;
    case 'cap':
      b.box(w*.5-6.24,top-.17,.32,12.6,.78,.81,0x275242);
      for(const u of [w*.5-12.31,w*.5-.54])b.box(u,y,.45,.94,h,.82,base);
      b.box(x,y+3.88,1.13,12.48,.29,2.48,ivory,true);
      label(x,top-1.37,.44);
      break;
    case 'lintel':
      b.box(x,y+4.8,.68,width+6.5,1.42,1.19,base,true);
      for(const k of [-1,1])b.box(x+k*(width/2+2.67),y,.71,.66,5.02,1.21,base);
      break;
    case 'terrace':
      for(let i=0;i<3;i++){
        b.box(0,y-.31,2.12+i*1.36,w-i*2.36,1.72-.41*i,.33,0x897566);
        b.box(0,y+1.41-.41*i,2.12+i*1.36,w-i*2.36+.12,.09,.46,0xb09881);
      }
      break;
  }
}
