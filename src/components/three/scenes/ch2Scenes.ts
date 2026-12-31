import * as THREE from 'three';
import {
  type BuiltScene,
  type LabMaterials,
  createFlange,
  flowColorBySpeed,
} from '../sceneUtils';

const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _pos = new THREE.Vector3();
const _scale = new THREE.Vector3(1, 1, 1);
const _col = new THREE.Color();

export function buildPipeFlowScene(mats: LabMaterials): BuiltScene {
  const root = new THREE.Group();
  const casingMeshes: THREE.Mesh[] = [];
  const yCenter = 1.45;
  const rPipe = 0.88;
  const pipeLen = 6.6;

  // Transparent glass circular pipe
  const pipeGeo = new THREE.CylinderGeometry(rPipe, rPipe, pipeLen, 36, 1, true);
  pipeGeo.rotateZ(Math.PI / 2);
  const pipeShell = new THREE.Mesh(pipeGeo, mats.glass.clone());
  pipeShell.position.y = yCenter;
  pipeShell.renderOrder = 3;
  root.add(pipeShell);
  casingMeshes.push(pipeShell);

  [-3.25, 3.25].forEach((x) => {
    const fl = createFlange(rPipe + 0.22, rPipe - 0.02, 0.16, 10, mats.darkSteel, mats.brass);
    fl.rotation.y = Math.PI / 2;
    fl.position.set(x, yCenter, 0);
    root.add(fl);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.35, yCenter - rPipe, 0.9), mats.castIron);
    leg.position.set(x * 0.78, (yCenter - rPipe) / 2, 0);
    root.add(leg);
  });

  // 3D velocity profile bars at x = 0 (vertical stack of cylinders stretching horizontally)
  const barCount = 13;
  const bars: THREE.Mesh[] = [];
  const barGeo = new THREE.CylinderGeometry(0.036, 0.036, 1, 10);
  barGeo.rotateZ(Math.PI / 2);
  for (let i = 0; i < barCount; i++) {
    const m = new THREE.Mesh(barGeo, mats.accentOrange.clone());
    bars.push(m);
    root.add(m);
  }
  const refPlane = new THREE.Mesh(
    new THREE.RingGeometry(rPipe - 0.05, rPipe, 32),
    mats.darkSteel
  );
  refPlane.rotation.y = Math.PI / 2;
  refPlane.position.set(-0.6, yCenter, 0);
  root.add(refPlane);

  // Instanced fluid particles
  const count = 200;
  const particles = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.052, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 }),
    count
  );
  particles.frustumCulled = false;
  root.add(particles);

  const pData = Array.from({ length: count }, (_, i) => ({
    u: i / count,
    radial: Math.sqrt(((i * 71) % 100) / 100) * 0.92,
    angle: ((i * 137.5) * Math.PI) / 180,
    phase: i * 0.37,
  }));

  return {
    root,
    casingMeshes,
    cameraPos: new THREE.Vector3(0.3, 2.5, 6.8),
    cameraTarget: new THREE.Vector3(0, yCenter, 0),
    focusTargets: {
      profile: new THREE.Vector3(-0.2, yCenter, 0),
      pipe: new THREE.Vector3(0, yCenter, 0),
      wall: new THREE.Vector3(0.8, yCenter + rPipe, 0),
    },
    labels: [
      { id: 'pf1', text: { en: 'Velocity Profile u(r)', ta: 'வேகப் பரவல் u(r)' }, position: new THREE.Vector3(-0.1, yCenter + 1.25, 0), tone: 'orange' },
      { id: 'pf2', text: { en: 'No-Slip Wall (u = 0)', ta: 'குழாய் சுவர் (u = 0)' }, position: new THREE.Vector3(1.8, yCenter - 1.05, 0), tone: 'blue' },
    ],
    update(dt, elapsed, params, options) {
      const Re = params.reynolds ?? 1800;
      const isTurb = Re > 4000;
      const turbFactor = THREE.MathUtils.clamp((Re - 2000) / 2000, 0, 1);
      (pipeShell.material as THREE.MeshPhysicalMaterial).opacity = options.cutaway ? 0.22 : 0.78;

      // Update 3D velocity profile bars: parabolic (laminar) -> 1/7th power law (turbulent)
      for (let i = 0; i < barCount; i++) {
        const frac = (i / (barCount - 1)) * 2 - 1; // -1 to +1
        const rAbs = Math.abs(frac);
        const uLam = Math.max(0.03, 1 - rAbs * rAbs);
        const uTurb = Math.max(0.03, Math.pow(Math.max(0, 1 - rAbs), 1 / 7));
        const uMix = THREE.MathUtils.lerp(uLam, uTurb, turbFactor);
        const barLen = uMix * (1.25 + turbFactor * 0.25);
        bars[i].scale.set(barLen, 1, 1);
        bars[i].position.set(-0.6 + barLen / 2, yCenter + frac * (rPipe - 0.08), 0);
        (bars[i].material as THREE.MeshStandardMaterial).color.copy(
          flowColorBySpeed(uMix * 0.9, _col)
        );
      }

      const speedScale = 0.08 + THREE.MathUtils.clamp(Re / 12000, 0.05, 1) * 0.22;
      for (let i = 0; i < count; i++) {
        const p = pData[i];
        const rNorm = p.radial;
        const uProfile = THREE.MathUtils.lerp(
          1 - rNorm * rNorm * 0.85,
          Math.pow(Math.max(0.05, 1 - rNorm), 1 / 7),
          turbFactor
        );
        p.u = (p.u + dt * speedScale * (0.35 + uProfile)) % 1;
        const x = -pipeLen / 2 + p.u * pipeLen;
        const jitterR = turbFactor * 0.14 * Math.sin(elapsed * 5.2 + p.phase);
        const jitterZ = turbFactor * 0.14 * Math.cos(elapsed * 4.4 + p.phase);
        const nr = Math.min(rPipe * 0.9, rPipe * 0.9 * rNorm + jitterR);
        _pos.set(x, yCenter + Math.sin(p.angle) * nr, Math.cos(p.angle) * nr + jitterZ);
        const s = isTurb ? 0.95 : 0.85;
        _scale.set(s * (0.9 + uProfile * 0.7), s, s);
        _mat4.compose(_pos, _quat, _scale);
        particles.setMatrixAt(i, _mat4);
        particles.setColorAt(i, flowColorBySpeed(uProfile * 0.88, _col));
      }
      particles.instanceMatrix.needsUpdate = true;
      if (particles.instanceColor) particles.instanceColor.needsUpdate = true;
    },
  };
}

