import * as T from './vendor/three.module.js';
import {project, unproject, CASA_SHIFT} from './city-model.mjs?v=islands-5';

const thickness = .68;
const bevelDrop = .082;
const span = 128;
const sea = '#adc9c7';

function mesh(positions, indices, colors, material, uv) {
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  if (uv) geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const object = new T.Mesh(geometry, material);
  object.receiveShadow = true;
  return object;
}

export function buildIslands(data, dem, heightAt, ground) {
  const terrain = new T.Group();
  terrain.name = 'municipal-terrain';
  const wall = new T.MeshStandardMaterial({side:T.DoubleSide, vertexColors:true, roughness:1});
  const upper = new T.Color('#ad906a'), lower = new T.Color('#72634d');
  const {xmin,xmax,ymin,ymax} = dem.extent;
  const [left,north] = project([xmin,ymax]), [right,south] = project([xmax,ymin]);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 4096;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(32,0,0,32,2048,2048);

  for (const {name, points, indices, edges, rings, bevel} of data) {
    const offset=name==='Casa Grande' ? -CASA_SHIFT : 0;
    ctx.save();
    ctx.translate(0,offset);
    ctx.fillStyle=offset ? '#00ff00' : '#ff0000';
    const path = new Path2D();
    for (const ring of rings) {
      path.moveTo(...ring[0]);
      for (const point of ring.slice(1)) path.lineTo(...point);
      path.closePath();
    }
    ctx.fill(path,'evenodd');
    ctx.restore();
    const boundaryVertices = bevel ? null : new Set(edges);
    const positions = [], uv = [], colors = [];
    for (let i=0; i<points.length; i+=2) {
      const x=points[i], z=points[i+1];
      const y=heightAt(unproject([x,z]));
      const rim=bevel?.[i/2] ?? Number(boundaryVertices?.has(i/2));
      positions.push(x,y-rim*bevelDrop,z);
      uv.push((x-left)/(right-left),(z-north)/(south-north));
      const color=new T.Color('#d2c19e').lerp(new T.Color('#967c59'),T.MathUtils.clamp(y*.9,0,.8));
      // Emphasise real DEM slopes without changing the elevation of streets.
      const slope=heightAt(unproject([x+.15,z-.15]))-heightAt(unproject([x-.15,z+.15]));
      color.multiplyScalar(T.MathUtils.clamp(1+slope*2.8,.52,1.28));
      color.multiplyScalar(1+rim*.10);
      colors.push(...color.toArray());
    }
    // The Phoenix land-cover raster ends north of Casa Grande.
    const material=name==='Casa Grande' ? ground.clone() : ground;
    if (material!==ground) {
      material.map=null;
      material.color.set('#e6e1d2');
    }
    const top=mesh(positions,indices,colors,material,uv);
    top.name=name;
    top.position.z=offset;
    const sides=[], faces=[], tones=[];
    // Share only wall vertices so the rounded perimeter shades continuously.
    const sideIndex=new Map();
    for (const id of new Set(edges)) {
      sideIndex.set(id,sides.length/3);
      const [x,y,z]=positions.slice(id*3,id*3+3);
      sides.push(x,y,z,x,-thickness,z);
      tones.push(...upper.toArray(),...lower.toArray());
    }
    for (let i=0; i<edges.length; i+=2) {
      const a=sideIndex.get(edges[i]), b=sideIndex.get(edges[i+1]);
      faces.push(a,a+1,b,b,a+1,b+1);
    }
    const sidesMesh=mesh(sides,faces,tones,wall);
    sidesMesh.castShadow=true;
    top.add(sidesMesh);
    terrain.add(top);
  }

  // One world-space mask clips static features, streamed tiles and instanced traffic.
  const mask=new T.CanvasTexture(canvas);
  mask.flipY=false;
  mask.generateMipmaps=false;
  mask.minFilter=T.LinearFilter;
  const clipped=new WeakSet();
  function clip(group, channel='r') {
    group.traverse(({material})=>{
      if (!material || clipped.has(material)) return;
      clipped.add(material);
      const compile=material.onBeforeCompile.bind(material);
      const key=material.customProgramCacheKey();
      material.customProgramCacheKey=()=>key+'-city-mask-'+channel;
      material.onBeforeCompile=(shader,renderer)=>{
        compile(shader,renderer);
        shader.uniforms.cityMask={value:mask};
        shader.vertexShader='varying vec2 cityUV;\n'+shader.vertexShader.replace('#include <project_vertex>',`
          #include <project_vertex>
          vec4 pCity=vec4(transformed,1.);
          #ifdef USE_INSTANCING
            pCity=instanceMatrix*pCity;
          #endif
          cityUV=(modelMatrix*pCity).xz/128.0+vec2(.5,.5);`);
        shader.fragmentShader='varying vec2 cityUV; uniform sampler2D cityMask;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
          #include <clipping_planes_fragment>
          if(texture2D(cityMask,cityUV).${channel}<.98) discard;`);
      };
    });
  }
  const backdrop=document.createElement('canvas');
  backdrop.width=backdrop.height=2048;
  const paint=backdrop.getContext('2d');
  paint.fillStyle=sea;
  paint.fillRect(0,0,2048,2048);
  // Bake short-range ambient occlusion and a wider soft cast shadow at the base.
  for (const [blur,x,y,opacity] of [[12,6,-5,.22],[3,0,0,.34]]) {
    paint.filter='blur('+blur+'px) brightness(0)';
    paint.globalAlpha=opacity;
    paint.drawImage(canvas,x,y,2048,2048);
  }
  const map=new T.CanvasTexture(backdrop);
  map.colorSpace=T.SRGBColorSpace;
  const plane=new T.Mesh(new T.PlaneGeometry(span*6,span*6),new T.MeshBasicMaterial({map,toneMapped:false}));
  map.repeat.set(6,6);
  map.offset.set(-2.5,-2.5);

  plane.rotation.x=-Math.PI/2;
  plane.position.y=-thickness+.0001;
  terrain.add(plane);
  return {terrain,clip,mask};
}
