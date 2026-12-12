// The Lost and Found ("lost-and-found"). Original "In my town" mystery short, ~65 s. Maven 3D v2.
// Sets: SQUARE (town plaza with the box) at the origin; HOME (living room) at x 4000; YARD (empty doghouse) at x -4000; RIVER (path at sunset) at x 8000.
// Fair-play plants: Posy wears red shoes and red boots wait by the door; June waves at the window while the curtains close.
import { THREE, canvasTex, scene, V, W, H, wi, C, run, lerp, lerpV, clamp, onReset, at, box, rbox, cyl, ball, mat, glow, group, setTOD, TOD, shadowAt, look, flash, overlay, sun, hemi, sky, WD } from './core.js';
import { avatar, cast, pose, walk, runCycle, POSES, ACC, randomPerson } from './kits/characters.js';
import './kits/district-cast.js';
import { harborCast } from './kits/harbor-cast.js';
import { town, room, house, tree, fence, lamp, TEX } from './kits/sets.js';
import { textPanel, clock } from './kits/props.js';
import { lightSet, focusOn } from './kits/lighting.js';
import { poof, twinkle } from './kits/fx.js';

await document.fonts.load('800 84px Pop');
const smooth = u => u * u * (3 - 2 * u);
const T = (w, n = 1) => Math.max(0, C(wi(w, n)));
const std = (c, o = {}) => mat(c, { roughness: .75, ...o });
const flat = (w, d, m, x, y, z) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); p.rotation.x = -Math.PI / 2; p.position.set(x, y, z); p.receiveShadow = true; scene.add(p); return p; };
const add = (m, x, y, z) => { scene.add(at(m, x, y, z)); return m; };
TOD.eve = { ...TOD.golden, sd: [.45, .42, .8], si: 2.7, hi: 1.15, fn: 70, ff: 420 };
TOD.riverdusk = { ...TOD.sunset, top: '#23245e', hor: '#ff8a46', sd: [.4, .3, .85], si: 2.3, hi: 1.05, fn: 90, ff: 520, stars: .15 };

// ---------- props ----------
function boot(col) {
  const m = std(col, { roughness: .28 }), dk = std('#2b2620');
  return group(at(cyl(.46, .42, 1.25, m, 24), 0, .98, -.08), at(cyl(.5, .5, .14, std(col, { roughness: .5 }), 24), 0, 1.63, -.08),
    at(rbox(.9, .52, 1.42, .24, m), 0, .4, .24), at(rbox(.96, .16, 1.48, .06, dk), 0, .09, .24));
}
function keyProp() {
  const g = std('#f2c14e', { metalness: .7, roughness: .25, emissive: '#5a3a00', emissiveIntensity: .25 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.36, .11, 12, 28), g); ring.castShadow = true;
  return group(at(ring, 0, .62, 0), at(box(.16, 1.1, .12, g), 0, -.2, 0), at(box(.36, .14, .12, g), .2, -.58, 0), at(box(.28, .14, .12, g), .16, -.3, 0));
}
function collarProp() {
  const band = new THREE.Mesh(new THREE.TorusGeometry(.78, .15, 12, 40), std('#c2362f')); band.rotation.x = -Math.PI / 2; band.castShadow = true;
  const tag = cyl(.3, .3, .1, std('#f2c14e', { metalness: .7, roughness: .25 }), 24);
  return group(band, at(tag, 0, .06, 1.02));
}
function bigGlasses() {
  const g = ACC.glasses({ col: '#1c1c22' }); g.position.set(0, -4.92, -.66);
  const w = group(g); w.scale.setScalar(1.7); return w;
}

// ---------- SQUARE: the lost and found box ----------
const SQ = town(0, 0, { seed: 7 });
const BX = V(0, 0, 4);
// ---------- small town: shopfronts, clock tower, houses. No yellow walls: yellow is the story's clue ----------
function shop(name, wall, roof, awn) {
  const g = group(house({ w: 9, h: 7, d: 7, wall, roof }));
  g.add(at(box(8.2, .3, 1.8, std(awn)), 0, 4.85, 4.3));
  for (let i = -3; i <= 3; i += 2) g.add(at(box(1.15, .34, 1.82, std('#fbf4e4')), i * 1.15, 4.86, 4.31));
  const t = textPanel(name, { w: 6.6, h: 1.25, size: 130, col: '#fff6de', bg: '#33424d' }); t.position.set(0, 5.95, 3.7); g.add(t);
  return g;
}
function clockTower(k = 1) {
  const stone = std('#d9d2c3'), dark = std('#3a3f4a');
  const spire = new THREE.Mesh(new THREE.ConeGeometry(3.5, 5.6, 4), std('#7a4a8a')); spire.rotation.y = Math.PI / 4; spire.castShadow = true;
  const face = cyl(1.35, 1.35, .2, std('#fdf8ea'), 32); face.rotation.x = Math.PI / 2;
  const g = group(at(box(4.6, 13, 4.6, stone), 0, 6.5, 0), at(box(5.2, .6, 5.2, std('#b9b1a0')), 0, 13.2, 0), at(spire, 0, 16.3, 0),
    at(face, 0, 10.6, 2.35), at(box(.16, 1.0, .08, dark), 0, 11.0, 2.5), at(box(.7, .16, .08, dark), .3, 10.6, 2.5), at(box(1.7, 3.0, .2, std('#6a3f28')), 0, 1.5, 2.35));
  g.scale.setScalar(k); return g;
}
const facing = (o, x, z, ry) => { o.position.set(x, 0, z); o.rotation.y = ry; scene.add(o); return o; };
// plaza: a half ring of shops behind the box, the clock tower above them
[['BAKERY', '#f2b8a2', '#8a4b2a', '#2f9e6b'], ['BOOKS', '#bfe9ff', '#3b6fd8', '#c2362f'], ['CAFE', '#c9f2c0', '#2f9e6b', '#3b6fd8'], ['GROCERY', '#e6d0ff', '#6b4bc9', '#2f9e6b'],
 ['POST OFFICE', '#ffffff', '#c2410c', '#3b6fd8'], ['TOYS', '#ffd1dc', '#e0473c', '#6b4bc9'], ['BARBER', '#ffd9a8', '#8a4b2a', '#c2362f']].forEach(([n, w, r, a], i) => {
  const th = Math.PI + i * Math.PI / 6 + .06, x = Math.cos(th) * 27, z = Math.sin(th) * 27;
  facing(shop(n, w, r, a), x, z, Math.atan2(-x, -z));
});
facing(clockTower(1.15), 6, -62, -.1);
// behind the doghouse: the neighbours' houses over the fence
[['#bfe9ff', '#c2410c'], ['#ffd1dc', '#3b6fd8'], ['#c9f2c0', '#8a4b2a'], ['#e6d0ff', '#e0473c'], ['#ffffff', '#2f9e6b']].forEach(([w, r], i) =>
  facing(house({ w: 8, h: 6, d: 7, wall: w, roof: r }), -4000 - 20 + i * 10.5, -18, 0));
