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

function createLatheVenturi(rIn: number, rThroat: number, half: boolean): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(rIn, -3.2),
    new THREE.Vector2(rIn, -2.0),
    new THREE.Vector2(rThroat, -0.45),
    new THREE.Vector2(rThroat, 0.45),
    new THREE.Vector2(THREE.MathUtils.lerp(rThroat, rIn, 0.5), 1.75),
    new THREE.Vector2(rIn, 3.0),
    new THREE.Vector2(rIn, 3.2),
  ];
  const geo = new THREE.LatheGeometry(pts, 36, 0, half ? Math.PI : Math.PI * 2);
  geo.rotateZ(-Math.PI / 2);
  return geo;
}

export function buildVenturimeterScene(mats: LabMaterials): BuiltScene {
  const root = new THREE.Group();
  const casingMeshes: THREE.Mesh[] = [];
  const yCenter = 1.45;

  const rIn = 0.72;
  const rThroat = 0.34;

  // Inner cutaway glass/steel shell + outer removable top shell
  const bottomShell = new THREE.Mesh(createLatheVenturi(rIn, rThroat, true), mats.steel.clone());
  (bottomShell.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
  bottomShell.position.y = yCenter;
  bottomShell.rotation.x = Math.PI;
  bottomShell.castShadow = true;
  root.add(bottomShell);

  const glassShell = new THREE.Mesh(createLatheVenturi(rIn + 0.015, rThroat + 0.015, false), mats.glass.clone());
  glassShell.position.y = yCenter;
  glassShell.renderOrder = 3;
  root.add(glassShell);
  casingMeshes.push(glassShell);

  // Flanges at inlet, throat collar, and outlet
  const fIn = createFlange(rIn + 0.24, rIn - 0.01, 0.14, 8, mats.darkSteel, mats.brass);
  fIn.rotation.y = Math.PI / 2;
  fIn.position.set(-3.15, yCenter, 0);
  const fOut = createFlange(rIn + 0.24, rIn - 0.01, 0.14, 8, mats.darkSteel, mats.brass);
  fOut.rotation.y = Math.PI / 2;
  fOut.position.set(3.15, yCenter, 0);
  root.add(fIn, fOut);

  // Support pedestals grounded to y = 0
  [-2.5, 2.5].forEach((x) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.32, yCenter - rIn, 0.8), mats.castIron);
    leg.position.set(x, (yCenter - rIn) / 2, 0);
    leg.castShadow = true;
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.1, 1.15), mats.darkSteel);
    base.position.set(x, 0.05, 0);
    root.add(leg, base);
  });

  // Brass pressure tap rings
  const tap1 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.4, 12), mats.brass);
  tap1.position.set(-2.35, yCenter - rIn - 0.12, 0.0);
  const tap2 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.55, 12), mats.brass);
  tap2.position.set(0, yCenter - rThroat - 0.2, 0.0);
  root.add(tap1, tap2);

  // U-Tube Manometer placed cleanly in front
  const manometerGroup = new THREE.Group();
  const tubeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.35, yCenter - rIn - 0.2, 0),
    new THREE.Vector3(-2.35, 0.28, 0.85),
    new THREE.Vector3(-1.35, -0.42, 1.3),
    new THREE.Vector3(-0.7, -0.58, 1.3),
    new THREE.Vector3(0.0, -0.42, 1.3),
    new THREE.Vector3(0.0, 0.48, 0.85),
    new THREE.Vector3(0.0, yCenter - rThroat - 0.35, 0),
  ]);
  const manoTube = new THREE.Mesh(new THREE.TubeGeometry(tubeCurve, 44, 0.08, 12, false), mats.glass.clone());
  manoTube.renderOrder = 4;
  manometerGroup.add(manoTube);

  // Shift whole assembly slightly up so manometer bottom sits nicely above floor
  root.position.y = 0.72;

  // Dynamic mercury column segments on left & right limbs
  const hgLeft = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.064, 1, 14), mats.mercury);
  const hgRight = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.064, 1, 14), mats.mercury);
  const hgBot = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.064, 1.25, 14), mats.mercury);
  hgBot.rotation.z = Math.PI / 2;
  hgBot.position.set(-1.17, -0.48, 1.3);
  hgLeft.position.set(-1.78, 0.0, 1.3);
  hgRight.position.set(-0.56, 0.0, 1.3);
  manometerGroup.add(hgLeft, hgRight, hgBot);

  // Manometer scale board
  const board = new THREE.Mesh(new THREE.BoxGeometry(1.85, 1.5, 0.06), mats.darkSteel);
  board.position.set(-1.17, 0.15, 1.15);
  manometerGroup.add(board);

  // Vertical glass limbs on the scale board for super crisp reading
  const limbGlassL = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 1.25, 14), mats.glass.clone());
  limbGlassL.position.set(-1.62, 0.14, 1.3);
  const limbGlassR = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 1.25, 14), mats.glass.clone());
  limbGlassR.position.set(-0.72, 0.14, 1.3);
  hgLeft.position.x = -1.62;
  hgRight.position.x = -0.72;
  manometerGroup.add(limbGlassL, limbGlassR);
  root.add(manometerGroup);

  // Flow direction arrows
  const arrIn = createArrow3D(new THREE.Vector3(1, 0, 0), 0.72, 0x0284c7);
  arrIn.position.set(-3.8, yCenter, 0);
  const arrOut = createArrow3D(new THREE.Vector3(1, 0, 0), 0.72, 0x0284c7);
  arrOut.position.set(3.35, yCenter, 0);
  root.add(arrIn, arrOut);

  // Instanced animated fluid particles (160)
  const count = 160;
  const pGeo = new THREE.SphereGeometry(0.055, 8, 8);
  const pMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.25,
    metalness: 0.05,
  });
  const particles = new THREE.InstancedMesh(pGeo, pMat, count);
  particles.frustumCulled = false;
  root.add(particles);

  const pData = Array.from({ length: count }, (_, i) => ({
    u: i / count,
    radial: Math.sqrt(((i * 73) % 100) / 100) * 0.82,
    angle: ((i * 137.5) * Math.PI) / 180,
  }));

  const getRadiusAt = (x: number) => {
    if (x < -2.0) return rIn;
    if (x < -0.45) return THREE.MathUtils.lerp(rIn, rThroat, (x + 2.0) / 1.55);
    if (x <= 0.45) return rThroat;
    if (x <= 3.0) return THREE.MathUtils.lerp(rThroat, rIn, (x - 0.45) / 2.55);
    return rIn;
  };

  return {
    root,
    casingMeshes,
    cameraPos: new THREE.Vector3(0.4, 2.9, 7.6),
    cameraTarget: new THREE.Vector3(0, 1.55, 0.2),
    focusTargets: {
      inlet: new THREE.Vector3(-2.3, yCenter + 0.72, 0),
      throat: new THREE.Vector3(0, yCenter + 0.72, 0),
      manometer: new THREE.Vector3(-1.17, 0.85, 1.3),
      outlet: new THREE.Vector3(2.1, yCenter + 0.72, 0),
    },
    labels: [
      { id: 'v1', text: { en: 'Inlet (d₁, High P)', ta: 'உள்நுழைவு (d₁, அதிக P)' }, position: new THREE.Vector3(-2.35, yCenter + 1.15, 0), tone: 'blue' },
      { id: 'v2', text: { en: 'Throat (d₂, High V)', ta: 'தொண்டை (d₂, அதிக V)' }, position: new THREE.Vector3(0, yCenter + 0.82, 0), tone: 'orange' },
      { id: 'v3', text: { en: 'Mercury Deflection (x)', ta: 'பாதரச வேறுபாடு (x)' }, position: new THREE.Vector3(-1.17, 0.25, 1.45), tone: 'amber' },
      { id: 'v4', text: { en: 'Diverging Cone (5°–7°)', ta: 'விரியும் கூம்பு (5°–7°)' }, position: new THREE.Vector3(1.9, yCenter + 1.05, 0), tone: 'green' },
    ],
    update(dt, _elapsed, params, options) {
      const d1 = params.d1 ?? 0.25;
      const d2 = Math.min(d1 - 0.03, params.d2 ?? 0.12);
      const v1 = params.velocity ?? 1.6;
      const ratio = Math.pow(d1 / Math.max(0.05, d2), 2);
      const v2 = v1 * ratio;
      const hDiff = Math.min(2.0, ((v2 * v2 - v1 * v1) / (2 * 9.81)) * 0.28);

      // Update mercury columns
      const hL = Math.max(0.18, 0.56 - hDiff * 0.22);
      const hR = Math.min(1.12, 0.56 + hDiff * 0.22);
      hgLeft.scale.set(1, hL, 1);
      hgLeft.position.y = -0.46 + hL * 0.5;
      hgRight.scale.set(1, hR, 1);
      hgRight.position.y = -0.46 + hR * 0.5;

      // Cutaway shell opacity
      glassShell.visible = true;
      (glassShell.material as THREE.MeshPhysicalMaterial).opacity = options.cutaway ? 0.24 : 0.85;
      (glassShell.material as THREE.MeshPhysicalMaterial).color.setHex(
        options.highlightPart === 'throat' ? 0xfed7aa : 0xdbeafe
      );

      // Move particles along Venturi profile
      const baseSpeed = 0.08 + v1 * 0.075;
      for (let i = 0; i < count; i++) {
        const p = pData[i];
        const x = -3.15 + p.u * 6.3;
        const localR = getRadiusAt(x);
        const speedMult = (rIn * rIn) / (localR * localR);
        p.u = (p.u + dt * baseSpeed * Math.min(speedMult, 3.8)) % 1;

        const nx = -3.15 + p.u * 6.3;
        const nr = getRadiusAt(nx) * 0.88 * p.radial;
        const ny = yCenter + Math.sin(p.angle) * nr;
        const nz = Math.cos(p.angle) * nr;
        _pos.set(nx, ny, nz);
        const stretch = 0.85 + Math.min(1.4, (speedMult - 1) * 0.35);
        _scale.set(stretch, 0.85, 0.85);
        _mat4.compose(_pos, _quat, _scale);
        particles.setMatrixAt(i, _mat4);

        const normSpeed = (speedMult - 1) / 3.2;
        particles.setColorAt(i, flowColorBySpeed(normSpeed, _col));
      }
      particles.instanceMatrix.needsUpdate = true;
      if (particles.instanceColor) particles.instanceColor.needsUpdate = true;
    },
  };
}

