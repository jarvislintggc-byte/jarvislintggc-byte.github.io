import {glazing,panel} from './street-elevations.mjs?v=places-5';

const dark=0x332f2e,metal=0xbabec0,ivory=0xf4efe5;

// Curved underside and solid spandrel between the two arcade piers.
function arch(b,x,y,w,rise,depth,color){
  const point=(t,z)=>[x+t*w*.5,y+rise*(1-t*t),z];
  for(let j=0;j<12;j++){
    const a=j/6-1,d=(j+1)/6-1;
    const l=point(a,depth),r=point(d,depth);
    b.quad(l,r,[r[0],y+rise+.12,depth],[l[0],y+rise+.12,depth],color);
    b.quad(l,point(a,.38),point(d,.38),r,color);
  }
}

function shade(b,x,y,w,depth,fall,color,rounded=false){
  const n=rounded?7:1;
  const p=(j,s)=>[x+s*w/2,y-fall*(1-Math.cos(j/n*Math.PI/2)),.18+depth*Math.sin(j/n*Math.PI/2)];
  for(let i=0;i<n;i++)b.quad(p(i,-1),p(i+1,-1),p(i+1,1),p(i,1),color);
  for(const s of [-1,1]){
    const end=[x+s*w/2,y-fall,.18];
    b.quad(p(0,s),p(n,s),[end[0],end[1]-.16,end[2]+depth],[end[0],end[1]-.16,end[2]],color);
  }
  b.box(x,y-fall-.18,depth+.18,w,.19,.085,color);
}

