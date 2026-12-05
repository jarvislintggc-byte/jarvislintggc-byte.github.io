import * as T from './vendor/three.module.js';
import {buildRoadNetwork,ROAD_STEP} from './city-road-network.mjs';
import {project} from './city-model.mjs';
const up=new T.Vector3(0,1,0),dummy=new T.Object3D();
const mat=(color,roughness=.85)=>new T.MeshStandardMaterial({color,roughness,metalness:.03});
export function ribbonGeometry(curve,width,y=0,steps=240){
 const vertices=[],indices=[];
 for(let i=0;i<=steps;i++){const p=curve.getPointAt(i/steps),t=curve.getTangentAt(i/steps),n=new T.Vector3(-t.z,0,t.x).normalize().multiplyScalar(width/2);for(const sign of [-1,1])vertices.push(p.x+n.x*sign,p.y+y,p.z+n.z*sign);if(i<steps){const k=i*2;indices.push(k,k+1,k+2,k+1,k+3,k+2);}}
 const n=vertices.length/3;for(let i=0;i<n;i++)vertices.push(vertices[i*3],vertices[i*3+1]-.006,vertices[i*3+2]);for(let i=0;i<steps;i++){const k=i*2;indices.push(k,k+2,k+n,k+2,k+2+n,k+n,k+1,k+1+n,k+3,k+3,k+1+n,k+3+n);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals();return g;
}
export function roundedLoop(x,z,w,h,r=.08){
 const points=[];for(const [cx,cz,start] of [[x+w-r,z+h-r,0],[x-w+r,z+h-r,Math.PI/2],[x-w+r,z-h+r,Math.PI],[x+w-r,z-h+r,Math.PI*1.5]])for(let i=0;i<8;i++){const a=start+i/8*Math.PI/2;points.push(new T.Vector3(cx+Math.cos(a)*r,.04,cz+Math.sin(a)*r));}
 const curve=new T.CatmullRomCurve3(points,true,'centripetal');curve.arcLengthDivisions=2048;curve.updateArcLengths();return curve;
}
export function pathPose(curve,distance,offset=0){const length=curve.getLength(),u=curve.closed?((distance%length)+length)%length/length:Math.max(0,Math.min(1,distance/length)),p=curve.getPointAt(u),t=curve.getTangentAt(u);p.add(new T.Vector3(-t.z,0,t.x).normalize().multiplyScalar(offset));return {position:p,heading:Math.atan2(t.x,t.z)};}
function batch(group,geometry,material,poses){const mesh=new T.InstancedMesh(geometry,material,poses.length);poses.forEach((p,i)=>{dummy.position.copy(p.position);dummy.rotation.set(0,p.heading||0,0);dummy.scale.set(...(p.scale||[1,1,1]));dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);});mesh.receiveShadow=true;group.add(mesh);return mesh;}
function obstacles(city){const boxes=[];city.updateMatrixWorld(true);city.traverse(o=>{if(!o.isMesh)return;o.geometry.computeBoundingBox();if(o.isInstancedMesh){const m=new T.Matrix4();for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);const b=o.geometry.boundingBox.clone().applyMatrix4(m);if(b.max.y>.066&&b.min.y>=0)boxes.push(b);}}else{const b=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);if(b.min.y>=.025&&b.max.y>.066)boxes.push(b);}});return boxes;}
export function buildInfrastructure(city){
 const group=new T.Group();group.name='city-infrastructure';const traffic=new T.Group();group.add(traffic);
 const boxes=obstacles(city),hash=new Map();for(const b of boxes)for(let x=Math.floor(b.min.x);x<=Math.floor(b.max.x);x++)for(let z=Math.floor(b.min.z);z<=Math.floor(b.max.z);z++){const k=x+','+z;if(!hash.has(k))hash.set(k,[]);hash.get(k).push(b);}
 const blocked=(p,padding=.01)=>{for(let x=Math.floor(p.x-padding);x<=Math.floor(p.x+padding);x++)for(let z=Math.floor(p.z-padding);z<=Math.floor(p.z+padding);z++)if((hash.get(x+','+z)||[]).some(b=>p.x>b.min.x-padding&&p.x<b.max.x+padding&&p.z>b.min.z-padding&&p.z<b.max.z+padding))return true;return false;};
 const asphalt=mat('#626d67'),shoulder=mat('#c4bea4'),paint=mat('#eee6cc'),steel=mat('#7c8984',.45),wood=mat('#9c896a'),concrete=mat('#c3baa1');
 const network=buildRoadNetwork(blocked),roads=network.routes;
 const dashes=[],curbs=[],lamps=[],crosswalks=[],surfaces=[],shoulders=[],junctions=[];
 for(const edge of network.edges){const {a,b,width}=edge,length=Math.hypot(b.x-a.x,b.z-a.z),heading=Math.atan2(b.x-a.x,b.z-a.z),position=new T.Vector3((a.x+b.x)/2,.039,(a.z+b.z)/2);
  surfaces.push({position,heading,scale:[width,.008,length+.004]});shoulders.push({position:position.clone().add(new T.Vector3(0,-.003,0)),heading,scale:[width+.010,.008,length+.008]});
  for(let d=.045;d<length-.025;d+=.09){const p=new T.Vector3(a.x+(b.x-a.x)*d/length,.044,a.z+(b.z-a.z)*d/length);dashes.push({position:p,heading,scale:[.0012,.001,.035]});}
  if(width>.03){for(const side of [-1,1]){const p=position.clone().add(new T.Vector3(Math.cos(heading),0,-Math.sin(heading)).multiplyScalar(side*(width/2+.003)));p.y=.045;curbs.push({position:p,heading,scale:[.003,.005,length-.025]});}
   if(a.i%4===0&&a.j%4===0){const p=position.clone().add(new T.Vector3(Math.cos(heading)*.024,.026,-Math.sin(heading)*.024));lamps.push({position:p,heading,scale:[.0025,.05,.0025]});}
  }
 }
 for(const n of network.nodes){if(n.links.length<3)continue;junctions.push({position:new T.Vector3(n.x,.040,n.z),scale:[.06,.008,.06]});if(n.i%5===0&&n.j%5===0)for(let k=-2;k<=2;k++)for(const side of [-1,1])crosswalks.push({position:new T.Vector3(n.x+k*.004,.045,n.z+side*.026),scale:[.002,.001,.018]});}
 const box=new T.BoxGeometry(1,1,1);batch(group,box,shoulder,shoulders);batch(group,box,asphalt,surfaces);batch(group,box,asphalt,junctions);const details=[batch(group,box,paint,dashes),batch(group,box,concrete,curbs),batch(group,box,steel,lamps)];batch(group,box,paint,crosswalks);
 const campus=project([-112.1605611,33.7756382]);
 const rail=network.rail,sleepers=[],tracks=[];
 if(rail){const len=rail.getLength(),steps=Math.ceil(len/.025);const bed=new T.Mesh(ribbonGeometry(rail,.044,.003,steps),wood);group.add(bed);
  for(const trackOffset of [-.011,.011])for(const railOffset of [-.006,.006]){const pts=[];for(let i=0;i<=steps;i++){const p=pathPose(rail,len*i/steps,trackOffset+railOffset).position;p.y+=.012;pts.push(p);}const c=new T.CatmullRomCurve3(pts);group.add(new T.Mesh(new T.TubeGeometry(c,steps,.0011,4,false),steel));}
  for(let d=.01;d<len-.01;d+=.025){const p=pathPose(rail,d);p.position.y+=.007;p.scale=[.042,.005,.007];sleepers.push(p);}batch(group,box,concrete,sleepers);
  for(const direction of [1,-1])tracks.push({curve:rail,distance:direction>0?.4:len-.4,direction,dwell:0});
 }
 // Level crossings share the graph's real road/rail junction positions.
 const railJunctions=new Map();for(const e of network.railEdges)for(const n of [e.a,e.b])railJunctions.set(n.id,n);
 const crossings=[...railJunctions.values()].filter(n=>n.links.length>0),gatePoses=[],signalPoses=[];
 for(const n of crossings)for(const side of [-1,1]){const heading=n.links[0].node.x===n.x?0:Math.PI/2,normal=new T.Vector3(Math.cos(heading),0,-Math.sin(heading)),p=new T.Vector3(n.x,.052,n.z).addScaledVector(normal,side*.032);gatePoses.push({position:p.clone().add(new T.Vector3(0,.012,0)),heading,scale:[.003,.025,.003]});signalPoses.push({position:p.clone().add(new T.Vector3(0,.029,0)),heading,scale:[.007,.005,.003]});}
 batch(group,box,concrete,gatePoses);batch(group,box,mat('#a56f58'),signalPoses);
 const gates=new T.InstancedMesh(box,paint,gatePoses.length);group.add(gates);
 const lampHeads=lamps.map(p=>({position:p.position.clone().add(new T.Vector3(.004,.025,0)),heading:p.heading,scale:[.012,.003,.005]}));details.push(batch(group,box,concrete,lampHeads));
 const waterMaterials=[];
 const parks=[];for(const district of [...new Set(roads.map(r=>r.district))]){const origin=roads.find(r=>r.district===district).center;let found=false;for(let ring=0;ring<25&&!found;ring++)for(const [dx,dz] of [[ring,1],[-ring,-1],[1,ring],[-1,-ring]]){const x=Math.round((origin.x-.08)/ROAD_STEP)*ROAD_STEP+.08+ROAD_STEP/2+dx*ROAD_STEP,z=Math.round((origin.z-.08)/ROAD_STEP)*ROAD_STEP+.08+ROAD_STEP/2+dz*ROAD_STEP;if(blocked({x,z},.065))continue;parks.push({x,z});found=true;break;}}
 const trunks=[],crowns=[];for(const {x,z} of parks){const lawn=new T.Mesh(new T.CylinderGeometry(.055,.055,.005,32),mat('#9fae87'));lawn.position.set(x,.035,z);group.add(lawn);for(let i=0;i<8;i++){const angle=i/8*Math.PI*2,p=new T.Vector3(x+Math.cos(angle)*.04,.04,z+Math.sin(angle)*.04);trunks.push({position:p.clone().add(new T.Vector3(0,.012,0)),scale:[.003,.024,.003]});crowns.push({position:p.clone().add(new T.Vector3(0,.028,0)),scale:[1,1.3,1]});}}batch(group,box,wood,trunks);batch(group,new T.IcosahedronGeometry(.013,1),mat('#849a72'),crowns);
 const parkPools=parks.map(r=>[r.x,r.z,.034,.022]);
 // Preserve the existing Tempe water geography and add only small, clear pools.
 const lake=project([-111.935,33.432]);
 for(const [x,z,rx,rz] of [...parkPools,[lake[0],lake[1],1.15,.075],[campus[0]+1.5,campus[1]+.95,.16,.08]]){
  const edge=new T.Mesh(new T.CylinderGeometry(1,1,.012,64),concrete);edge.position.set(x,.045,z);edge.scale.set(rx+.015,1,rz+.015);group.add(edge);
  const water=mat('#709f9b',.22);water.metalness=.35;water.onBeforeCompile=shader=>{shader.uniforms.cityTime={value:0};water.userData.shader=shader;shader.vertexShader='uniform float cityTime;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.z += sin(position.x*43.0+cityTime)*0.0015+cos(position.z*51.0+cityTime*.7)*0.001;');};water.customProgramCacheKey=()=> 'city-water-v1';waterMaterials.push(water);
  const surface=new T.Mesh(new T.CircleGeometry(1,64),water);surface.rotation.x=-Math.PI/2;surface.position.set(x,.053,z);surface.scale.set(rx,rz,1);group.add(surface);
 }
 // Shared environment gradient gives water a restrained reflection without a
 // downloaded texture or an extra scene render on every animation frame.
 const data=new Uint8Array(16*8*4);for(let i=0;i<128;i++){const t=Math.floor(i/16)/7;data.set([160+t*70,190+t*40,180+t*35,255],i*4);}const env=new T.DataTexture(data,16,8,T.RGBAFormat);env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true;waterMaterials.forEach(m=>{m.envMap=env;m.envMapIntensity=.35;});
 const actors=[];const palette=['#d9d4bd','#798e89','#a67962','#526864','#c2ad7c'];
 roads.forEach((road,ri)=>{for(const direction of [1,-1]){const length=road.curve.getLength(),count=Math.max(3,Math.min(12,Math.floor(length/.5)));for(let i=0;i<count;i++)actors.push({curve:road.curve,distance:i*length/count,direction,lane:direction*road.width*.28,speed:(ri%2?.016:.012)*(1+(i%3)*.08),length:i%4===3?.024:.015,type:i%4,route:ri,wait:0});}});

 // Physical occupancy is shared across routes, including intersections and
 // overlapping district itineraries; it is not a route-local headway rule.
 const cellSize=.08,occupancy=new Map();
 const cell=p=>[Math.floor(p.x/cellSize),Math.floor(p.z/cellSize)];
 const bucketKey=p=>cell(p).join(',');
 function poseBox(a,distance=a.distance){const p=pathPose(a.curve,distance,a.lane);return {...p,heading:p.heading+(a.direction<0?Math.PI:0),halfWidth:(a.type===3?.009:.007)/2+.0005,halfLength:a.length/2+.0015};}
 function overlaps(a,b){const dx=b.position.x-a.position.x,dz=b.position.z-a.position.z;if(Math.hypot(dx,dz)>a.halfLength+b.halfLength+a.halfWidth+b.halfWidth)return false;const af=[Math.sin(a.heading),Math.cos(a.heading)],ar=[af[1],-af[0]],bf=[Math.sin(b.heading),Math.cos(b.heading)],br=[bf[1],-bf[0]];for(const axis of [af,ar,bf,br]){const projection=Math.abs(dx*axis[0]+dz*axis[1]),extent=a.halfLength*Math.abs(af[0]*axis[0]+af[1]*axis[1])+a.halfWidth*Math.abs(ar[0]*axis[0]+ar[1]*axis[1])+b.halfLength*Math.abs(bf[0]*axis[0]+bf[1]*axis[1])+b.halfWidth*Math.abs(br[0]*axis[0]+br[1]*axis[1]);if(projection>=extent)return false;}return true;}
 function nearby(p){const [x,z]=cell(p),result=[];for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)result.push(...(occupancy.get((x+i)+','+(z+j))||[]));return result;}
 function insert(a){const k=bucketKey(a.pose.position);if(!occupancy.has(k))occupancy.set(k,new Set());occupancy.get(k).add(a);}
 const accepted=[];for(const a of actors){for(let attempt=0;attempt<60;attempt++){a.pose=poseBox(a);if(!nearby(a.pose.position).some(b=>overlaps(a.pose,b.pose))){accepted.push(a);insert(a);break;}a.distance=(a.distance+.037)%a.curve.getLength();}}actors.splice(0,actors.length,...accepted);actors.sort((a,b)=>a.route%6-b.route%6||a.route-b.route);
 const junctionMap=new Map(network.nodes.filter(n=>n.links.length>=3).map(n=>[n.id,n]));
 const body=new T.InstancedMesh(box,mat('#ffffff'),actors.length),cab=new T.InstancedMesh(box,mat('#afc5bd',.4),actors.length),wheels=new T.InstancedMesh(box,mat('#38433f'),actors.length*4);traffic.add(body,cab,wheels);for(let i=0;i<actors.length;i++)body.setColorAt(i,new T.Color(palette[i%palette.length]));
 const trainCount=tracks.length*5,trainBody=new T.InstancedMesh(box,mat('#b79c71'),trainCount),trainRoof=new T.InstancedMesh(box,mat('#e4dfc9'),trainCount);traffic.add(trainBody,trainRoof);for(let i=0;i<trainCount;i++)trainBody.setColorAt(i,new T.Color(i%5===0?'#567c76':'#b79c71'));
 for(const mesh of [body,cab,wheels,trainBody,trainRoof,gates]){mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;}
 let time=0,paused=false,hidden=false,low=false;
 function place(mesh,index,p,heading,size,lift){dummy.position.copy(p);dummy.position.y+=lift;dummy.rotation.set(0,heading,0);dummy.scale.set(...size);dummy.updateMatrix();mesh.setMatrixAt(index,dummy.matrix);}
 function update(dt){if(hidden)return false;if(!paused)time+=dt;
  const active=actors.length,visible=low?Math.ceil(actors.length/3):active;body.count=cab.count=visible;wheels.count=visible*4;
  occupancy.clear();for(let i=0;i<active;i++)insert(actors[i]);
  const trainPositions=tracks.flatMap(t=>Array.from({length:5},(_,i)=>pathPose(t.curve,t.distance-i*.065*t.direction,-t.direction*.011).position));
  for(let i=0;i<active;i++){const a=actors[i],length=a.curve.getLength();if(!paused){const distance=(a.distance+Math.min(dt,.05)*a.speed*a.direction+length)%length,candidate=poseBox(a,distance),p=a.pose.position,ix=Math.round((p.x-.08)/ROAD_STEP),iz=Math.round((p.z-.08)/ROAD_STEP),junction=junctionMap.get(ix+','+iz);let stop=false;if(junction){const dx=junction.x-p.x,dz=junction.z-p.z,forward=dx*Math.sin(a.pose.heading)+dz*Math.cos(a.pose.heading),phase=((time+ix*3+iz*7)%12+12)%12,ns=Math.abs(Math.cos(a.pose.heading))>.7,green=ns?phase<5:phase>6&&phase<11;stop=!green&&forward>.026&&forward<.052&&Math.hypot(dx,dz)<.06;}
   if(!stop&&!trainPositions.some(t=>t.distanceTo(candidate.position)<.06)&&!nearby(candidate.position).some(b=>b!==a&&overlaps(candidate,b.pose))){occupancy.get(bucketKey(a.pose.position))?.delete(a);a.distance=distance;a.pose=candidate;insert(a);}}
   const p=a.pose,heading=p.heading,width=a.type===3?.009:.007,height=a.type===1?.010:.007;place(body,i,p.position,heading,[width,height,a.length],height/2+.005);place(cab,i,p.position,heading,[width*.8,height*.55,a.length*.42],height+.006);for(let j=0;j<4;j++){const wheel=p.position.clone().add(new T.Vector3((j%2?1:-1)*width*.5,0,(j<2?1:-1)*a.length*.30).applyAxisAngle(up,heading));place(wheels,i*4+j,wheel,heading,[.002,.004,.004],.004);}}
  crossings.forEach((n,k)=>{const lowered=trainPositions.some(p=>Math.hypot(p.x-n.x,p.z-n.z)<.22),angle=lowered?.03:Math.PI*.44;for(let side=0;side<2;side++){const base=gatePoses[k*2+side],sign=side?-1:1;dummy.position.copy(base.position);dummy.position.y+=.012+Math.sin(angle)*.011;dummy.position.x+=Math.cos(base.heading)*Math.cos(angle)*.011*sign;dummy.position.z-=Math.sin(base.heading)*Math.cos(angle)*.011*sign;dummy.rotation.set(0,base.heading,angle*sign);dummy.scale.set(.022,.0025,.0025);dummy.updateMatrix();gates.setMatrixAt(k*2+side,dummy.matrix);}});gates.instanceMatrix.needsUpdate=true;
  tracks.forEach((a,k)=>{if(!paused&&rail.closed)a.distance+=dt*.024*a.direction;else if(!paused){if(a.dwell>0)a.dwell-=dt;else{a.distance+=dt*.024*a.direction;if(a.distance>rail.getLength()-.35||a.distance<.35){a.distance=Math.max(.35,Math.min(rail.getLength()-.35,a.distance));a.direction*=-1;a.dwell=2;}}}for(let j=0;j<5;j++){const p=pathPose(a.curve,a.distance-j*.065*a.direction,-a.direction*.011),heading=p.heading+(a.direction<0?Math.PI:0);place(trainBody,k*5+j,p.position,heading,[.013,.016,.050],.022);place(trainRoof,k*5+j,p.position,heading,[.012,.004,.045],.034);}});
  for(const mesh of [body,cab,wheels,trainBody,trainRoof])mesh.instanceMatrix.needsUpdate=true;
  waterMaterials.forEach(m=>{if(m.userData.shader)m.userData.shader.uniforms.cityTime.value=time;});return !paused;
 }
 update(0);
 return {group,network,roads,rail,actors,get railFocus(){return rail?pathPose(rail,tracks[0].distance).position:null;},stats:{...network.stats,roadLoops:roads.length,crossings:crossings.length,parks:parks.length,vehicles:actors.length,trains:tracks.length,sleepers:sleepers.length},update,setPaused(v){paused=v;},setHidden(v){hidden=v;traffic.visible=!v;},setLow(v){low=v;details.forEach(m=>m.visible=!v);},get time(){return time;}};
}
