import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  Eye,
  EyeOff,
  Pause,
  Play,
  RotateCcw,
  Tag,
  Droplets,
  Compass,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import type { Language, WalkthroughStep } from '../../types';
import { t } from '../../data/translations';
import {
  type BuiltScene,
  createContactShadowTexture,
  createLabMaterials,
  detectSoftwareGl,
  disposeObject3D,
} from './sceneUtils';
import {
  buildCapillaryScene,
  buildOrificeScene,
  buildPitotScene,
  buildVenturimeterScene,
} from './scenes/ch1Scenes';
import { buildPipeFlowScene, buildPipeNetworkScene } from './scenes/ch2Scenes';
import { buildScalingStudioScene } from './scenes/ch3Scenes';
import {
  buildFrancisScene,
  buildKaplanScene,
  buildPeltonScene,
} from './scenes/ch4Scenes';
import {
  buildCentrifugalScene,
  buildReciprocatingScene,
  buildRotaryScene,
} from './scenes/ch5Scenes';
import { MathFormula } from '../MathFormula';

interface Viewport3DProps {
  chapterId: string;
  mode3D: string;
  params: Record<string, number>;
  lang: Language;
  darkMode: boolean;
  walkthrough: WalkthroughStep[];
  walkthroughActive: boolean;
  walkthroughIndex: number;
  onToggleWalkthrough: () => void;
  onWalkthroughStep: (idx: number) => void;
  onParamChange: (key: string, value: number) => void;
}

const _proj = new THREE.Vector3();

function buildSceneByMode(mode: string, mats: ReturnType<typeof createLabMaterials>): BuiltScene {
  switch (mode) {
    case 'venturimeter':
      return buildVenturimeterScene(mats);
    case 'orifice':
      return buildOrificeScene(mats);
    case 'pitot':
      return buildPitotScene(mats);
    case 'capillary':
      return buildCapillaryScene(mats);
    case 'pipeFlow':
      return buildPipeFlowScene(mats);
    case 'pipeNetwork':
      return buildPipeNetworkScene(mats);
    case 'scalingStudio':
      return buildScalingStudioScene(mats);
    case 'pelton':
      return buildPeltonScene(mats);
    case 'francis':
      return buildFrancisScene(mats);
    case 'kaplan':
      return buildKaplanScene(mats);
    case 'centrifugal':
      return buildCentrifugalScene(mats);
    case 'reciprocating':
      return buildReciprocatingScene(mats);
    case 'rotary':
      return buildRotaryScene(mats);
    default:
      return buildVenturimeterScene(mats);
  }
}