export function shop({b,g,x,y,h,w,wall,trim,form,sign,ink,label}){
  if(form==='indoor mall'||w<1)return;
  const box=(u,v,z,width,height,d,color)=>b.box(x+u,y+v,z,width,height,d,color,true);
  const face=(u,v,z,width,height,color)=>panel(b,x+u,y+v,z,width,height,color);
  const bay=(u,v,width,height,z=.29,frame=dark,spacing=1.28)=>
    glazing(b,g,x+u,y+v,width,height,z,spacing,frame,frame);
  function door(u=0,z=.42,width=1.88){
    bay(u,.05,width,2.43,z,dark,width/2);
    for(const s of [-1,1])box(u+s*.105,.91,z+.125,.042,.52,.059,metal);
  }
  function letters(v,z,width,u=0){
    if(sign)label(sign,{x:x+u,y:y+v,z,width,color:ink,dark:true});
  }
  const sides=[-1,1];

  // Tall office and residential volumes. Ground level doors stay pedestrian scale.
  if(form==='terracotta tower'){
    const floor=h/4;
    box(0,0,.54,w,h+.83,.82,trim);
    for(let j=1;j<=3;j++)for(const s of [-1,0,1])
      bay(s*w*.28,j*floor+.78,w*.155,floor*.53,1.01,metal);
    for(const s of sides)box(s*w*.425,h+.72,.69,w*.13,1.28,1.15,trim);
    box(0,h+1.96,.71,w,.31,1.22,trim);
    bay(0,.06,w*.8,floor-.38,1.02,metal);
    door(0,1.16);
    box(0,floor-.29,2.03,w,.43,3.82,0xdcd6bf);
    for(const s of sides)box(s*w*.43,0,3.46,.48,floor-.28,.48,0xdddac9);
    return;
  }
  if(form==='corner lobby'){
    for(let j=0;j<2;j++)bay(0,j*h*.5+.11,w-.87,h*.5-1.11,.29,metal,1.65);
    door();
    for(const s of sides)box(s*(w/2-.34),0,1.16,.62,h+.24,2.15,wall);
    box(0,h*.5-.86,1.22,w,.97,2.27,wall);
    box(0,h-.84,1.37,w,.98,2.63,trim);
    return;
  }
  if(form==='mixed use'){
    bay(0,.09,w-.42,3.16,.3,ivory);
    door(-w*.31);
    box(0,3.36,.45,w,.3,.79,trim);
    const step=(h-3.7)/3;
    for(let j=0;j<3;j++){
      const v=3.7+j*step;
      if(j===1)box(0,v,.44,w-.21,step,.64,trim);
      for(const s of sides)bay(s*w*.234,v+.73,w*.287,step*.51,j===1?.83:.32,ivory,.74);
    }
    return;
  }

  // Industrial offices with small entries set into otherwise long walls.
  if(form==='paired slit windows'){
    for(const s of sides)bay(s*w*.41,.55,.49,2.53,.3,dark);
    door();
    box(0,2.58,.53,2.3,.16,.89,trim);
    return;
  }
  if(form==='low ribbon'||form==='framed bays'||form==='recessed corner'){
    const corner=form==='recessed corner',warehouse=form==='framed bays';
    const end=corner?w*.29:0,span=corner?w*.36:w*.82;
    if(corner){
      bay(-w*.19,.46,w*.55,3.24,.3,metal,1.8);
      bay(-w*.19,4.26,w*.55,.82,.3,metal,1.85);
      bay(end,4.11,span,3.49,.3,metal);
      box(-w*.025,3.77,1,w*.95,.29,1.8,trim);
      for(const s of sides)box(end+s*span*.48,0,1.55,.39,3.78,.43,wall);
    }else if(warehouse){
      box(0,0,.22,w,.72,.19,0x797c7c);
      for(const s of sides)box(s*w*.45,.71,.3,w*.1,3.2,.3,0xc28d69);
      box(0,5.41,.98,span+.32,.23,1.76,trim);
    }else box(0,3.02,.61,span,.2,1.03,trim);
    bay(end,.09,span-.25,corner?3.58:warehouse?5.24:2.76,.31,metal,1.66);
    door(end);
    return;
  }

  if(form==='barrel awnings'){
    const step=w/4;
    for(let k=-1.5;k<2;k++){
      bay(k*step,.18,step-.44,2.81);
      shade(b,x+k*step,y+3.71,step-.15,1.41,.94,trim,true);
    }
    for(let k=0;k<5;k++)box((k-2)*(w-.4)/4,0,1.34,.38,3.38,.39,wall);
    door(-step*.22);
    face(0,h-.63,.21,w,.09,0x9d6656);
    return;
  }
  if(form==='twin awnings'){
    // The restaurant faces the chamfer across Dobson and Guadalupe.
    // The north wall along Guadalupe belongs to the adjoining clinic.
    box(0,3.36,1.01,w,h-3.36,2.03,wall);
    box(0,h-.19,1.09,w+.22,.22,2.78,trim);
    const eave=(s,t)=>[x+s*(w*.5+.22-3.2*t),y+h+2.55*t,2.32-5.2*t];
    b.quad(eave(-1,0),eave(1,0),eave(1,1),eave(-1,1),0x9a8e81);
    for(let j=0;j<=12;j++)b.rod(eave(-1,j/12),eave(1,j/12),.048,0x7d7167,5);
    for(const s of sides){
      const p=eave(s,0),q=eave(s,1);
      b.quad(p,q,[q[0],q[1],-8],[p[0],p[1],-8],0x887b6d);
      b.rod(p,q,.069,0xb0a18e,5);
    }
    b.lid(x,y+h+2.55,-5.44,w-5.96,5.12,0x87796e);
    for(const s of sides){
      const u=s*w*.36;
      bay(u,.21,w*.225,2.84,1.98,metal);
      shade(b,x+u,y+4.65,w*.29,3.37,1.74,trim);
      box(u,.01,2.56,w*.27,.99,.89,0x4c612e);
      box(s*3.29,0,1.81,.47,3.65,.68,wall);
      box(s*3.27,0,4.33,.1,2.67,.09,dark);
      for(let j=-1;j<=1;j++)box(s*3.27+j*.18,2.36+(j?0:.23),4.33,.16,.26,.18,ivory);
    }
    bay(0,.06,6.14,3.3,.65);
    door(0,.8,2.15);
    box(0,2.64,.91,5.93,.48,.21,0x453832);
    const mark=(u,v)=>[x-2.51+u,y+4.39+v,2.12];
    b.quad(mark(-.52,0),mark(0,-.54),mark(.52,0),mark(0,.54),0xb04530);
    letters(4.32,2.13,4.98,.41);
    label('幸福小串',{x:x+.39,y:y+3.79,z:2.13,width:2,color:ink,dark:true});
    return;
  }
  if(form==='brick piers'){
    const span=w*.67;
    for(const s of sides){
      const u=s*(span/2+.41);
      box(u,0,.74,.81,3.62,1.26,trim);
      for(let k=1;k<9;k++)face(u,k*.4,1.38,.81,.035,0x987f74);
      face(s*w*.405,4.88,.59,.6,.6,0xa44548);
    }
    box(0,3.6,.32,w,h-3.6,.5,wall);
    box(0,h-.2,.45,w,.26,.71,dark);
    bay(0,.04,span,3.47);
    door(.52);
    face(0,2.91,.39,span-.09,.44,0x873c40);
    face(w*.46,.03,.21,w*.073,2.54,0x694d42);
    letters(5.19,.62,w*.64);
    return;
  }

  // Recessed strip-mall storefronts. The outer arcade faces the parking aisle.
  const archway=form==='arched arcade'||form==='brick arcade';
  const brick=form==='brick arcade',tile=form==='tile arcade'||form==='tile mansard';
  const stone=form==='stone arcade',mesh=form==='mesh awning';
  const n=archway?Math.max(1,Math.round(w/6.5)):1,step=w/n;
  const line=archway?3.72:3.26,depth=mesh?1.1:2.17;
  for(let k=0;k<n;k++){
    const u=step*(k-(n-1)/2);
    bay(u,.08,step-.56,line-.2,.29,brick?metal:dark);
    if(form==='arched arcade'){
      box(step*.35,2.04,.58,.21,.49,.29,0xffddaa);
      box(-step*.32,.98,.45,.54,.72,.05,ivory);
    }
    if(archway)arch(b,x+u,y+line-.79,step-.49,.69,depth,brick?wall:trim);
  }
  // The neighbouring Bell Road shops share a roof, but not the doors.
  if(stone&&w<6){
    door(w*.26);
    face(-w*.19,.92,.39,w*.5,.32,0xdde6dd);
    for(const u of [-.33,-.19])face(w*u,1.35,.42,.56,.82,ivory);
  }else if(stone&&w<8){
    box(0,0,.47,1.76,2.63,.18,trim);
    for(const s of sides){
      const u=x+s*.36;
      for(let j=0;j<6;j++){
        const pt=k=>[u-.285*Math.cos(k*Math.PI/6),y+2.1+.285*Math.sin(k*Math.PI/6),.58];
        const a=pt(j),r=pt(j+1);
        g.quad([a[0],y+.53,.58],[r[0],y+.53,.58],r,a,0xffffff);
      }
    }
    box(0,1,.68,1.54,.042,.06,0xc59952);
  }else door(form==='deep arcade'?-w*.13:0);
  if(mesh){
    label('102',{x,y:y+2.78,z:.52,width:2.62});
    for(const z of [.23,1.13])box(0,line,z,w,.12,.12,trim);
    for(let k=0;k<=18;k++)box((k/18-.5)*(w-.09),line,.68,.048,.068,.89,metal);
    return;
  }
  for(let k=0;k<=n;k++){
    const u=k===0?.28-w/2:k===n?w/2-.28:k*step-w/2;
    const color=brick?wall:archway?trim:stone?0x906d58:tile?0xb8896c:wall;
    if(form==='deep arcade'){
      b.rod([x+u,y,depth-.37],[x+u,y+line,depth-.37],.31,trim,12);
      box(u*.64,line-.07,1.16,.26,.09,.26,ivory);
    }else box(u,0,depth-.37,.56,line,.66,color);
    if(tile||stone||brick){
      const count=stone&&w>8?6:16;
      for(let j=0;j<count;j++){
        face(u,j*.178+.06,depth-.028,.56,.024,stone?0xc4a78b:0x855b50);
        if(stone)face(u+(j%2?.13:-.09),j*.178+.06,depth-.027,.024,.18,0xd0b79b);
      }
    }
    if(brick)box(u,line,depth-.37,.53,h-line,.62,wall);
  }
  box(0,line,depth/2+.06,w,.19,depth-.1,trim);
  if(brick){
    box(0,3.83,1.12,w,.66,1.97,wall);
    box(0,4.45,1.16,w,.1,2.06,dark);
    bay(0,4.65,w-.67,2.95,.29,metal,1.62);
    for(let k=0;k<23;k++)box((k/22-.5)*(w-.24),4.54,1.95,.039,1,.039,dark);
    box(0,5.5,1.95,w,.064,.083,dark);
    box(0,h-.46,1.12,w,.54,2.1,metal);
    box(0,4.55,2.15,5.1,.72,.09,dark);
    box(2.03,4.7,2.27,.41,.49,.09,0xa42d2a);
    letters(4.85,2.31,w*.61,-.18);
    return;
  }
  const eave=tile||(stone&&w<8);
  const fascia=form==='recessed portal'||form==='deep arcade'?trim:wall;
  box(0,line+.18,depth-.12,w,h-line-.2,.27,fascia);
  if(eave){
    const tint=tile?trim:0xb2aca0;
    const front=depth+.59;
    b.quad([x-w/2,y+h-1,front],[x+w/2,y+h-1,front],[x+w/2,y+h+.15,.51],[x-w/2,y+h+.15,.51],tint);
    for(let u=-w/2;u<w/2;u+=.22)b.rod([x+u,y+h-1,front],[x+u,y+h+.17,.51],.083,tint,6);
    if(form==='tile arcade'){
      const closed=h>6.5;
      for(const side of sides){
        if(!closed&&side<0)continue;
        const u=side*(w/2+1.12);
        box(u,0,1.36,2.41,h+1.05,2.81,trim);
        face(u,1.36,2.79,1.57,h-2,0x87543e);
        arch(b,x+u,y+h-.68,1.62,.71,2.86,trim,2.77);
        box(u,h+.81,1.39,2.73,.37,2.95,wall);
        if(!closed)label('5026',{x:x+u,y:y+h+.35,z:2.95,width:2.52});
      }
    }
    if(form==='tile mansard'){
      box(0,3.51,depth,5.36,1.15,.23,0x302b29);
      letters(4.25,depth+.17,4.88);
      label('臭豆腐大王',{x,y:y+3.68,z:depth+.18,width:3.39,color:'#f24e3e'});
      return;
    }
  }else box(0,h-.19,depth-.05,w,.21,.41,trim);
  if(form==='recessed portal')face(0,h-.46,depth+.035,w,.046,0x604644);
  letters(line+(h-line-(eave?.94:0))*.55,depth+.065,Math.min(w*.74,6.6));
}
