import * as T from './vendor/three.module.js';
import {panel,glazing,streetWall,streetTrim} from './street-elevations.mjs?v=places-5';
import {batch} from './campus-geometry.mjs?v=places-5';

// Local metres. A frontage frame always looks out along +z, so the
// measured bays run left to right when seen from the street.
const graphite=0x333e44,aluminium=0xc3c9c9,shade=0x454a4b;
const clamp=T.MathUtils.clamp;

// One draw for the panes across a site. Reflections use the view vector
// and the surveyed tint, without an environment texture or a second camera.
function windows(geometry,tint,base){
  const material=new T.ShaderMaterial({
    uniforms:{tint:{value:new T.Color(tint)},base:{value:base}},
    side:T.DoubleSide,
    vertexShader:`
      varying vec3 ray,n,p;
      uniform float base;
      void main(){
        ray=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;
        n=normal;
        p=position-vec3(0.,base,0.);
        gl_Position=projectionMatrix*(modelViewMatrix*vec4(position,1.));
      }`,
    fragmentShader:`
      varying vec3 ray,n,p;
      uniform vec3 tint;
      void main(){
        vec3 d=normalize(ray),r=reflect(d,normalize(n));
        float u=dot(p.xz+19.*r.xz,normalize(vec2(n.z,-n.x)));
        float h=p.y+19.*r.y;
        float glint=pow(max(0.,1.-abs(dot(d,normalize(n)))),3.);
        float canopy=2.5+1.2*sin(.88*u)+.8*cos(1.36*u)+.34*sin(6.9*u);
        vec3 skyline=tint*1.32+vec3(.064,.083,.09);
        skyline+=.055*smoothstep(.72,1.41,sin(.29*u+.62*h)+.44*sin(u-.65*h));
        vec3 street=tint*(.46+.27*fract(u*.21))+.014;
        street*=.71+.29*step(.085,fract(h*.25));
        vec3 reflected=mix(street,skyline,smoothstep(3.,11.,h));
        reflected=mix(reflected,vec3(.025,.042,.018),.45*(1.-smoothstep(canopy-.3,canopy+.25,h)));
        reflected+=.12*glint+vec3(.13,.085,.043)*step(.93,fract(h*.38))*step(.71,fract(u*.3));
        gl_FragColor=vec4(reflected,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  return geometry.mesh(material,'supply-glazing',false);
}

function dock(b,x,y,w,h){
  const width=Math.min(3.7,w*.76),rise=Math.min(4.1,h*.68);
  panel(b,x,y+.22,.19,width+.44,rise+.32,shade);
  panel(b,x,y+.32,.24,width,rise,0xa8afb0);
  for(let j=.3;j<rise;j+=.33)panel(b,x,y+.3+j,.28,width,.042,0x727b7e);
  for(const side of [-1,1])b.box(x+side*width*.5,y+.12,.36,.22,.73,.46,graphite);
}

function canopy(b,x,y,w,h,style){
  const {entry,trim,base}=style;
  const tall=entry==='tower',arched=entry==='arch';
  const depth=entry==='porch'?3.6:entry==='recess'?1.05:2.2;
  if(arched){
    const crown=t=>[x+Math.cos(t)*w*.52,y+Math.sin(t)*Math.min(h*.29,w*.24),depth];
    for(let i=0;i<16;i++){
      const p=crown(i*Math.PI/16),q=crown((i+1)*Math.PI/16);
      b.quad(p,q,[q[0],q[1],.46],[p[0],p[1],.46],trim);
      b.rod(p,q,.096,base,5);
    }
  }else{
    const thick=tall?.56:entry==='blade'?.19:.32;
    b.box(x,y,depth*.5+.44,w+.6,thick,depth,base,true);
    b.box(x,y+thick,depth*.5+.44,w+.71,.09,depth+.14,trim,true);
    for(let k=-1;k<=1;k++)b.box(x+k*w*.32,y-.06,depth*.62,.24,.07,.22,0xffebbe,true);
  }
}

// Distinctive profiles visible in the street photographs. All ornaments
// stay in the existing opaque and glazing batches.
function surround(b,g,x,y,h,s){
  const {form,width:w,trim,base}=s;
  const top=y+h;
  const stone=0xe6e3dc;
  if(form==='trellis'||form==='brow'){
    const z=form==='trellis'?4.9:2.2;
    const color=form==='trellis'?aluminium:graphite;
    for(let i=-6;i<=6;i++)b.box(x+w*i/11,top+1.98,z/2,.13,.18,z+.7,color,true);
    for(let j=0;j<=5;j++)b.box(x,top+1.8,z*j/5,w*1.13,.18,.12,color,true);
    if(form==='brow'){
      b.box(x,top-3,1.58,w,4.8,.32,base,true);
      for(let k=-1;k<=1;k++){
        const u=x+k*w*.32;
        b.box(u,y,1.06,w*.15,h-3,1.02,base);
        glazing(b,g,u,y+.37,w*.215,h-4.62,1.67,1.3,stone);
        b.box(u,top-4.2,1.81,w*.235,.42,.84,stone,true);
      }
      return {x,y:top-.81,z:1.8};
    }
  }else if(form==='portal'||form==='balcony'){
    const balcony=form==='balcony';
    for(const k of [-1,1]){
      const u=x+k*w*.53;
      b.box(u,y,1.89,.83,balcony?h+1:5.24,2.21,base);
      for(let j=-3;j<=3;j++)b.box(u+j*.115,y,3.03,.062,balcony?h+1:5.24,.16,trim);
    }
    b.box(x,y+4.96,2.15,w*1.15,balcony?1.14:.46,3.6,balcony?stone:trim,true);
    if(balcony)b.box(x,top+.27,2.11,w*1.2,.45,4.22,trim,true);
  }else if(form==='gable'||form==='portico'){
    const shop=form==='gable',d=shop?4.05:12.7;
    const color=shop?stone:trim,edge=y+(shop?6:4.76);
    for(const k of [-1,1]){
      const a=x+k*w*.53;
      const peak=edge+(shop?1.23:3.41);
      b.quad([a,edge,0],[a,edge,d],[x,peak,d],[x,peak,0],color);
      if(shop)b.quad([a,edge,d],[x,peak,d],[x,edge-1.64,d],[a,edge-1.64,d],color);
      b.rod([a,edge,d],[x,peak,d],shop?.14:.22,shop?base:stone,6);
      b.box(a,y,d-.25,.34,edge-y,.34,color);
      if(!shop){
        b.box(a+k*1.7,y+4.19,d*.5,3.43,.65,d,stone,true);
        for(let z=1.1;z<d;z+=3.7){
          b.box(a+k*2.77,y,z,.48,4.2,.51,stone);
          b.box(a,y,z,.37,4.66,.39,stone);
          b.rod([a,edge,z],[x,peak,z],.13,stone,6);
        }
        b.box(a+k*1.21,y,d+1.66,2.6,.81,2.04,graphite);
        shrub(b,a+k*1.21,y+.79,d+1.66,1.03,0x5e7538);
      }
    }
    if(shop){
      b.box(x,y,d*.5,w+.7,.62,d+.59,trim);
      b.box(x,y+.62,d*.5,w+.8,.12,d+.66,stone);
      for(let j=-3;j<=3;j++)b.box(x+j*w/7,y+.74,d,.08,1,.08,aluminium);
      for(const r of [.98,1.74])b.box(x,y+r,d,w*.87,.06,.07,aluminium);
      for(let j=0;j<4;j++)b.box(x+w*.47,y,d+.57+j*.29,1.64,.69-j*.17,.3,stone);
      return {x,y:edge-.72,z:d+.07,width:w*.91};
    }
  }else if(form==='bow'||form==='curve'||form==='drum'){
    const stonework=form==='drum',arc=form==='curve';
    const u=stonework?x+w*.5+3.36:x;
    const r=stonework?3.38:w*.52;
    const low=y+(stonework?-.17:3.67),high=top+(stonework?.24:arc?.55:1.86);
    const pt=(i,v)=>[u+r*Math.sin(i*.5*Math.PI/10),v,(stonework?.28:1.54)+(stonework?r:2.45)*Math.cos(i*.5*Math.PI/10)];
    for(let i=-10;i<10;i++){
      const band=(builder,a,c,col)=>builder.quad(pt(i,a),pt(i+1,a),pt(i+1,c),pt(i,c),col);
      b.quad(pt(i,high),pt(i+1,high),[u,high,0],[u,high,0],trim);
      if(stonework){
        for(let k=0;k<24;k++){
          const a=low+k*(high-low)/24;
          band(b,a,a+(high-low)/24,k===11?0x972139:(k+i)%2?base:0xa5a5a5);
        }
      }else{
        if(arc){
          // The curved spandrels replace the glass at each slab edge.
          band(b,low-.32,low+.95,stone);
          band(g,low+.95,high-1.42,0xffffff);
          band(b,high-1.42,high,stone);
          if(i%3===0)b.rod(pt(i,low+.95),pt(i,high-1.42),.047,aluminium,4);
          if(Math.abs(i)===7)for(const dx of [-.47,.47]){
            const [a,,z]=pt(i,low);
            b.rod([a+dx,y,z],[a+dx,low,z],.33,stone,10);
          }
        }else{
          band(g,low,high,0xffffff);
          b.rod(pt(i,low),pt(i,high),.055,aluminium,4);
          for(let j=0;j<=4;j++){
            const t=low+j*(high-low)/4;
            b.rod(pt(i,t),pt(i+1,t),.09,aluminium,6);
          }
        }
      }
    }
  }else if(form==='fin'){
    b.box(x,top-.67,2.29,w*1.37,.75,4.58,trim,true);
    for(const k of [-1,1]){
      const apex=x-w*.32,u=apex+k*w*.105;
      b.box(x+k*w*.62,y,2.21,.81,h+.31,4.42,base);
      b.quad([u,y,.7],[apex,y,4.24],[apex,top+2.63,4.24],[u,top,.7],k===1?trim:base);
      b.quad([apex,top+2.63,4.24],[u,top,.7],[x+k*w*.61,top,1.62],[x+k*w*.61,top,1.62],trim);
    }
  }else if(form==='hood'||form==='block'||form==='fluted'){
    const brick=form==='block',hood=form==='hood';
    const depth=brick?2.88:hood?3.99:1.16;
    const line=y+(hood?3.59:3.78);
    for(let j=-24;j<=24;j++){
      const u=x+j*w/46;
      if(hood)b.rod([u,line,depth],[u,top+.18,1.35],.097,trim,4);
      else b.box(u,line,depth,.12,h-3.66,.12,j%2?base:graphite);
    }
    b.box(x,line-.48,depth*.5,w*1.18,.49,depth+.54,brick?trim:hood?base:aluminium,true);
    if(!hood)return {x,y:line+(brick?.59:1.61),z:depth+.1};
  }else if(form==='colonnade'||form==='carport'){
    const cover=form==='carport',high=cover?3.42:h-.6;
    for(const k of [-2,-1,1,2]){
      b.box(x+k*w*.48,y,cover?5.19:2.78,cover?.15:.61,high,.69,cover?graphite:base);
    }
    b.box(x,y+high,cover?3:1.71,w*2.16,.45,cover?6.2:3.42,trim,true);
  }else if(form==='spandrel'){
    b.box(x,top-3.28,1.1,w,3.35,.76,base,true);
    return {x,y:top-1.72,z:1.54,width:w*.91};
  }
}

function entrance(b,g,x,y,h,s){
  const {entry,width:w,base,trim}=s;
  const tower=entry==='tower',framed=tower||entry==='recess'||entry==='frame';
  const rise=tower?h+1.54:framed?Math.min(h+.64,6.3):Math.min(h-.12,4.62);
  const line=Math.min(3.32,rise-.62),depth=framed?1.2:.54;
  b.box(x,y-.24,.33,w,rise+.18,.56,base,true);
  glazing(b,g,x,y+.1,w-.48,line-.15,.69,1.15,trim);
  if(rise>line+1)glazing(b,g,x,y+line+.28,w-.48,rise-line-.73,.69,1.52,trim);
  if(framed)b.box(x,y+rise-.22,depth*.57,w+.42,.48,depth+.2,trim,true);
  for(const side of [-1,1]){
    b.box(x+side*(w*.5-.073),y-.21,depth*.56,.36,rise+.28,depth+.21,trim,true);
    if(entry==='porch'||entry==='arch'){
      const u=x+side*(w/2-.21);
      b.box(u,y-.2,2.05,.34,line+.24,.41,trim);
      b.box(u,y-.14,2.05,.6,.78,.64,base);
    }
    b.box(x+side*.13,y+1,.91,.038,.56,.049,aluminium);
  }
  const door=Math.min(2.5,w-.73);
  for(const u of [-.5,0,.5])b.box(x+door*u,y,.81,.08,2.54,.132,aluminium);
  for(const k of [.08,2.49])b.box(x,y+k,.81,door,.1,.132,aluminium);
  if(!['gable','portico','fin','brow','hood','fluted','carport','navy'].includes(s.form))
    canopy(b,x,y+line,w,rise,s);
  b.box(x,y-.31,1.61,w+.68,.42,3.06,0xcbc1b1);
  const custom=surround(b,g,x,y,h,s);
  if(custom)return custom;
  if(entry==='arch')return {x,y:y+line+Math.min(rise*.29,w*.24)+.82,z:.47};
  if(framed)return {x,y:y+rise-.04,z:depth+.25};
  return {x,y:y+line+.21,z:entry==='porch'?4.16:2.78};
}

function articulation(b,x,y,w,h,s,front){
  const {detail,base,trim}=s;
  const l=x-w*.5;
  if(detail==='piers'||detail==='fins'){
    const fin=detail==='fins';
    b.box(l,y,.24,fin?.17:.54,h,fin?1.32:.61,trim);
    if(front&&fin)b.box(l+.38,y+.45,.32,.083,h-.62,1.14,base);
  }else panel(b,l,y,.17,.049,h,base);
  if(detail==='stone'||detail==='brick'){
    const brick=detail==='brick';
    const rise=brick?1.24:1.7;
    panel(b,x,y-.19,.18,w,rise,base);
    if(front)for(let j=0;j<rise-.25;j+=brick?.145:.32){
      panel(b,x,y+j,.21,w,.022,trim);
      if(!brick)for(let a=.4;a<w;a+=1.16)panel(b,l+a,y+j,.21,.022,.32,trim);
    }
  }else if(detail==='louvers'&&front){
    for(let i=0;i<5;i++)b.box(x,y+h-.83-i*.131,.3,w*.84,.057,.46,base);
  }
}

function elevation(b,g,e,y,h,site,hero){
  const {w}=e;
  const s=site.front;
  const {trim,base,pattern,detail,floors,form}=s;
  const height=h/floors;
  const front=hero&&e.index===s.edge;
  const layout=front?s.bays:null;
  const count=layout?.length||Math.max(1,Math.round(w/s.bay));
  const bay=w/count,wide=pattern==='ribbon'||pattern==='curtain';
  const stepped=s.roof==='step'&&front;
  const overhang=detail==='awnings'||wide&&detail==='bands'&&form!=='court'&&form!=='podium';
  b.box(0,y-1,0,w+.025,h+1,.21,site.wall);
  b.box(0,y+h-.29,0,w+.1,.53,.56,trim,true);
  panel(b,0,y-.45,.14,w,.99,base);
  if(w<1.3)return;
  const custom=streetWall(b,g,e,y,h,site,front,hero);
  if(custom!==undefined)return custom;
  if(s.form==='clerestory')panel(b,0,y+h*.67,.16,w,h*.33,base);
  if(s.form==='podium'){
    // Two shadowed parking decks below three curtain-wall storeys.
    for(const k of [1,2]){
      const t=y+height*k;
      b.box(0,t,.43,w,height,1.08,graphite);
      b.box(0,t,1.18,w+.7,1.24,1.3,base,true);
      b.box(0,t+height-.28,1.18,w+.76,.32,1.46,aluminium,true);
      for(let a=-w*.5+.35;a<w*.5;a+=8)b.box(a,t,.99,.42,height,.46,base);
    }
    if(front){
      b.box(w*.18,y+height*3.1,.91,w*.43,.78,2.43,trim,true);
      b.box(w*.18,y+h-.77,.91,w*.43,.95,2.43,trim,true);
    }
  }
  if(detail==='bands'){
    for(let i=1;i<=floors;i++)b.box(0,y+height*i-.79,.18,w,.32,.47,base);
  }
  for(const [fraction,t,color] of s.bands||[])panel(b,0,y+h*fraction,.162,w,t,color);
  if(front&&form==='slate')panel(b,w*.286,y,.191,w*.43,h,0x515b64);
  const center=layout?.indexOf('e')??-1;
  const entryX=center<0?s.offset*w:(center+.5)*bay-w/2;
  if(hero&&form==='core'&&(e.index===1||e.index===5)){
    b.box(0,y+h-1.54,.29,w,1.54,.93,base,true);
  }
  if(front&&form==='core'){
    for(const side of [-1,1]){
      const u=w*.359*side;
      b.box(u,y,1.19,4.79,h+.46,2.58,base,true);
      b.box(u,y+h+.42,.97,4.96,.18,3.41,trim);
    }
  }
  const hasEntry=front&&s.entry!=='none'&&w>2.8;
  const width=clamp(s.width,2.55,w-.2);
  const doorX=clamp(entryX,-(w-width)/2,(w-width)/2);
  for(let j=0;j<count;j++){
    const x=(j+.5)*bay-w*.5;
    if(stepped&&(j===0||j===count-1||Math.abs(x-doorX)<bay*.54)){
      b.box(x,y+h-.44,0,bay,1.38,.65,site.wall);
      b.box(x,y+h+.9,0,bay+.08,.15,.78,trim);
    }
    if(bay<1.1)continue;
    if(front&&s.form==='block'&&j%3===0){
      b.box(x-bay*.5,y,.52,1.32,h+1.2,1.49,base);
      for(let v=.27;v<h+1;v+=.27)panel(b,x-bay*.5,y+v,1.28,1.32,.017,graphite);
    }
    articulation(b,x,y,bay,h-.22,s,front);
    const code=layout?.[j];
    if(code==='b')continue;
    const aboveDoor=code==='e'||hasEntry&&Math.abs(x-doorX)<width*.42;
    if(aboveDoor&&(floors===1||s.entry==='tower'))continue;
    if(code==='d'){dock(b,x,y,bay,h);continue;}
    if(!code&&(pattern==='solid'||pattern==='service')){
      if(!front||pattern==='solid')continue;
      if(j%3===0){dock(b,x,y,bay,h);continue;}
    }
    if(!front&&!wide&&pattern!=='punched'&&e.facing<.12)continue;
    const corner=s.form==='clerestory'&&(j===0||j===count-1);
    const opening=bay*(corner?.99:wide?.965:pattern==='punched'?.63:.79);
    const sill=corner?.17:pattern==='curtain'?.24:pattern==='store'?.43:1;
    const rise=corner?height*.88:form==='beds'||form==='corner'&&floors===2?Math.min(2.17,height*.53):form==='plum'?2.18:form==='solarCourt'||form==='terrace'?1.48
      :form==='cap'?2.24:form==='colonnade'&&floors===1?1.95:Math.min(height-sill-.39,pattern==='curtain'?height*.86:Math.min(3.36,height*.63));
    if(rise<.48)continue;
    for(let k=0;k<floors;k++){
      if((aboveDoor&&k*height+sill<5.95)||(form==='podium'&&(k===1||k===2)))continue;
      const bottom=y+k*height+sill;
      if(front||e.facing>.52)glazing(b,g,x,bottom,opening,rise,.292,wide?1.48:1.34,trim);
      else panel(g,x,bottom,.26,opening,rise,0xffffff);
      if(overhang)b.box(x,bottom+rise+.09,.56,opening+.18,.18,1.46,base,true);
    }
  }
  const door=hasEntry?entrance(b,g,doorX,y,h,{...s,width}):null;
  if(front)streetTrim(b,g,e,y,h,site,door);
  return door;
}

function landscaping(b,e,door,site,ground){
  const {x,z,angle,w}=e;
  const c=Math.cos(angle),s=Math.sin(angle);
  const level=(u,v)=>ground(x+c*u-s*v,z+s*u+c*v);
  const at=(u,v,h)=>[u,level(u,v)+h,v];
  const strip=(l,r,v,d,h,color)=>b.quad(at(l,v,h),at(l,d,h),at(r,d,h),at(r,v,h),color);
  const walk=door?.x??0;
  // Match the planting to the photographed frontage. Keep the driveway
  // open at the door, including where it turns onto the adjoining wall.
  const {form}=site.front;
  const apron=(l,r,a,end,color)=>{
    for(let x=l;x<r;x+=4)for(let v=a;v<end;v+=3)
      strip(x,Math.min(x+4,r),v,Math.min(v+3,end),.055,color);
  };
  const tree=(u,v,h)=>shadeTree(b,u,level(u,v),v,h);
  const bed=(l,r,v,raised=false)=>{
    const t=raised?.74:.09;
    if(raised)b.box((l+r)/2,level((l+r)/2,v)-.26,v,r-l,1,1.54,site.front.base);
    for(let x=l+.55;x<r;x+=1.34)shrub(b,x,level(x,v)+t,v+.15*Math.cos(x),.57+.19*Math.sin(x),Math.sin(2*x)>0?0x607440:0x728647);
  };
  if(['salmon','portal','fin','trellis','paired','colonnade','crown'].includes(form)){
    apron(-w*.5,w*.5,2,form==='salmon'?13:7,0x819253);
  }
  if(form==='beds'||form==='tempe'){
    for(const side of [-1,1]){
      const a=walk+side*4.61,c=side*(w*.5-1.31);
      if(Math.abs(a-c)>2)bed(Math.min(a,c),Math.max(a,c),5,true);
    }
  }
  if(form==='paired'){
    tree(-w*.43,5.2,6.3);
    tree(w*.21,4.82,5.7);
    return;
  }
  if(form==='solarCourt'){
    apron(-w*.5-4,w*.5+12,1,13,0xc3a082);
    bed(-8,7,3.9);
    tree(-8.3,7.6,5.8);
    tree(18.4,4.3,5.6);
    return;
  }
  if(form==='galleries'){
    apron(-w*.5,w*.5,2,12,0x788950);
    for(const u of [-20,-5,16.6])tree(u,7.8,u===-5?5.4:7.2);
    for(const u of [-22,5])bed(u,u+14,4.35);
    return;
  }
  if(form==='aggregate'){
    apron(-w*.5,w*.5,2,10,0xaa947c);
    for(const u of [-17,-9,-1,6])bed(u,u+6,4.31,true);
    tree(-14,6,8.1);
    tree(7.1,6,6.15);
    return;
  }
  if(form==='wrap'&&e.index===0){
    apron(-w/2,w/2+3,.1,12.8,0xb39c80);
    for(let k=0;k<32;k++){
      const u=(k%8-4)*4.1+Math.sin(5*k),v=2.1+2.77*Math.floor(k/8)+Math.sin(k);
      const t=level(u,v)+.07;
      if(k%3===0)shrub(b,u,t,v,.56,0x687849);
      else for(let j=0;j<14;j++){
        const a=j*2.4,l=.41+.25*Math.sin(j*1.7);
        const tip=[u+l*Math.cos(a),t+.49+.27*Math.sin(k+j),v+l*Math.sin(a)];
        b.quad([u-.083,t,v],[u+.083,t,v+.12],tip,tip,j%2?0x78804c:0x536b3f);
      }
    }
    tree(-7,7,3.61);
    tree(14,6.2,3.23);
    return;
  }
  if(form==='lecota'||form==='reveals'){
    const hip=form==='lecota';
    apron(-w*.5,w*.5,3,hip?24:14,0x626264);
    strip(-w/2,w/2,4.86,5.09,.16,hip?0xbb5c4f:0xb7afa2);
    for(let u=-w*.5+.8;u<w*.5-2;u+=6.2)if(Math.abs(u-walk)>3)bed(u-1,u+2,3.42);
    tree(-w*(hip?.24:.37),4.63,hip?6.8:6.28);
    tree(w*(hip?.175:.245),4.22,hip?6.3:5.32);
    return;
  }
  // Break paving at the terrain samples instead of using a horizontal slab.
  for(let i=-w/2;i<w/2;i+=3){
    const r=Math.min(i+3,w/2);
    strip(i,r,.1,3,.09,0xcfc3af);
    strip(i,r,2.92,3.04,.125,0xe7dfd2);
    strip(i,Math.min(i+.029,r),.2,2.97,.109,0xbeb09d);
  }
  if(form==='wrap'&&e.index===3){
    strip(-w/2-3,w/2,3.1,3.36,.18,0xc94034);
    return;
  }
  const court=['court','portal','portico','fin','lobby'].includes(site.front.form);
  if(Number.isFinite(door?.x)){
    const length=court?11:5.9;
    const a=court?Math.max(5,w*.45):1.75;
    for(let v=3;v<length;v+=1.5){
      const end=Math.min(v+1.5,length);
      strip(walk-a,walk+a,v,end,.135,0xd7cdbc);
      strip(walk-a,walk+a,v,v+.04,.152,0x9b978e);
    }
  }
  if(site.front.form==='atrium'||site.front.form==='lobby'){
    for(const side of [-1,1]){
      const u=walk+side*6.37,v=9.81,y=level(u,v);
      b.box(u,y-.12,v,7.83,.55,2.42,0xaf9d82);
      for(let j=-4;j<=4;j++)shrub(b,u+.79*j,y+.41,v,.61,0x5a6e35);
      if(side===-1&&site.front.form==='atrium'){
        b.box(u,y,13,.91,.65,.91,0xada697);
        for(let j=0;j<5;j++){
          b.rod([u,y+.65+j*.72,13],[u,y+.98+j*.72,13],.36,aluminium,8);
          b.rod([u,y+.98+j*.72,13],[u,y+1.37+j*.72,13],.2,0x938d86,8);
        }
      }
    }
  }
  if(form==='portal'){
    for(const u of [-10,-6,6,10])palm(b,u,level(u,6.7),6.7,14.46+Math.cos(u));
    return;
  }
  if(site.front.trees==='none')return;
  for(const side of [-1,1]){
    for(let i=0;i<4;i++){
      const compact=i===0&&site.front.width+8.4>w;
      const u=walk+side*(site.front.width*.5+(compact?.91:3)+i*10);
      const short=compact&&(court||site.front.trees==='palm');
      if(!short&&Math.abs(u)>w*.5-1.2)break;
      const v=site.front.form==='court'?8.64:site.front.form==='terrace'?6.23:court?5.65:3.65;
      const y=level(u,v),size=compact?1.94:5.1;
      b.box(u,y-.23,v,size,.45,1.92,0xbeb7ac);
      b.lid(u,y+.24,v,size-.17,1.76,0xa9815f);
      if(!compact)for(let j=-2;j<=2;j++){
        const q=u+j*.89;
        if(j===0)continue;
        shrub(b,q,y+.18,v+.19*Math.cos(j),.39+Math.abs(j)*.08,j===1?0x758043:0x647545);
      }
      if(site.front.trees==='palm')palm(b,u,y+.21,v,Math.min(13,site.height*(form==='navy'?1.07:court?.86:.5)+2)+1.25*Math.sin(u));
      else if(site.front.trees==='shade'){
        shadeTree(b,u,y,v,compact?3.65:4.4+.69*Math.sin(u));
      }else{
        const h=1.57+.24*Math.cos(u);
        b.rod([u,y,v],[u,y+h,v],.134,0x416449,7);
        for(const k of [-1,1]){
          b.rod([u,y+.51,v],[u+k*.31,y+.7,v],.093,0x537455,5);
          b.rod([u+k*.31,y+.7,v],[u+k*.31,y+h*(k<0?.84:.68),v],.094,0x537455,5);
        }
      }
    }
  }
}

export function shadeTree(b,u,y,v,h){
  const p=[u+.18,y+h*.56,v-.09];
  b.rod([u,y-.15,v],p,.029*h,0x70543b,7);
  for(let k=0;k<13;k++){
    const a=k*2.4+u,d=h*(.33-.018*k);
    const x=u+Math.cos(a)*d,z=v+Math.sin(a)*d;
    const t=y+h*(.44+.029*k+.04*Math.sin(k+u));
    b.rod([u,y+h*.33,v],[x,t+.38,z],.012*h,0x705741,5);
    shrub(b,x,t,z,h*(.19+.036*Math.sin(k*3.6)),[0x4c6132,0x657844,0x697e4a,0x839751][k%4]);
  }
}

export function shrub(b,x,y,z,r,color){
  const edge=(i,h,d)=>[x+Math.cos(i*Math.PI/3)*r*d,y+r*h,z+Math.sin(i*Math.PI/3)*r*d];
  for(let k=0;k<6;k++){
    b.quad(edge(k,0,.6),edge(k+1,0,.6),edge(k+1,.66,1),edge(k,.66,1),color);
    b.quad(edge(k,.66,1),edge(k+1,.66,1),edge(k+1,1.36,.13),edge(k,1.36,.13),color);
  }
}

export function palm(b,x,y,z,h){
  const u=x+.47*Math.sin(x);
  b.rod([x,y,z],[u,y+h,z],.185,0x8b674e,7);
  b.rod([u,y+h-.8,z],[u,y+h+.24,z],.35,0x695139,7);
  for(let k=0;k<18;k++){
    const a=k*2.4+u,c=Math.cos(a),s=Math.sin(a),l=2.37+.64*Math.cos(a*.8);
    const point=(t,v)=>[u+t*l*c-v*s,y+h+2.12*t-(1.46+.57*(k%5))*t*t-Math.abs(v)*.75,z+t*l*s+v*c];
    const color=[0x657f3d,0x4b6933,0x819142,0x385128][k%4];
    for(let j=0;j<6;j++)for(const side of [-1,1]){
      const t=j/6,w=side*.42*Math.sin((t+.08)*Math.PI);
      b.quad(point(t,0),point(t+.06,w),point(t+.18,w*.77),point(t+1/6,0),color);
    }
  }
}

// Only addresses whose reference photo shows lettering get a sign.
// The texture contains type only, never a crop from a reference photo.
function lettering(text,edge,door){
  if(!text||typeof document==='undefined')return;
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=96;
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  ctx.font='bold 68px Arial, sans-serif';
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.lineWidth=4;ctx.strokeStyle=door.dark?'#e3e3de':'#23323e';ctx.strokeText(text,256,49,480);
  ctx.fillStyle=door.color??(door.dark?'#172637':'#fcfbf2');ctx.fillText(text,256,49,480);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  const ink=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false});
  const {angle:a,x,z}=edge,c=Math.cos(a),s=Math.sin(a);
  const w=door.width??Math.min(clamp(text.length*.67,3.45,7.35),edge.w*.79);
  const sign=new T.Mesh(new T.PlaneGeometry(w,Math.min(1.8,w*96/512)),ink);
  sign.position.set(x+c*door.x-s*door.z,door.y+.08,z+s*door.x+c*door.z);
  sign.rotation.y=-a;
  return sign;
}

export function frontage(b,site,ground,wall){
  const glass=batch();
  const signs=[];
  let base;
  function mountSign(text,edge,placement){
    const sign=lettering(text,edge,placement);
    if(sign)signs.push(sign);
  }
  function draw(ring,y,top,hero){
    const area=ring.slice(1).reduce((sum,[x,z],i)=>sum+ring[i][0]*z-x*ring[i][1],0);
    base??=y;
    for(let i=0;i<ring.length-1;i++){
      const [u,v]=ring[i],[U,V]=ring[i+1],w=Math.hypot(U-u,V-v);
      if(w<.09)continue;
      const angle=Math.atan2(V-v,U-u)+(area>0?Math.PI:0);
      const x=(u+U)/2,z=(v+V)/2;
      b.frame(x,z,angle);
      glass.frame(x,z,angle);
      const e={index:i,x,z,w,angle,facing:Math.cos(angle+site.heading)};
      if(wall){
        wall({b,g:glass,e,y,h:top-y,site,ground,label:(text,mount)=>mountSign(text,e,mount)});
        continue;
      }
      const door=elevation(b,glass,e,y,top-y,site,hero);
      if(hero&&site.front.form==='wrap'&&i===3)landscaping(b,e,door,site,ground);
      if(hero&&i===site.front.edge){
        landscaping(b,e,door,site,ground);
        const dark=!door||site.front.entry==='arch'||['gable','brow'].includes(site.front.form);
        const mount=door?.label??(door||{x:0,y:y+(top-y)*.69,z:.41});
        // Label coordinates are fractions of wall width and height,
        // followed by the width in metres, ink colour and standoff.
        function label(text,[u,v,width,color,d=.73]){
          mountSign(text,e,{x:w*u,y:y+v*(top-y),width,z:d,color,dark:true});
        }
        if(site.front.label)label(site.front.sign,site.front.label);
        else if(!['pecos','alameda'].includes(site.front.form))mountSign(site.front.sign,e,{dark,...mount});
        if(site.front.plaque){
          const [text,...position]=site.front.plaque;
          label(text,position);
        }
      }
    }
  }
  function finish(mesh){
    if(site.front.form==='alameda'){
      const edge={angle:0,x:124.5,z:143,w:11};
      mountSign(site.front.sign,edge,{x:.4,y:ground(124,143)+11.54,z:.46,width:7.45,dark:true,color:'#384c72'});
    }
    if(site.front.form==='pecos'){
      const edge={angle:0,x:-35,z:86,w:9};
      mountSign(site.front.sign,edge,{x:0,y:ground(edge.x,edge.z)+1.22,z:.41,width:5.1,dark:true});
    }
    const panes=windows(glass,site.glass,base||0);
    if(panes.geometry.index.count)mesh.add(panes);
    else panes.geometry.dispose();
    for(const sign of signs)mesh.add(sign);
    return ()=>{
      panes.material.dispose();
      for(const sign of signs){sign.material.map.dispose();sign.material.dispose();}
    };
  }
  return {draw,finish};
}
