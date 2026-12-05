// The torch the player holds out to the left, and the dust that drifts in its light. No hand is drawn: the
// one tried looked wrong.
import type * as THREE from 'three';
import { clamp } from '../clock.ts';
import { rnd } from '../scene/math.ts';
import { BEHIND, DEPTH, REACH } from './measures.ts';
import { glowSheet } from './sheets.ts';
import { flame, type Site } from './site.ts';
import { T } from './three.ts';

const MOTES = 240;

// scattered through a box that drifts along with the torch
function motes(): Float32Array {
  return new Float32Array(MOTES * 3).map((_, i) => {
    if (i % 3 == 0) return rnd(-520, 520);
    if (i % 3 == 1) return rnd(-140, 140);
    return rnd(-DEPTH, DEPTH + 60);
  });
}

export function holdTorch(site: Site): void {
  const { world, play, wide, dark, hot } = site;

  const fire = new T.PointLight(0xffac68, 0, dark ? 640 : 820, 1.4);
  world.add(fire);
  if (wide) {
    fire.castShadow = true;
    fire.shadow.mapSize.set(1024, 1024);
    fire.shadow.camera.near = 8;
    fire.shadow.camera.far = 820;
    fire.shadow.bias = -0.004;
    fire.shadow.radius = 3;
  }

  const held = new T.Group();
  world.add(held);
  const piece = (geo: THREE.BufferGeometry, color: number, y: number) => {
    const m = new T.Mesh(geo, new T.MeshStandardMaterial({ color, roughness: 0.9 }));
    m.position.y = y;
    held.add(m);
  };
  const blaze = flame(26);
  held.add(blaze);
  piece(new T.CylinderGeometry(1.7, 2.3, 90, 10), 0x3a2414, -39); // the shaft runs down out of view
  piece(new T.CylinderGeometry(4.2, 3, 12, 12), 0x1d1410, 12); // the wrapped head the flame sits on

  const adrift = new T.BufferGeometry();
  adrift.setAttribute('position', new T.BufferAttribute(motes(), 3));
  const dust = new T.Points(
    adrift,
    new T.PointsMaterial({
      map: glowSheet(),
      color: 0xffdcaa,
      size: 5,
      transparent: true,
      opacity: 0.4,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  );
  world.add(dust);

  let close = 0; // held this near a door the flame would bleach the signs, so its light is damped
  site.live.push(t => {
    const { torch, torches, eyes } = play;
    const { cam } = eyes;
    close += (+!!eyes.reading - close) * 0.06;

    const flick = 1 + 0.05 * Math.sin(t * 11) + 0.04 * Math.sin(t * 17.3 + 1) + 0.03 * Math.sin(t * 29.1);
    const x = cam.x - BEHIND + REACH;
    const y = eyes.eyeY - 22;

    held.position.set(x, y, cam.hand);
    held.visible = cam.yaw < 0.2; // lowered while the player looks at Thot's wall
    fire.position.set(x, y + 24, cam.hand);
    fire.intensity = 1.85 * (1 - 0.5 * close) * flick * torch.lit * (0.52 + 0.16 * torches);

    const s = (0.55 + 0.45 * Math.sqrt(torch.lit)) * (0.8 + 0.07 * torches) * flick;
    blaze.position.set(-clamp(torch.vx / 260, -1, 1) * 3, 24, 0);
    blaze.scale.set(15 * s, 26 * s, 1);
    blaze.material.color.setScalar(hot(4.5));

    dust.position.set(torch.x + 300, -torch.y - 20 + Math.sin(t * 0.31) * 8, Math.sin(t * 0.23) * 14);
    dust.rotation.y = Math.sin(t * 0.05) * 0.1;
    dust.material.opacity = 0.42 * torch.lit;
  });
}
