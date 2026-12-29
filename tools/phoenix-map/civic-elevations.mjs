import {panel,glazing} from './street-elevations.mjs?v=places-5';
import {shadeTree,shrub,palm} from './frontage.mjs?v=places-5';

const cream=0xe3d9c5,dark=0x37393b,silver=0xc2c3bc;
function court({b,e,ground},width,depth,lawn,trees){
  const c=Math.cos(e.angle),s=Math.sin(e.angle);
  const level=(u,v)=>ground(e.x+c*u-s*v,e.z+s*u+c*v);
  const p=(u,v,t)=>[u,level(u,v)+t,v];
  for(let i=0;i<16;i++){
    const l=width*(i/16-.5),r=l+width/16;
    for(let v=.2;v<depth;v+=3){
      const grass=lawn&&Math.abs(l+r)>6&&v>=3;
      b.quad(p(l,v,.085),p(l,v+3,.085),p(r,v+3,.085),p(r,v,.085),grass?0x7d9452:0xc1b9a7);
      if(!grass)b.rod(p(l,v,.1),p(l,v+3,.1),.021,0x95897d,4);
    }
  }
  for(const [u,v,h] of trees){
    const y=level(u,v);
    shadeTree(b,u,y,v,h);
    for(const k of [-2,-1,1,2])shrub(b,u+k*.84,y+.14,v,.69,0x536632);
  }
}

