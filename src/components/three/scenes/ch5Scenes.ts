import * as THREE from 'three';
import {
  type BuiltScene,
  type LabMaterials,
  createArrow3D,
  createFlange,
  flowColorBySpeed,
} from '../sceneUtils';

const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _pos = new THREE.Vector3();
const _scale = new THREE.Vector3(1, 1, 1);
const _col = new THREE.Color();

function createImpellerStage(mats: LabMaterials): {
  group: THREE.Group;
  impeller: THREE.Group;
  casing: THREE.Mesh;
} {
  const group = new THREE.Group();

  // Transparent volute casing
  const volute = new THREE.Mesh(
    new THREE.CylinderGeometry(1.58, 1.58, 0.78, 36),
    mats.glass.clone()
  );
  volute.rotation.x = Math.PI / 2;
  volute.renderOrder = 3;
  group.add(volute);

  // Delivery nozzle pointing upward tangentially
  const delPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 1.45, 22), mats.glass.clone());
  delPipe.position.set(1.22, 1.35, 0);
  group.add(delPipe);
  const delFl = createFlange(0.46, 0.3, 0.1, 6, mats.darkSteel, mats.brass);
  delFl.rotation.x = Math.PI / 2;
  delFl.position.set(1.22, 2.05, 0);
  group.add(delFl);

  // Suction pipe entering axially from front
  const sucPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.2, 22), mats.glass.clone());
  sucPipe.rotation.x = Math.PI / 2;
  sucPipe.position.set(0, 0, 0.92);
  group.add(sucPipe);

  // Backward-curved impeller
  const impeller = new THREE.Group();
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.56, 20), mats.darkSteel);
  hub.rotation.x = Math.PI / 2;
  impeller.add(hub);
  const backShroud = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.12, 0.08, 30), mats.castIron);
  backShroud.rotation.x = Math.PI / 2;
  backShroud.position.z = -0.22;
  impeller.add(backShroud);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const vane = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.08, 0.42), mats.brass);
    vane.position.set(Math.cos(a) * 0.68, Math.sin(a) * 0.68, 0);
    vane.rotation.z = a - 0.55; // Backward curved
    impeller.add(vane);
  }
  group.add(impeller);

  return { group, impeller, casing: volute };
}

