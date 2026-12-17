import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Sparkles, Eye, RotateCw, Palette, ChevronUp, ChevronDown } from 'lucide-react';

interface LightingPreset {
  id: string;
  name: string;
  primaryLight: string;
  secondaryLight: string;
  accentLight: string;
  ambient: string;
}

const LIGHTING_PRESETS: LightingPreset[] = [
  {
    id: 'violet',
    name: 'Electric Violet',
    primaryLight: '#8b5cf6', // Violet
    secondaryLight: '#3b82f6', // Electric blue
    accentLight: '#c084fc', // Purple glow
    ambient: '#1e1b4b',
  },
  {
    id: 'cyan',
    name: 'Cyber Cyan',
    primaryLight: '#06b6d4', // Cyan
    secondaryLight: '#6366f1', // Indigo
    accentLight: '#38bdf8', // Sky
    ambient: '#082f49',
  },
  {
    id: 'amethyst',
    name: 'Cosmic Amethyst',
    primaryLight: '#a855f7', // Magenta-purple
    secondaryLight: '#ec4899', // Pinkish violet
    accentLight: '#818cf8', // Periwinkle
    ambient: '#2e1065',
  },
];

export default function Hero3DCanvas() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [activePreset, setActivePreset] = useState<string>('violet');
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [isDockOpen, setIsDockOpen] = useState<boolean>(true);
  const [webglSupported, setWebglSupported] = useState<boolean>(true);

  // References for live Three.js manipulation without component unmounting
  const sceneRef = useRef<THREE.Scene | null>(null);
  const lightsRef = useRef<{
    keyLight?: THREE.DirectionalLight;
    fillLight?: THREE.DirectionalLight;
    rimLight?: THREE.PointLight;
    hemiLight?: THREE.HemisphereLight;
  }>({});
  const autoRotateRef = useRef<boolean>(true);
  autoRotateRef.current = autoRotate;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Detect software WebGL or failure
    let isSoftwareGl = false;
    try {
      const probeCanvas = document.createElement('canvas');
      const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
      if (!gl) {
        setWebglSupported(false);
        return;
      }
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const gpu = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : String(gl.getParameter(gl.RENDERER));
      isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
      setWebglSupported(false);
      return;
    }

    const width = container.clientWidth || 500;
    const height = container.clientHeight || 500;

    // 1. Scene & Camera Setup
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 8.5);

    // 2. Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setClearColor(0x000000, 0);

    container.appendChild(renderer.domElement);

    // 3. Procedural Studio Environment for metallic reflections
    try {
      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
      pmremGenerator.dispose();
    } catch {
      // Fallback silently if PMREM fails
    }

    // 4. Lighting Rig (3-point balanced purple/blue lighting)
    const hemiLight = new THREE.HemisphereLight(0x1e1b4b, 0x07070a, 0.8);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0x8b5cf6, 3.2);
    keyLight.position.set(5, 6, 4);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x3b82f6, 2.4);
    fillLight.position.set(-6, -3, -2);
    scene.add(fillLight);

    const rimLight = new THREE.PointLight(0xc084fc, 3.8, 14);
    rimLight.position.set(0, 4, -4);
    scene.add(rimLight);

    lightsRef.current = { keyLight, fillLight, rimLight, hemiLight };

    // 5. Procedural 3D Abstract Composition
    const compositionGroup = new THREE.Group();
    scene.add(compositionGroup);

    // A. Centerpiece Core: Faceted Glass Polyhedron
    const coreGeo = new THREE.IcosahedronGeometry(1.65, 0);
    const glassMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0.12,
      roughness: 0.1,
      transmission: isSoftwareGl ? 0 : 0.88,
      transparent: true,
      opacity: isSoftwareGl ? 0.65 : 0.95,
      ior: 1.55,
      thickness: 1.4,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
      attenuationColor: new THREE.Color(0xa855f7),
      attenuationDistance: 2.2,
      reflectivity: 0.9,
    });
    const coreMesh = new THREE.Mesh(coreGeo, glassMaterial);
    compositionGroup.add(coreMesh);

    // Wireframe overlay for technical geometric precision
    const wireGeo = new THREE.IcosahedronGeometry(1.68, 0);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xa855f7,
      wireframe: true,
      transparent: true,
      opacity: 0.28,
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    compositionGroup.add(wireMesh);

    // B. Orbiting Metallic Torus Ring
    const ringGeo = new THREE.TorusGeometry(2.45, 0.08, 24, 80);
    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.94,
      roughness: 0.14,
      envMapIntensity: 1.4,
    });
    const ringMesh1 = new THREE.Mesh(ringGeo, chromeMat);
    ringMesh1.rotation.x = Math.PI / 3;
    ringMesh1.rotation.y = Math.PI / 6;
    compositionGroup.add(ringMesh1);

    const ringGeo2 = new THREE.TorusGeometry(2.85, 0.05, 20, 80);
    const violetChromeMat = new THREE.MeshStandardMaterial({
      color: 0x9333ea,
      metalness: 0.88,
      roughness: 0.2,
    });
    const ringMesh2 = new THREE.Mesh(ringGeo2, violetChromeMat);
    ringMesh2.rotation.x = -Math.PI / 4;
    ringMesh2.rotation.z = Math.PI / 5;
    compositionGroup.add(ringMesh2);

    // C. Floating Metallic Spheres and Glass Prisms (Satellites)
    const satellites: Array<{ mesh: THREE.Mesh; speed: number; orbitR: number; orbitY: number; angle: number }> = [];

    const sphereGeoSmall = new THREE.SphereGeometry(0.38, 32, 32);
    const sphereGeoTiny = new THREE.SphereGeometry(0.22, 24, 24);
    const prismGeo = new THREE.OctahedronGeometry(0.42, 0);

    const metallicSphereMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      metalness: 0.96,
      roughness: 0.12,
    });

    const deepVioletMat = new THREE.MeshStandardMaterial({
      color: 0x6d28d9,
      metalness: 0.85,
      roughness: 0.25,
    });

    const cyanOrbMat = new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      metalness: 0.9,
      roughness: 0.18,
    });

    // Satellite 1: Top metallic chrome sphere
    const sat1 = new THREE.Mesh(sphereGeoSmall, metallicSphereMat);
    satellites.push({ mesh: sat1, speed: 0.6, orbitR: 2.7, orbitY: 1.2, angle: 0 });
    compositionGroup.add(sat1);

    // Satellite 2: Bottom-left violet orb
    const sat2 = new THREE.Mesh(sphereGeoSmall, deepVioletMat);
    satellites.push({ mesh: sat2, speed: -0.45, orbitR: 3.1, orbitY: -1.1, angle: Math.PI * 0.7 });
    compositionGroup.add(sat2);

    // Satellite 3: Cyan metallic orb
    const sat3 = new THREE.Mesh(sphereGeoTiny, cyanOrbMat);
    satellites.push({ mesh: sat3, speed: 0.85, orbitR: 2.4, orbitY: 0.5, angle: Math.PI * 1.3 });
    compositionGroup.add(sat3);

    // Satellite 4: Floating glass octahedron
    const sat4 = new THREE.Mesh(prismGeo, glassMaterial);
    satellites.push({ mesh: sat4, speed: -0.5, orbitR: 3.3, orbitY: -0.3, angle: Math.PI * 1.8 });
    compositionGroup.add(sat4);

    // D. Soft Ambient Particle Stardust Field
    const particleCount = 140;
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    const colorViolet = new THREE.Color(0xa855f7);
    const colorBlue = new THREE.Color(0x38bdf8);

    for (let i = 0; i < particleCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      const rad = 2.5 + Math.random() * 3.5;

      positions[i * 3] = rad * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = rad * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = rad * Math.cos(phi);

      const mixed = Math.random() > 0.5 ? colorViolet : colorBlue;
      colors[i * 3] = mixed.r;
      colors[i * 3 + 1] = mixed.g;
      colors[i * 3 + 2] = mixed.b;
    }

    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const particleMat = new THREE.PointsMaterial({
      size: 0.05,
      vertexColors: true,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending,
    });
    const particlePoints = new THREE.Points(particleGeo, particleMat);
    compositionGroup.add(particlePoints);

    // 6. Interactive Pointer Tracking with Exponential Damping
    const targetRotation = { x: 0, y: 0 };
    const currentRotation = { x: 0, y: 0 };

    const handlePointerMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      targetRotation.y = x * 0.45;
      targetRotation.x = -y * 0.35;
    };

    container.addEventListener('mousemove', handlePointerMove);

    // 7. Animation Loop with Software-WebGL Guard
    let animationFrameId = 0;
    let clock = new THREE.Clock();

    const tick = () => {
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsedTime = clock.getElapsedTime();

      // Smooth pointer parallax damping
      currentRotation.x = THREE.MathUtils.damp(currentRotation.x, targetRotation.x, 3.5, delta);
      currentRotation.y = THREE.MathUtils.damp(currentRotation.y, targetRotation.y, 3.5, delta);

      // Core rotations
      if (autoRotateRef.current) {
        coreMesh.rotation.y += delta * 0.35;
        coreMesh.rotation.x += delta * 0.18;
        wireMesh.rotation.y += delta * 0.35;
        wireMesh.rotation.x += delta * 0.18;

        ringMesh1.rotation.z += delta * 0.28;
        ringMesh2.rotation.z -= delta * 0.22;
        ringMesh2.rotation.y += delta * 0.15;
      }

      // Parallax offset on main group
      compositionGroup.rotation.x = currentRotation.x;
      compositionGroup.rotation.y = currentRotation.y;

      // Orbiting satellites calculation
      satellites.forEach((sat) => {
        sat.angle += sat.speed * delta;
        sat.mesh.position.x = Math.cos(sat.angle) * sat.orbitR;
        sat.mesh.position.z = Math.sin(sat.angle) * sat.orbitR;
        sat.mesh.position.y = sat.orbitY + Math.sin(elapsedTime * 1.5 + sat.orbitR) * 0.18;
        sat.mesh.rotation.x += delta * 0.8;
        sat.mesh.rotation.y += delta * 1.1;
      });

      // Subtle particle oscillation
      particlePoints.rotation.y = elapsedTime * 0.05;

      renderer.render(scene, camera);
      animationFrameId = requestAnimationFrame(tick);
    };

    tick();

    // 8. Responsive Resize Observer
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    // 9. Cleanup
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      container.removeEventListener('mousemove', handlePointerMove);

      // Dispose Three.js objects
      coreGeo.dispose();
      glassMaterial.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      ringGeo.dispose();
      ringGeo2.dispose();
      chromeMat.dispose();
      violetChromeMat.dispose();
      sphereGeoSmall.dispose();
      sphereGeoTiny.dispose();
      prismGeo.dispose();
      metallicSphereMat.dispose();
      deepVioletMat.dispose();
      cyanOrbMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      renderer.dispose();

      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Update lighting preset in real-time
  const applyPreset = (presetId: string) => {
    setActivePreset(presetId);
    const p = LIGHTING_PRESETS.find((item) => item.id === presetId);
    if (!p || !lightsRef.current.keyLight || !lightsRef.current.fillLight || !lightsRef.current.rimLight) return;

    lightsRef.current.keyLight.color.set(p.primaryLight);
    lightsRef.current.fillLight.color.set(p.secondaryLight);
    lightsRef.current.rimLight.color.set(p.accentLight);
    if (lightsRef.current.hemiLight) {
      lightsRef.current.hemiLight.color.set(p.ambient);
    }
  };

  return (
    <div className="relative w-full h-[460px] sm:h-[540px] lg:h-[600px] flex items-center justify-center">
      {/* Background radial atmosphere glow behind the 3D canvas */}
      <div
        className="absolute inset-0 pointer-events-none rounded-3xl"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(139, 92, 246, 0.18) 0%, rgba(59, 130, 246, 0.08) 45%, transparent 72%)',
        }}
      />

      {/* Main 3D WebGL Canvas Container */}
      <div
        ref={mountRef}
        className="w-full h-full cursor-grab active:cursor-grabbing relative z-10 touch-none flex items-center justify-center"
        aria-label="Interactive 3D Abstract Composition showcasing glass polyhedron and metallic rings"
      />

      {/* Graceful Fallback if WebGL is disabled or fails */}
      {!webglSupported && (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-slate-900/40 rounded-3xl border border-purple-500/20">
          <div className="w-48 h-48 rounded-full bg-gradient-to-tr from-purple-600/40 to-blue-500/30 blur-2xl animate-pulse" />
          <div className="relative z-10 space-y-3">
            <div className="inline-flex p-3 rounded-2xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
              <Sparkles className="w-8 h-8" />
            </div>
            <h4 className="text-lg font-semibold text-white">3D Geometric Sculpture</h4>
            <p className="text-xs text-slate-400 max-w-xs">
              Abstract glass icosahedron with metallic rings and electric violet studio lighting.
            </p>
          </div>
        </div>
      )}

      {/* Unified Ergonomic Collapsible Bottom Dock (Zero Center Viewport Occlusion) */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 w-[94%] max-w-md pointer-events-auto">
        {/* Toggle Collapse Bar */}
        <div className="flex justify-center mb-1">
          <button
            onClick={() => setIsDockOpen(!isDockOpen)}
            className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0c0d14]/90 border border-white/10 text-[11px] font-medium text-slate-400 hover:text-white transition-colors hover:border-purple-500/40 shadow-lg cursor-pointer"
            title={isDockOpen ? 'Collapse 3D Controls' : 'Show 3D Controls'}
          >
            <span>3D Canvas</span>
            {isDockOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Collapsible Panel */}
        {isDockOpen && (
          <div className="bg-[#0e0f17]/95 border border-white/10 rounded-2xl p-2.5 shadow-2xl backdrop-blur-xl flex items-center justify-between gap-2">
            {/* Lighting Mood Switcher */}
            <div className="flex items-center gap-1">
              <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 pl-1 mr-1 hidden sm:inline">
                Mood:
              </span>
              {LIGHTING_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => applyPreset(preset.id)}
                  className={`px-2.5 py-1 text-xs rounded-lg font-medium transition-all cursor-pointer whitespace-nowrap ${
                    activePreset === preset.id
                      ? 'bg-purple-600/30 text-purple-200 border border-purple-500/50 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent'
                  }`}
                >
                  {preset.name.split(' ')[1]}
                </button>
              ))}
            </div>

            {/* Interaction Action Buttons */}
            <div className="flex items-center gap-1 border-l border-white/10 pl-2">
              <button
                onClick={() => setAutoRotate(!autoRotate)}
                className={`p-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  autoRotate
                    ? 'bg-purple-600/20 text-purple-300 border border-purple-500/30'
                    : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
                }`}
                title={autoRotate ? 'Pause Rotation' : 'Resume Auto Rotation'}
              >
                <RotateCw className={`w-3.5 h-3.5 ${autoRotate ? 'animate-spin' : ''}`} style={{ animationDuration: '6s' }} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