function campus(context){
  const {b,g,e,y,h,site,label}=context;
  const {form,trim,edge}=site.front,w=e.w,top=y+h,front=e.index===edge;
  b.box(0,top-.28,.07,w,.34,.45,trim,true);
  if(form==='student services'){
    // The east arcade follows the curved outline instead of a single tangent.
    if(e.index>=4&&e.index<=15){
      glazing(b,g,0,y+.1,w-.13,3.66,.31,1.31,dark);
      b.box(0,y+3.83,.98,w+.48,1.53,2.22,site.wall,true);
      b.box(0,y+5.36,1.16,w+.51,.17,2.03,trim);
      b.box(-w/2,y-.21,1.45,.6,4.04,.63,site.wall);
      if(front){
        label('STUDENT SERVICES BUILDING',{x:0,y:y+4.55,z:2.23,width:5.6});
        court(context,53,17,true,[[-17,8,10],[-10,12,7],[11,9,9],[18,12,10]]);
      }
    }
    if(w>2.5){
      panel(g,0,y+6.03,.27,w-.17,2.29,0xffffff);
      for(let u=-w/2+.18;u<w/2;u+=1.42)b.box(u,y+6,.35,.12,2.44,.38,trim);
      b.box(0,y+8.33,.33,w,.32,.82,site.wall);
    }
  }else if(form==='university center'){
    if(w<2)return;
    for(let k=0;k<9;k++){
      const t=y+k*h/9;
      const width=w-(k?.9:1.44);
      if(front)glazing(b,g,0,t+.24,width,2.14,.35,2,trim,dark);
      else panel(g,0,t+.24,.26,width,2.14,0xffffff);
      b.box(0,t+2.45,.26,w,.32,.78,trim,true);
      b.box(0,t+3.63,.38,w,.17,.92,cream,true);
    }
    if(front){
      for(let j=-1;j<=1;j++)b.box(j*32,y,.43,.77,h,.98,site.wall);
      glazing(b,g,0,y+.13,11.2,6.91,.99,1.44,dark);
      for(const side of [-1,1])b.box(side*5.94,y,1.03,1.38,8,2.18,0x704635);
      b.box(0,y+6.92,1.48,13.21,1.17,3.06,0x704635,true);
      b.box(0,y+3.1,2.3,10.83,.3,4.16,cream,true);
      court(context,w,7,false,[[-39,5,10],[-25,5,7],[-12,5,8],[12,5,9],[24,5,7],[39,5,9]]);
    }
  }else if(form==='fletcher'){
    for(let j=1;j<=8;j++)panel(b,0,y+h*j/9,.14,w,.12,trim);
    b.box(0,top-.6,.18,w,.89,.65,trim,true);
    if(w<4)return;
    const count=Math.round(w/5.15);
    for(let k=0;k<count;k++){
      const u=((k+.5)/count-.5)*w;
      if(front&&Math.abs(u)<7)continue;
      for(let j=0;j<3;j++)glazing(b,g,u,y+1.31+j*4.46,w/count-.84,2.1,.3,1.45,trim);
    }
    if(!front)return;
    b.box(0,y,.57,11.3,h+1.64,1.15,site.wall);
    b.quad([-5.65,top+1.58,1.16],[5.65,top+1.58,1.16],[1.22,top+6.31,1.16],[-1.22,top+6.31,1.16],site.wall);
    for(const k of [-1,1]){
      b.quad([k*5.65,top+1.58,1.16],[k*1.22,top+6.31,1.16],[k*1.22,top+6.31,-7],[k*5.65,top+1.58,-7],0x865a49);
      b.box(k*4.03,y,1.54,.86,h+.36,1.14,trim);
    }
    b.lid(0,top+6.31,-2.92,2.46,8.16,trim);
    glazing(b,g,0,top+2.02,2.56,2.46,1.27,1.28,cream);
    glazing(b,g,0,y+.45,7.45,h-2,1.33,1.25,dark);
    for(let t=1;t<13;t+=1.2)for(let j=-2;j<=2;j++)b.box(j*1.23,y+t,1.47,.11,.11,.08,cream);
    b.box(0,top-1.55,1.72,8.9,1.57,1,trim);
    court(context,75,25,true,[[-25,10,13],[22,12,11],[-16,15,11],[18,16,12]]);
    for(let k=0;k<6;k++)b.box(0,y-.19,11+k*.52,22,1.26-k*.17,.53,0xbba594);
    b.box(0,y-.2,10,28,2.68,1.52,trim);
    label('ARIZONA STATE UNIVERSITY',{x:0,y:y+1.62,z:10.83,width:15.8,dark:true});
    for(let k=-14;k<=14;k++)shrub(b,k,y+2.4,10,.56,0x617441);
  }else{
    // Polytechnic Academic Center. Standing-seam copper eaves on the
    // projecting wings, with the double-height opening between them.
    const opening=e.index===11||e.index===12||e.index===29||e.index===30;
    if(w<.7)return;
    if(opening)glazing(b,g,0,y+.13,w-.2,4.23,.38,1.32,dark);
    else panel(g,0,y+3.37,.16,w,.66,0xffffff);
    const d=opening?6.9:1.03;
    b.quad([-w/2,top,.04],[-w/2,top-2.17,d],[w/2,top-2.17,d],[w/2,top,.04],trim);
    b.box(0,top-2.55,d/2,w,.39,d,trim,true);
    for(let i=-w/2;i<w/2;i+=.61)b.rod([i,top+.03,.06],[i,top-2.16,d],.035,0x853f2c,4);
    if(front){
      for(const k of [-1,1])b.box(3.5+k*5.91,y,6.34,.51,4.28,.51,cream);
      court(context,67,24,true,[[-21,14,10],[16,13,9],[27,17,11]]);
    }
  }
}

