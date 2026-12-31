import * as THREE from 'three';
import { type BuiltScene, type LabMaterials, flowColorBySpeed } from '../sceneUtils';

const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _pos = new THREE.Vector3();
const _scale = new THREE.Vector3(1, 1, 1);
const _col = new THREE.Color();

function createSpillwayFlume(mats: LabMaterials): THREE.Group {
  const g = new THREE.Group();

  // Base channel slab
  const base = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.16, 1.4), mats.castIron);
  base.position.y = 0.08;
  g.add(base);

  // Side glass walls
  [-0.68, 0.68].forEach((z) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.15, 0.04), mats.glass.clone());
    wall.position.set(0, 0.72, z);
    wall.renderOrder = 3;
    g.add(wall);
  });

  // Ogee weir / spillway profile extruded
  const weirShape = new THREE.Shape();
  weirShape.moveTo(-0.7, 0);
  weirShape.lineTo(-0.7, 0.75);
  weirShape.quadraticCurveTo(-0.3, 0.92, 0.05, 0.62);
  weirShape.quadraticCurveTo(0.45, 0.18, 0.85, 0.04);
  weirShape.lineTo(0.85, 0);
  weirShape.closePath();

  const weirGeo = new THREE.ExtrudeGeometry(weirShape, {
    depth: 1.28,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.015,
    curveSegments: 20,
  });
  weirGeo.translate(0, 0, -0.64);
  const weir = new THREE.Mesh(weirGeo, mats.steel);
  weir.position.set(-0.2, 0.16, 0);
  g.add(weir);

  // Water reservoir block upstream
  const waterUp = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.82, 1.28), mats.water);
  waterUp.position.set(-1.22, 0.57, 0);
  g.add(waterUp);

  // Downstream tailwater
  const waterDn = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.24, 1.28), mats.water);
  waterDn.position.set(1.12, 0.28, 0);
  g.add(waterDn);

  return g;
}

export function buildScalingStudioScene(mats: LabMaterials): BuiltScene {
  const root = new THREE.Group();
  const casingMeshes: THREE.Mesh[] = [];

  // Prototype (full scale) on the left
  const proto = createSpillwayFlume(mats);
  proto.position.set(-2.0, 0, 0);
  root.add(proto);

  // Model (scaled dynamically by 1/Lr visually mapped) on the right
  const model = createSpillwayFlume(mats);
  model.position.set(2.15, 0, 0);
  root.add(model);

  // Ground pedestal markings
  const matFloor = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.04, 3.2), mats.darkSteel);
  matFloor.position.set(0.1, -0.02, 0);
  root.add(matFloor);

  // Water flow particles for both prototype and model
  const count = 120;
  const particles = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.05, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 }),
    count
  );
  particles.frustumCulled = false;
  root.add(particles);

  const pData = Array.from({ length: count }, (_, i) => ({
    u: (i % 60) / 60,
    isModel: i >= 60,
    zOff: (((i * 37) % 100) / 100 - 0.5) * 1.08,
  }));

  const getSpillY = (xLocal: number) => {
    if (xLocal < -0.7) return 0.96;
    if (xLocal < 0.0) return THREE.MathUtils.lerp(0.96, 0.88, (xLocal + 0.7) / 0.7);
    if (xLocal < 0.75) return THREE.MathUtils.lerp(0.88, 0.28, Math.pow(xLocal / 0.75, 0.75));
    return 0.28 + Math.sin(xLocal * 12) * 0.025;
  };

  return {
    root,
    casingMeshes,
    cameraPos: new THREE.Vector3(0.4, 3.2, 8.2),
    cameraTarget: new THREE.Vector3(0.05, 0.75, 0),
    focusTargets: {
      prototype: new THREE.Vector3(-2.0, 0.7, 0),
      model: new THREE.Vector3(2.15, 0.5, 0),
      flow: new THREE.Vector3(-1.8, 0.9, 0),
    },
    labels: [
      { id: 'sc1', text: { en: 'Prototype (Full Scale 1:1)', ta: 'மூலமாதிரி (முழு அளவு 1:1)' }, position: new THREE.Vector3(-2.0, 1.85, 0), tone: 'blue' },
      { id: 'sc2', text: { en: 'Hydraulic Model (1 : Lr)', ta: 'நீரியல் மாதிரி (1 : Lr)' }, position: new THREE.Vector3(2.15, 1.4, 0), tone: 'orange' },
    ],
    update(dt, _elapsed, params) {
      const Lr = params.scaleRatio ?? 3.5;
      const vp = params.protoVel ?? 5.0;
      const law = Math.round(params.lawIndex ?? 0); // 0: Fr, 1: Re, 2: Ma

      // Visual scale keeps model clearly inspectable even at Lr = 10
      const visualScale = THREE.MathUtils.clamp(1.0 / (0.8 + Lr * 0.16), 0.36, 0.85);
      model.scale.setScalar(THREE.MathUtils.lerp(model.scale.x, visualScale, Math.min(1, dt * 8)));

      // Velocity ratio Vr = Vp / Vm
      const Vr = law === 0 ? Math.sqrt(Lr) : law === 1 ? 1 / Lr : 1;
      const protoRate = 0.08 + vp * 0.032;
      const modelRate = THREE.MathUtils.clamp(protoRate / Math.max(0.4, Vr * 0.55), 0.04, 0.45);

      for (let i = 0; i < count; i++) {
        const p = pData[i];
        p.u = (p.u + dt * (p.isModel ? modelRate : protoRate)) % 1;
        const xLocal = -1.45 + p.u * 2.95;
        const yLocal = getSpillY(xLocal);
        const s = p.isModel ? model.scale.x : 1;
        const cx = p.isModel ? 2.15 : -2.0;
        _pos.set(cx + xLocal * s, yLocal * s, p.zOff * s);
        const pSize = p.isModel ? Math.max(0.55, s) : 1.0;
        _scale.set(pSize, pSize, pSize);
        _mat4.compose(_pos, _quat, _scale);
        particles.setMatrixAt(i, _mat4);
        const spd = xLocal > -0.2 && xLocal < 0.75 ? 0.85 : 0.2;
        particles.setColorAt(i, flowColorBySpeed(spd, _col));
      }
      particles.instanceMatrix.needsUpdate = true;
      if (particles.instanceColor) particles.instanceColor.needsUpdate = true;
    },
  };
}