facing(clockTower(1.1), -4000 + 6, -52, 0);
// river: a street of houses along the path, the town across the water and past June's house
['#ffd1dc', '#c9f2c0', '#e6d0ff', '#ffffff', '#ffb8a8', '#bfe9ff', '#ffd9a8'].forEach((w, i) =>
  facing(house({ w: 10, h: 7, d: 9, night: true, wall: w, roof: i % 2 ? '#3b6fd8' : '#8a4b2a' }), 8000 + 18, 4 - i * 15, -Math.PI / 2));
for (let i = 0; i < 16; i++) facing(house({ w: 11, h: 7 + (i % 3) * 1.5, d: 9, night: true, wall: ['#bfe9ff', '#ffd1dc', '#ffffff', '#c9f2c0'][i % 4], roof: ['#e0473c', '#3b6fd8', '#6b4bc9'][i % 3] }),
  8000 - 76 - (i % 2) * 8, -20 - i * 13, Math.PI / 2);
for (let i = 0; i < 9; i++) facing(house({ w: 11, h: 7, d: 9, night: true, wall: ['#ffd9a8', '#e6d0ff', '#ffffff'][i % 3], roof: ['#8a4b2a', '#2f9e6b'][i % 2] }), 8000 - 60 + i * 15, -150 - (i % 2) * 10, 0);
facing(clockTower(2.0), 8000 - 24, -185, 0);

const wood = std('#a8713f'), woodDk = std('#6f4526'), felt = std('#2f4a63', { roughness: 1 });
const crate = group(
  at(rbox(6.2, 2.9, .3, .08, wood), 0, 1.45, 2.0), at(rbox(6.2, 2.9, .3, .08, wood), 0, 1.45, -2.0),
  at(rbox(.3, 2.9, 4.0, .08, wood), -2.95, 1.45, 0), at(rbox(.3, 2.9, 4.0, .08, wood), 2.95, 1.45, 0),
  at(box(5.7, .2, 3.8, felt), 0, 2.05, 0));
for (const x of [-3.0, 3.0]) for (const z of [-2.05, 2.05]) crate.add(at(box(.34, 3.0, .34, woodDk), x, 1.5, z));
const lid = group(at(rbox(6.4, .28, 4.3, .1, wood), 0, 0, 2.15), at(box(6.5, .32, .3, woodDk), 0, 0, 4.2)); lid.position.set(0, 3.0, -2.15); crate.add(lid);
scene.add(at(crate, BX.x, 0, BX.z));
const sign = textPanel('LOST & FOUND', { w: 4.5, h: 1.2, size: 104, col: '#fff3d6', bg: '#2e5d50' }); sign.position.set(BX.x, 1.5, BX.z + 2.17);
const boxGlow = new THREE.PointLight(0xffdf9a, 0, 16, 1.4); add(boxGlow, BX.x, 4.2, BX.z + .4);
const inBox = {
  boot: boot('#ffd21a'), key: keyProp(), glasses: bigGlasses(), collar: collarProp(),
};
inBox.boot.scale.setScalar(1.05); inBox.boot.position.set(BX.x, 2.15, BX.z + .4); inBox.boot.rotation.y = .7;
inBox.key.position.set(BX.x, 3.0, BX.z + .7); inBox.glasses.position.set(BX.x, 2.55, BX.z + .7); inBox.collar.position.set(BX.x, 2.45, BX.z + .2);
Object.values(inBox).forEach(o => scene.add(o));
const junk = group(at(rbox(1.0, 1.0, .8, .3, std('#b98a5a')), -1.9, 2.6, -.9), at(ball(.42, std('#b98a5a'), 2), -1.9, 3.4, -.9), at(ball(.62, std('#3f86c8'), 2), 1.9, 2.75, -.7),
  at(rbox(1.7, .24, .7, .1, std('#8a4fb0')), 1.6, 2.3, .9), at(cyl(.09, .09, 2.3, std('#c2362f'), 10), -1.4, 2.5, .9), at(rbox(.9, .3, 1.2, .1, std('#4f8a5b')), .5, 2.32, -1.2));
junk.children[4].rotation.z = 1.35; scene.add(at(junk, BX.x, 0, BX.z));
const storyBoot = boot('#ffd21a'); storyBoot.scale.setScalar(.82); scene.add(storyBoot);

// storm drain
const DR = V(9, 0, 13);
add(box(3.4, .06, 2.4, std('#08090b', { roughness: 1 })), DR.x, .06, DR.z);
for (let i = -3; i <= 3; i++) add(box(.16, .12, 2.4, std('#6e747c', { metalness: .6, roughness: .4 })), DR.x + i * .47, .12, DR.z);
for (const s of [-1, 1]) add(box(3.7, .16, .22, std('#6e747c', { metalness: .6, roughness: .4 })), DR.x, .1, DR.z + s * 1.25);
const fallKey = keyProp(); scene.add(fallKey);

// ---------- cast ----------
const hero = cast('hero', { shirt: '#2f6fd6' }); hero.scale.setScalar(.84);
const posy = harborCast('twinBraids', { shoe: '#d12f2f', acc: [] });
const june = harborCast('littleRaincoat', { shirt: '#f7c51e', dark: '#b98a12', shoe: '#ffd21a', acc: [['rainHood', { col: '#f7c51e' }]] });
const mom = cast('mom'); mom.scale.setScalar(.96);
const dad = cast('dad', { acc: [] });
const dadGlasses = ACC.glasses({ col: '#111111' }); dadGlasses.position.y -= 4.02; dad.userData.head.add(dadGlasses);
const tape = group(); for (const s of [-1, 1]) { const a = box(.34, .15, .05, std('#e9ddb4', { roughness: 1 })); a.position.set(s * .53, .9, .69); a.rotation.z = s * .5; tape.add(a); const b = box(.3, .13, .05, std('#e9ddb4', { roughness: 1 })); b.position.set(s * .53, .9, .7); b.rotation.z = -s * .6; tape.add(b); } dad.userData.head.add(tape);
const lady = harborCast('projectionist', { acc: [], shirt: '#5f8794', dark: '#3b5866', hairCol: '#8e562f' });
const folk = Array.from({ length: 7 }, () => { const p = randomPerson(); p.scale.setScalar(.82); return p; });
const ALL = [hero, posy, june, mom, dad, lady, ...folk];
const place = (a, p, ry, f = {}) => { a.visible = true; a.position.copy(p); a.rotation.y = ry; pose(a, f); };