export function buildCentrifugalScene(mats: LabMaterials): BuiltScene {
  const root = new THREE.Group();
  const casingMeshes: THREE.Mesh[] = [];
  const yCenter = 1.68;

  const stageA = createImpellerStage(mats);
  stageA.group.position.set(0, yCenter, 0);
  root.add(stageA.group);
  casingMeshes.push(stageA.casing);

  const stageB = createImpellerStage(mats);
  stageB.group.position.set(2.45, yCenter, 0);
  stageB.group.visible = false;
  root.add(stageB.group);
  casingMeshes.push(stageB.casing);

  // Connecting manifold shown in series/parallel
  const linkPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 2.4, 16), mats.accentBlue);
  linkPipe.rotation.z = Math.PI / 2;
  linkPipe.position.set(1.22, yCenter + 1.5, 0);
  linkPipe.visible = false;
  root.add(linkPipe);

  // Base support
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.16, 1.8), mats.castIron);
  base.position.set(0, 0.08, 0);
  root.add(base);

  // Pressure particles
  const count = 120;
  const particles = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.052, 7, 7),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 }),
    count
  );
  particles.frustumCulled = false;
  root.add(particles);
  const pData = Array.from({ length: count }, (_, i) => ({ u: i / count, ang: i * 1.1 }));

  // Cavitation bubbles at impeller eye
  const cavCount = 50;
  const cav = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 8, 8), mats.bubble, cavCount);
  cav.frustumCulled = false;
  root.add(cav);

  return {
    root,
    casingMeshes,
    cameraPos: new THREE.Vector3(1.1, 2.7, 6.8),
    cameraTarget: new THREE.Vector3(0.35, yCenter + 0.15, 0),
    focusTargets: {
      suction: new THREE.Vector3(0, yCenter, 0.9),
      impeller: new THREE.Vector3(0, yCenter, 0),
      volute: new THREE.Vector3(1.2, yCenter + 0.9, 0),
    },
    labels: [
      { id: 'cf1', text: { en: 'Suction Eye (Low P)', ta: 'உறிஞ்சு கண் (குறைந்த P)' }, position: new THREE.Vector3(0, yCenter - 0.1, 1.55), tone: 'blue' },
      { id: 'cf2', text: { en: 'Backward-Curved Impeller', ta: 'பின்நோக்கி வளைந்த இம்பெல்லர்' }, position: new THREE.Vector3(-1.35, yCenter + 0.4, 0), tone: 'amber' },
      { id: 'cf3', text: { en: 'Delivery Head (High P)', ta: 'வெளியேற்று தலை (அதிக P)' }, position: new THREE.Vector3(1.22, yCenter + 2.35, 0), tone: 'orange' },
    ],
    update(dt, elapsed, params, options) {
      const rpm = params.pumpRpm ?? 1100;
      const mode = Math.round(params.multistageMode ?? 0); // 0: Single, 1: Series, 2: Parallel
      const isMulti = mode > 0;

      stageA.group.position.x = isMulti ? -1.45 : 0;
      stageB.group.visible = isMulti;
      stageB.group.position.x = 1.45;
      linkPipe.visible = isMulti;
      linkPipe.position.x = 0;
      linkPipe.position.y = mode === 1 ? yCenter + 1.0 : yCenter + 2.0;

      const omega = (rpm / 500) * 1.65;
      stageA.impeller.rotation.z -= dt * omega;
      stageB.impeller.rotation.z -= dt * omega;

      casingMeshes.forEach((m) => {
        (m.material as THREE.MeshPhysicalMaterial).opacity = options.cutaway ? 0.22 : 0.78;
      });

      const cx = stageA.group.position.x;
      for (let i = 0; i < count; i++) {
        const p = pData[i];
        p.u = (p.u + dt * (0.28 + rpm / 4200)) % 1;
        if (p.u < 0.35) {
          const t = p.u / 0.35;
          _pos.set(cx, yCenter, 1.45 - t * 1.4);
          _col.setHex(0x0284c7);
        } else if (p.u < 0.78) {
          const t = (p.u - 0.35) / 0.43;
          const r = THREE.MathUtils.lerp(0.25, 1.32, t);
          const a = p.ang - t * 2.4 - elapsed * 2.1;
          _pos.set(cx + Math.cos(a) * r, yCenter + Math.sin(a) * r, 0);
          flowColorBySpeed(t, _col);
        } else {
          const t = (p.u - 0.78) / 0.22;
          _pos.set(cx + 1.22, yCenter + 0.55 + t * 1.6, 0);
          _col.setHex(0xf97316);
        }
        _scale.setScalar(0.9);
        _mat4.compose(_pos, _quat, _scale);
        particles.setMatrixAt(i, _mat4);
        particles.setColorAt(i, _col);
      }
      particles.instanceMatrix.needsUpdate = true;
      if (particles.instanceColor) particles.instanceColor.needsUpdate = true;

      cav.visible = options.cavitation;
      if (options.cavitation) {
        for (let i = 0; i < cavCount; i++) {
          const a = elapsed * 3.8 + i * 0.6;
          const r = 0.25 + (i % 4) * 0.12;
          _pos.set(cx + Math.cos(a) * r, yCenter + Math.sin(a) * r, 0.25 + Math.sin(elapsed * 5 + i) * 0.16);
          _scale.setScalar(0.45 + 0.45 * Math.abs(Math.sin(elapsed * 9 + i)));
          _mat4.compose(_pos, _quat, _scale);
          cav.setMatrixAt(i, _mat4);
        }
        cav.instanceMatrix.needsUpdate = true;
      }
    },
  };
}