// Both downtown outlines represent the two-level podium. The upper
// volumes have separate footprints and must survive the block-level LOD.
export function towers(b,site,y,top,simple,roofs,ox,oz){
  const collier=site.front.form==='collier';
  if(!collier&&site.front.form!=='renaissance')return;
  const blocks=collier?[[-8,-46,75,48,110,21]]:[[22,25,44,39,106,24],[-22,-25,44,39,113,26]];
  for(const [x,z,w,d,h,levels] of blocks){
    const floor=(y+h-top)/levels;
    b.frame();
    b.box(x,top,z,w,h+y-top,d,collier?0xd3ab8b:site.wall);
    if(!simple){
      b.box(x,y+h,z,w*.48,2.9,d*.46,site.front.trim);
      for(let j=-2;j<=2;j++)b.box(x+j*3.61,y+h+2.96,z,2.51,.25,6.57,0x666154);
    }
    roofs.push({left:ox+(x-w/2)*.001,right:ox+(x+w/2)*.001,north:oz+(z-d/2)*.001,south:oz+(z+d/2)*.001,top:(y+h+2)*.001});
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2,span=i%2?d:w,r=(i%2?w:d)/2;
      b.frame(x-r*Math.sin(a),z+r*Math.cos(a),a);
      if(collier){
        for(let j=0;j<levels;j++){
          const base=top+j*floor;
          panel(b,0,base+.55,.09,span-.28,floor-.99,site.glass);
          if(simple)continue;
          b.box(0,base+.24,.23,span,.44,.6,j<2?site.wall:site.front.trim);
        }
        if(simple)continue;
        const n=i%2?10:15;
        for(let j=1;j<n;j++){
          const u=span*(j/n-.5);
          b.box(u,top,.24,.91,y+h-top,.62,site.front.trim);
          panel(b,u-span/(n*2),top,.2,.09,y+h-top,0x2e4153);
        }
        for(const s of [-1,1])panel(b,s*(span/2-1.93),top+9,.66,3.85,y+h-top-9,0x22456a);
        if(i===2||i===0){
          const curve=(t,v)=>[10.85*t,v,.83+3.07*(1-t*t)];
          for(let k=-8;k<8;k++){
            const u=k/8,v=(k+1)/8;
            b.quad(curve(u,top),curve(v,top),curve(v,y+h+2),curve(u,y+h+2),k%2?0x315e89:0x35648f);
            b.rod(curve(u,top),curve(u,y+h+2),.084,0x203f58,5);
            for(let j=0;j<=levels;j++)b.rod(curve(u,top+j*floor),curve(v,top+j*floor),.147,site.front.trim,5);
            b.quad(curve(u,y+h+2),curve(v,y+h+2),[v*10.85,y+h+2,0],[u*10.85,y+h+2,0],dark);
          }
        }
      }else{
        for(let j=0;j<levels;j++){
          const base=top+j*floor;
          panel(b,0,base+.69,.05,span,2.15,site.glass);
          if(!simple)b.box(0,base+.56,.11,span,.18,.24,site.front.trim);
        }
        if(simple)continue;
        for(let k=-9;k<=9;k++)panel(b,k*span/20,top,.13,.096,h+y-top,site.front.trim);
        for(const side of [-1,1]){
          panel(b,side*(span/2-1.54),top,.18,3.08,h+y-top,0x222f42);
          b.box(side*4.28,top,.42,1.65,h+y-top+.48,.92,0x9f6351);
          panel(b,side*2.31,top,.29,2.34,h+y-top,0x192f41);
        }
      }
    }
  }
  b.frame();
  if(!collier){
    b.box(0,y+13.4,0,8,3.75,14,0x274354);
    b.box(0,y+17.15,0,8.5,.38,14,site.wall);
    if(!simple)for(let k=0;k<6;k++){
      const x=-41+k*7;
      b.box(x,top+.06,36,5.36,.56,2.18,cream);
      for(let j=-2;j<=2;j++)shrub(b,x+j,top+.59,36,.74,0x597143);
      shadeTree(b,x,top+.58,36,5.4);
    }
  }
}