// ---------- HOME: living room, with a recessed window and front door in the back wall ----------
const HX = 4000, home = room(HX, 0, { kind: 'empty', w: 30, d: 24, h: 16, wallTex: TEX.wallpaper('#e9d5b7', '#e2cba9'), floor: '#a8764a', light: 70 });
home.userData.windowGlass.parent.visible = false;
const wallM = std('#dcc3a0', { roughness: 1 }), trim = std('#f6efe2'), WZ = -10.4;
const wallBox = (x0, x1, y0, y1) => add(box(x1 - x0, y1 - y0, .4, wallM), HX + (x0 + x1) / 2, (y0 + y1) / 2, WZ);
const WIN = { x0: -5.6, x1: -.4, y0: 4.6, y1: 10.4 }, DOOR = { x0: 3.6, x1: 8.4, y1: 8.8 };
wallBox(-15, WIN.x0, 0, 16); wallBox(WIN.x0, WIN.x1, 0, WIN.y0); wallBox(WIN.x0, WIN.x1, WIN.y1, 16); wallBox(WIN.x1, DOOR.x0, 0, 16); wallBox(DOOR.x0, DOOR.x1, DOOR.y1, 16); wallBox(DOOR.x1, 15, 0, 16);
const WC = V(HX + (WIN.x0 + WIN.x1) / 2, (WIN.y0 + WIN.y1) / 2, WZ);
for (const [x, y, w, h] of [[WC.x, WIN.y1, 5.8, .34], [WC.x, WIN.y0, 6.2, .46], [HX + WIN.x0, WC.y, .34, 5.8], [HX + WIN.x1, WC.y, .34, 5.8]]) add(box(w, h, .7, trim), x, y, WZ + .2);
const skyM = new THREE.MeshBasicMaterial({ color: '#a9dcff', fog: false });
add(new THREE.Mesh(new THREE.PlaneGeometry(8, 9), skyM), WC.x, WC.y, WZ - 1.55);
const doorSkyM = new THREE.MeshBasicMaterial({ color: '#a9dcff', fog: false });
add(new THREE.Mesh(new THREE.PlaneGeometry(7, 11), doorSkyM), HX + 6, 4.6, WZ - 1.55);
// painted town outside: white sky (tinted by inside()), a gap in the middle so the sunset stays visible
function paintHouse(g, x, base, w, h, wall, roof) {
  g.fillStyle = wall; g.fillRect(x, base - h, w, h);
  g.fillStyle = roof; g.beginPath(); g.moveTo(x - 12, base - h); g.lineTo(x + w / 2, base - h - w * .42); g.lineTo(x + w + 12, base - h); g.fill();
  g.fillStyle = '#fffbe0'; for (const dx of [.18, .62]) g.fillRect(x + w * dx, base - h * .72, w * .2, h * .26);
  g.fillStyle = '#6a4632'; g.fillRect(x + w * .41, base - h * .36, w * .18, h * .36);
}
skyM.map = canvasTex(800, 900, g => {
  g.fillStyle = '#fff'; g.fillRect(0, 0, 800, 900);
  g.fillStyle = '#cfc8ba'; g.fillRect(205, 330, 62, 340); g.fillStyle = '#7a4a8a'; g.beginPath(); g.moveTo(192, 330); g.lineTo(236, 250); g.lineTo(280, 330); g.fill();
  g.fillStyle = '#fdf8ea'; g.beginPath(); g.arc(236, 385, 24, 0, 7); g.fill(); g.strokeStyle = '#3a3f4a'; g.lineWidth = 5; g.beginPath(); g.moveTo(236, 370); g.lineTo(236, 385); g.lineTo(248, 385); g.stroke();
  [[60, 120, 160, '#e8a08a', '#8a4b2a'], [170, 115, 120, '#8fc4e8', '#3b6fd8'], [515, 110, 135, '#a9dc9c', '#2f9e6b'], [630, 120, 170, '#c9b0ee', '#6b4bc9']]
    .forEach(([x, w, h, a, b]) => paintHouse(g, x, 680, w, h, a, b));
  g.fillStyle = '#8b8f96'; g.fillRect(0, 672, 800, 228);
});
doorSkyM.map = canvasTex(700, 1100, g => {
  g.fillStyle = '#fff'; g.fillRect(0, 0, 700, 1100);
  g.fillStyle = '#cfc8ba'; g.fillRect(430, 330, 80, 600); g.fillStyle = '#7a4a8a'; g.beginPath(); g.moveTo(412, 330); g.lineTo(470, 215); g.lineTo(528, 330); g.fill();
  g.fillStyle = '#fdf8ea'; g.beginPath(); g.arc(470, 400, 30, 0, 7); g.fill();
  [[40, 170, 270, '#8fc4e8', '#3b6fd8'], [235, 160, 220, '#e8a08a', '#8a4b2a'], [500, 170, 260, '#a9dc9c', '#2f9e6b']].forEach(([x, w, h, a, b]) => paintHouse(g, x, 940, w, h, a, b));
  g.fillStyle = '#d6d0c4'; g.fillRect(0, 935, 700, 45); g.fillStyle = '#6d7178'; g.fillRect(0, 980, 700, 120);
});
const winSun = new THREE.Mesh(new THREE.CircleGeometry(.75, 32), new THREE.MeshBasicMaterial({ color: '#ffd24a', fog: false })); scene.add(winSun);
const hedge = add(box(5.6, 1.3, .2, std('#3f7a3a', { roughness: 1 })), WC.x, WIN.y0 + .1, WZ - 1.4);
const curtain = [-1, 1].map(s => { const g = group(); for (let i = 0; i < 5; i++) g.add(at(rbox(.62, 6.3, .26, .12, std(i % 2 ? '#9a3d3d' : '#b04a46', { roughness: 1 })), (i - 2) * .56, 0, (i % 2) * .08)); scene.add(g); g.userData.s = s; return g; });
const rod = add(box(8.6, .2, .2, std('#4a2f1e')), WC.x, WIN.y1 + .55, WZ + .62);
const curtains = k => curtain.forEach(g => { const s = g.userData.s; g.position.set(WC.x + s * lerp(3.75, 1.34, k), WC.y, WZ + .62); g.scale.x = lerp(.55, 1, k); });
// front door, hinged on its left edge
const door = group(at(rbox(4.8, 8.8, .28, .06, std('#7a4a30')), 2.4, 4.4, 0), at(ball(.22, std('#f2c14e', { metalness: .7, roughness: .3 }), 1), 4.2, 4.2, .24),
  at(box(3.4, 3.0, .08, std('#6a3f28')), 2.4, 6.2, .16), at(box(3.4, 2.6, .08, std('#6a3f28')), 2.4, 2.4, .16));
