import * as THREE from 'three';
import {
  type BuiltScene,
  type LabMaterials,
  createArrow3D,
  flowColorBySpeed,
} from '../sceneUtils';

const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _pos = new THREE.Vector3();
const _scale = new THREE.Vector3(1, 1, 1);
const _col = new THREE.Color();

export function buildPeltonScene(mats: LabMaterials): BuiltScene {
  const root = new THREE.Group();
  const casingMeshes: THREE.Mesh[] = [];
  const wheelY = 1.9;

  // Transparent cutaway outer housing
  const casingGeo = new THREE.CylinderGeometry(1.92, 1.92, 1.15, 36, 1, false);
  casingGeo.rotateX(Math.PI / 2);
  const casing = new THREE.Mesh(casingGeo, mats.glass.clone());
  casing.position.set(0, wheelY, 0);
  casing.renderOrder = 3;
  root.add(casing);
  casingMeshes.push(casing);

  // Runner wheel assembly
  const runnerGroup = new THREE.Group();
  runnerGroup.position.set(0, wheelY, 0);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.12, 0.24, 32), mats.darkSteel);
  disc.rotation.x = Math.PI / 2;
  runnerGroup.add(disc);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.85, 18), mats.steel);
  shaft.rotation.x = Math.PI / 2;
  runnerGroup.add(shaft);

  // 16 Double-Hemispherical Buckets around perimeter
  const bucketCount = 16;
  const cupGeo = new THREE.SphereGeometry(0.22, 14, 10, 0, Math.PI, 0, Math.PI * 0.72);
  for (let i = 0; i < bucketCount; i++) {
    const a = (i / bucketCount) * Math.PI * 2;
    const bGroup = new THREE.Group();
    const cupL = new THREE.Mesh(cupGeo, mats.brass);
    cupL.position.z = -0.14;
    cupL.rotation.y = Math.PI / 2;
    const cupR = new THREE.Mesh(cupGeo, mats.brass);
    cupR.position.z = 0.14;
    cupR.rotation.y = Math.PI / 2;
    const splitter = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.045), mats.steel);
    bGroup.add(cupL, cupR, splitter);
    bGroup.position.set(Math.cos(a) * 1.24, Math.sin(a) * 1.24, 0);
    bGroup.rotation.z = a;
    runnerGroup.add(bGroup);
  }
  root.add(runnerGroup);

  // Nozzle housing + Spear Valve Governing Mechanism
  const nozzleY = wheelY - 1.24;
  const nozzlePipe = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 1.8, 22), mats.castIron);
  nozzlePipe.rotation.z = Math.PI / 2;
  nozzlePipe.position.set(-2.55, nozzleY, 0);
  root.add(nozzlePipe);

  const nozzleCone = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.28, 0.65, 22), mats.brass);
  nozzleCone.rotation.z = -Math.PI / 2;
  nozzleCone.position.set(-1.35, nozzleY, 0);
  root.add(nozzleCone);

  // Spear needle that slides axially
  const spearGroup = new THREE.Group();
  const spearRod = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.9, 14), mats.steel);
  spearRod.rotation.z = Math.PI / 2;
  spearRod.position.x = -2.3;
  const spearTip = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.55, 18), mats.accentOrange);
  spearTip.rotation.z = -Math.PI / 2;
  spearTip.position.x = -1.1;
  spearGroup.add(spearRod, spearTip);
  spearGroup.position.y = nozzleY;
  root.add(spearGroup);

  // Water Jet Core
  const jetMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.25, 16), mats.accentBlue);
  jetMesh.rotation.z = Math.PI / 2;
  jetMesh.position.set(-0.52, nozzleY, 0);
  root.add(jetMesh);

  // Rotation arrow (green)
  const rotArrow = createArrow3D(new THREE.Vector3(0, 1, 0), 0.72, 0x10b981, 0.032);
  rotArrow.position.set(1.75, wheelY + 0.1, 0.65);
  root.add(rotArrow);

  // Ground pedestal base
  const ped = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.18, 1.4), mats.castIron);
  ped.position.set(0, 0.09, 0);
  root.add(ped);

  // Jet & splash particles
  const count = 130;
  const particles = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.048, 7, 7),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.22 }),
    count
  );
  particles.frustumCulled = false;
  root.add(particles);
  const pData = Array.from({ length: count }, (_, i) => ({
    u: i / count,
    side: i % 2 === 0 ? 1 : -1,
    spread: (((i * 43) % 100) / 100 - 0.5) * 0.12,
  }));

  return {
    root,
    casingMeshes,
    cameraPos: new THREE.Vector3(-0.8, 2.5, 7.1),
    cameraTarget: new THREE.Vector3(-0.35, wheelY - 0.25, 0),
    focusTargets: {
      spear: new THREE.Vector3(-1.35, nozzleY, 0),
      jet: new THREE.Vector3(-0.4, nozzleY, 0),
      buckets: new THREE.Vector3(0.0, nozzleY, 0),
    },
    labels: [
      { id: 'pw1', text: { en: 'Spear Valve Governor', ta: 'ஈட்டி வால்வு கட்டுப்பாடு' }, position: new THREE.Vector3(-1.75, nozzleY - 0.55, 0), tone: 'amber' },
      { id: 'pw2', text: { en: 'High-Speed Jet (V₁)', ta: 'அதிவேக தாரை (V₁)' }, position: new THREE.Vector3(-0.52, nozzleY + 0.35, 0), tone: 'orange' },
      { id: 'pw3', text: { en: 'Double-Hemispherical Buckets', ta: 'இரட்டை அரைக்கோள வாளிகள்' }, position: new THREE.Vector3(1.15, wheelY + 1.25, 0), tone: 'green' },
    ],
    update(dt, _elapsed, params, options) {
      const opening = (params.spearOpening ?? 75) / 100;
      const head = params.netHead ?? 85;
      const rpm = params.turbineRpm ?? 320;

      // Spear slides left (open) or right (closed)
      spearGroup.position.x = THREE.MathUtils.lerp(spearGroup.position.x, (1 - opening) * 0.42 - 0.15, Math.min(1, dt * 8));
      jetMesh.scale.set(0.45 + opening * 0.75, 1, 0.45 + opening * 0.75);

      const spinRate = (rpm / 320) * (0.45 + opening * 0.8) * Math.sqrt(head / 85) * 1.9;
      runnerGroup.rotation.z += dt * spinRate;
      (casing.material as THREE.MeshPhysicalMaterial).opacity = options.cutaway ? 0.18 : 0.72;

      for (let i = 0; i < count; i++) {
        const p = pData[i];
        p.u = (p.u + dt * (0.65 + Math.sqrt(head / 85) * 0.45)) % 1;
        if (p.u < 0.55) {
          const t = p.u / 0.55;
          _pos.set(-1.1 + t * 1.12, nozzleY + p.spread, p.spread * 0.5);
          _col.setHex(0x0ea5e9);
        } else {
          // Split sideways off the bucket splitter
          const t = (p.u - 0.55) / 0.45;
          _pos.set(0.02 - t * 0.55, nozzleY - t * 0.72, p.side * (0.12 + t * 0.92));
          _col.setHex(0x38bdf8);
        }
        _scale.set(0.85, 0.85, 0.85);
        _mat4.compose(_pos, _quat, _scale);
        particles.setMatrixAt(i, _mat4);
        particles.setColorAt(i, _col);
      }
      particles.instanceMatrix.needsUpdate = true;
      if (particles.instanceColor) particles.instanceColor.needsUpdate = true;
    },
  };
}

