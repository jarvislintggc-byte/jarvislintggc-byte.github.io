"""Rebuild with Python, shapely >= 2.1, numpy, pyshp and Node from this directory."""

import shapefile, io, zipfile, urllib.request, json, subprocess
from shapely.geometry import shape, Point

url = json.load(open("geodata/city-boundaries.json"))["source"]
z = zipfile.ZipFile(io.BytesIO(urllib.request.urlopen(url, timeout=30).read()))
reader = shapefile.Reader(
    **{
        ext: io.BytesIO(z.read(next(n for n in z.namelist() if n.endswith("." + ext))))
        for ext in ["shp", "shx", "dbf"]
    }
)
js = """import {normalizeSeed,applyExpansion} from './model.mjs';import {taiwanExpansion} from './taiwan-expansion.mjs';import fs from 'node:fs';console.log(JSON.stringify(applyExpansion(normalizeSeed(JSON.parse(fs.readFileSync('data.json')).seed),taiwanExpansion).filter(r=>r.position).map(r=>[r.id,r.position])))"""
records = json.loads(subprocess.check_output(["node", "--input-type=module", "-e", js]))
places = {
    r.record.NAME: shape(r.shape.__geo_interface__) for r in reader.iterShapeRecords()
}
from pathlib import Path
import gzip, math, numpy as np, shapely as s
from shapely.affinity import affine_transform
from shapely.geometry import Polygon
from collections import Counter

# Kilometres in city-model.mjs coordinates. Rebuild after changing either width.
GAP = 0.46
BEVEL = 0.105
scale = 111.195 * math.cos(math.radians(33.4484))


def project(g):
    return affine_transform(
        g, [scale, 0, 0, -111.195, 112.074 * scale, 33.4484 * 111.195]
    )


dem = json.load(open("geodata/terrain.json"))
e = dem["extent"]
w, h = dem["width"], dem["height"]
x, z = project(s.box(e["xmin"], e["ymin"], e["xmax"], e["ymax"])).bounds[:2]
dx = (e["xmax"] - e["xmin"]) * scale / w
dz = (e["ymax"] - e["ymin"]) * 111.195 / h
xx, zz = np.meshgrid(
    x + (np.arange(w - 1) + 0.5) * dx, z + (np.arange(h + 175) + 0.5) * dz
)
nw = np.stack([xx.ravel(), zz.ravel()], axis=1)
sw = nw + [0, dz]
ne = nw + [dx, 0]
grid = s.polygons(
    np.concatenate(
        [np.stack([nw, sw, ne], 1), np.stack([ne, sw, sw + [dx, 0]], 1)]
    ).round(9)
)
tree = s.STRtree(grid)
extent = s.box(x + dx / 2, z + dz / 2, x + (w - 0.5) * dx, z + (h - 0.5) * dz)
south_extent = project(s.box(-111.94, 32.75, -111.59, 33.02))
pins = [project(Point(p)) for _, p in records]
names = {p["name"] for p in json.load(open("geodata/city-boundaries.json"))["places"]}
names.update(
    n for n, g in places.items() if any(g.contains(Point(p)) for _, p in records)
)


def cut(poly):
    cells = grid[tree.query(poly, predicate="intersects")]
    inside = s.contains(poly, cells)
    fragments = s.intersection(cells[~inside], poly)
    triangles = s.get_parts(s.constrained_delaunay_triangles(fragments))
    return np.concatenate([cells[inside], triangles])


def parts(geo):
    return [p for p in s.get_parts(geo) if p.geom_type == "Polygon" and p.area > 0]


# Work in projected kilometres. Smooth before triangulation so the DEM, walls
# and urban feature mask follow the same generalised coastline.
bounds = {n: south_extent if n == "Casa Grande" else extent for n in names}
originals = {name: project(places[name]).intersection(bounds[name]) for name in names}
owned = {
    name: [pin for pin in pins if area.contains(pin)]
    for name, area in originals.items()
}


def clean(area, protected):
    pieces = []
    for part in parts(area):
        if part.area < 1.2 and not any(part.contains(pin) for pin in protected):
            continue
        holes = [r for r in part.interiors if Polygon(r).area > 3.0]
        pieces.append(Polygon(part.exterior, holes))
    return s.union_all(pieces)