export function buildOrificeScene(mats: LabMaterials): BuiltScene {
  const root = new THREE.Group();
  const casingMeshes: THREE.Mesh[] = [];
  const yCenter = 1.65;
  const rPipe = 0.78;

  // Transparent main pipe
  const pipeGeo = new THREE.CylinderGeometry(rPipe, rPipe, 6.2, 32, 1, true);
  pipeGeo.rotateZ(Math.PI / 2);
  const pipeShell = new THREE.Mesh(pipeGeo, mats.glass.clone());
  pipeShell.position.y = yCenter;
  pipeShell.renderOrder = 3;
  root.add(pipeShell);
  casingMeshes.push(pipeShell);

  // Lower opaque half-cutaway pipe
  const halfGeo = new THREE.CylinderGeometry(rPipe - 0.015, rPipe - 0.015, 6.2, 28, 1, true, Math.PI, Math.PI);
  halfGeo.rotateZ(Math.PI / 2);
  const halfMat = mats.steel.clone();
  halfMat.side = THREE.DoubleSide;
  const lowerHalf = new THREE.Mesh(halfGeo, halfMat);
  lowerHalf.position.y = yCenter;
  lowerHalf.rotation.x = Math.PI;
  root.add(lowerHalf);

  // Sharp-edged brass orifice plate in the middle
  const plateShape = new THREE.Shape();
  plateShape.absarc(0, 0, rPipe + 0.16, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, 0.34, 0, Math.PI * 2, true);
  plateShape.holes.push(hole);
  const plateGeo = new THREE.ExtrudeGeometry(plateShape, {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.01,
    curveSegments: 32,
  });
  plateGeo.center();
  const orificePlate = new THREE.Mesh(plateGeo, mats.brass);
  orificePlate.rotation.y = Math.PI / 2;
  orificePlate.position.set(-0.4, yCenter, 0);
  root.add(orificePlate);

  // Flanges + stands
  [-3.05, 3.05].forEach((x) => {
    const fl = createFlange(rPipe + 0.22, rPipe - 0.02, 0.14, 8, mats.darkSteel, mats.brass);
    fl.rotation.y = Math.PI / 2;
    fl.position.set(x, yCenter, 0);
    root.add(fl);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.32, yCenter - rPipe, 0.72), mats.castIron);
    leg.position.set(x * 0.72, (yCenter - rPipe) / 2, 0);
    root.add(leg);
  });

  // U-Tube Manometer
  const board = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.35, 0.06), mats.darkSteel);
  board.position.set(0, 0.65, 1.25);
  root.add(board);
  const hgL = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 1, 14), mats.mercury);
  const hgR = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 1, 14), mats.mercury);
  hgL.position.set(-0.45, 0.55, 1.35);
  hgR.position.set(0.45, 0.55, 1.35);
  root.add(hgL, hgR);
  const lTube = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 1.18, 12), mats.glass.clone());
  lTube.position.set(-0.45, 0.68, 1.35);
  const rTube = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 1.18, 12), mats.glass.clone());
  rTube.position.set(0.45, 0.68, 1.35);
  root.add(lTube, rTube);

  // Vena contracta indicator ring
  const vcRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.28, 0.025, 10, 28),
    mats.accentOrange
  );
  vcRing.rotation.y = Math.PI / 2;
  vcRing.position.set(0.35, yCenter, 0);
  root.add(vcRing);

  const count = 160;
  const particles = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.052, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.28 }),
    count
  );
  particles.frustumCulled = false;
  root.add(particles);

  const pData = Array.from({ length: count }, (_, i) => ({
    u: i / count,
    radial: Math.sqrt(((i * 61) % 100) / 100) * 0.85,
    angle: ((i * 137.5) * Math.PI) / 180,
    isEddy: i % 7 === 0,
  }));

  return {
    root,
    casingMeshes,
    cameraPos: new THREE.Vector3(0.4, 2.8, 7.2),
    cameraTarget: new THREE.Vector3(0, 1.4, 0.2),
    focusTargets: {
      plate: new THREE.Vector3(-0.4, yCenter, 0),
      throat: new THREE.Vector3(0.35, yCenter, 0),
      manometer: new THREE.Vector3(0, 0.65, 1.35),
    },
    labels: [
      { id: 'o1', text: { en: 'Orifice Plate', ta: 'துளைத் தகடு' }, position: new THREE.Vector3(-0.4, yCenter + 1.15, 0), tone: 'amber' },
      { id: 'o2', text: { en: 'Vena Contracta', ta: 'வீனா கான்ட்ராக்டா' }, position: new THREE.Vector3(0.45, yCenter + 0.72, 0), tone: 'orange' },
      { id: 'o3', text: { en: 'Eddy Loss Zone', ta: 'சுழல் இழப்பு மண்டலம்' }, position: new THREE.Vector3(1.1, yCenter - 0.65, 0), tone: 'slate' },
      { id: 'o4', text: { en: 'Diff. Head (h)', ta: 'வேறுபாட்டுத் தலை (h)' }, position: new THREE.Vector3(0, 0.08, 1.45), tone: 'blue' },
    ],
    update(dt, elapsed, params, options) {
      const v1 = params.velocity ?? 1.6;
      const headDrop = Math.min(0.42, v1 * 0.1);
      hgL.scale.set(1, 0.55 - headDrop * 0.6, 1);
      hgL.position.y = 0.12 + (0.55 - headDrop * 0.6) * 0.5;
      hgR.scale.set(1, 0.55 + headDrop * 0.6, 1);
      hgR.position.y = 0.12 + (0.55 + headDrop * 0.6) * 0.5;
      (pipeShell.material as THREE.MeshPhysicalMaterial).opacity = options.cutaway ? 0.22 : 0.85;

      const baseSpeed = 0.09 + v1 * 0.08;
      for (let i = 0; i < count; i++) {
        const p = pData[i];
        if (p.isEddy) {
          // Recirculating wake behind plate
          const ang = elapsed * 2.6 + i;
          const sign = i % 2 === 0 ? 1 : -1;
          _pos.set(0.35 + Math.cos(ang) * 0.42, yCenter + sign * (0.52 + Math.sin(ang) * 0.16), Math.sin(ang * 0.7) * 0.25);
          _scale.set(0.7, 0.7, 0.7);
          _mat4.compose(_pos, _quat, _scale);
          particles.setMatrixAt(i, _mat4);
          particles.setColorAt(i, _col.setHex(0x64748b));
          continue;
        }
        p.u = (p.u + dt * baseSpeed * (p.u > 0.36 && p.u < 0.62 ? 2.4 : 1.0)) % 1;
        const x = -3.0 + p.u * 6.0;
        let rad = rPipe * 0.88;
        if (x > -0.7 && x <= 0.35) rad = THREE.MathUtils.lerp(rPipe * 0.85, 0.25, (x + 0.7) / 1.05);
        else if (x > 0.35 && x < 2.2) rad = THREE.MathUtils.lerp(0.25, rPipe * 0.88, (x - 0.35) / 1.85);
        const nr = rad * p.radial;
        _pos.set(x, yCenter + Math.sin(p.angle) * nr, Math.cos(p.angle) * nr);
        const speedNorm = x > -0.45 && x < 0.9 ? 0.92 : 0.18;
        _scale.set(0.9 + speedNorm * 0.8, 0.82, 0.82);
        _mat4.compose(_pos, _quat, _scale);
        particles.setMatrixAt(i, _mat4);
        particles.setColorAt(i, flowColorBySpeed(speedNorm, _col));
      }
      particles.instanceMatrix.needsUpdate = true;
      if (particles.instanceColor) particles.instanceColor.needsUpdate = true;
    },
  };
}

