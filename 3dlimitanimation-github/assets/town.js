// Small-town backdrop for Maven 3D stories. Await document.fonts.load('800 84px Pop') before calling shop() or shopRing().
// Walls avoid bright yellow so a yellow clue stands out; pass your own colours if the story's clue is another colour.
import { THREE, canvasTex, scene, box, cyl, group, mat, at } from './core.js';
import { house } from './kits/sets.js';
import { textPanel } from './kits/props.js';

const std = c => mat(c, { roughness: .75 });
const WALLS = ['#ffd1dc', '#c9f2c0', '#e6d0ff', '#ffffff', '#ffb8a8', '#bfe9ff', '#ffd9a8'];
const ROOFS = ['#3b6fd8', '#8a4b2a', '#2f9e6b', '#c2410c', '#6b4bc9', '#e0473c'];

export const facing = (o, x, z, ry = 0) => { o.position.set(x, 0, z); o.rotation.y = ry; scene.add(o); return o; };

export function shop(name, wall, roof, awning) {
  const g = group(house({ w: 9, h: 7, d: 7, wall, roof }));
  g.add(at(box(8.2, .3, 1.8, std(awning)), 0, 4.85, 4.3));
  for (let i = -3; i <= 3; i += 2) g.add(at(box(1.15, .34, 1.82, std('#fbf4e4')), i * 1.15, 4.86, 4.31));
  const sign = textPanel(name, { w: 6.6, h: 1.25, size: 130, col: '#fff6de', bg: '#33424d' }); sign.position.set(0, 5.95, 3.7); g.add(sign);
  return g;
}

export function clockTower(scale = 1) {
  const stone = std('#d9d2c3'), dark = std('#3a3f4a');
  const spire = new THREE.Mesh(new THREE.ConeGeometry(3.5, 5.6, 4), std('#7a4a8a')); spire.rotation.y = Math.PI / 4; spire.castShadow = true;
  const face = cyl(1.35, 1.35, .2, std('#fdf8ea'), 32); face.rotation.x = Math.PI / 2;
  const g = group(at(box(4.6, 13, 4.6, stone), 0, 6.5, 0), at(box(5.2, .6, 5.2, std('#b9b1a0')), 0, 13.2, 0), at(spire, 0, 16.3, 0),
    at(face, 0, 10.6, 2.35), at(box(.16, 1.0, .08, dark), 0, 11.0, 2.5), at(box(.7, .16, .08, dark), .3, 10.6, 2.5), at(box(1.7, 3.0, .2, std('#6a3f28')), 0, 1.5, 2.35));
  g.scale.setScalar(scale); return g;
}

// half ring of shops on the -z side of a plaza centred at (cx, cz), with a clock tower behind them
export function shopRing(cx = 0, cz = 0, { radius = 27, names = ['BAKERY', 'BOOKS', 'CAFE', 'GROCERY', 'POST OFFICE', 'TOYS', 'BARBER'] } = {}) {
  names.forEach((name, i) => {
    const th = Math.PI + i * Math.PI / Math.max(1, names.length - 1) + .06, x = Math.cos(th) * radius, z = Math.sin(th) * radius;
    facing(shop(name, WALLS[i % 7], ROOFS[i % 6], ROOFS[(i + 2) % 6]), cx + x, cz + z, Math.atan2(-x, -z));
  });
  facing(clockTower(1.15), cx + 6, cz - 62, -.1);
}

// n houses in a line starting at (x, z), stepping (dx, dz); ry turns the fronts (0 faces +z, -PI/2 faces -x)
export function houseRow(x, z, n, { dx = 11, dz = 0, ry = 0, w = 9, h = 7, d = 8, night = false } = {}) {
  for (let i = 0; i < n; i++) facing(house({ w, h: h + (i % 3) * .8, d, night, wall: WALLS[i % 7], roof: ROOFS[i % 6] }), x + i * dx, z + i * dz, ry);
}

function paintHouse(g, x, base, w, h, wall, roof) {
  g.fillStyle = wall; g.fillRect(x, base - h, w, h);
  g.fillStyle = roof; g.beginPath(); g.moveTo(x - 12, base - h); g.lineTo(x + w / 2, base - h - w * .42); g.lineTo(x + w + 12, base - h); g.fill();
  g.fillStyle = '#fffbe0'; for (const k of [.18, .62]) g.fillRect(x + w * k, base - h * .72, w * .2, h * .26);
  g.fillStyle = '#6a4632'; g.fillRect(x + w * .41, base - h * .36, w * .18, h * .36);
}
function paintTower(g, x, top, base) {
  g.fillStyle = '#cfc8ba'; g.fillRect(x - 32, top, 64, base - top); g.fillStyle = '#7a4a8a'; g.beginPath(); g.moveTo(x - 46, top); g.lineTo(x, top - 90); g.lineTo(x + 46, top); g.fill();
  g.fillStyle = '#fdf8ea'; g.beginPath(); g.arc(x, top + 56, 24, 0, 7); g.fill();
}
// street seen through a window: for an 8 x 9 MeshBasicMaterial plane (its colour still tints the picture). The middle gap keeps a setting sun visible.
export function paintWindow(material) {
  material.map = canvasTex(800, 900, g => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, 800, 900); paintTower(g, 236, 330, 680);
    [[60, 120, 160, '#e8a08a', '#8a4b2a'], [170, 115, 120, '#8fc4e8', '#3b6fd8'], [515, 110, 135, '#a9dc9c', '#2f9e6b'], [630, 120, 170, '#c9b0ee', '#6b4bc9']]
      .forEach(([x, w, h, a, b]) => paintHouse(g, x, 680, w, h, a, b));
    g.fillStyle = '#8b8f96'; g.fillRect(0, 672, 800, 228);
  });
}
// street seen through an open front door: for a 7 x 11 plane whose centre is 4.6 above the floor
export function paintDoor(material) {
  material.map = canvasTex(700, 1100, g => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, 700, 1100); paintTower(g, 470, 330, 930);
    [[40, 170, 270, '#8fc4e8', '#3b6fd8'], [235, 160, 220, '#e8a08a', '#8a4b2a'], [500, 170, 260, '#a9dc9c', '#2f9e6b']].forEach(([x, w, h, a, b]) => paintHouse(g, x, 940, w, h, a, b));
    g.fillStyle = '#d6d0c4'; g.fillRect(0, 935, 700, 45); g.fillStyle = '#6d7178'; g.fillRect(0, 980, 700, 120);
  });
}
