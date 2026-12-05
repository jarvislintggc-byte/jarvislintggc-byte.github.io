import {ORIGIN,CITIES,MOUNTAINS,AIRPORT} from './city-data.mjs';
const KM_LAT=111.195,KM_LON=111.195*Math.cos(ORIGIN[1]*Math.PI/180);
export function project(position){
  if(!Array.isArray(position)||position.length<2)return null;
  const [lon,lat]=position;
  if(typeof lon!=='number'||typeof lat!=='number'||!Number.isFinite(lon)||!Number.isFinite(lat)||Math.abs(lat)>90||Math.abs(lon)>180)return null;
  return [(lon-ORIGIN[0])*KM_LON,(ORIGIN[1]-lat)*KM_LAT];
}
export function unproject([x,z]){return [x/KM_LON+ORIGIN[0],-z/KM_LAT+ORIGIN[1]];}
export function seededRandom(seed=731){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
function inEllipse(x,z,area,extra=0){
  const [cx,cz]=project(area.position),angle=area.angle||0,dx=x-cx,dz=z-cz;
  const a=dx*Math.cos(angle)+dz*Math.sin(angle),b=-dx*Math.sin(angle)+dz*Math.cos(angle);
  return (a/(area.radius[0]+extra))**2+(b/(area.radius[1]+extra))**2<1;
}
export function excludedArea(x,z){
  const [ax,az]=project(AIRPORT.position);
  const inAirport=Math.abs(x-ax)<AIRPORT.radius[0]+.2&&Math.abs(z-az)<AIRPORT.radius[1]+.2;
  return inAirport||MOUNTAINS.some(m=>inEllipse(x,z,m,.15));
}
export function generateBuildings(attempts=22000){
  const random=seededRandom(),sum=CITIES.reduce((s,c)=>s+c.weight,0),rows=[],occupied=new Set();
  for(let i=0;i<attempts;i++){
    let pick=random()*sum;const district=CITIES.find(c=>(pick-=c.weight)<0)||CITIES[0];
    const [cx,cz]=project(district.position);
    const x0=(random()+random()+random()-1.5)*district.spread[0],z0=(random()+random()+random()-1.5)*district.spread[1];
    // Buildings sit inside a schematic urban street grid; geometry is illustrative.
    const spacing=.16,x=Math.round((cx+x0)/spacing)*spacing+(random()-.5)*.025,z=Math.round((cz+z0)/spacing)*spacing+(random()-.5)*.025;
    const lot=`${Math.round(x/spacing)}:${Math.round(z/spacing)}`;
    if(excludedArea(x,z)||occupied.has(lot))continue;
    occupied.add(lot);
    const distance=Math.hypot(x-cx,z-cz);
    const center=Math.exp(-distance*distance/(district.id==='phoenix'?1.6:1));
    const urban=district.id==='phoenix'?1.9:district.id==='tempe'?.9:.55;
    const height=.035+random()*.10+center*urban*(.35+random()*.65);
    rows.push({x,z,width:.055+random()*.07,depth:.055+random()*.07,height,district:district.id,tone:Math.floor(random()*5)});
  }
  return rows;
}
export function clusterMarkers(markers,width,height,selectedId=null){
  const groups=[],solo=[];
  for(const p of markers){
    if(!Number.isFinite(p.x)||!Number.isFinite(p.y)||p.x<18||p.x>width-18||p.y<18||p.y>height-18)continue;
    if(p.id===selectedId){solo.push({x:p.x,y:p.y,ids:[p.id]});continue;}
    let group=groups.find(g=>Math.hypot(g.x/g.ids.length-p.x,g.y/g.ids.length-p.y)<34);
    if(!group){group={x:0,y:0,ids:[]};groups.push(group);}
    group.x+=p.x;group.y+=p.y;group.ids.push(p.id);
  }
  return groups.map(g=>({...g,x:g.x/g.ids.length,y:g.y/g.ids.length})).concat(solo);
}