export function buildReciprocatingScene(mats: LabMaterials): BuiltScene {
  const root = new THREE.Group();
  const casingMeshes: THREE.Mesh[] = [];
  const yMid = 1.45;

  // Crankshaft wheel on the left
  const crankGroup = new THREE.Group();
  crankGroup.position.set(-2.1, yMid, 0);
  const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.22, 28), mats.darkSteel);
  wheel.rotation.x = Math.PI / 2;
  const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.34, 14), mats.brass);
  pin.rotation.x = Math.PI / 2;
  pin.position.set(0.48, 0, 0.06);
  crankGroup.add(wheel, pin);
  root.add(crankGroup);

  // Cutaway Cylinder
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 2.2, 30, 1, true), mats.glass.clone());
  cyl.rotation.z = Math.PI / 2;
  cyl.position.set(1.0, yMid, 0);
  cyl.renderOrder = 3;
  root.add(cyl);
  casingMeshes.push(cyl);

  const endCap = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.12, 28), mats.castIron);
  endCap.rotation.z = Math.PI / 2;
  endCap.position.set(2.12, yMid, 0);
  root.add(endCap);

  // Connecting rod + Piston
  const rod = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.12, 0.1), mats.steel);
  const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.57, 0.57, 0.28, 24), mats.brass);
  piston.rotation.z = Math.PI / 2;
  const pistonRod = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 1.35, 14), mats.steel);
  pistonRod.rotation.z = Math.PI / 2;
  root.add(rod, piston, pistonRod);

  // Fluid fill inside cylinder
  const fluidCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 1, 24), mats.water);
  fluidCyl.rotation.z = Math.PI / 2;
  root.add(fluidCyl);

  // Suction pipe (bottom) & Delivery pipe (top)
  const sucPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.15, 16), mats.accentBlue);
  sucPipe.position.set(1.82, yMid - 0.85, 0);
  const delPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.35, 16), mats.accentOrange);
  delPipe.position.set(1.82, yMid + 1.0, 0);
  root.add(sucPipe, delPipe);

  // Valve indicators
  const vSuc = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.22, 14), mats.accentGreen);
  vSuc.position.set(1.82, yMid - 0.58, 0);
  const vDel = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.22, 14), mats.accentGreen);
  vDel.position.set(1.82, yMid + 0.62, 0);
  root.add(vSuc, vDel);

  // Optional Air Vessel on Delivery Line
  const airVesselGroup = new THREE.Group();
  airVesselGroup.position.set(2.65, yMid + 1.25, 0);
  const avShell = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.65, 12, 22), mats.glass.clone());
  avShell.renderOrder = 4;
  const avWater = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.45, 20), mats.water);
  avWater.position.y = -0.32;
  const avConn = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.85, 12), mats.darkSteel);
  avConn.rotation.z = Math.PI / 2;
  avConn.position.set(-0.48, -0.25, 0);
  airVesselGroup.add(avShell, avWater, avConn);
  root.add(airVesselGroup);

  // Ground base
  const base = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.16, 1.5), mats.castIron);
  base.position.set(0.2, 0.08, 0);
  root.add(base);

  let theta = 0;

  return {
    root,
    casingMeshes,
    cameraPos: new THREE.Vector3(0.4, 2.55, 7.2),
    cameraTarget: new THREE.Vector3(0.3, 1.55, 0),
    focusTargets: {
      crank: new THREE.Vector3(-2.1, yMid, 0),
      valves: new THREE.Vector3(1.82, yMid + 0.4, 0),
      airVessel: new THREE.Vector3(2.65, yMid + 1.25, 0),
    },
    labels: [
      { id: 'rc1', text: { en: 'Crank (L = 2r)', ta: 'கிராங்க் (L = 2r)' }, position: new THREE.Vector3(-2.1, yMid + 1.0, 0), tone: 'amber' },
      { id: 'rc2', text: { en: 'Suction & Delivery Valves', ta: 'உறிஞ்சு & வெளியேற்று வால்வுகள்' }, position: new THREE.Vector3(1.45, yMid + 1.85, 0), tone: 'green' },
      { id: 'rc3', text: { en: 'Air Vessel Cushion', ta: 'காற்றுக் கலம்' }, position: new THREE.Vector3(2.65, yMid + 2.2, 0), tone: 'blue' },
    ],
    update(dt, _elapsed, params, options) {
      const rpm = params.pumpRpm ?? 1100;
      const hasAV = (params.airVessel ?? 1) > 0.5;
      airVesselGroup.visible = hasAV;
      (cyl.material as THREE.MeshPhysicalMaterial).opacity = options.cutaway ? 0.22 : 0.78;

      const r = 0.48;
      const speed = 1.2 + (rpm / 1800) * 2.4;
      theta += dt * speed;
      crankGroup.rotation.z = theta;

      const px = -2.1 + Math.cos(theta) * r;
      const py = yMid + Math.sin(theta) * r;
      const pistonX = 0.95 + Math.cos(theta) * r;
      piston.position.set(pistonX, yMid, 0);
      pistonRod.position.set(pistonX - 0.68, yMid, 0);

      // Connecting rod spans crank pin to crosshead end
      const crossX = pistonX - 1.32;
      rod.position.set((px + crossX) / 2, (py + yMid) / 2, 0.08);
      rod.rotation.z = Math.atan2(yMid - py, crossX - px);

      // Fluid column compresses/expands on right of piston
      const len = Math.max(0.18, 2.02 - (pistonX + 0.14));
      fluidCyl.scale.set(1, len, 1);
      fluidCyl.position.set(2.04 - len / 2, yMid, 0);

      const isSuction = Math.sin(theta) > 0;
      (vSuc.material as THREE.MeshStandardMaterial).color.setHex(isSuction ? 0x10b981 : 0x64748b);
      (vDel.material as THREE.MeshStandardMaterial).color.setHex(isSuction ? 0x64748b : 0xf97316);
      vSuc.position.y = yMid - 0.58 + (isSuction ? 0.08 : 0);
      vDel.position.y = yMid + 0.62 + (isSuction ? 0 : 0.08);

      if (hasAV) {
        const avPulse = 0.42 + Math.sin(theta * 2) * 0.12;
        avWater.scale.y = avPulse;
      }
    },
  };
}

