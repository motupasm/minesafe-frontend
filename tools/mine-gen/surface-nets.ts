/**
 * Surface nets: put one vertex in every grid cell the surface passes through (at the average
 * of where it crosses the cell edges), then join neighbouring cells with quads.
 */
export type Grid = { nx: number; ny: number; nz: number; cell: number; origin: number[] };

export function surfaceNets(values: Float32Array, { nx, ny, nz, cell, origin }: Grid) {
  const at = (x: number, y: number, z: number) => x + nx * (y + ny * z);
  const vertexOf = new Int32Array(values.length).fill(-1);
  const positions: number[] = [];
  const indices: number[] = [];
  const corner = new Float32Array(8);

  for (let z = 0; z < nz - 1; z++)
    for (let y = 0; y < ny - 1; y++)
      for (let x = 0; x < nx - 1; x++) {
        let mask = 0;
        for (let c = 0; c < 8; c++) {
          corner[c] = values[at(x + (c & 1), y + ((c >> 1) & 1), z + (c >> 2))];
          if (corner[c] < 0) mask |= 1 << c;
        }
        if (mask === 0 || mask === 255) continue;
        let sx = 0,
          sy = 0,
          sz = 0,
          n = 0;
        for (let a = 0; a < 8; a++)
          for (const bit of [1, 2, 4]) {
            const b = a | bit;
            if (a === b || corner[a] < 0 === corner[b] < 0) continue;
            const t = corner[a] / (corner[a] - corner[b]);
            sx += (a & 1) + t * ((b & 1) - (a & 1));
            sy += ((a >> 1) & 1) + t * (((b >> 1) & 1) - ((a >> 1) & 1));
            sz += (a >> 2) + t * ((b >> 2) - (a >> 2));
            n++;
          }
        vertexOf[at(x, y, z)] = positions.length / 3;
        positions.push(
          origin[0] + (x + sx / n) * cell,
          origin[1] + (y + sy / n) * cell,
          origin[2] + (z + sz / n) * cell,
        );
      }

  // One quad for every grid edge whose ends are on different sides of the surface.
  const size = [nx, ny, nz];
  const stride = [1, nx, nx * ny];
  for (let z = 0; z < nz - 1; z++)
    for (let y = 0; y < ny - 1; y++)
      for (let x = 0; x < nx - 1; x++) {
        const i = at(x, y, z);
        const p = [x, y, z];
        for (let axis = 0; axis < 3; axis++) {
          const u = (axis + 1) % 3;
          const v = (axis + 2) % 3;
          if (p[u] === 0 || p[v] === 0 || p[axis] >= size[axis] - 1) continue;
          const inside = values[i] < 0;
          if (inside === values[i + stride[axis]] < 0) continue;
          const a = vertexOf[i - stride[u] - stride[v]];
          const b = vertexOf[i - stride[v]];
          const c = vertexOf[i];
          const d = vertexOf[i - stride[u]];
          if (a < 0 || b < 0 || c < 0 || d < 0) continue;
          // Values are negative inside solid rock; faces point out of the rock.
          if (inside) indices.push(a, b, c, a, c, d);
          else indices.push(a, c, b, a, d, c);
        }
      }
  return { positions: new Float32Array(positions), indices: new Uint32Array(indices) };
}
