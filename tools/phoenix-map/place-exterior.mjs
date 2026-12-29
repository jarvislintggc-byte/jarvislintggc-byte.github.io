import {drawExterior as build} from './supply-exterior.mjs?v=places-5';
import {shadeTree,palm,shrub} from './frontage.mjs?v=places-5';
import {panel,glazing} from './street-elevations.mjs?v=places-5';
import {market} from './market-elevations.mjs?v=places-5';
import {shop} from './shop-elevations.mjs?v=places-5';
import {civic,towers} from './civic-elevations.mjs?v=places-5';

const stone=0xd2c6b4;

// Continue the host building on either side of a known tenant. Avoid
// extending storefronts around the service yard or naming adjoining units.
function adjacent({b,g,y,h,site},left,right){
  const w=right-left;
  if(w<1.25)return;
  const {form,trim,floors}=site.front;
  const office=['corner lobby','terracotta tower'].includes(form);
  const blind=['low ribbon','paired slit windows','framed bays','recessed corner'].includes(form);
  if(form==='barrel awnings')return;
  const count=Math.max(1,Math.round(w/(blind?9:office?5.3:6.4))),step=w/count;
  for(let i=0;i<count;i++){
    const x=left+(i+.5)*step;
    if(blind&&form!=='paired slit windows'&&i%3===1)continue;
    if(form==='paired slit windows'){
      for(const sign of [-1,1])glazing(b,g,x+sign*.59,y+.67,.68,2.48,.28,.91,trim);
    }else if(blind){
      const low=form==='low ribbon';
      glazing(b,g,x,y+(low?1.02:.35),step*.71,low?1.41:3.29,.29,1.7,trim);
      if(!low)b.box(x,y+3.81,.71,step*.75,.18,1.39,trim,true);
    }else if(office){
      const level=h/floors;
      for(let k=0;k<floors;k++)
        glazing(b,g,x,y+level*k+.64,step*.935,level-.96,.29,1.72,stone,stone);
      b.box(x-step/2,y,.26,.29,h,.68,site.wall);
    }else{
      const apartment=form==='mixed use',column=apartment?1.14:1.79;
      glazing(b,g,x,y+.23,step-.52,Math.min(h*.51,3.06),.22,1.54,trim);
      b.box(x-step/2+.19,y,column,.42,3.45,.54,apartment?0x925946:site.wall);
      b.box(x,y+3.31,column/2+.1,step,.32,column+.42,site.wall,true);
      if(!apartment)b.box(x,y+3.53,column+.26,step,.16,.18,trim);
      for(let k=1;k<floors;k++){
        const base=y+h*k/floors;
        if(apartment&&i%3===0)b.box(x,base,.31,step-.23,h/floors,.58,trim);
        glazing(b,g,x,base+.7,step*.59,2.05,.67,1.16,stone);
      }
    }
  }
}

function forecourt({b,e,site,ground},f){
  const {angle,x,z}=e,c=Math.cos(angle),s=Math.sin(angle);
  const level=(u,v)=>ground(x+u*c-v*s,z+u*s+v*c);
  const at=(u,v,r)=>[u,level(u,v)+r,v];
  const center=f.offset*e.w;
  const w=Math.min(78,Math.max(f.width+12,Math.min(e.w,38)));
  const {form}=f,lawn=form==='paired slit windows'||form==='barrel awnings';
  const large=f.width>=22;
  const parking=site.parking||['wrap canopy','brick arcade','brick piers','arched corner'].includes(form);
  const freight=form==='framed bays'||form==='low ribbon'||form==='recessed corner';
  const curb=large?5.7:lawn?3.1:4.18;
  const left=center-w/2,right=center+w/2;
  for(let a=left;a<right;a+=2.7){
    const end=Math.min(right,a+2.7);
    const slab=(v,d,r,color)=>b.quad(at(a,v,r),at(a,d,r),at(end,d,r),at(end,v,r),color);
    slab(.04,curb,.11,stone);
    slab(curb-.2,curb,.146,0xeee4d1);
    b.rod(at(a,.1,.117),at(a,curb,.117),.014,0xaca08e,4);
    if(lawn&&Math.abs(a-center)>2.7)slab(curb,12,.065,form==='barrel awnings'?0xbf9b78:0x839655);
    if(parking||freight||form==='corner lobby'){
      const depth=large?31:freight?12:17;
      for(let v=curb;v<depth;v+=3)slab(v,v+3,.041,0x797774);
      if(form==='recessed corner')slab(curb-.22,curb,.163,0xb7453b);
    }
  }
  if(large&&parking)for(let j=-4;j<=4;j++)b.lid(center+.84*j,level(center+.84*j,9)+.09,9,.44,6.5,0xe9e5da);
  const narrow=['arched corner','mesh awning','stone arcade','round arcade'].includes(form);
  if(form==='terracotta tower'){
    for(const side of [-1,1]){
      palm(b,center+side*9,level(center+side*9,5),5,10.65);
      for(let j=0;j<13;j++)shrub(b,center+side*(10+j),level(center+side*(10+j),4),4,.81,0x728642);
    }
  }
  if(freight)for(let j=-2;j<=2;j++)if(j){
    const u=center+j*8.45,v=3.25;
    for(let k=-3;k<=3;k++)shrub(b,u+k*.78,level(u,v)+.1,v,.72,0x62753c);
    if(form==='low ribbon')shadeTree(b,u,level(u,v),v,6.8);
  }
  if(narrow||freight)return;
  for(const side of [-1,1]){
    const u=center+side*(f.width*.5+(large?.31:lawn?3.23:1.1)),v=lawn?6.1:curb-.83,t=level(u,v);
    b.box(u,t-.16,v,2.09,.57,1.31,0xb29b85);
    b.lid(u,t+.43,v,2,1.2,0xab7e5c);
    for(const k of [-1,1])shrub(b,u+k*.61,t+.35,v,.43,0x617441);
    if(form==='recessed arcade'||form==='twin brick arches')palm(b,u,t+.38,v,9.7+side);
    else if(lawn||large||f.width>=9.5)shadeTree(b,u,t+.38,v,lawn?7.6:large?5.6:3.7+.34*side);
  }
}