export function buildFrancisScene(mats: LabMaterials): BuiltScene {
  const root = new THREE.Group();
  const casingMeshes: THREE.Mesh[] = [];
  const yMid = 2.1;

  // Spiral volute casing built with variable-radius TubeGeometry
  const spiralPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 36; i++) {
    const t = i / 36;
    const a = t * Math.PI * 1.9;
    const r = 1.65 - t * 0.25;
    spiralPts.push(new THREE.Vector3(Math.cos(a) * r, yMid, Math.sin(a) * r));
  }
  const casingGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(spiralPts), 48, 0.42, 16, false);
  const casing = new THREE.Mesh(casingGeo, mats.glass.clone());
  casing.renderOrder = 3;
  root.add(casing);
  casingMeshes.push(casing);

  // Flared Draft Tube extending downward to tailrace
  const draftPts = [
    new THREE.Vector2(0.55, 0),
    new THREE.Vector2(0.62, 0.45),
    new THREE.Vector2(0.95, 1.5),
  ];
  const draftGeo = new THREE.LatheGeometry(draftPts, 28);
  draftGeo.rotateX(Math.PI);
  const draftTube = new THREE.Mesh(draftGeo, mats.glass.clone());
  draftTube.position.set(0, yMid - 0.15, 0);
  draftTube.renderOrder = 3;
  root.add(draftTube);
  casingMeshes.push(draftTube);

  // Tailrace water box
  const tailrace = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.35, 3.2), mats.water);
  tailrace.position.set(0, 0.18, 0);
  root.add(tailrace);

  // Adjustable Guide Vanes (12 pivoting brass vanes)
  const guideVanes: THREE.Mesh[] = [];
  const vaneGeo = new THREE.BoxGeometry(0.42, 0.52, 0.05);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const vane = new THREE.Mesh(vaneGeo, mats.brass);
    vane.position.set(Math.cos(a) * 0.98, yMid, Math.sin(a) * 0.98);
    vane.rotation.y = -a + 0.5;
    guideVanes.push(vane);
    root.add(vane);
  }

  // Central Runner + Vertical Shaft
  const runnerGroup = new THREE.Group();
  runnerGroup.position.set(0, yMid, 0);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.52, 0.18, 24), mats.darkSteel);
  crown.position.y = 0.25;
  runnerGroup.add(crown);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.54, 0.06), mats.copper);
    blade.position.set(Math.cos(a) * 0.45, -0.05, Math.sin(a) * 0.45);
    blade.rotation.y = -a + 0.85;
    blade.rotation.z = 0.35;
    runnerGroup.add(blade);
  }
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 2.2, 18), mats.steel);
  shaft.position.y = 1.25;
  runnerGroup.add(shaft);
  root.add(runnerGroup);

  // Swirling particles entering casing -> runner -> down draft tube
  const count = 140;
  const particles = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.05, 7, 7),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 }),
    count
  );
  particles.frustumCulled = false;
  root.add(particles);
  const pData = Array.from({ length: count }, (_, i) => ({ u: i / count, phase: i * 0.45 }));

  return {
    root,
    casingMeshes,
    cameraPos: new THREE.Vector3(3.6, 3.6, 6.4),
    cameraTarget: new THREE.Vector3(0, 1.65, 0),
    focusTargets: {
      casing: new THREE.Vector3(1.5, yMid, 0.8),
      guideVanes: new THREE.Vector3(0.95, yMid, 0),
      draftTube: new THREE.Vector3(0, 1.0, 0),
    },
    labels: [
      { id: 'fr1', text: { en: 'Spiral Volute Casing', ta: 'சுருள் உறை' }, position: new THREE.Vector3(1.65, yMid + 0.65, 0), tone: 'blue' },
      { id: 'fr2', text: { en: 'Adjustable Guide Vanes', ta: 'வழிகாட்டி இதழ்கள்' }, position: new THREE.Vector3(-0.95, yMid + 0.72, 0), tone: 'amber' },
      { id: 'fr3', text: { en: 'Draft Tube (Pressure Recovery)', ta: 'இழுவைக் குழாய்' }, position: new THREE.Vector3(0.95, 0.9, 0), tone: 'orange' },
    ],
    update(dt, _elapsed, params, options) {
      const alpha = ((params.alphaDeg ?? 20) * Math.PI) / 180;
      const rpm = params.turbineRpm ?? 320;
      const opening = (params.spearOpening ?? 75) / 100;

      guideVanes.forEach((v, idx) => {
        const a = (idx / 12) * Math.PI * 2;
        v.rotation.y = -a + alpha * 1.6 + 0.15;
      });
      runnerGroup.rotation.y += dt * (rpm / 220) * (0.5 + opening * 0.8);
      casingMeshes.forEach((m) => {
        (m.material as THREE.MeshPhysicalMaterial).opacity = options.cutaway ? 0.24 : 0.72;
      });

      for (let i = 0; i < count; i++) {
        const p = pData[i];
        p.u = (p.u + dt * (0.14 + opening * 0.18)) % 1;
        let x = 0, y = 0, z = 0, spd = 0.25;
        if (p.u < 0.55) {
          const t = p.u / 0.55;
          const ang = t * Math.PI * 2.2 + p.phase;
          const rad = THREE.MathUtils.lerp(1.55, 0.45, t);
          x = Math.cos(ang) * rad;
          z = Math.sin(ang) * rad;
          y = yMid + Math.sin(p.phase) * 0.16;
          spd = THREE.MathUtils.lerp(0.25, 0.92, t);
        } else {
          const t = (p.u - 0.55) / 0.45;
          const ang = p.phase + t * 2.8;
          const rad = THREE.MathUtils.lerp(0.45, 0.8, t);
          x = Math.cos(ang) * rad;
          z = Math.sin(ang) * rad;
          y = THREE.MathUtils.lerp(yMid - 0.2, 0.35, t);
          spd = THREE.MathUtils.lerp(0.85, 0.2, t);
        }
        _pos.set(x, y, z);
        _scale.set(0.85, 0.85, 0.85);
        _mat4.compose(_pos, _quat, _scale);
        particles.setMatrixAt(i, _mat4);
        particles.setColorAt(i, flowColorBySpeed(spd, _col));
      }
      particles.instanceMatrix.needsUpdate = true;
      if (particles.instanceColor) particles.instanceColor.needsUpdate = true;
    },
  };
}