def smooth(area, protected):
    area = clean(area, protected).simplify(0.155)
    # Close narrow recesses, then open thin tendrils and round the corners.
    area = area.buffer(0.56).buffer(-0.56).simplify(0.085)
    area = area.buffer(-0.42).buffer(0.42).simplify(0.045)
    return clean(area, protected)


islands = []
used = Polygon()
reservations = {
    n: s.union_all([p.buffer(0.30) for p in points]) for n, points in owned.items()
}
for name in sorted(names):
    original = originals[name]
    neighbors = s.union_all([g for n, g in originals.items() if n != name])
    reserved = s.union_all([g for n, g in reservations.items() if n != name])
    area = smooth(original, owned[name])
    # Keep small islands with POIs and reserve space for adjacent cities.
    area = area.difference(neighbors.buffer(0.04)).buffer(-GAP / 2)
    area = area.difference(reserved.buffer(0.17)).union(reservations[name])
    area = (
        area.difference(used.buffer(GAP * 0.82))
        .union(reservations[name])
        .intersection(bounds[name])
    )
    area = area.buffer(0.28, quad_segs=5).buffer(-0.28, quad_segs=5)
    area = area.buffer(-0.175, quad_segs=5).buffer(0.175, quad_segs=5)
    footprint = (
        clean(area.simplify(0.018), owned[name])
        .union(reservations[name])
        .difference(used.buffer(0.18))
        .difference(reserved.buffer(0.18))
    )
    print(name, len(parts(footprint)), round(footprint.area / original.area, 2))
    assert footprint.is_valid and footprint.intersection(used).area < 1e-8
    for pin in pins:
        if original.contains(pin):
            assert (
                footprint.contains(pin) and footprint.boundary.distance(pin) > BEVEL
            ), name
    used = used.union(footprint)
    inner = footprint.buffer(-BEVEL, quad_segs=3)
    surface = cut(inner)
    rim = cut(footprint.difference(inner))
    faces = np.concatenate([surface, rim])
    assert abs(s.area(faces).sum() - footprint.area) < 1e-5
    coords = s.get_coordinates(faces).reshape(-1, 4, 2)[:, :3].reshape(-1, 2)
    points, ids = np.unique(coords.round(8), axis=0, return_inverse=True)
    ids = ids.reshape(-1, 3)
    a, b, c = points[ids].transpose(1, 0, 2)
    cross = (b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (b[:, 1] - a[:, 1]) * (
        c[:, 0] - a[:, 0]
    )
    ids[cross > 0] = ids[cross > 0, ::-1]
    ids = ids[cross != 0]
    edges = Counter(
        tuple(sorted((i, j)))
        for tri in ids.tolist()
        for i, j in zip(tri, tri[1:] + tri[:1])
    )
    assert max(edges.values()) <= 2
    # Preserve each top triangle's winding so side normals agree at shared corners.
    boundary = [
        (i, j)
        for tri in ids.tolist()
        for i, j in zip(tri, tri[1:] + tri[:1])
        if edges[min(i, j), max(i, j)] == 1
    ]
    rim_indices = np.unique(ids[len(surface) :])
    distances = s.distance(s.points(points[rim_indices]), footprint.boundary)
    weights = np.zeros(len(points))
    weights[rim_indices] = 1 - np.sqrt(1 - np.clip(1 - distances / BEVEL, 0, 1) ** 2)
    weights[np.unique(boundary)] = 1
    bad = [
        (i, j)
        for i, j in boundary
        if footprint.boundary.distance(Point(points[i])) > 0.00001
        or footprint.boundary.distance(Point(points[j])) > 0.00001
    ]
    assert not bad, (name, bad[:4])
    rings = [list(r.coords) for p in parts(inner) for r in [p.exterior, *p.interiors]]
    islands.append(
        dict(
            name=name,
            points=points.ravel().tolist(),
            indices=ids.ravel().tolist(),
            edges=np.ravel(boundary).tolist(),
            bevel=weights.round(4).tolist(),
            rings=rings,
        )
    )
    print(name, len(ids), flush=True)
assert all(used.contains(pin) and used.boundary.distance(pin) > BEVEL for pin in pins)
print(
    "Verified",
    len(pins),
    "pins, minimum clearance",
    min(used.boundary.distance(p) for p in pins),
)
Path("geodata/islands.json.gz").write_bytes(
    gzip.compress(json.dumps(islands, separators=(",", ":")).encode(), mtime=0)
)