function wall(context){
  const {b,site,e,y,h}=context;
  const {w}=e;
  const mall=site.front.form==='fashion square';
  const opening=mall&&((e.index>=35&&e.index<=38)||(e.index>=187&&e.index<=191));
  const bottom=opening?5.6:-1;
  b.box(0,y+bottom,0,w+.012,h-bottom,.2,site.wall);
  if(civic(context))return;
  b.box(0,y+h-.2,0,w+.06,.28,.34,site.front.trim,true);
  if(w<1)return;
  if(site.front.form==='twin awnings'&&e.index!==site.front.edge){
    const high=y+h-.26;
    for(let j=0;j<9;j++)b.box(0,high+j*.16,-j*.25,w+.52,.18,1.14,0x97897d);
    if(w>4.4)glazing(b,context.g,0,y+.31,w-.62,2.88,.38,1.42,stone);
    if(e.index===21)context.label('Chubby Skewers',{x:-4,y:y+4.27,z:.37,width:5.08,dark:true});
    return;
  }
  if(site.front.form==='framed bays'){
    panel(b,0,y,.131,w,3.91,0xc88f64);
    panel(b,0,y,.15,w,.67,0x747273);
  }
  panel(b,0,y-.35,.113,w,.72,0x9b8c7c);
  const fronts=site.fronts.filter(f=>f.edge===e.index).sort((a,b)=>a.offset-b.offset);
  if(!fronts.length&&e.facing<.79&&!['corner lobby','terracotta tower','mixed use'].includes(site.front.form))return;
  let left=-w/2;
  for(const f of fronts){
    const x=f.offset*w;
    adjacent(context,left,x-f.width/2);
    const render=f.market?market:shop;
    render({...context,x,w:f.width,wall:site.wall,trim:site.front.trim,...f});
    forecourt(context,f);
    left=x+f.width/2;
  }
  adjacent(context,left,w/2);
  if(site.front.form==='arched corner'&&fronts.length){
    // Two perpendicular, single-storey runs under the red metal roof.
    for(const [x,z,angle,width] of [[-10.47,-2.18,Math.PI,20.45],[4.41,-19.3,Math.PI*.5,25.23]]){
      b.frame(x,z,angle);context.g.frame(x,z,angle);
      b.box(0,y-.35,.11,width,6.44,.22,site.wall);
      glazing(b,context.g,0,y+.14,width-.22,3.05,.36,1.54,stone);
      for(let j=-width/2;j<=width/2;j+=5)b.box(j,y,1.33,.41,3.9,.42,site.wall);
      b.box(0,y+3.67,.88,width,.33,1.88,site.front.trim,true);
      for(let j=0;j<6;j++)b.box(0,y+3.92+j*.31,1.7-j*.26,width,.32,.36,site.front.trim);
    }
  }
}

export function drawExterior(site,parts,material,ground,coarse,limit){
  return build(site,parts,material,ground,coarse,limit,wall,towers);
}