export function buildPipeNetworkScene(mats: LabMaterials): BuiltScene {
  const root = new THREE.Group();
  const casingMeshes: THREE.Mesh[] = [];

  // Back row: Series Pipes (z = -1.2)
  const makePipe = (r: number, len: number, x: number, y: number, z: number, mat: THREE.Material) => {
    const g = new THREE.CylinderGeometry(r, r, len, 24, 1, true);
    g.rotateZ(Math.PI / 2);
    const m = new THREE.Mesh(g, mat);
    m.position.set(x, y, z);
    m.renderOrder = 3;
    root.add(m);
    casingMeshes.push(m);
    return m;
  };

  makePipe(0.42, 2.3, -1.9, 1.5, -1.3, mats.glass.clone());
  makePipe(0.24, 2.0, 0.25, 1.5, -1.3, mats.glass.clone());
  makePipe(0.36, 1.9, 2.2, 1.5, -1.3, mats.glass.clone());

  // Junction flanges for series
  const flS1 = createFlange(0.55, 0.22, 0.14, 6, mats.brass, mats.darkSteel);
  flS1.rotation.y = Math.PI / 2;
  flS1.position.set(-0.75, 1.5, -1.3);
  const flS2 = createFlange(0.48, 0.22, 0.14, 6, mats.brass, mats.darkSteel);
  flS2.rotation.y = Math.PI / 2;
  flS2.position.set(1.25, 1.5, -1.3);
  root.add(flS1, flS2);

  // Front row: Parallel Pipes (z = 1.1)
  makePipe(0.34, 1.4, -2.55, 1.2, 1.1, mats.glass.clone());
  makePipe(0.34, 1.4, 2.55, 1.2, 1.1, mats.glass.clone());
  makePipe(0.28, 3.6, 0, 1.82, 1.1, mats.glass.clone());
  makePipe(0.18, 3.6, 0, 0.6, 1.1, mats.glass.clone());

  // Vertical manifolds
  [-1.85, 1.85].forEach((x) => {
    const man = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 1.55, 20), mats.darkSteel);
    man.position.set(x, 1.2, 1.1);
    root.add(man);
  });

  // Ground support slab
  const slab = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.12, 4.2), mats.castIron);
  slab.position.set(0, 0.06, -0.1);
  root.add(slab);

  // Animated particles for both networks
  const count = 180;
  const particles = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.052, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 }),
    count
  );
  particles.frustumCulled = false;
  root.add(particles);

  const pData = Array.from({ length: count }, (_, i) => ({
    u: (i % 60) / 60,
    branch: i < 90 ? 'series' : i < 140 ? 'parTop' : 'parBot',
    angle: ((i * 137.5) * Math.PI) / 180,
    r: 0.65 * Math.sqrt(((i * 47) % 100) / 100),
  }));

  return {
    root,
    casingMeshes,
    cameraPos: new THREE.Vector3(0.5, 3.5, 7.6),
    cameraTarget: new THREE.Vector3(0, 1.25, 0),
    focusTargets: {
      series: new THREE.Vector3(0, 1.5, -1.3),
      parallel: new THREE.Vector3(0, 1.2, 1.1),
      manifold: new THREE.Vector3(-1.85, 1.2, 1.1),
    },
    labels: [
      { id: 'sn1', text: { en: 'Series: Q constant, hf adds', ta: 'தொடர்: Q சமம், hf கூடும்' }, position: new THREE.Vector3(0, 2.3, -1.3), tone: 'amber' },
      { id: 'sn2', text: { en: 'Parallel: hf equal, Q splits', ta: 'இணை: hf சமம், Q பிரியும்' }, position: new THREE.Vector3(0, 2.4, 1.1), tone: 'blue' },
    ],
    update(dt, _elapsed, params, options) {
      const f = params.frictionF ?? 0.008;
      casingMeshes.forEach((m) => {
        (m.material as THREE.MeshPhysicalMaterial).opacity = options.cutaway ? 0.22 : 0.72;
      });
      const base = 0.12 + (0.02 - f) * 4.2;

      for (let i = 0; i < count; i++) {
        const p = pData[i];
        let x = 0, y = 0, z = 0, spd = 0.35;
        if (p.branch === 'series') {
          const xCur = -3.0 + p.u * 6.0;
          const mult = xCur > -0.75 && xCur < 1.25 ? 2.1 : 1.0;
          p.u = (p.u + dt * base * mult) % 1;
          x = -3.0 + p.u * 6.0;
          const rad = x > -0.75 && x < 1.25 ? 0.17 : 0.28;
          y = 1.5 + Math.sin(p.angle) * rad * p.r;
          z = -1.3 + Math.cos(p.angle) * rad * p.r;
          spd = mult > 1.5 ? 0.92 : 0.24;
        } else if (p.branch === 'parTop') {
          p.u = (p.u + dt * base * 1.15) % 1;
          x = -1.8 + p.u * 3.6;
          y = 1.82 + Math.sin(p.angle) * 0.18 * p.r;
          z = 1.1 + Math.cos(p.angle) * 0.18 * p.r;
          spd = 0.42;
        } else {
          p.u = (p.u + dt * base * 0.72) % 1;
          x = -1.8 + p.u * 3.6;
          y = 0.6 + Math.sin(p.angle) * 0.11 * p.r;
          z = 1.1 + Math.cos(p.angle) * 0.11 * p.r;
          spd = 0.18;
        }
        _pos.set(x, y, z);
        _scale.set(1, 1, 1);
        _mat4.compose(_pos, _quat, _scale);
        particles.setMatrixAt(i, _mat4);
        particles.setColorAt(i, flowColorBySpeed(spd, _col));
      }
      particles.instanceMatrix.needsUpdate = true;
      if (particles.instanceColor) particles.instanceColor.needsUpdate = true;
    },
  };
}
