import {glazing,panel} from './street-elevations.mjs?v=places-5';

const ivory=0xf3ebdb,iron=0x373535,bronze=0x715341,red=0xb52932,brick=0xa74934;
const sides=[-1,1];

// All measurements below are relative to the storefront, including the
// sign centres. Shared retail walls can carry several independent shops.
export function market({b,g,x,y,h,w,wall,trim,form,sign,ink,label}){
  const pt=(u,v,z)=>[x+u,y+v,z];
  const box=(u,v,z,a,t,d,c)=>b.box(x+u,y+v,z,a,t,d,c,true);
  const face=(u,v,z,a,t,c)=>panel(b,x+u,y+v,z,a,t,c);
  const word=(text,u,v,z,width,color=ink)=>{
    if(text)label(text,{x:x+u,y:y+v,z,width,color,dark:color!=='#ffffff'&&color!=='#f8f6ec'});
  };
  const rod=(a,c,r,color,n=5)=>b.rod(pt(...a),pt(...c),r,color,n);
  function shop(rise=3.16,door=0,span=w-.38,center=0,frame=iron){
    glazing(b,g,x+center,y+.06,span,rise,.31,1.55,frame,frame);
    for(const j of [-1,0,1])box(door+j,.04,.43,.072,2.45,.09,frame);
    box(door,2.45,.43,2.12,.094,.1,frame);
    for(const k of sides)box(door+k*.13,.92,.52,.042,.53,.08,ivory);
  }
  function columns(n,top,depth,wide,color,round=false){
    for(let i=0;i<=n;i++){
      const u=(i/n-.5)*(w-wide);
      if(round)rod([u,0,depth],[u,top,depth],wide/2,color,9);
      else box(u,0,depth,wide,top,wide,color);
    }
  }
  // A real opening with a returned soffit, also used for shallow blind arches.
  function arch(u,a,line,rise,top,z,c,back=.53){
    const point=(i,d)=>pt(u-a*.5*Math.cos(i*Math.PI/12),line+rise*Math.sin(i*Math.PI/12),d);
    for(let i=0;i<12;i++){
      const l=point(i,z),r=point(i+1,z);
      b.quad(l,r,[r[0],y+top,z],[l[0],y+top,z],c);
      b.quad(l,point(i,back),point(i+1,back),r,c);
    }
    for(const k of sides)box(u+k*(a*.5+.14),0,(z+back)/2,.29,top,z-back,c);
  }
  function slope(u,a,line,rise,d,c){
    const p=(k,t)=>pt(u+k*a,line+t*rise,d-t*(d-.15));
    b.quad(p(-.5,0),p(.5,0),p(.5,1),p(-.5,1),c);
    box(u,line-.11,d,a,.15,.16,c);
    const n=Math.ceil(a/.49);
    for(let i=0;i<=n;i++)b.rod(p(i/n-.5,0),p(i/n-.5,1),.043,c,4);
  }
  function hip(u,a,line,rise,c){
    const cornice=k=>pt(u+k*a/2,line+.22,3.6);
    const peak=pt(u,line+rise,1.8);
    for(const side of sides){
      const corner=cornice(side);
      const rear=pt(u+side*a/2,line+.22,.13);
      b.quad(corner,rear,peak,peak,c);
      b.rod(corner,peak,.1,c,5);
    }
    for(let j=0;j<24;j++){
      const at=t=>pt(u+a*t,line+.88*t*t,3.6);
      const l=at(j/24-.5),r=at((j+1)/24-.5);
      b.quad(l,r,peak,peak,c);
      b.rod(l,peak,.057,c,4);
    }
    box(u,line-.23,1.84,a*.87,.23,3.5,bronze);
    rod([u,line+rise,1.8],[u,line+rise+.39,1.8],.108,0xd4a860);
  }

  if(form==='twin brick arches'){
    shop(4,-w*.205);
    const a=Math.min(10,w*.18),tile=0x994f36;
    slope(0,w,6.69,h-6.55,2.25,tile);
    box(0,4.13,1.29,w,2.52,2.42,wall);
    for(const k of sides){
      const u=k*w*.205;
      for(const j of sides)box(u+j*a*.48,0,2.04,1.11,h+1.43,4,trim);
      arch(u,a*.88,3.78,1.43,5.74,4,trim,2.55);
      box(u,5.74,2.08,a,h-4.31,3.66,trim);
      face(u,5.92,3.94,a*.74,h-4.81,wall);
      b.quad(pt(u-a*.37,5.92,3.98),pt(u+a*.37,5.92,3.98),pt(u,7.51,3.98),pt(u,7.51,3.98),bronze);
      for(const j of sides)rod([u+j*a*.37,5.92,4],[u,7.51,4],.12,trim);
      if(k<0)word(sign,u,8.92,4.06,a*.69);
      else {
        word('INTERNATIONAL',u,9.43,4.06,a*.7,'#f7e6cf');
        word('SUPERMARKET',u,8.44,4.06,a*.62,'#f7e6cf');
      }
    }
    word('超級市場',0,5.38,2.58,8.4);
    for(let j=-8;j<=8;j++)if(Math.abs(j)!==5)rod([j*2.44,0,5.09],[j*2.44,1.09,5.09],.088,0xe3b939,8);
    return;
  }

  if(form==='triple arcade'||form==='blind arches'){
    const blind=form==='blind arches';
    const pitch=w/3;
    if(!blind)shop(4.14);
    box(0,h-.17,.62,w,.22,1.16,trim);
    for(let j=-1;j<=1;j++){
      const u=j*pitch;
      if(blind){
        face(u,0,.31,pitch-.18,5.87,0xac9578);
        for(let i=0;i<16;i++){
          const p=j=>[u-(pitch-.64)*.5*Math.cos(j*Math.PI/16),3.07+2.66*Math.sin(j*Math.PI/16),.95];
          rod(p(i),p(i+1),.078,0x927958);
        }
        if(j<1)rod([u+pitch/2,.37,1.06],[u+pitch/2,3.13,1.06],.23,ivory,10);
      }
      arch(u,pitch-.64,blind?3.07:3.88,blind?2.66:.94,h-.18,blind?.94:2.88,wall);
      for(const k of sides){
        const v=u+k*(pitch/2-.28);
        box(v,.01,blind?.76:2.57,.57,.66,.64,blind?wall:bronze);
        box(v,blind?3.04:3.73,blind?.76:2.58,.62,.15,.81,blind?wall:trim);
      }
    }
    if(blind){
      box(-3.86,7.08,1.08,1.68,1.67,.12,red);
      word('H',-3.86,7.81,1.22,5.3,'#ffffff');
      word('MART',.88,7.86,1.05,8.1);
      word('GROCERIES & MORE',0,6.79,1.05,6.3);
    }else{
      for(const k of sides)for(let j=0;j<=6;j++){
        const t=j*.37,dx=-7.04+k*1.15*Math.sin(t),dy=7.02-1.14*Math.cos(t);
        rod([dx,dy,3],[dx+k*.26,dy-.14,3.09],.184,0x285639,6);
      }
      word('99',-7.04,6.97,3.08,5.46);
      word('RANCH MARKET',1.36,6.94,3,13.33);
    }
    return;
  }

  if(['green pagoda','corner arches','green tile arcade'].includes(form)){
    const plaza=form==='green pagoda',corner=form==='corner arches';
    const u=corner?w*.24:0,a=plaza?9.4:Math.min(6,w*.68);
    const tile=0x427347;
    if(plaza)face(0,0,.2,w,h,0xecbd76);
    shop(3.65,u);
    box(0,3.7,1.19,w,1.71,2.29,wall);
    slope(0,w,5.35,1.06,2.62,tile);
    for(let i=0,n=Math.ceil(w/6);i<=n;i++){
      const p=(i/n-.5)*(w-.66);
      if((!corner&&!plaza)||Math.abs(p-u)>a*.5)box(p,0,2,.66,3.71,.75,brick);
    }
    if(!plaza&&!corner)return;
    arch(u,a-.85,3.12,1.01,h+.29,3.23,wall,2.38);
    for(const k of sides){
      box(u+k*a*.47,0,2.84,1.09,4.33,1.18,brick);
      box(u+k*a*.47,4.33,2.84,1.1,.22,1.2,ivory);
    }
    hip(u,a+1.16,h+.47,plaza?2.58:1.75,tile);
    if(plaza){
      for(let j=-8;j<=8;j++)face(u+j*.42,6.52,3.31,.061,1.96,0x816737);
      for(let j=0;j<=3;j++)face(u,6.52+j*.65,3.32,6.9,.08,0x816737);
      for(const k of sides){
        box(k*a*.49,4.55,2.89,1.42,2.72,1.11,0xe2a34d);
        box(k*a*.49,5.44,3.51,.29,.64,.16,iron);
        for(let j=0;j<17;j++)face(k*a*.47,j*.25,3.445,1.1,.023,0xd97d62);
      }
      word('新世界超級市場',u,5.89,3.44,5.85,'#9c2933');
    }
    word(sign,u,plaza?4.95:5.42,3.41,a*.91,plaza?'#1c416d':'#a41413');
    if(corner){
      word('海底捞火锅',u,6.3,3.42,3.84);
      box(-w*.36,3.92,2.44,1.31,1.33,.17,red);
      word('Hi',-w*.36,4.51,2.63,4.39,'#ffffff');
      word(sign,-w*.185,4.6,2.45,9.05,'#af100e');
    }
    return;
  }

  if(form==='recessed arcade'){
    shop(3.65);
    box(0,3.61,1.66,w,h-3.61,3.21,wall);
    box(0,h-.16,1.7,w,.28,3.43,iron);
    for(const k of sides){
      box(k*w*.43,0,2.27,w*.13,6.13,2.23,trim);
      box(k*w*.43,0,2.27,w*.13+.08,1.96,2.33,0xa7a490);
    }
    word(sign,0,5.94,3.38,7.98);
    word('MARKET',0,4.68,3.38,4.6);
    return;
  }
  if(form==='round arcade'){
    const gold=0xc4975a;
    shop(3.25);
    // The former supermarket's curved porch is retained without lettering.
    const p=(j,t,d=0)=>pt((j/24-.5)*(w-.8),t,4.61-2.48*(j/12-1)**2+d);
    const spring=j=>4.21+.96*Math.abs(Math.sin(j*Math.PI/8));
    for(let i=0;i<=24;i++){
      if(i%8===0){
        b.rod(p(i,0,-.29),p(i,4.26,-.29),.35,0xc3917d,10);
        const [u,v,d]=p(i,4.08,-.29);
        b.box(u,v,d,.82,.28,.92,ivory,true);
      }
      if(i===24)break;
      const l=spring(i),r=spring(i+1);
      b.quad(p(i,l),p(i+1,r),p(i+1,h),p(i,h),gold);
      b.quad(p(i,l),p(i,l,-.54),p(i+1,r,-.54),p(i+1,r),trim);
      b.quad(p(i,h,-.54),p(i,h),p(i+1,h),p(i+1,h,-.54),trim);
      b.rod(p(i,h),p(i+1,h),.17,trim,5);
    }
    return;
  }
  if(form==='arched corner'){
    shop(3.28);
    arch(0,w*.46,3.1,1.26,h,1.03,wall);
    for(const k of sides)box(k*w*.37,0,.59,w*.26,h,.93,wall);
    for(const k of sides)rod([0,h+.38,1],[k*w/2,h,1],.1,trim);
    word(sign,0,h-.48,1.16,w*.83);
    word('& BAKERY',0,h-1.32,1.16,w*.51);
    return;
  }
  if(form==='sloped parapet'){
    shop(3.74,w*.21);
    columns(2,4.1,2.26,1.23,trim);
    columns(2,1.12,2.26,1.27,0x78867e);
    const l=-w/2,r=w/2;
    b.quad(pt(l,3.84,2.85),pt(r,3.84,2.85),pt(r,h+2.11,2.85),pt(l,h-.4,2.85),trim);
    b.quad(pt(l,h-.4,2.85),pt(r,h+2.11,2.85),pt(r,h+2.11,.11),pt(l,h-.4,.11),trim);
    for(const k of sides)box(w*.21+k*1.68,0,3.52,.18,1.14,.18,0xf8ce39);
    word(sign,0,6.16,3,5.11);
    word('MARKET',0,5.35,3,3.62,'#2d6748');
    return;
  }
  if(form==='brick arch'){
    const u=w*.18;
    shop(3.66,u,w*.58,u);
    arch(u,w*.59,.38,3.48,h,.75,wall);
    for(let j=1;j<h/.21;j++)face(-w*.31,.21*j,.18,w*.37,.017,0x756c60);
    box(-w*.3,2.48,.72,w*.33,1.55,.27,trim);
    face(-w*.3,2.56,.88,w*.31,1.39,ivory);
    word(sign,-w*.3,3.57,.96,w*.28);
    word('FOOD MARKET',-w*.3,2.96,.96,w*.26);
    return;
  }
  if(form==='box sign'){
    shop(2.69,-w*.3,2.29,-w*.3,trim);
    for(let j=0;j<4;j++){
      const u=w*(.15*j-.031);
      box(u,.68,.29,w*.138,1.74,.42,trim);
      face(u,.77,.54,w*.121,1.55,0x282727);
    }
    word('서   울   식   품',w*.194,1.51,.61,w*.55,'#f8f6ec');
    box(0,3.18,.48,6.72,1.33,.74,ivory);
    word(sign,0,3.94,.97,6.1);
    return;
  }

  const door=form==='wrap canopy'?-w*.26:form==='brick arcade'?w*.25:0;
  shop(3.04,door);
  let z=2.6,level=4.36;
  if(form==='inline bakery'){
    slope(0,w,5.28,1.6,2.96,0x99523e);
    columns(1,3.3,2.27,.66,wall);
    box(0,3.15,1.27,w,2.1,2.41,wall);
    box(-w*.286,3.72,2.56,1.22,1.21,.1,red);
    word('85°C',-w*.286,4.3,2.71,2.24,'#ffffff');
    word('Bakery Cafe',w*.082,4.31,2.61,w*.54,'#6a6263');
    return;
  }
  if(form==='dark brow'){
    columns(1,3.5,.91,.88,wall);
    box(0,3.18,.85,w,.79,1.59,trim);
    for(const k of sides){
      box(k*w*.278,.03,.43,w*.366,.76,.21,iron);
      box(k*w*.26,3.13,1.19,.33,.07,.29,ivory);
    }
    z=.28;
  }else if(form==='wrap canopy'){
    columns(2,3.48,3.48,.22,trim);
    box(0,3.45,1.84,w,.19,3.69,trim);
    for(let i=0;i<=14;i++)box((i/14-.5)*w,3.34,1.93,.08,.15,3.47,trim);
    box(0,4.28,.31,w*.59,1.42,.34,red);
    word('10585',w*.39,6,.29,2.16,'#272323');
    z=.57;level=5;
  }else if(form==='white portal'){
    columns(1,4,1.93,1.18,trim);
    box(0,3.82,1.34,w,h-3.82,2.55,wall);
    for(let j=-1;j<=1;j++)face(j*w*.235,h-1.28,2.65,.46,.78,iron);
    word(sign,-1.4,5.44,2.74,4.6);
    word('吃茶三千',2.52,5.44,2.74,3,'#395434');
    return;
  }else if(form==='gable arcade'||form==='teal awning'){
    const gable=form==='gable arcade',c=gable?0x878b79:0x427677;
    slope(0,w,4.88,h-4.82,2.88,c);
    columns(1,3.72,2.33,gable?.17:.64,gable?ivory:trim);
    box(0,3.66,1.28,w,1.28,2.58,wall);
    if(!gable){
      arch(0,w-.68,2.67,1,3.89,2.64,wall);
      box(-w*.5-.59,0,1.22,1.46,h+.94,2.58,0x9c5943);
      for(const v of [2.95,3.21,5.84,6.1])box(-w*.5-.59,v,2.55,1.49,.13,.19,ivory);
    }
    if(gable){
      for(const k of sides)rod([0,6,3],[k*w*.32,4.91,3],.13,trim);
      for(let j=-7;j<7;j++){
        const p=k=>[k*w/14,3.68-.91*(k/7)**2,2.37];
        rod(p(j),p(j+1),.036,ivory);
      }
    }
    return;
  }else{
    const cafe=form==='round column arcade',pot=form==='brick arcade';
    columns(1,3.44,2.21,cafe?.4:.57,pot?trim:wall,cafe);
    box(0,3.19,1.24,w,h-3.19,2.42,wall);
    if(cafe){
      box(0,3.23,2.48,w,.18,.11,trim);
      slope(0,w,h-.31,.51,2.49,0xb76f55);
    }else if(pot){
      box(0,h-.04,1.32,w,.46,.85,trim);
      face(-w*.14,.27,.41,w*.56,1.19,0xb6bbc4);
      box(0,3.54,2.51,5.17,.69,.11,0x262a42);
      word('TAIWANESE HOT POT & TEA SPOT',0,3.79,2.65,4.33,'#fcfaf7');
      level=4.79;
    }else{
      for(const k of sides)box(k*(w/2-.29),0,2.21,.63,1.12,.64,0x777776);
      rod([w*.25,4.54,2.47],[w*.25,4.54,2.58],.46,red,16);
      box(w*.25,4.18,2.49,.72,.72,.11,red);
      rod([-3.62,0,3.25],[-3.62,2.68,3.25],.045,iron);
      for(let j=0;j<10;j++){
        const p=t=>pt(-3.62+1.02*Math.cos(t*.2*Math.PI),2.27,3.25+1.02*Math.sin(t*.2*Math.PI));
        b.quad(p(j),p(j+1),pt(-3.62,2.7,3.25),pt(-3.62,2.7,3.25),0x32714e);
      }
      word(sign,-.47,4.54,2.59,4.31,'#405165');
      return;
    }
  }
  word(sign,0,level,z,Math.min(w*.59,7.74));
}