export function buildKaplanScene(mats: LabMaterials): BuiltScene {
  const root = new THREE.Group();
  const casingMeshes: THREE.Mesh[] = [];

  // Cylindrical transparent shroud
  const shroud = new THREE.Mesh(
    new THREE.CylinderGeometry(1.38, 1.38, 3.1, 36, 1, true),
    mats.glass.clone()
  );
  shroud.position.y = 1.9;
  shroud.renderOrder = 3;
  root.add(shroud);
  casingMeshes.push(shroud);

  // Flanges top & bottom
  const ringTop = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.08, 12, 36), mats.darkSteel);
  ringTop.rotation.x = Math.PI / 2;
  ringTop.position.y = 3.45;
  const ringBot = ringTop.clone();
  ringBot.position.y = 0.35;
  root.add(ringTop, ringBot);

  // Runner hub + 4 adjustable propeller blades
  const runnerGroup = new THREE.Group();
  runnerGroup.position.y = 1.85;
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.28, 1.25, 24), mats.darkSteel);
  runnerGroup.add(hub);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.48, 20), mats.steel);
  cone.rotation.x = Math.PI;
  cone.position.y = -0.86;
  runnerGroup.add(cone);

  const blades: THREE.Mesh[] = [];
  const bladeGeo = new THREE.BoxGeometry(0.86, 0.055, 0.48);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const pivot = new THREE.Group();
    pivot.rotation.y = a;
    const b = new THREE.Mesh(bladeGeo, mats.brass);
    b.position.set(0.82, 0, 0);
    blades.push(b);
    pivot.add(b);
    runnerGroup.add(pivot);
  }
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.8, 18), mats.steel);
  shaft.position.y = 1.4;
  runnerGroup.add(shaft);
  root.add(runnerGroup);

  // Axial flow particles
  const count = 110;
  const particles = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.05, 7, 7),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.22 }),
    count
  );
  particles.frustumCulled = false;
  root.add(particles);
  const pData = Array.from({ length: count }, (_, i) => ({
    u: i / count,
    r: 0.52 + (((i * 61) % 100) / 100) * 0.72,
    ang: ((i * 137.5) * Math.PI) / 180,
  }));

  // Cavitation bubble swarm (visible when toggled)
  const cavCount = 60;
  const cavBubbles = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.068, 8, 8),
    mats.bubble,
    cavCount
  );
  cavBubbles.frustumCulled = false;
  root.add(cavBubbles);

  return {
    root,
    casingMeshes,
    cameraPos: new THREE.Vector3(3.4, 2.8, 6.2),
    cameraTarget: new THREE.Vector3(0, 1.85, 0),
    focusTargets: {
      blades: new THREE.Vector3(0.65, 1.85, 0),
      cavitation: new THREE.Vector3(0.85, 1.45, 0.4),
    },
    labels: [
      { id: 'kp1', text: { en: 'Adjustable Propeller Blades', ta: 'மாற்றத்தக்க உந்தி இதழ்கள்' }, position: new THREE.Vector3(1.45, 1.95, 0), tone: 'amber' },
      { id: 'kp2', text: { en: 'Axial Flow Entry', ta: 'அச்சு வழி நீர் நுழைவு' }, position: new THREE.Vector3(0, 3.65, 0), tone: 'blue' },
      { id: 'kp3', text: { en: 'Cavitation Tip Zone', ta: 'குழிவு உருவாக்க முனை' }, position: new THREE.Vector3(-1.3, 1.25, 0), tone: 'orange' },
    ],
    update(dt, elapsed, params, options) {
      const pitch = ((params.bladeAngle ?? 24) * Math.PI) / 180;
      const rpm = params.turbineRpm ?? 320;
      blades.forEach((b) => {
        b.rotation.x = pitch;
      });
      runnerGroup.rotation.y += dt * (rpm / 160);
      (shroud.material as THREE.MeshPhysicalMaterial).opacity = options.cutaway ? 0.2 : 0.72;

      for (let i = 0; i < count; i++) {
        const p = pData[i];
        p.u = (p.u + dt * 0.24) % 1;
        const y = THREE.MathUtils.lerp(3.4, 0.35, p.u);
        const swirl = p.u > 0.42 ? (p.u - 0.42) * 1.4 : 0;
        _pos.set(Math.cos(p.ang + swirl) * p.r, y, Math.sin(p.ang + swirl) * p.r);
        _scale.set(0.9, 1.25, 0.9);
        _mat4.compose(_pos, _quat, _scale);
        particles.setMatrixAt(i, _mat4);
        particles.setColorAt(i, flowColorBySpeed(y < 1.9 ? 0.78 : 0.22, _col));
      }
      particles.instanceMatrix.needsUpdate = true;
      if (particles.instanceColor) particles.instanceColor.needsUpdate = true;

      cavBubbles.visible = options.cavitation;
      if (options.cavitation) {
        for (let i = 0; i < cavCount; i++) {
          const ang = elapsed * 2.4 + i * 0.52;
          const r = 0.75 + (i % 5) * 0.1;
          const y = 1.15 + ((elapsed * 0.65 + i * 0.11) % 0.78);
          _pos.set(Math.cos(ang) * r, y, Math.sin(ang) * r);
          const sc = 0.45 + 0.65 * Math.sin(elapsed * 8 + i);
          _scale.setScalar(Math.max(0.2, sc));
          _mat4.compose(_pos, _quat, _scale);
          cavBubbles.setMatrixAt(i, _mat4);
        }
        cavBubbles.instanceMatrix.needsUpdate = true;
      }
    },
  };
}
