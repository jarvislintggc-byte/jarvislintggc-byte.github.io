import * as THREE from './vendor/three.module.js';

export const DESERT_HAZE='#ead9ba';

export function buildDesert(){
  const group=new THREE.Group();group.name='surrounding-desert';
  const sand=new THREE.MeshStandardMaterial({color:'#cfad7e',roughness:1,metalness:0});
  const horizon=new THREE.Mesh(new THREE.PlaneGeometry(1500,1500),sand);
  horizon.rotation.x=-Math.PI/2;horizon.position.y=-1.3;horizon.receiveShadow=true;group.add(horizon);

  // Authored scenery around the city model, not surveyed terrain. Fade dune
  // height at the model's rectangular footprint so no sand covers its streets.
  const geometry=new THREE.PlaneGeometry(600,560,180,168);geometry.rotateX(-Math.PI/2);
  const positions=geometry.attributes.position,colors=[];
  const pale=new THREE.Color('#dfc49a'),ochre=new THREE.Color('#ba9363'),color=new THREE.Color();
  for(let i=0;i<positions.count;i++){
    const x=positions.getX(i),z=positions.getZ(i);
    const distance=Math.hypot(Math.max(Math.abs(x-7)-52,0),Math.max(Math.abs(z+8)-46,0));
    const fade=THREE.MathUtils.smoothstep(distance,0,16);
    const wave=.5+.5*Math.sin(x*.085+z*.045+Math.sin(z*.026)*1.5);
    const height=fade*(.12+Math.pow(wave,3)*(2.8+1.4*Math.sin(z*.037)**2));
    positions.setY(i,-1.24+height);
    color.copy(ochre).lerp(pale,.4+wave*.45);colors.push(color.r,color.g,color.b);
  }
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geometry.computeVertexNormals();
  const dunes=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0}));
  dunes.name='sand-dunes';dunes.receiveShadow=true;group.add(dunes);
  return group;
}
