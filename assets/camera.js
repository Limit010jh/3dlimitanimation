// The camera never stops: every shot gets a constant-speed orbit and push-in around whatever it is looking at.
// Use this look() in the story instead of core's, and pass the shot list through moving().
import { THREE, camera, look as coreLook } from './core.js';

let target = null;
export function look(p, tgt, fov, roll) { target = tgt.clone(); coreLook(p, tgt, fov, roll); }

const UP = new THREE.Vector3(0, 1, 0);
// shots: [[start, (t, u) => {...}], ...]; end = film length. Speeds are radians and fraction of distance per second.
export function moving(shots, { end, orbit = .085, push = .045 } = {}) {
  return shots.map(([a, fn], i) => [a, (t, u) => {
    target = null; fn(t, u);
    if (!target) return;
    const len = Math.max(.1, (shots[i + 1]?.[0] ?? end) - a), k = t - a - len / 2, side = i % 2 ? 1 : -1;
    const off = camera.position.clone().sub(target);
    off.applyAxisAngle(UP, side * k * Math.min(orbit, .28 / len) + Math.sin(t * 2.1) * .004);
    off.multiplyScalar(1 - k * Math.min(push, .22 / len));
    off.y += off.length() * Math.sin(t * 1.7) * .004;
    camera.position.copy(target).add(off); camera.lookAt(target);
  }]);
}