scene.add(at(door, HX + DOOR.x0, 0, WZ + .32));
for (const [x, y, w, h] of [[HX + 6, DOOR.y1 + .1, 5.3, .34], [HX + DOOR.x0 - .15, 4.4, .34, 8.8], [HX + DOOR.x1 + .15, 4.4, .34, 8.8]]) add(box(w, h, .6, trim), x, y, WZ + .2);
// red boots waiting on the mat by the door
add(box(3.2, .1, 1.7, std('#5f6b4a', { roughness: 1 })), HX + .9, .06, -4.3);
const redBoots = [-.6, .6].map((dx, i) => { const b = boot('#d12f2f'); b.scale.setScalar(.9); b.position.set(HX + .9 + dx, .1, -4.4); b.rotation.y = i ? .18 : -.12; scene.add(b); return b; });
// couch
const fab = std('#3f6f78', { roughness: 1 }), fab2 = std('#4b828c', { roughness: 1 }), CZ = -7.2;
add(rbox(9.4, 1.4, 3.2, .3, fab), HX - 2.4, 1.0, CZ + .2); add(rbox(9.0, .45, 3.0, .2, fab2), HX - 2.4, 1.75, CZ + .3);
add(rbox(9.4, 2.9, 1.0, .35, fab), HX - 2.4, 2.9, CZ - 1.5); for (const s of [-1, 1]) add(rbox(1.0, 2.6, 3.4, .35, fab), HX - 2.4 + s * 5.1, 1.5, CZ + .2);
const rug = new THREE.Mesh(new THREE.CircleGeometry(5.2, 48), std('#c96f5a', { roughness: 1 })); rug.rotation.x = -Math.PI / 2; add(rug, HX - 2, .04, -3);
add(box(3.4, 3.0, .14, std('#4a2f1e')), HX + 1.6, 10.6, WZ + .25); add(box(3.0, 2.6, .1, std('#8fb4c9')), HX + 1.6, 10.6, WZ + .34);
const wallClock = clock({ r: 1.15 }); wallClock.position.set(HX + 1.6, 7.6, WZ + .45);
const bowl = group(at(cyl(.55, .34, .42, std('#f4f1ea'), 28), 0, 0, 0), at(cyl(.48, .48, .06, std('#e3b552', { roughness: 1 }), 28), 0, .2, 0)); scene.add(bowl);
const spoon = box(.1, .1, .9, std('#c8ccd2', { metalness: .8, roughness: .25 })); scene.add(spoon);
const fill = new THREE.PointLight(0xffd2a0, 0, 34, 1.3); add(fill, HX - 1, 7.5, 5);

// ---------- YARD: the empty doghouse ----------
const YX = -4000;
flat(500, 500, mat('#fff', { map: TEX.grass(), roughness: .95 }), YX, 0, 0);
{
  const red = std('#b0523f'), roof = std('#54362a');
  add(box(4.6, 3.2, 4.2, red), YX, 1.6, -2);
  const shp = new THREE.Shape([new THREE.Vector2(-2.9, 0), new THREE.Vector2(2.9, 0), new THREE.Vector2(0, 1.9)]);
  const r = new THREE.Mesh(new THREE.ExtrudeGeometry(shp, { depth: 4.8, bevelEnabled: false }), roof); r.castShadow = true; add(r, YX, 3.2, -4.4);
  add(box(2.0, 2.0, .1, std('#0b0807', { roughness: 1 })), YX, 1.0, .12); add(cyl(1.0, 1.0, .1, std('#0b0807', { roughness: 1 }), 32), YX, 2.0, .11).rotation.x = Math.PI / 2;
  const name = textPanel('BISCUIT', { w: 2.6, h: .8, size: 190, col: '#4a2a18', bg: '#f0dfb8' }); name.position.set(YX, 3.65, .55);
  add(cyl(.85, .65, .5, std('#3f6fb0'), 28), YX + 3.1, .25, 1.6); add(cyl(.72, .72, .08, std('#6b4a2e'), 28), YX + 3.1, .5, 1.6);
  for (let i = 0; i < 16; i++) { const l = new THREE.Mesh(new THREE.TorusGeometry(.22, .06, 8, 16), std('#8d949b', { metalness: .7, roughness: .35 })); l.rotation.set(-Math.PI / 2 + (i % 2 ? .9 : 0), 0, 0); add(l, YX - 1.2 - i * .24, .1, 1.0 + Math.sin(i * .5) * .5); }
  add(fence(60, { col: '#e9dcc6' }), YX, 0, -12);
  for (let i = 0; i < 12; i++) add(tree({ scale: 1.3 + (i % 3) * .25 }), YX - 40 + i * 7.3, 0, -22 - (i % 2) * 6);
}

// ---------- RIVER: path beside the water, June's house at the far end ----------
const RX = 8000;
flat(1400, 1400, mat('#fff', { map: TEX.grass(), roughness: .95 }), RX, 0, 0);
const water = flat(60, 900, std('#4a86b8', { roughness: .3, metalness: .1, emissive: '#35406e', emissiveIntensity: .55 }), RX - 36, .06, -200);
flat(2.4, 900, std('#7a6446', { roughness: 1 }), RX - 6.6, .08, -200);
flat(6, 900, mat('#fff', { map: TEX.dirt() }), RX + .5, .1, -200);
const ripples = Array.from({ length: 60 }, (_, i) => add(box(1.4 + (i % 4), .03, .12, glow('#ffb27a', .55)), RX - 9 - (i * 7.3) % 26, .12, 14 - (i * 11.7) % 190));
for (let i = 0; i < 130; i++) add(box(.12, .9 + (i % 5) * .22, .12, std(i % 3 ? '#4f6b2f' : '#6a7f38')), RX - 5.6 - (i % 3) * .5, .5, 20 - i * 1.55);
for (let i = 0; i < 26; i++) add(tree({ scale: 1.2 + (i % 3) * .3 }), RX + 29 + (i % 4) * 5, 0, 14 - i * 8.5);
for (let i = 0; i < 5; i++) add(lamp({ on: i % 2 === 0 }), RX + 7.4, 0, 2 - i * 24);
const jh = house({ scale: 1.0, night: true, wall: '#bfe9ff', roof: '#3b6fd8', w: 13, h: 10, d: 12 }); add(jh, RX + 2, 0, -108);
for (let i = 0; i < 24; i++) add(tree({ scale: 2.6, col: '#2e5a34' }), RX - 120 + i * 11, 0, -210 - (i % 3) * 8);
const sunM = new THREE.MeshBasicMaterial({ color: '#ffb54a', fog: false });
const bigSun = add(new THREE.Mesh(new THREE.SphereGeometry(19, 48, 24), sunM), RX - 22, 20, -330);
const floatBoot = boot('#ffd21a'); floatBoot.scale.setScalar(.95); scene.add(floatBoot);