export function buildPitotScene(mats: LabMaterials): BuiltScene {
  const root = new THREE.Group();
  const casingMeshes: THREE.Mesh[] = [];
  const yCenter = 1.6;
  const rPipe = 0.85;

  const pipeGeo = new THREE.CylinderGeometry(rPipe, rPipe, 6.2, 32, 1, true);
  pipeGeo.rotateZ(Math.PI / 2);
  const pipeShell = new THREE.Mesh(pipeGeo, mats.glass.clone());
  pipeShell.position.y = yCenter;
  pipeShell.renderOrder = 3;
  root.add(pipeShell);
  casingMeshes.push(pipeShell);

  // Flanges
  [-3.05, 3.05].forEach((x) => {
    const fl = createFlange(rPipe + 0.2, rPipe - 0.02, 0.14, 8, mats.darkSteel, mats.brass);
    fl.rotation.y = Math.PI / 2;
    fl.position.set(x, yCenter, 0);
    root.add(fl);
  });

  // L-shaped Pitot-Static Tube (brass inner total pressure tube + steel outer sleeve)
  const nosePts = [
    new THREE.Vector3(-1.15, yCenter, 0),
    new THREE.Vector3(0.15, yCenter, 0),
    new THREE.Vector3(0.45, yCenter + 0.2, 0),
    new THREE.Vector3(0.45, yCenter + 1.55, 0),
  ];
  const pitotTube = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(nosePts), 36, 0.1, 14, false),
    mats.brass
  );
  root.add(pitotTube);

  const noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 16), mats.accentOrange);
  noseTip.position.set(-1.18, yCenter, 0);
  root.add(noseTip);

  // Vertical glass piezometer tubes showing static head vs total stagnation head
  const staticCol = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 1.9, 14), mats.glass.clone());
  staticCol.position.set(-0.55, yCenter + 1.5, 0.0);
  const totalCol = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 2.2, 14), mats.glass.clone());
  totalCol.position.set(0.45, yCenter + 1.65, 0.0);
  root.add(staticCol, totalCol);

  const staticWater = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 1, 14), mats.accentBlue);
  const totalWater = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 1, 14), mats.accentOrange);
  staticWater.position.set(-0.55, yCenter + 0.9, 0);
  totalWater.position.set(0.45, yCenter + 1.1, 0);
  root.add(staticWater, totalWater);

  // Flow particles
  const count = 130;
  const particles = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.052, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 }),
    count
  );
  particles.frustumCulled = false;
  root.add(particles);
  const pData = Array.from({ length: count }, (_, i) => ({
    u: i / count,
    radial: Math.sqrt(((i * 53) % 100) / 100) * 0.85,
    angle: ((i * 137.5) * Math.PI) / 180,
  }));

  return {
    root,
    casingMeshes,
    cameraPos: new THREE.Vector3(0.4, 2.9, 7.2),
    cameraTarget: new THREE.Vector3(-0.1, 2.0, 0),
    focusTargets: {
      nose: new THREE.Vector3(-1.18, yCenter, 0),
      static: new THREE.Vector3(-0.55, yCenter + 1.1, 0),
      manometer: new THREE.Vector3(0.45, yCenter + 1.8, 0),
    },
    labels: [
      { id: 'pt1', text: { en: 'Stagnation Nose (V = 0)', ta: 'நிலைப்பு முனை (V = 0)' }, position: new THREE.Vector3(-1.25, yCenter - 0.55, 0), tone: 'orange' },
      { id: 'pt2', text: { en: 'Static Head (Ps/ρg)', ta: 'நிலை அழுத்தம் (Ps/ρg)' }, position: new THREE.Vector3(-0.55, yCenter + 2.65, 0), tone: 'blue' },
      { id: 'pt3', text: { en: 'Total Head (P₀/ρg)', ta: 'மொத்த தலை (P₀/ρg)' }, position: new THREE.Vector3(0.45, yCenter + 2.95, 0), tone: 'amber' },
    ],
    update(dt, _elapsed, params, options) {
      const v = params.velocity ?? 1.6;
      const dynH = Math.min(1.05, (v * v) / (2 * 9.81) * 1.1 + 0.18);
      staticWater.scale.set(1, 0.72, 1);
      staticWater.position.y = yCenter + 0.8 + 0.36;
      totalWater.scale.set(1, 0.72 + dynH, 1);
      totalWater.position.y = yCenter + 0.8 + (0.72 + dynH) * 0.5;
      (pipeShell.material as THREE.MeshPhysicalMaterial).opacity = options.cutaway ? 0.22 : 0.82;

      for (let i = 0; i < count; i++) {
        const p = pData[i];
        p.u = (p.u + dt * (0.09 + v * 0.08)) % 1;
        const x = -3.0 + p.u * 6.0;
        let nr = rPipe * 0.88 * p.radial;
        let ny = yCenter + Math.sin(p.angle) * nr;
        let nz = Math.cos(p.angle) * nr;
        // Deflect slightly around the nose
        const distCenter = Math.hypot(ny - yCenter, nz);
        let speedNorm = 0.45;
        if (x > -1.65 && x < -0.95 && distCenter < 0.22) {
          speedNorm = 0.04;
        }
        if (x > -1.2 && x < 0.55 && distCenter < 0.25) {
          const push = 0.25;
          ny = yCenter + Math.sin(p.angle) * push;
          nz = Math.cos(p.angle) * push;
          speedNorm = 0.82;
        }
        _pos.set(x, ny, nz);
        _scale.set(0.85, 0.85, 0.85);
        _mat4.compose(_pos, _quat, _scale);
        particles.setMatrixAt(i, _mat4);
        particles.setColorAt(i, flowColorBySpeed(speedNorm, _col));
      }
      particles.instanceMatrix.needsUpdate = true;
      if (particles.instanceColor) particles.instanceColor.needsUpdate = true;
    },
  };
}

