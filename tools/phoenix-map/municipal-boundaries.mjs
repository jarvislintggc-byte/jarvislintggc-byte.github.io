import * as THREE from './vendor/three.module.js';

const shades = {
  Chandler: '#ac8caa',
  Glendale: '#79a884',
  Mesa: '#bf9d61',
  Peoria: '#77a9ac',
  Phoenix: '#bda875',
  Scottsdale: '#899ec4',
  Tempe: '#c18472',
};

function segmentDistance(point, start, end) {
  const dx = end[0] - start[0], dy = end[1] - start[1];
  const length = dx * dx + dy * dy;
  const t = length ? Math.max(0, Math.min(1, ((point[0] - start[0]) * dx + (point[1] - start[1]) * dy) / length)) : 0;
  return Math.hypot(point[0] - start[0] - t * dx, point[1] - start[1] - t * dy);
}

function simplify(points, tolerance) {
  let furthest = 0, maxDistance = tolerance;
  for (let index = 1; index < points.length - 1; index++) {
    const distance = segmentDistance(points[index], points[0], points.at(-1));
    if (distance > maxDistance) {
      furthest = index;
      maxDistance = distance;
    }
  }
  return furthest
    ? simplify(points.slice(0, furthest + 1), tolerance).slice(0, -1).concat(simplify(points.slice(furthest), tolerance))
    : [points[0], points.at(-1)];
}

function addRoundedRing(drawing, coordinates) {
  const ring = simplify(coordinates, 4).slice(0, -1);
  if (ring.length < 3) return;
  const toward = (a, b) => {
    const amount = Math.min(.32, 4 / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1));
    return [a[0] + (b[0] - a[0]) * amount, a[1] + (b[1] - a[1]) * amount];
  };
  drawing.moveTo(...toward(ring[0], ring.at(-1)));
  for (let index = 0; index < ring.length; index++) {
    const point = ring[index];
    drawing.lineTo(...toward(point, ring[(index + ring.length - 1) % ring.length]));
    drawing.quadraticCurveTo(...point, ...toward(point, ring[(index + 1) % ring.length]));
  }
  drawing.closePath();
}

export async function buildMunicipalBoundaries(city, signal) {
  const response = await fetch(new URL('./geodata/city-boundaries.json', import.meta.url), { signal });
  if (!response.ok) throw Error('Municipal boundaries could not be loaded');
  const { places, extent } = await response.json();
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 2048;
  const context = canvas.getContext('2d');
  const project = ([lon, lat]) => [
    (lon - extent.xmin) / (extent.xmax - extent.xmin) * canvas.width,
    (extent.ymax - lat) / (extent.ymax - extent.ymin) * canvas.height,
  ];
  const outlines = new Path2D();
  for (const { name, rings } of places) {
    const drawing = new Path2D();
    for (const ring of rings) addRoundedRing(drawing, ring.map(project));
    context.globalAlpha = .16;
    context.fillStyle = shades[name];
    context.fill(drawing, 'evenodd');
    outlines.addPath(drawing);
  }
  context.globalAlpha = .48;
  context.strokeStyle = '#55796a';
  context.lineJoin = 'round';
  context.lineWidth = 3;
  context.stroke(outlines);
  const texture = new THREE.CanvasTexture(canvas);
  texture.flipY = false;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  const material = new THREE.MeshBasicMaterial({
    map: texture, transparent: true, depthWrite: false, toneMapped: false,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
  });
  const mesh = new THREE.Mesh(city.terrain.geometry.clone(), material);
  mesh.name = 'municipal-boundaries';
  return mesh;
}