function terminal({b,g,e,y,h,site,ground}){
  const {w}=e;
  const front=e.index===149||e.index===62;
  if(w<.4)return;
  panel(g,0,y+.31,.21,w,10.2,0xffffff);
  for(const v of [4.1,9.1])b.box(0,y+v,.34,w,1.03,1.17,site.wall,true);
  for(let j=0;j<5;j++){
    const base=y+11+j*3.56;
    panel(b,0,base,.2,w,2.54,dark);
    b.box(0,base+2.54,.34,w,1.04,1.13,site.wall);
  }
  for(let u=-w/2+.1;u<w/2;u+=7.76)b.box(u,y,.53,.48,h,.69,cream);
  if(!front)return;
  // The curb sits beyond the baggage hall and the overlapping concourse
  // footprint. Model the outside edge of both loading decks, not its rear.
  const curb=e.index===149?26:9;
  b.box(0,y-.3,curb/2,w,10.91,curb,site.wall);
  for(const base of [0,5.02]){
    glazing(b,g,0,y+base+.16,w-.22,3.89,curb+.1,1.83,silver);
    b.box(0,y+base+4.17,curb+4.8,w,.81,10.23,0xece4d2,true);
    b.box(0,y+base+4.92,curb+9.93,w,.46,.31,cream);
    for(let u=-w/2+.8;u<w/2;u+=7.76){
      b.box(u,y+base,curb+8,.55,4.27,.55,cream);
      b.box(u,y+base+3.22,curb+8,2.47,.86,.32,0x106072);
      b.box(u,y+base+4.07,curb+4,.23,.12,7.93,0xfaf0dc,true);
    }
  }
  for(let u=-w/2;u<w/2;u+=3.6){
    const v=curb+21,c=Math.cos(e.angle),s=Math.sin(e.angle);
    const t=ground(e.x+u*c-v*s,e.z+u*s+v*c);
    b.lid(u,t+.082,v,3.64,41,0x696969);
    b.lid(u,t+.14,curb+4,3.64,7.96,cream);
    b.lid(u,t+.15,curb+8,3.64,.28,0xc7a239);
    for(let j=1;j<5;j++)b.lid(u,t+.122,curb+8+3.4*j,1.93,.18,cream);
  }
}

export function civic(context){
  const {b,g,e,y,h,site,label}=context;
  const {form,edge}=site.front;
  if(form==='terminal four')terminal(context);
  else if(form==='collier'||form==='renaissance'){
    if(e.w>1.2){
      glazing(b,g,0,y+.21,e.w-.2,h-.5,.33,1.73,dark);
      for(let u=-e.w/2+.31;u<e.w/2;u+=5)b.box(u,y,.92,.79,h,1.71,site.wall);
    }
    b.box(0,y+h-.45,.42,e.w,.6,1.74,site.wall);
  }else if(form==='fashion square'){
    b.box(0,y+h-.56,.28,e.w,.77,.73,site.front.trim);
    if(e.index>=35&&e.index<=38){
      b.box(0,y+5.54,-.41,e.w,.66,1.38,0xafaa9e,true);
      for(let v=6;v<h;v+=1.29)panel(b,0,y+v,.135,e.w,.043,0xb1ada4);
      for(let u=0;u<e.w;u+=2.8)panel(b,u-e.w/2,y+5.64,.14,.07,h-5.64,0xb7b4ac);
    }
    if(e.index===edge){
      label('SCOTTSDALE',{x:-13,y:y+9.61,z:.38,width:7.3,dark:true});
      label('Fashion Square',{x:-13,y:y+8.34,z:.38,width:13.7,dark:true});
      b.frame();g.frame();
      b.box(-101,y+5.53,-2,49,.44,54,0x827f78,true);
      for(const u of [-125,-102,-76]){
        for(let z=-28;z<=24;z+=7)b.box(u,y-.2,z,.67,5.89,.69,site.wall);
      }
      for(const u of [-124,-80]){
        b.box(u,y-.32,-27,3.75,15.83,4.86,site.wall);
        palm(b,u,y,-37,11.28);
        shadeTree(b,u+1,y,-45,7.9);
        for(let j=-3;j<=3;j++)shrub(b,u+j,y,-38,.73,0x546637);
      }
      for(let z=-64;z<28;z+=4){
        b.lid(-101,y+.06,z,39,4.02,0x6c6a69);
        for(const u of [-109,-93])b.lid(u,y+.08,z,.15,2,cream);
        b.box(-102,y-.16,z,1.81,.43,4.01,cream);
      }
      shadeTree(b,-102,y+.22,-44,7.5);
    }
  }else if(site.ids[0].startsWith('asu:'))campus(context);
  else return false;
  return true;
}
