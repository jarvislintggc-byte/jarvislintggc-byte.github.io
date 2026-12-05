import * as THREE from './vendor/three.module.js';
import {project,generateBuildings,seededRandom} from './city-model.mjs';
import {CITIES,MOUNTAINS,HIGHWAYS,RIVER,AIRPORT} from './city-data.mjs';

const matrix=new THREE.Object3D();
function material(color,roughness=.9){return new THREE.MeshStandardMaterial({color,roughness,metalness:.05});}
function block(group,position,size,mat){const mesh=new THREE.Mesh(new THREE.BoxGeometry(...size),mat);mesh.position.set(...position);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);return mesh;}
function ribbon(points,width,y,mat){
  const projected=points.map(project),vertices=[],uv=[];
  for(let i=0;i<projected.length;i++){
    const a=projected[Math.max(i-1,0)],b=projected[Math.min(i+1,projected.length-1)];
    const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz)||1;
    const [x,z]=projected[i];vertices.push(x-dz/len*width/2,y,z+dx/len*width/2,x+dz/len*width/2,y,z-dx/len*width/2);uv.push(0,i,1,i);
  }
  const indices=[];for(let i=0;i<projected.length-1;i++){const n=i*2;indices.push(n,n+2,n+1,n+1,n+2,n+3);}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();
  const mesh=new THREE.Mesh(geo,mat);mesh.receiveShadow=true;return mesh;
}
function groundTexture(){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=1024;const ctx=canvas.getContext('2d');
  ctx.fillStyle='#c6b494';ctx.fillRect(0,0,1024,1024);const random=seededRandom(82);
  for(let i=0;i<38000;i++){const v=random();ctx.fillStyle=v>.5?'rgba(255,247,218,.12)':'rgba(73,62,39,.08)';ctx.fillRect(random()*1024,random()*1024,1+random()*4,1+random()*4);}
  const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;return t;
}
function makeMountains(group,mats){
  for(const ridge of MOUNTAINS){
    const [cx,cz]=project(ridge.position),random=seededRandom(400+Math.round((cx+100)*100));
    const n=48,geo=new THREE.PlaneGeometry(ridge.radius[0]*2.4,ridge.radius[1]*2.4,n,n);geo.rotateX(-Math.PI/2);
    const a=geo.attributes.position;
    for(let i=0;i<a.count;i++){
      const x=a.getX(i),z=a.getZ(i),nx=x/ridge.radius[0],nz=z/ridge.radius[1];
      const falloff=Math.max(0,1-(nx*nx+nz*nz));
      const crags=.65+.22*Math.sin(nx*18+nz*7)+.12*Math.cos(nz*25-nx*12)+(random()-.5)*.20;
      a.setY(i,Math.pow(falloff,1.5)*ridge.height*crags);
    }
    const clipped=[];const indices=geo.index.array;
    for(let i=0;i<indices.length;i+=3){const ids=[indices[i],indices[i+1],indices[i+2]];const x=ids.reduce((s,id)=>s+a.getX(id),0)/3/ridge.radius[0],z=ids.reduce((s,id)=>s+a.getZ(id),0)/3/ridge.radius[1];if(x*x+z*z<.98)clipped.push(...ids);}
    geo.setIndex(clipped);geo.computeVertexNormals();const mesh=new THREE.Mesh(geo,mats.mountain);mesh.position.set(cx,.016,cz);mesh.rotation.y=-(ridge.angle||0);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);
    // Contour lines are intentionally schematic, like an architect's terrain model.
    for(let ring=1;ring<=6;ring++){
      const f=ring/7,points=[];for(let k=0;k<=80;k++){const angle=k/80*Math.PI*2;points.push(new THREE.Vector3(Math.cos(angle)*ridge.radius[0]*f,(1-f*f)**1.5*ridge.height*.7+.03,Math.sin(angle)*ridge.radius[1]*f));}
      const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),mats.contour);line.position.copy(mesh.position);line.rotation.y=mesh.rotation.y;group.add(line);
    }
  }
}
function makeBuildings(group,mats){
  const rows=generateBuildings(24000),geo=new THREE.BoxGeometry(1,1,1);geo.translate(0,.5,0);
  const palettes=['#e7dac3','#d6ccb7','#9aada9','#c5b28c','#eadfca'];
  const buildings=new THREE.InstancedMesh(geo,mats.building,rows.length);
  rows.forEach((r,i)=>{matrix.position.set(r.x,.035,r.z);matrix.scale.set(r.width,r.height,r.depth);matrix.rotation.set(0,0,0);matrix.updateMatrix();buildings.setMatrixAt(i,matrix.matrix);buildings.setColorAt(i,new THREE.Color(palettes[r.tone]));});
  buildings.castShadow=true;buildings.receiveShadow=true;buildings.instanceMatrix.needsUpdate=true;group.add(buildings);
  // A hand-composed downtown skyline. Heights and massing are illustrative.
  const random=seededRandom(28),glass=mats.glass,stone=mats.landmark;
  for(let i=0;i<44;i++){
    const x=(random()-.5)*1.7,z=(random()-.5)*2.1,h=.3+random()*1.6;
    block(group,[x,h/2,z],[.10+random()*.09,h,.10+random()*.09],i%3?glass:stone);
    block(group,[x,h+.025,z],[.07,.05,.07],stone);
  }
  return rows.length+44;
}
function makeLandmarks(group,mats){
  // Sky Harbor: illustrative parallel runways and terminals at approximate geography.
  const [ax,az]=project(AIRPORT.position);
  block(group,[ax,.026,az],[6.6,.025,2.05],mats.airport);
  for(const offset of [-.65,.6]){
    block(group,[ax,.045,az+offset],[5.7,.025,.10],mats.runway);
    for(let i=-19;i<=19;i++)block(group,[ax+i*.12,.06,az+offset],[.065,.004,.008],mats.paint);
  }
  for(let i=0;i<3;i++){
    const x=ax-.9+i*.85;block(group,[x,.15,az],[.55,.22,.16],mats.landmark);
    for(let j=-2;j<=2;j++)block(group,[x+j*.1,.12,az+.22],[.035,.16,.40],mats.landmark);
  }
  // A local campus composition; these boxes are not facility floor plans.
  const [tx,tz]=project([-112.1605611,33.7756382]);
  // Keep the campus plinth below street/rail level and the existing fab bases.
  block(group,[tx,.015,tz],[3.6,.02,2.7],mats.campus);
  for(let i=0;i<3;i++){block(group,[tx-1+i*.95,.24,tz],[.75,.42,.90],mats.landmark);block(group,[tx-1+i*.95,.48,tz],[.66,.06,.76],mats.roof);}
  const [ux,uz]=project([-111.934975,33.42166]);
  for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++)if((i+j)%3!==0)block(group,[ux+i*.19,.09+Math.abs(i%2)*.04,uz+j*.19],[.12,.18,.12],mats.campus);
  // Stadium bowls are intentionally simplified landmark symbols.
  for(const position of [[-112.066,33.445],[-112.263,33.528]]){
    const [x,z]=project(position),geo=new THREE.TorusGeometry(.27,.09,8,44);geo.rotateX(Math.PI/2);
    const bowl=new THREE.Mesh(geo,mats.landmark);bowl.position.set(x,.16,z);bowl.scale.set(1.25,1,1);bowl.castShadow=true;group.add(bowl);
    block(group,[x,.05,z],[.32,.04,.24],mats.green);
  }
}
export function buildCity(){
  const group=new THREE.Group();
  const mats={ground:material('#ffffff'),side:material('#7f705b'),mountain:material('#a38e6c'),building:material('#ffffff',.7),
    landmark:material('#eee0c5'),glass:material('#7e9a9b',.3),roof:material('#b1c0bb'),campus:material('#c59461'),airport:material('#b4aa91'),
    runway:material('#657070'),paint:material('#f4e4c3'),green:material('#7f986f'),
    road:new THREE.MeshBasicMaterial({color:'#9a927d'}),highway:new THREE.MeshBasicMaterial({color:'#525c58'}),
    highwayLine:new THREE.MeshBasicMaterial({color:'#d5bc88'}),river:new THREE.MeshBasicMaterial({color:'#b7a47f'}),water:material('#719ca0',.25),
    contour:new THREE.LineBasicMaterial({color:'#f0dfbc',transparent:true,opacity:.15})};
  mats.ground.map=groundTexture();
  const slab=block(group,[7,-.6,-8],[104,1.2,92],mats.side);slab.castShadow=false;
  // The separate ground mesh is the only top surface. Keeping the box's top
  // underneath it causes depth fighting when viewing the desert from afar.
  const top=slab.geometry.groups.find(g=>g.materialIndex===2),slabIndices=Array.from(slab.geometry.index.array);
  slabIndices.splice(top.start,top.count);slab.geometry.setIndex(slabIndices);
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(104,92),mats.ground);ground.rotation.x=-Math.PI/2;ground.position.set(7,.005,-8);ground.receiveShadow=true;group.add(ground);
  // The citywide 3D street graph is rendered by infrastructure.mjs.
  group.add(ribbon(RIVER,.52,.024,mats.river));
  group.add(ribbon([[-111.968,33.432],[-111.935,33.432],[-111.913,33.43]],.16,.03,mats.water));
  for(const road of HIGHWAYS){group.add(ribbon(road.points,.16,.033,mats.highway));group.add(ribbon(road.points,.012,.036,mats.highwayLine));}
  const count=makeBuildings(group,mats);makeLandmarks(group,mats);makeMountains(group,mats);
  // Low relief park patches and tree groves suggest urban green space.
  const random=seededRandom(92),treeGeo=new THREE.IcosahedronGeometry(.045,0),trees=new THREE.InstancedMesh(treeGeo,mats.green,1800);
  for(let i=0;i<1800;i++){const c=CITIES[i%CITIES.length],[cx,cz]=project(c.position);matrix.position.set(cx+(random()-.5)*5,.075,cz+(random()-.5)*5);matrix.scale.set(.8,1.8,.8);matrix.updateMatrix();trees.setMatrixAt(i,matrix.matrix);}
  trees.castShadow=true;group.add(trees);
  return {group,buildingCount:count};
}