export function Viewport3D({
  mode3D,
  params,
  lang,
  darkMode,
  walkthrough,
  walkthroughActive,
  walkthroughIndex,
  onToggleWalkthrough,
  onWalkthroughStep,
  onParamChange,
}: Viewport3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const labelElsRef = useRef<Record<string, HTMLDivElement | null>>({});

  const [cutaway, setCutaway] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [cavitation, setCavitation] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [contextLost, setContextLost] = useState(false);

  const paramsRef = useRef(params);
  paramsRef.current = params;
  const optionsRef = useRef({ cutaway, showLabels, cavitation, playing, darkMode });
  optionsRef.current = { cutaway, showLabels, cavitation, playing, darkMode };

  const currentStep = walkthroughActive ? walkthrough[walkthroughIndex] : null;
  const highlightPartRef = useRef<string | null>(null);
  highlightPartRef.current = currentStep?.focusPart ?? null;

  const sceneRef = useRef<THREE.Scene | null>(null);
  const builtRef = useRef<BuiltScene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const matsRef = useRef<ReturnType<typeof createLabMaterials> | null>(null);
  const gridRef = useRef<THREE.GridHelper | null>(null);
  const camTransitionRef = useRef<{
    active: boolean;
    pos: THREE.Vector3;
    target: THREE.Vector3;
  }>({ active: false, pos: new THREE.Vector3(), target: new THREE.Vector3() });

  // One-time WebGLRenderer & studio rig initialization
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const initialBg = optionsRef.current.darkMode ? 0x0b1220 : 0xf1f5f9;
    scene.background = new THREE.Color(initialBg);
    scene.fog = new THREE.Fog(initialBg, 14, 34);

    const w = Math.max(300, container.clientWidth);
    const h = Math.max(260, container.clientHeight);
    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 80);
    camera.position.set(0.4, 2.8, 7.6);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const onLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onRestored = () => setContextLost(false);
    renderer.domElement.addEventListener('webglcontextlost', onLost);
    renderer.domElement.addEventListener('webglcontextrestored', onRestored);

    // Studio RoomEnvironment reflection map
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    // Warm/cool 3-point lighting rig
    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x334155, 0.85);
    scene.add(hemi);
    const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.1);
    keyLight.position.set(5, 9, 6);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.85);
    rimLight.position.set(-6, 4, -5);
    scene.add(rimLight);

    // Floor contact shadow & engineering grid
    const shadowTex = createContactShadowTexture();
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(11, 7),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.55 })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.002;
    scene.add(shadowPlane);

    const grid = new THREE.GridHelper(18, 24, 0x64748b, 0x94a3b8);
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = 0.22;
    grid.position.y = 0.0;
    scene.add(grid);
    gridRef.current = grid;

    // OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 2.4;
    controls.maxDistance = 16;
    controls.maxPolarAngle = Math.PI * 0.495;
    controls.addEventListener('start', () => {
      camTransitionRef.current.active = false;
    });
    controlsRef.current = controls;

    matsRef.current = createLabMaterials(isSoftwareGl);

    // ResizeObserver keeps viewport sharp on split-screen toggle
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const nw = Math.max(200, Math.floor(entry.contentRect.width));
        const nh = Math.max(200, Math.floor(entry.contentRect.height));
        camera.aspect = nw / nh;
        camera.updateProjectionMatrix();
        renderer.setSize(nw, nh);
      }
    });
    ro.observe(container);

    // Software-WebGL safe pacing loop
    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let elapsed = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      if (!sync) {
        frameId = window.setTimeout(cb, 85);
        return;
      }
      gl.flush();
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const status = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 6);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 75);
        }
      };
      frameId = window.setTimeout(poll, 6);
    }

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(0.05, Math.max(0.001, rawDt));
      const opts = optionsRef.current;

      if (opts.playing) elapsed += dt;

      // Smooth camera transition damping
      const tr = camTransitionRef.current;
      if (tr.active) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, tr.pos.x, 5.5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, tr.pos.y, 5.5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, tr.pos.z, 5.5, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, tr.target.x, 5.5, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, tr.target.y, 5.5, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, tr.target.z, 5.5, dt);
        if (
          camera.position.distanceTo(tr.pos) < 0.04 &&
          controls.target.distanceTo(tr.target) < 0.04
        ) {
          tr.active = false;
        }
      }

      controls.update();

      const built = builtRef.current;
      if (built) {
        built.update(opts.playing ? dt : 0, elapsed, paramsRef.current, {
          cutaway: opts.cutaway,
          cavitation: opts.cavitation,
          highlightPart: highlightPartRef.current,
        });

        // Update floating HTML label positions directly via style transform (zero React re-render per frame!)
        const rectW = container!.clientWidth;
        const rectH = container!.clientHeight;
        for (const lbl of built.labels) {
          const el = labelElsRef.current[lbl.id];
          if (!el) continue;
          if (!opts.showLabels) {
            el.style.opacity = '0';
            continue;
          }
          _proj.copy(lbl.position);
          built.root.localToWorld(_proj);
          _proj.project(camera);
          const inFront = _proj.z >= -1 && _proj.z <= 1;
          const x = (_proj.x * 0.5 + 0.5) * rectW;
          const y = (-_proj.y * 0.5 + 0.5) * rectH;
          if (inFront && x > 20 && x < rectW - 20 && y > 20 && y < rectH - 20) {
            el.style.opacity = '1';
            el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -100%)`;
          } else {
            el.style.opacity = '0';
          }
        }
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      ro.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', onLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onRestored);
      if (builtRef.current) {
        scene.remove(builtRef.current.root);
        disposeObject3D(builtRef.current.root);
        builtRef.current = null;
      }
      shadowTex.dispose();
      renderer.dispose();
    };
  }, []);

  // Update background & fog on Light/Dark mode toggle
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    const bgHex = darkMode ? 0x0b1220 : 0xf1f5f9;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.Fog(bgHex, 14, 34);
    if (gridRef.current) {
      const mat = gridRef.current.material as THREE.Material;
      mat.opacity = darkMode ? 0.18 : 0.25;
    }
  }, [darkMode]);

  // Swap procedural 3D model when mode3D changes
  const [labelAnchors, setLabelAnchors] = useState<BuiltScene['labels']>([]);
  useEffect(() => {
    const scene = sceneRef.current;
    const mats = matsRef.current;
    if (!scene || !mats) return;

    if (builtRef.current) {
      scene.remove(builtRef.current.root);
      disposeObject3D(builtRef.current.root);
    }

    const built = buildSceneByMode(mode3D, mats);
    scene.add(built.root);
    builtRef.current = built;
    setLabelAnchors(built.labels);

    if (cameraRef.current && controlsRef.current) {
      camTransitionRef.current = {
        active: true,
        pos: built.cameraPos.clone(),
        target: built.cameraTarget.clone(),
      };
    }
  }, [mode3D]);

  // Smoothly focus camera on walkthrough part
  useEffect(() => {
    if (!walkthroughActive || !currentStep || !builtRef.current) return;
    const target = builtRef.current.focusTargets[currentStep.focusPart];
    if (!target) return;
    camTransitionRef.current = {
      active: true,
      pos: target.clone().add(new THREE.Vector3(0.5, 1.15, 4.1)),
      target: target.clone(),
    };
  }, [walkthroughActive, walkthroughIndex, currentStep]);

  const handleResetCamera = () => {
    if (!builtRef.current) return;
    camTransitionRef.current = {
      active: true,
      pos: builtRef.current.cameraPos.clone(),
      target: builtRef.current.cameraTarget.clone(),
    };
  };

  const labelToneClass = (tone: string) => {
    switch (tone) {
      case 'blue':
        return 'bg-sky-600/95 text-white border-sky-400/50';
      case 'orange':
        return 'bg-orange-600/95 text-white border-orange-400/50';
      case 'green':
        return 'bg-emerald-600/95 text-white border-emerald-400/50';
      case 'amber':
        return 'bg-amber-600/95 text-white border-amber-400/50';
      default:
        return 'bg-slate-800/95 text-slate-100 border-slate-600/60';
    }
  };

  const supportsCavitation = mode3D === 'kaplan' || mode3D === 'centrifugal';

  return (
    <div className="relative w-full h-full min-h-[340px] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 select-none">
      {/* Dedicated WebGL Mount Container (never blurred!) */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {contextLost && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-900/85 text-white p-6 text-center text-sm">
          WebGL rendering context paused. Refresh or switch to 2D Diagram view.
        </div>
      )}

      {/* Floating 3D Projected Labels */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {labelAnchors.map((lbl) => (
          <div
            key={lbl.id}
            ref={(el) => {
              labelElsRef.current[lbl.id] = el;
            }}
            style={{ opacity: 0, transition: 'opacity 140ms ease' }}
            className={`absolute top-0 left-0 px-2 py-0.5 rounded-md border text-[11px] font-medium whitespace-nowrap shadow-sm ${labelToneClass(lbl.tone)}`}
          >
            {lbl.text[lang]}
          </div>
        ))}
      </div>

      {/* Top-Left Compact Color-Coded Flow Legend (solid surface, zero backdrop-blur over WebGL) */}
      <div className="absolute top-3 left-3 flex flex-wrap items-center gap-x-3 gap-y-1 px-2.5 py-1.5 rounded-lg bg-white/95 dark:bg-slate-900/95 border border-slate-200/90 dark:border-slate-700/80 text-[11px] font-medium text-slate-700 dark:text-slate-200 shadow-sm">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-sky-500" />
          {t('flowLegendLow', lang)}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-orange-500" />
          {t('flowLegendHigh', lang)}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
          {t('flowLegendForce', lang)}
        </span>
      </div>

      {/* Top-Right Walkthrough CTA & Inline Sub-Mode Quick Switchers */}
      <div className="absolute top-3 right-3 flex items-center gap-2">
        <button
          onClick={onToggleWalkthrough}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold shadow-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            walkthroughActive
              ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
              : 'bg-sky-600 text-white hover:bg-sky-700 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400'
          }`}
        >
          <Compass className="w-3.5 h-3.5" />
          {walkthroughActive ? t('walkthroughStop', lang) : t('walkthroughBtn', lang)}
        </button>
      </div>

      {/* Sub-mode specific inline toggle dock (e.g. Rotary type, Multistage, Air Vessel) */}
      {(mode3D === 'rotary' || mode3D === 'centrifugal' || mode3D === 'reciprocating') && (
        <div className="absolute bottom-14 left-1/2 -translate-x-1/2 flex items-center gap-1 p-1 rounded-lg bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700 shadow-sm">
          {mode3D === 'rotary' &&
            [
              { id: 0, en: 'Gear Pump', ta: 'பற்சக்கர எக்கி' },
              { id: 1, en: 'Lobe Pump', ta: 'லோப் எக்கி' },
              { id: 2, en: 'Vane Pump', ta: 'இதழ் எக்கி' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => onParamChange('rotaryType', item.id)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap cursor-pointer ${
                  Math.round(params.rotaryType ?? 0) === item.id
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {item[lang]}
              </button>
            ))}

          {mode3D === 'centrifugal' &&
            [
              { id: 0, en: 'Single Stage', ta: 'ஒரு நிலை' },
              { id: 1, en: 'Series (High H)', ta: 'தொடர் (அதிக H)' },
              { id: 2, en: 'Parallel (High Q)', ta: 'இணை (அதிக Q)' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => onParamChange('multistageMode', item.id)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap cursor-pointer ${
                  Math.round(params.multistageMode ?? 0) === item.id
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {item[lang]}
              </button>
            ))}

          {mode3D === 'reciprocating' && (
            <>
              <button
                onClick={() => onParamChange('airVessel', (params.airVessel ?? 1) > 0.5 ? 0 : 1)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap cursor-pointer ${
                  (params.airVessel ?? 1) > 0.5
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {lang === 'en' ? 'Air Vessel' : 'காற்றுக் கலம்'}: {(params.airVessel ?? 1) > 0.5 ? 'ON' : 'OFF'}
              </button>
              <button
                onClick={() => onParamChange('doubleActing', (params.doubleActing ?? 0) > 0.5 ? 0 : 1)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap cursor-pointer ${
                  (params.doubleActing ?? 0) > 0.5
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {(params.doubleActing ?? 0) > 0.5
                  ? lang === 'en' ? 'Double Acting' : 'இரட்டை செயல்பாடு'
                  : lang === 'en' ? 'Single Acting' : 'ஒற்றை செயல்பாடு'}
              </button>
            </>
          )}
        </div>
      )}

      {/* Walkthrough Explanation Card */}
      {walkthroughActive && currentStep && (
        <div className="absolute bottom-14 left-3 right-3 max-w-lg mx-auto rounded-xl bg-white/95 dark:bg-slate-900/95 border border-amber-400/70 dark:border-amber-500/60 p-3.5 shadow-lg space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-[11px] font-semibold text-amber-700 dark:text-amber-300 tabular-nums">
                {t('walkthroughBtn', lang)} · {walkthroughIndex + 1} / {walkthrough.length}
              </div>
              <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {currentStep.title[lang]}
              </h4>
            </div>
            <button
              onClick={onToggleWalkthrough}
              aria-label="Close walkthrough"
              className="p-1 rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {currentStep.description[lang]}
          </p>
          {currentStep.formula && (
            <div className="rounded-md bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 px-3 py-1.5 formula-cyan text-xs overflow-x-auto">
              <MathFormula latex={currentStep.formula} displayMode />
            </div>
          )}
          <div className="flex items-center justify-between pt-1">
            <button
              onClick={() => onWalkthroughStep(Math.max(0, walkthroughIndex - 1))}
              disabled={walkthroughIndex === 0}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              {t('prevStep', lang)}
            </button>
            <button
              onClick={() =>
                onWalkthroughStep((walkthroughIndex + 1) % walkthrough.length)
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-amber-500 text-slate-950 hover:bg-amber-400 cursor-pointer"
            >
              {t('nextStep', lang)}
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Unified Bottom Control Dock */}
      <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 max-w-[96%] flex items-center gap-1 p-1 rounded-lg bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700 shadow-sm overflow-x-auto">
        <button
          onClick={() => setPlaying((p) => !p)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
        >
          {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          {playing ? t('pause', lang) : t('play', lang)}
        </button>

        <button
          onClick={() => setCutaway((c) => !c)}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
            cutaway
              ? 'bg-sky-50 dark:bg-sky-950/70 text-sky-700 dark:text-sky-300'
              : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          {cutaway ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          {cutaway ? t('cutawayOn', lang) : t('cutawayOff', lang)}
        </button>

        <button
          onClick={() => setShowLabels((l) => !l)}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
            showLabels
              ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Tag className="w-3.5 h-3.5" />
          {t('labelsOn', lang)}
        </button>

        {supportsCavitation && (
          <button
            onClick={() => setCavitation((c) => !c)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
              cavitation
                ? 'bg-orange-100 dark:bg-orange-950/70 text-orange-700 dark:text-orange-300'
                : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Droplets className="w-3.5 h-3.5" />
            {t('cavitationToggle', lang)}
          </button>
        )}

        <button
          onClick={handleResetCamera}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          {t('resetView', lang)}
        </button>
      </div>
    </div>
  );
}