const puff = poof(), stars = twinkle();
const redBootsVisible = v => redBoots.forEach(b => { b.visible = v; });

onReset(() => {
  for (const a of ALL) a.visible = false;
  Object.values(inBox).forEach(o => { o.visible = false; o.scale.setScalar(1); });
  inBox.glasses.scale.setScalar(1.7); inBox.boot.scale.setScalar(1.05); inBox.key.position.set(BX.x, 3.0, BX.z + .7); inBox.key.rotation.set(0, 0, 0);
  junk.visible = true; storyBoot.visible = false; storyBoot.rotation.set(0, 0, 0); fallKey.visible = false; bowl.visible = spoon.visible = false;
  lid.rotation.x = -1.95; boxGlow.intensity = 0; fill.intensity = 0; curtains(0); door.rotation.y = 0; winSun.visible = false; june.userData.hip.position.y = 0;
  dadGlasses.visible = true; tape.visible = false; redBootsVisible(true); hedge.visible = true;
});

// ---------- lighting + framing ----------
function morning(c = BX, span = 30) { lightSet('paperDay', c, { span, fill: 1.2 }); sun.intensity *= 1.1; hemi.intensity *= 1.25; scene.fog.near = 90; scene.fog.far = 420; }
function evening(c = BX, span = 30) { setTOD('eve'); shadowAt(c.x, c.z, span); }
const SKY = { day: '#a9dcff', noon: '#86cbff', three: '#ffd89a', sunset: '#ff8c3a', dusk: '#e2592f' };
function inside(when, c = V(HX - 1, 4, -7)) {
  lightSet('windowWarm', c, { span: 24, fill: 1.15 }); skyM.color.set(SKY[when]); doorSkyM.color.set(SKY[when]);
  const hot = when === 'sunset' || when === 'dusk';
  home.userData.light.color.set(hot ? '#ffb070' : '#fff1d8'); home.userData.light.intensity = hot ? 55 : when === 'three' ? 65 : 75;
  fill.intensity = hot ? 34 : 24; fill.color.set(hot ? '#ffa968' : '#ffe6c8');
}
const fwd = ry => V(Math.sin(ry), 0, Math.cos(ry));
const faceAt = a => a.position.clone().add(V(0, 4.65 * a.scale.y + a.userData.hip.position.y, 0));
function portrait(a, d0, d1, u, { ang = .2, up = .2, fov = 40 } = {}) {
  const d = lerp(d0, d1, smooth(u)), f = faceAt(a);
  look(f.clone().add(fwd(a.rotation.y + ang).multiplyScalar(d)).add(V(0, up, 0)), f.clone().add(V(0, -.07 * d, 0)), fov); focusOn(f, .0018);
}
const dolly = (p0, p1, t0, t1, u, fov) => look(lerpV(p0, p1, smooth(u)), lerpV(t0, t1, smooth(u)), fov);
const boxView = (u, d0, d1, fov = 40) => { dolly(V(BX.x + .3, d0 * .82, BX.z + d0 * .66), V(BX.x, d1 * .82, BX.z + d1 * .66), V(BX.x, 2.1, BX.z + .5), V(BX.x, 2.2, BX.z + .5), u, fov); focusOn(V(BX.x, 2.9, BX.z + .5), .0016); };
const S_HERO = .84;
// seated heights: hips rest on the couch seat
const heroSit = V(HX - 3.6, .72, -6.9), posySit = V(HX - 1.0, .98, -6.9);
function couch(t, { he = 'worried', pe = 'smile', hy = 0, phy = 0, holdBoot = true, eat = false } = {}) {
  place(hero, heroSit, 0, { lL: -1.52, lR: -1.52, aL: holdBoot ? [-.95, 0, -.14] : [-.5, 0, .05], aR: holdBoot ? [-.95, 0, .14] : [-.5, 0, -.05], e: he, hy, hx: .06 + Math.sin(t * 1.4) * .02 });
  const bite = eat ? (Math.sin(t * 5) + 1) / 2 : 0;
  place(posy, posySit, 0, { lL: -1.52, lR: -1.52 + Math.sin(t * 3) * .07, aL: [-.95, 0, -.1], aR: [-.95 - bite * .75, 0, .12], e: pe, hy: phy, hz: Math.sin(t * 1.7) * .05 });
  if (holdBoot) { storyBoot.visible = true; storyBoot.position.set(heroSit.x, 2.0, -5.55); storyBoot.rotation.y = .5; }
  if (eat) { bowl.visible = spoon.visible = true; bowl.position.set(posySit.x, 2.45, -5.7); spoon.position.set(posySit.x - .25, 2.75 + bite * .55, -5.7 - bite * .3); spoon.rotation.x = -.5 - bite * .5; }
}
const couchWide = (u, d0 = 17.5, d1 = 15.8) => { dolly(V(HX - 1.6, 7.0, -7 + d0), V(HX - 2.0, 6.6, -7 + d1), V(HX - 2.3, 4.5, -7), V(HX - 2.4, 4.4, -7), u, 46); focusOn(V(HX - 2.4, 3.5, -6.5), .0009); };
const windowShot = (u, d0, d1, fov = 40) => { dolly(V(WC.x + .7, WC.y + .3, WZ + d0), V(WC.x + .15, WC.y + .1, WZ + d1), V(WC.x, WC.y - .6, WZ), V(WC.x, WC.y - .5, WZ), u, fov); focusOn(V(WC.x, WC.y, WZ - .8), .0012); };
function juneAtWindow(t, e = 'grin', x = 0) { place(june, V(WC.x + x, 3.55, WZ - .85), 0, { aR: [-.15, 0, -2.45 - Math.sin(t * 9) * .3], e, hz: Math.sin(t * 2.5) * .07 }); }

// ---------- river ----------
function river(t, k) {
  setTOD('riverdusk'); shadowAt(RX, -20, 60); bigSun.position.y = lerp(32, -6, k); sunM.color.set('#ffb54a').lerp(new THREE.Color('#ff5a2a'), k);
  ripples.forEach((r, i) => { r.scale.x = .7 + Math.sin(t * 2.2 + i) * .3; });
  floatBoot.position.set(RX - 8.8, -.12 + Math.sin(t * 2.4) * .07, -30.2); floatBoot.rotation.set(.12, 1.5 + Math.sin(t * .8) * .2, .18 + Math.sin(t * 2.4) * .06);
}

