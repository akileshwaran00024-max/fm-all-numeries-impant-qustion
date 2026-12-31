import * as THREE from 'three';

export interface LabelAnchor {
  id: string;
  text: { en: string; ta: string };
  position: THREE.Vector3;
  tone: 'blue' | 'orange' | 'green' | 'amber' | 'slate';
}

export interface BuiltScene {
  root: THREE.Group;
  labels: LabelAnchor[];
  casingMeshes: THREE.Mesh[];
  focusTargets: Record<string, THREE.Vector3>;
  cameraPos: THREE.Vector3;
  cameraTarget: THREE.Vector3;
  update: (
    dt: number,
    elapsed: number,
    params: Record<string, number>,
    options: { cutaway: boolean; cavitation: boolean; highlightPart: string | null }
  ) => void;
}

export function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export interface LabMaterials {
  steel: THREE.MeshStandardMaterial;
  darkSteel: THREE.MeshStandardMaterial;
  castIron: THREE.MeshStandardMaterial;
  brass: THREE.MeshStandardMaterial;
  copper: THREE.MeshStandardMaterial;
  glass: THREE.MeshPhysicalMaterial;
  water: THREE.MeshStandardMaterial;
  waterFast: THREE.MeshStandardMaterial;
  mercury: THREE.MeshStandardMaterial;
  bubble: THREE.MeshStandardMaterial;
  rubber: THREE.MeshStandardMaterial;
  accentBlue: THREE.MeshStandardMaterial;
  accentOrange: THREE.MeshStandardMaterial;
  accentGreen: THREE.MeshStandardMaterial;
}

export function createLabMaterials(isSoftwareGl: boolean): LabMaterials {
  return {
    steel: new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      metalness: 0.88,
      roughness: 0.24,
    }),
    darkSteel: new THREE.MeshStandardMaterial({
      color: 0x475569,
      metalness: 0.82,
      roughness: 0.34,
    }),
    castIron: new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.65,
      roughness: 0.62,
    }),
    brass: new THREE.MeshStandardMaterial({
      color: 0xd4a44d,
      metalness: 0.9,
      roughness: 0.22,
    }),
    copper: new THREE.MeshStandardMaterial({
      color: 0xc87544,
      metalness: 0.86,
      roughness: 0.28,
    }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0xdbeafe,
      metalness: 0.0,
      roughness: 0.08,
      transparent: true,
      opacity: isSoftwareGl ? 0.26 : 0.32,
      depthWrite: false,
      side: THREE.DoubleSide,
      clearcoat: 0.85,
      clearcoatRoughness: 0.08,
    }),
    water: new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      metalness: 0.1,
      roughness: 0.22,
      transparent: true,
      opacity: 0.82,
    }),
    waterFast: new THREE.MeshStandardMaterial({
      color: 0xf97316,
      metalness: 0.1,
      roughness: 0.25,
    }),
    mercury: new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.96,
      roughness: 0.1,
    }),
    bubble: new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      emissive: 0xbae6fd,
      emissiveIntensity: 0.35,
      metalness: 0.1,
      roughness: 0.15,
      transparent: true,
      opacity: 0.78,
    }),
    rubber: new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.05,
      roughness: 0.88,
    }),
    accentBlue: new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      metalness: 0.35,
      roughness: 0.35,
    }),
    accentOrange: new THREE.MeshStandardMaterial({
      color: 0xea580c,
      metalness: 0.25,
      roughness: 0.38,
    }),
    accentGreen: new THREE.MeshStandardMaterial({
      color: 0x10b981,
      metalness: 0.25,
      roughness: 0.35,
    }),
  };
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, size * 0.08, size / 2, size / 2, size * 0.48);
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.32)');
  grad.addColorStop(0.55, 'rgba(15, 23, 42, 0.12)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createFlange(
  outerR: number,
  innerR: number,
  thickness: number,
  bolts: number,
  mat: THREE.Material,
  boltMat: THREE.Material
): THREE.Group {
  const group = new THREE.Group();
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outerR, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, innerR, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 2,
    curveSegments: 28,
  });
  geo.center();
  const disc = new THREE.Mesh(geo, mat);
  group.add(disc);

  const boltGeo = new THREE.CylinderGeometry(0.028, 0.028, thickness + 0.06, 6);
  boltGeo.rotateX(Math.PI / 2);
  const boltR = (outerR + innerR) * 0.52;
  for (let i = 0; i < bolts; i++) {
    const a = (i / bolts) * Math.PI * 2;
    const bolt = new THREE.Mesh(boltGeo, boltMat);
    bolt.position.set(Math.cos(a) * boltR, Math.sin(a) * boltR, 0);
    group.add(bolt);
  }
  return group;
}

export function createArrow3D(
  dir: THREE.Vector3,
  length: number,
  color: number,
  radius = 0.03
): THREE.Group {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.35,
    metalness: 0.2,
    emissive: color,
    emissiveIntensity: 0.15,
  });
  const headLen = Math.min(length * 0.34, 0.22);
  const shaftLen = Math.max(0.08, length - headLen);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, shaftLen, 10), mat);
  shaft.position.y = shaftLen / 2;
  const head = new THREE.Mesh(new THREE.ConeGeometry(radius * 2.3, headLen, 12), mat);
  head.position.y = shaftLen + headLen / 2;
  group.add(shaft, head);
  const norm = dir.clone().normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), norm);
  group.quaternion.copy(q);
  return group;
}

export function disposeObject3D(obj: THREE.Object3D): void {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) geometries.add(mesh.geometry);
    if (mesh.material) {
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach((m) => materials.add(m));
      } else {
        materials.add(mesh.material);
      }
    }
  });
  geometries.forEach((g) => g.dispose());
  materials.forEach((m) => m.dispose());
}

/** Smoothly lerp blue (low velocity/high P) -> cyan -> orange/red (high velocity/low P) */
export function flowColorBySpeed(t: number, target: THREE.Color): THREE.Color {
  const clamped = Math.max(0, Math.min(1, t));
  if (clamped < 0.5) {
    target.setRGB(
      THREE.MathUtils.lerp(0.05, 0.08, clamped * 2),
      THREE.MathUtils.lerp(0.52, 0.8, clamped * 2),
      THREE.MathUtils.lerp(0.95, 0.92, clamped * 2)
    );
  } else {
    const k = (clamped - 0.5) * 2;
    target.setRGB(
      THREE.MathUtils.lerp(0.08, 0.96, k),
      THREE.MathUtils.lerp(0.8, 0.36, k),
      THREE.MathUtils.lerp(0.92, 0.12, k)
    );
  }
  return target;
}