function createGearMesh(teeth: number, outerR: number, innerR: number, depth: number, mat: THREE.Material): THREE.Mesh {
  const shape = new THREE.Shape();
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * Math.PI * 2;
    const a1 = ((i + 0.22) / teeth) * Math.PI * 2;
    const a2 = ((i + 0.48) / teeth) * Math.PI * 2;
    const a3 = ((i + 0.72) / teeth) * Math.PI * 2;
    const x0 = Math.cos(a0) * innerR, y0 = Math.sin(a0) * innerR;
    if (i === 0) shape.moveTo(x0, y0);
    else shape.lineTo(x0, y0);
    shape.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
    shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    shape.lineTo(Math.cos(a3) * innerR, Math.sin(a3) * innerR);
  }
  shape.closePath();
  const hole = new THREE.Path();
  hole.absarc(0, 0, 0.2, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.015 });
  geo.center();
  return new THREE.Mesh(geo, mat);
}

function createLobeMesh(lobes: number, baseR: number, amp: number, depth: number, mat: THREE.Material): THREE.Mesh {
  const shape = new THREE.Shape();
  const segs = 72;
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    const r = baseR + Math.cos(a * lobes) * amp;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.02 });
  geo.center();
  return new THREE.Mesh(geo, mat);
}

export function buildRotaryScene(mats: LabMaterials): BuiltScene {
  const root = new THREE.Group();
  const casingMeshes: THREE.Mesh[] = [];
  const yMid = 1.65;

  // Shared outer housing frame
  const housing = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.35, 1.0), mats.glass.clone());
  housing.position.set(0, yMid, 0);
  housing.renderOrder = 3;
  root.add(housing);
  casingMeshes.push(housing);

  // Suction/Delivery port arrows
  const arrIn = createArrow3D(new THREE.Vector3(1, 0, 0), 0.75, 0x0284c7, 0.04);
  arrIn.position.set(-2.95, yMid, 0);
  const arrOut = createArrow3D(new THREE.Vector3(1, 0, 0), 0.75, 0xf97316, 0.04);
  arrOut.position.set(2.2, yMid, 0);
  root.add(arrIn, arrOut);

  // 1. Gear Pump Group
  const gearGroup = new THREE.Group();
  gearGroup.position.set(0, yMid, 0);
  const g1 = createGearMesh(10, 0.88, 0.65, 0.56, mats.brass);
  g1.position.x = -0.74;
  const g2 = createGearMesh(10, 0.88, 0.65, 0.56, mats.steel);
  g2.position.x = 0.74;
  g2.rotation.z = Math.PI / 10;
  gearGroup.add(g1, g2);
  root.add(gearGroup);

  // 2. Lobe Pump Group
  const lobeGroup = new THREE.Group();
  lobeGroup.position.set(0, yMid, 0);
  const l1 = createLobeMesh(3, 0.68, 0.25, 0.56, mats.accentBlue);
  l1.position.x = -0.74;
  const l2 = createLobeMesh(3, 0.68, 0.25, 0.56, mats.copper);
  l2.position.x = 0.74;
  l2.rotation.z = Math.PI / 3;
  lobeGroup.add(l1, l2);
  root.add(lobeGroup);

  // 3. Sliding Vane Pump Group
  const vaneGroup = new THREE.Group();
  vaneGroup.position.set(0, yMid, 0);
  const stator = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.12, 0.62, 36, 1, true), mats.darkSteel);
  stator.rotation.x = Math.PI / 2;
  const rotorPivot = new THREE.Group();
  rotorPivot.position.set(0, -0.22, 0); // Eccentric offset
  const rotor = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.56, 28), mats.steel);
  rotor.rotation.x = Math.PI / 2;
  rotorPivot.add(rotor);
  const vanes: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const v = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.52), mats.brass);
    vanes.push(v);
    rotorPivot.add(v);
  }
  vaneGroup.add(stator, rotorPivot);
  root.add(vaneGroup);

  return {
    root,
    casingMeshes,
    cameraPos: new THREE.Vector3(0, 2.25, 6.2),
    cameraTarget: new THREE.Vector3(0, yMid, 0),
    focusTargets: {
      rotor: new THREE.Vector3(0, yMid, 0),
    },
    labels: [
      { id: 'rt1', text: { en: 'Suction Side (Low P)', ta: 'உறிஞ்சும் பக்கம்' }, position: new THREE.Vector3(-2.45, yMid + 0.55, 0), tone: 'blue' },
      { id: 'rt2', text: { en: 'Discharge Side (High P)', ta: 'வெளியேற்றும் பக்கம்' }, position: new THREE.Vector3(2.45, yMid + 0.55, 0), tone: 'orange' },
    ],
    update(dt, elapsed, params, options) {
      const rType = Math.round(params.rotaryType ?? 0); // 0: Gear, 1: Lobe, 2: Vane
      const speed = 1.0 + ((params.pumpRpm ?? 1100) / 1800) * 1.6;
      gearGroup.visible = rType === 0;
      lobeGroup.visible = rType === 1;
      vaneGroup.visible = rType === 2;
      (housing.material as THREE.MeshPhysicalMaterial).opacity = options.cutaway ? 0.18 : 0.65;

      g1.rotation.z += dt * speed;
      g2.rotation.z -= dt * speed;
      l1.rotation.z += dt * speed * 0.9;
      l2.rotation.z -= dt * speed * 0.9;

      // Sliding vanes extend/retract toward eccentric stator wall
      const baseAng = elapsed * speed;
      rotor.rotation.z = baseAng;
      for (let i = 0; i < 6; i++) {
        const a = baseAng + (i / 6) * Math.PI * 2;
        const ext = 0.68 + Math.sin(a) * 0.2;
        vanes[i].position.set(Math.cos(a) * (ext * 0.72), Math.sin(a) * (ext * 0.72), 0);
        vanes[i].rotation.z = a;
      }
    },
  };
}