// ---------- shots ----------
const S = [
  // In my town, things show up in the lost and found: the lid lifts by itself on a glowing box
  [0, (t, u) => {
    lid.rotation.x = lerp(-.45, -1.95, smooth(clamp(t / 1.3))); inBox.boot.visible = true; boxGlow.intensity = 8 + Math.sin(t * 6) * 2; morning();
    place(hero, V(3.5, 0, 6.6), -.3, { ...POSES.idle(t), e: 'shock', hy: -.55, hx: .16, aR: [-1.15, 0, -.35] });
    [[-6.2, 1.5], [-7.6, -2.5], [6.8, -1.5]].forEach(([x, z], i) => place(folk[i], V(x, 0, z), Math.atan2(-x, 4 - z), { ...POSES.idle(t + i), e: i === 1 ? 'shock' : 'worried' }));
    stars.at(t, V(BX.x, 3.2, BX.z), 2.4, 3);
    dolly(V(.5, 9.4, 27), V(.5, 8.2, 23), V(.5, 2.5, 4.8), V(.5, 2.5, 5.0), u, 44); focusOn(V(1, 3, 5.5), .0008);
  }],
  // before you lose them: down into the box, a small yellow boot among the junk
  [T('before'), (t, u) => { inBox.boot.visible = true; boxGlow.intensity = 4.5; morning(BX, 14); boxView(u, 13, 10.5); }],
  // If it's in the box at sunrise
  [T('If'), (t, u) => {
    inBox.boot.visible = true; evening(BX, 24);
    place(hero, V(-3.3, 0, 6.8), 2.1, { ...POSES.idle(t), e: 'worried', hx: .14 }); dolly(V(-.8, 7.4, 23), V(-1.0, 7.0, 21), V(-.8, 2.5, 4.6), V(-.8, 2.5, 4.6), u, 42); focusOn(V(-1, 3, 5), .0009);
  }],
  // it's gone by sunset: the things in the box vanish
  [T('gone', 1), (t, u) => {
    const gone = t > T('sunset') + .12; inBox.boot.visible = !gone; junk.visible = !gone; setTOD('sunset'); shadowAt(BX.x, BX.z, 20); hemi.intensity *= 1.5;
    if (t > T('sunset')) puff.at(t, T('sunset') + .05, V(BX.x, 2.9, BX.z), 1.0); boxView(u, 12.5, 11.5); flash(Math.max(0, .5 - Math.abs(t - T('sunset') - .15) * 2.4), [1, .85, .6]);
  }],
  // Monday, it had my house key
  [T('Monday'), (t, u) => { inBox.key.visible = true; inBox.key.rotation.set(-.7, Math.sin(t * 1.8) * .35, .2); boxGlow.intensity = 4; morning(BX, 14); boxView(u, 10.5, 8.6); }],
  // By dinner, that key was down a storm drain
  [T('By', 2), (t, u) => {
    evening(DR, 18); const k = clamp((t - T('By', 2)) / (T('drain') - T('By', 2) + .25));
    fallKey.visible = k < .98; fallKey.position.set(DR.x - .2 + .3 * k, lerp(3.3, -.4, k * k), DR.z); fallKey.rotation.set(k * 5, k * 2, k * 7);
    place(hero, V(DR.x - 2.7, 0, DR.z - .6), 1.35, { lean: .42, aR: [-1.25, 0, .12], aL: [-.4, 0, .4], e: 'shock', hx: .2 });
    dolly(V(DR.x + 1.6, 5.6, DR.z + 13), V(DR.x + .9, 4.8, DR.z + 11), V(DR.x - 1.1, 1.9, DR.z), V(DR.x - 1.0, 1.7, DR.z), u, 42); focusOn(V(DR.x, 1.5, DR.z), .0014);
  }],
  // And last spring, it was a dog collar
  [T('And', 2), (t, u) => { inBox.collar.visible = true; junk.visible = false; morning(BX, 14); boxView(u, 10, 8.2); }],
  // They never found the dog
  [T('They'), (t, u) => {
    setTOD('sunset'); shadowAt(YX, 0, 22); hemi.intensity *= 1.45; sun.intensity *= .7;
    dolly(V(YX + 2.6, 5.4, 19), V(YX + .9, 4.2, 14.5), V(YX + .2, 2.0, 0), V(YX, 2.0, -.5), u, 40); focusOn(V(YX, 2.2, 0), .0008);
  }],
  // So on Friday: the narrator walks up to the box
  [T('So'), (t, u) => {
    morning(BX, 24); inBox.boot.visible = true; const z = lerp(12.5, 8.4, u);
    place(hero, V(-3.6, 0, z), 2.45, { ...walk(t, 7.5, .5), e: 'neutral' });
    [[5.8, 2.5], [7.2, -1.8]].forEach(([x, q], i) => place(folk[i + 3], V(x, 0, q), -1.2, { ...POSES.idle(t + i), e: 'smile' }));
    dolly(V(-1.0, 7.2, 25.5), V(-1.0, 6.8, 23), V(-1.0, 2.9, 5), V(-1.0, 2.9, 5), u, 42); focusOn(V(-2, 3, z), .0008);
  }],
  // when I saw one tiny yellow rain boot
  [T('when'), (t, u) => { inBox.boot.visible = true; junk.visible = false; boxGlow.intensity = 7 * smooth(u); morning(BX, 14); boxView(u, 12, 7.2); }],
  // I stopped breathing
  [T('I', 2), (t, u) => { morning(BX, 18); place(hero, V(-3.6, 0, 8.4), .35, { e: 'shock', hx: .05, aL: [-.2, 0, .25], aR: [-.2, 0, -.25] }); portrait(hero, 9.5, 6.6, u, { ang: -.05 }); }],
  // My sister Posy is five
  [T('My', 3), (t, u) => {
    inside('day'); place(posy, V(HX - 2.4, 0, -4.6), .12, { ...POSES.idle(t), aR: [-.2, 0, -2.5 - Math.sin(t * 9) * .3], e: 'grin', hz: Math.sin(t * 2) * .09 });
    portrait(posy, 11.5, 10, u, { ang: .08, up: .9 });
  }],
  // I ran home
  [T('I', 3), (t, u) => {
    morning(V(-8, 0, 16), 30); const x = lerp(-13, -3.5, u), z = lerp(8, 17, u);
    place(hero, V(x, 0, z), Math.atan2(9.5, 9), { ...runCycle(t), e: 'scared', aR: [-1.3, 0, .1] });
    storyBoot.visible = true; storyBoot.position.set(x + .1, 2.3, z + 1.5); storyBoot.rotation.set(.3, .8, 0);
    look(V(x + 9.5, 5.2, z + 13), V(x + .5, 3.0, z), 40); focusOn(V(x, 3.5, z), .0012);
  }],
  // I locked the door
  [T('I', 4), (t, u) => {
    inside('day', V(HX + 5, 4, -8)); door.rotation.y = lerp(-1.25, 0, smooth(clamp(u * 2.2)));
    place(hero, V(HX + 6.6, 0, -7.6), Math.PI + .5, { aL: [-1.45, 0, -.1], aR: [-.2, 0, -.05], e: 'determined' });
    dolly(V(HX + 1.6, 6.8, 9.5), V(HX + 2.4, 6.4, 8), V(HX + 4.8, 4.2, -9), V(HX + 5, 4.2, -9), u, 44); focusOn(V(HX + 6, 4, -8), .0009);
  }],
  // shut the curtains: June is waving as they close
  [T('shut', 1), (t, u) => {
    inside('day'); hedge.visible = true; juneAtWindow(t, 'grin', .25);
    curtains(smooth(clamp((t - T('shut', 1) - .18) / .95)));
    place(hero, V(HX - 7.3, 0, -8.4), Math.PI - .25, { aR: [-1.7, 0, -.55], aL: [-.9, 0, .1], e: 'determined' }); windowShot(u, 17, 15.5, 42);
  }],
  // and didn't take my eyes off her all day
  [T('and', 3), (t, u) => { inside('day'); curtains(1); couch(t, { hy: .5 * smooth(clamp(u * 2.5)), pe: 'smile' }); wallClock.userData.set(9, 10); couchWide(u); }],
  // Noon. Still there.
  [T('Noon'), (t, u) => { inside('noon'); curtains(1); couch(t, { hy: .42, pe: 'grin' }); wallClock.userData.set(12, 0, t * 6); dolly(V(HX + .4, 7.4, 9), V(HX + .2, 7.0, 7.6), V(HX - 1.2, 5.3, -8), V(HX - 1.2, 5.2, -8), u, 49); focusOn(V(HX + 1.6, 7.6, -9.9), .0007); }],
  // Three o'clock. Still there.
  [T('Three'), (t, u) => { inside('three'); curtains(1); couch(t, { he: 'worried', hy: .3, pe: 'joy' }); wallClock.userData.set(3, 0, t * 6); dolly(V(HX + .4, 7.4, 9), V(HX + .2, 7.0, 7.6), V(HX - 1.2, 5.3, -8), V(HX - 1.2, 5.2, -8), u, 49); focusOn(V(HX + 1.6, 7.6, -9.9), .0007); }],
  // Then the sun turned orange
  [T('Then', 1), (t, u) => {
    inside('sunset'); curtains(.5); juneAtWindowOff(); winSun.visible = true; winSun.position.set(WC.x + .1, lerp(8.2, 6.6, u), WZ - 1.45); wallClock.userData.set(5, 30, t * 6);
    couch(t, { hy: .15, he: 'worried' }); couchWide(u, 18, 16.4);
  }],
  // and she was right beside me, eating cereal
  [T('and', 4), (t, u) => { inside('sunset'); curtains(.5); couch(t, { hy: .45, he: 'listen', eat: true, pe: 'joy' }); dolly(V(HX - .8, 5.8, 7.6), V(HX - 1.3, 5.5, 6.4), V(HX - 2.3, 3.6, -6.6), V(HX - 2.3, 3.6, -6.6), u, 42); focusOn(V(HX - 1.5, 3.6, -6), .0014); }],
  // I actually laughed
  [T('I', 5), (t, u) => { inside('sunset'); curtains(.5); couch(t, { he: 'joy', eat: true, pe: 'grin', hy: .1 }); hero.userData.hip.position.y = Math.abs(Math.sin(t * 11)) * .07; portrait(hero, 8.6, 7.6, u, { ang: .1, up: .5 }); }],
  // We beat the box
  [T('We'), (t, u) => {
    inside('sunset'); curtains(.5); couch(t, { he: 'grin', holdBoot: false, pe: 'joy', hy: .3, phy: -.3 });
    pose(hero, { lL: -1.52, lR: -1.52, aR: [-2.5, 0, -.25], aL: [-.5, 0, .1], e: 'joy', hy: .3 }); storyBoot.visible = true; storyBoot.position.set(heroSit.x, 1.98, -5.55); couchWide(u, 15.5, 14.2);
  }],
  // Then Mom came home and saw the boot
  [T('Then', 2), (t, u) => {
    inside('sunset'); curtains(.5); door.rotation.y = -1.6 * smooth(clamp(u * 2));
    place(mom, V(HX + lerp(5.8, 4.0, smooth(u)), 0, lerp(-9.6, -6.0, smooth(clamp(u * 1.4)))), -.45, { ...(u < .7 ? walk(t, 7, .4) : {}), e: u > .45 ? 'shock' : 'smile' });
    couch(t, { he: 'grin', hy: .55, pe: 'smile', phy: .5 }); dolly(V(HX + 1.2, 7.6, 13.5), V(HX + 1.0, 7.0, 12), V(HX + 1.4, 3.9, -7.4), V(HX + 1.3, 3.9, -7.4), u, 44); focusOn(V(HX + 5, 4, -7), .0007);
  }],
  // "Why do you have that?"
  [T('Why'), (t, u) => { inside('sunset'); door.rotation.y = -1.6; place(mom, V(HX + 3.6, 0, -5.6), -.5, { aR: [-1.5, 0, .12], aL: [-.2, 0, .15], e: 'scared', lean: .08 }); portrait(mom, 9.4, 7.8, u, { ang: .25 }); }],
  // "It's Posy's."
  [T("It's", 3), (t, u) => { inside('sunset'); curtains(.5); couch(t, { he: 'neutral', hy: .35, pe: 'smile', phy: .35 }); pose(hero, { lL: -1.52, lR: -1.52, aL: [-1.45, 0, -.2], aR: [-1.45, 0, .2], e: 'smile', hy: .35 }); storyBoot.position.set(heroSit.x, 2.85, -5.3); dolly(V(HX - 1.0, 5.6, 3.4), V(HX - 1.3, 5.3, 2.6), V(HX - 2.7, 3.8, -6.6), V(HX - 2.7, 3.8, -6.6), u, 40); focusOn(storyBoot.position, .0014); }],
  // Mom shook her head
  [T('Mom', 2), (t, u) => { inside('sunset'); door.rotation.y = -1.6; place(mom, V(HX + 3.6, 0, -5.6), -.5, { e: 'sad', hy: Math.sin((t - T('Mom', 2)) * 10) * .45 * (1 - u * .4) }); portrait(mom, 7.8, 7.0, u, { ang: .22 }); }],
  // "Posy's boots are red." Two red boots, right by the door
  [T("Posy's", 2), (t, u) => { inside('sunset'); door.rotation.y = -1.6 ; door.visible = true; dolly(V(HX + 2.2, 5.4, 7.0), V(HX + 1.4, 4.0, 3.2), V(HX + .9, 1.2, -4.4), V(HX + .9, 1.1, -4.4), u, 38); focusOn(V(HX + .9, 1, -4.4), .0018); }],
  // Someone knocked
  [T('Someone'), (t, u) => {
    inside('sunset'); const k = t - T('knocked'); door.position.z = WZ + .32 + (k > -.05 && k < .65 ? Math.max(0, Math.sin(k * 24)) * .09 : 0);
    place(hero, V(HX + .6, 0, -5.6), 1.9, { e: 'shock', aL: [-.3, 0, .2], aR: [-.3, 0, -.2] }); place(mom, V(HX - 2.4, 0, -4.4), 1.75, { e: 'worried' }); storyBoot.visible = true; storyBoot.position.set(HX - 3.6, .1, -4.6);
    dolly(V(HX + 1.0, 6.2, 11), V(HX + 1.8, 5.8, 8.6), V(HX + 3.6, 4.2, -9), V(HX + 4.2, 4.2, -9), u, 44); focusOn(V(HX + 6, 4.5, -10), .0007);
  }],
  // It was our neighbor
  [T('our'), (t, u) => {
    inside('dusk', V(HX + 6, 4, -9)); door.rotation.y = -1.9 * smooth(clamp(u * 2.4)); place(lady, V(HX + 6.0, 0, WZ - .75), -.1, { aL: [-.95, 0, -.3], aR: [-.95, 0, .3], e: 'worried', bob: Math.abs(Math.sin(t * 5)) * .05 });
    dolly(V(HX + 4.6, 6.0, 8.5), V(HX + 5.2, 5.6, 5.5), V(HX + 5.9, 3.9, -10), V(HX + 6, 4.0, -10), u, 42); focusOn(V(HX + 6, 4.5, -11), .0012);
  }],
  // "Is June here? She came over to play this morning."
  [T('Is', 2), (t, u) => {
    inside('dusk', V(HX + 6, 4, -9)); door.rotation.y = -1.9; place(lady, V(HX + 6.0, 0, WZ - .75), -.08, { aL: [-1.0, 0, -.35], aR: [-1.0, 0, .35], e: u > .55 ? 'scared' : 'worried', hy: Math.sin(t * 2.3) * .16 });
    fill.position.set(HX + 4, 6, -3); portrait(lady, 8.6, 6.4, u, { ang: .04, up: .1 });
  }],
  // I had seen her.
  [T('I', 6), (t, u) => { fill.position.set(HX - 1, 7.5, 5); inside('dusk'); curtains(1); place(hero, V(HX - 2.2, 0, -3.6), .1, { e: 'scared', hx: .08 }); portrait(hero, 7.4, 5.6, u, { ang: .06 }); flash(Math.max(0, .35 - (t - T('I', 6)) * 1.6), [1, 1, 1]); }],
  // Little yellow hood, waving at the window: the morning, again
  [T('Little'), (t, u) => { inside('day'); juneAtWindow(t, 'grin', .1); curtains(0); windowShot(u, 11.5, 8.8, 40); gradeBright(); }],
  // I shut the curtain in her face.
  [T('I', 7), (t, u) => {
    inside('day'); const k = smooth(clamp((t - T('curtain', 1) + .05) / 1.0)); juneAtWindow(k > .5 ? 0 : t, k > .25 ? 'sad' : 'smile', .1); curtains(k); windowShot(u, 8.8, 7.8, 40);
  }],
  // The sun had one minute left.
  [T('The', 11), (t, u) => {
    inside('dusk'); curtains(1 - smooth(clamp(u * 3))); winSun.visible = true; winSun.position.set(WC.x + .15, lerp(5.6, 5.0, u), WZ - 1.45); hedge.visible = true;
    windowShot(u, 13.5, 10.5, 40);
  }],
  // And the only way to June's house: he sprints down the river path
  [T('And', 6), (t, u) => {
    river(t, lerp(.2, .48, u)); const z = lerp(8, -9, u);
    place(hero, V(RX + .4, 0, z), Math.PI, { ...runCycle(t, 14, 1.05), e: 'scared' });
    look(V(RX + 3.6, 7.8, z + 17), V(RX - 3.0, 4.2, z - 14), 46); focusOn(V(RX, 3, z), .0006);
  }],
  // is along the river. Far off, a small yellow hood at the water's edge
  [T('along'), (t, u) => {
    const k = clamp((t - T('along')) / Math.max(.1, END_T - T('along'))); river(t, lerp(.45, 1.0, k));
    place(june, V(RX - 6.1, 0, -30), Math.PI + .5, { ...POSES.idle(t), lean: .22 * smooth(k), aR: [-1.1 * smooth(k), 0, -.1], e: 'neutral' });
    fill.position.set(RX - 3, 5, -24); fill.color.set('#fff1c0'); fill.intensity = 26; dolly(V(RX + .4, 6.0, -1), V(RX - 1.4, 5.0, -9), V(RX - 8.6, 3.4, -34), V(RX - 8.0, 3.0, -32), k, 40); focusOn(V(RX - 7, 2.5, -30), .0009);
  }],
];
function juneAtWindowOff() { june.visible = false; }
function gradeBright() { sun.intensity *= 1.2; hemi.intensity *= 1.25; flash(.06, [1, 1, .92]); }

