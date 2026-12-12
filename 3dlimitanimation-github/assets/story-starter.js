// Starter: the narrator in the small-town plaza. Replace the shots; see references/example-story.js in the 3dlimitanimation skill.
import { V, wi, C, run, onReset, look, lerp } from './core.js';
import { cast, pose, POSES } from './kits/characters.js';
import { town } from './kits/sets.js';
import { lightSet, focusOn } from './kits/lighting.js';
import { shopRing } from './town.js';

await document.fonts.load('800 84px Pop');
const T = (w, n = 1) => Math.max(0, C(wi(w, n)));   // cut just before the n-th time a word is spoken

town(0, 0, { seed: 7 });
shopRing(0, 0);
const hero = cast('hero', { shirt: '#2f6fd6' }); hero.scale.setScalar(.84);
onReset(() => { hero.visible = false; });

const S = [
  [0, (t, u) => {
    lightSet('paperDay', V(0, 0, 4), { span: 30, fill: 1.2 });
    hero.visible = true; hero.position.set(1.5, 0, 6); hero.rotation.y = -.15; pose(hero, { ...POSES.idle(t), e: 'worried' });
    look(V(.5, 9, lerp(30, 26, u)), V(.5, 3, 5), 44); focusOn(V(1, 3, 6), .0008);
  }],
];
run(S.map(([a, fn], i) => [a, S[i + 1]?.[0] ?? Infinity, fn]), { whip: 0, whipAmount: 0, tail: 2.0 });