export function buildCapillaryScene(mats: LabMaterials): BuiltScene {
  const root = new THREE.Group();
  const casingMeshes: THREE.Mesh[] = [];

  // 1. Cutaway Spherical Liquid Droplet on left showing p = 4σ/d
  const dropGroup = new THREE.Group();
  dropGroup.position.set(-2.3, 1.55, 0);
  const outerDrop = new THREE.Mesh(
    new THREE.SphereGeometry(0.88, 32, 24, 0, Math.PI * 1.45),
    mats.water.clone()
  );
  (outerDrop.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
  const innerCore = new THREE.Mesh(new THREE.SphereGeometry(0.62, 24, 18), mats.accentOrange);
  innerCore.position.x = 0.04;
  dropGroup.add(outerDrop, innerCore);
  // Inward surface tension arrows
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const arr = createArrow3D(new THREE.Vector3(-Math.cos(a), -Math.sin(a), 0), 0.36, 0x0ea5e9, 0.025);
    arr.position.set(Math.cos(a) * 1.24, Math.sin(a) * 1.24, 0);
    dropGroup.add(arr);
  }
  root.add(dropGroup);

  // 2. Water capillary beaker + tube (concave rise)
  const beakerW = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 1.15, 28, 1, true), mats.glass.clone());
  beakerW.position.set(0.15, 0.65, 0);
  beakerW.renderOrder = 3;
  const bathW = new THREE.Mesh(new THREE.CylinderGeometry(0.71, 0.71, 0.62, 28), mats.water);
  bathW.position.set(0.15, 0.38, 0);
  const tubeW = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 2.5, 24, 1, true), mats.glass.clone());
  tubeW.position.set(0.15, 1.75, 0);
  tubeW.renderOrder = 4;
  const colW = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 1, 20), mats.accentBlue);
  colW.position.set(0.15, 0.9, 0);
  const meniscusW = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), mats.accentBlue);
  root.add(beakerW, bathW, tubeW, colW, meniscusW);
  casingMeshes.push(beakerW, tubeW);

  // 3. Mercury capillary beaker + tube (convex fall)
  const beakerM = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 1.15, 28, 1, true), mats.glass.clone());
  beakerM.position.set(2.35, 0.65, 0);
  beakerM.renderOrder = 3;
  const bathM = new THREE.Mesh(new THREE.CylinderGeometry(0.71, 0.71, 0.75, 28), mats.mercury);
  bathM.position.set(2.35, 0.44, 0);
  const tubeM = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 2.5, 24, 1, true), mats.glass.clone());
  tubeM.position.set(2.35, 1.75, 0);
  tubeM.renderOrder = 4;
  const colM = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 1, 20), mats.darkSteel);
  colM.position.set(2.35, 0.5, 0);
  const meniscusM = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), mats.mercury);
  root.add(beakerM, bathM, tubeM, colM, meniscusM);
  casingMeshes.push(beakerM, tubeM);

  return {
    root,
    casingMeshes,
    cameraPos: new THREE.Vector3(0.4, 2.5, 7.6),
    cameraTarget: new THREE.Vector3(0.1, 1.35, 0),
    focusTargets: {
      droplet: new THREE.Vector3(-2.3, 1.55, 0),
      water: new THREE.Vector3(0.15, 1.75, 0),
      mercury: new THREE.Vector3(2.35, 1.0, 0),
    },
    labels: [
      { id: 'c1', text: { en: 'Droplet (p = 4σ/d)', ta: 'துளி (p = 4σ/d)' }, position: new THREE.Vector3(-2.3, 2.75, 0), tone: 'orange' },
      { id: 'c2', text: { en: 'Water Rise (Concave)', ta: 'நீர் ஏற்றம் (குழிவு)' }, position: new THREE.Vector3(0.15, 3.1, 0), tone: 'blue' },
      { id: 'c3', text: { en: 'Mercury Fall (Convex)', ta: 'பாதரச இறக்கம் (குவிவு)' }, position: new THREE.Vector3(2.35, 3.1, 0), tone: 'slate' },
    ],
    update(_dt, elapsed, params) {
      const capDiaMm = params.capDia ?? 3.0;
      const sigma = params.sigma ?? 0.073;
      const tubeScale = THREE.MathUtils.clamp(capDiaMm / 3.0, 0.55, 1.85);
      tubeW.scale.set(tubeScale, 1, tubeScale);
      tubeM.scale.set(tubeScale, 1, tubeScale);

      // Physical capillary height scaled for clarity
      const hRise = THREE.MathUtils.clamp((4 * sigma) / (9.81 * capDiaMm) * 14, 0.35, 1.85);
      colW.scale.set(tubeScale, hRise, tubeScale);
      colW.position.y = 0.69 + hRise * 0.5;
      meniscusW.scale.set(tubeScale, tubeScale * 0.7, tubeScale);
      meniscusW.position.set(0.15, 0.69 + hRise + 0.05, 0);

      const hFall = THREE.MathUtils.clamp((4 * 0.48 * 0.62) / (13.6 * 9.81 * capDiaMm) * 14, 0.22, 0.58);
      const colMH = Math.max(0.18, 0.82 - hFall);
      colM.scale.set(tubeScale, colMH, tubeScale);
      colM.position.y = 0.1 + colMH * 0.5;
      meniscusM.scale.set(tubeScale, tubeScale * 0.7, tubeScale);
      meniscusM.position.set(2.35, 0.1 + colMH, 0);

      dropGroup.rotation.y = elapsed * 0.35;
      const pulse = 1 + Math.sin(elapsed * 2.2) * 0.025;
      outerDrop.scale.setScalar(pulse);
    },
  };
}