const END_T = Math.ceil((WD.at(-1)[2] + 2.0) * 4) / 4;

// ---------- day pills, countdown, final blackout ----------
function pill(g, text, col = '#14181f', y = 214) {
  g.save(); g.font = '800 58px Pop'; const w = g.measureText(text).width + 76;
  g.fillStyle = col; g.beginPath(); g.roundRect((W - w) / 2, y - 52, w, 96, 48); g.fill();
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, W / 2, y - 2); g.restore();
}
const between = (t, a, b) => t >= a && t < b;
overlay((g, t) => {
  if (between(t, T('Monday'), T('And', 2))) pill(g, 'MONDAY');
  if (between(t, T('And', 2), T('So'))) pill(g, 'LAST SPRING');
  if (between(t, T('So'), T('My', 3))) pill(g, 'FRIDAY');
  if (between(t, T('Noon'), T('Three'))) pill(g, '12:00 PM');
  if (between(t, T('Three'), T('Then', 1))) pill(g, '3:00 PM');
  if (t >= T('The', 11)) { const s = Math.max(1, Math.ceil(60 - (t - T('The', 11)) * 4)); pill(g, `SUNSET 0:${String(Math.min(59, s)).padStart(2, '0')}`, '#b3261e'); }
  if (t > END_T - .5) { g.fillStyle = `rgba(0,0,0,${clamp((t - (END_T - .5)) / .32)})`; g.fillRect(0, 0, W, H); }
});

run(S.map(([a, fn], i) => [a, S[i + 1]?.[0] ?? Infinity, fn]), { whip: 0, whipAmount: 0, tail: 2.0 });
