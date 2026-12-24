import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/**
 * Riski Raditiya — Minimalist Spatial 3D Hero Engine (Three.js 0.160.0)
 * Interlocking sculptural torus rings with real-time PBR iridescent crystal,
 * liquid chrome, and holographic CAD wireframe modes.
 * Features: PMREM RoomEnvironment reflections, pointer drag damping,
 * subtle cursor parallax, and IntersectionObserver pause off-screen.
 */
(function initSpatialHero() {
  const wrap = document.getElementById('spatial-3d-canvas-wrap');
  const hero = document.getElementById('hero');
  const modeButtons = Array.from(document.querySelectorAll('.sp-mode-btn'));
  if (!wrap || !hero) return;

  // Check WebGL support gracefully
  function hasWebGL() {
    try {
      const c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
    } catch (e) {
      return false;
    }
  }

  if (!hasWebGL()) {
    wrap.classList.add('is-fallback');
    wrap.innerHTML = '<div class="sp-3d-fallback"><span>3D WEBGL</span><small>Spatial View Unavailable</small></div>';
    return;
  }

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Scene & Camera
  const scene = new THREE.Scene();
  const width = Math.max(wrap.clientWidth, 280);
  const height = Math.max(wrap.clientHeight, 280);

  const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
  camera.position.set(0, 0, 5.4);

  // 2. Renderer with ACES Filmic Tone Mapping
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance'
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  wrap.appendChild(renderer.domElement);

  // 3. Studio Reflections via PMREM + RoomEnvironment
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;

  // Subtle colored rim lights for iridescence depth
  const keyLight = new THREE.DirectionalLight(0xf8fafc, 2.2);
  keyLight.position.set(4, 5, 5);
  scene.add(keyLight);

  const cyanRim = new THREE.PointLight(0x38bdf8, 14, 18, 2);
  cyanRim.position.set(-3.6, 2.2, 2.5);
  scene.add(cyanRim);

  const violetRim = new THREE.PointLight(0xa78bfa, 14, 18, 2);
  violetRim.position.set(3.6, -2.0, 2.2);
  scene.add(violetRim);

  // 4. Materials for 3 Interactive Modes
  const materials = {
    crystal: new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0.08,
      roughness: 0.04,
      ior: 1.52,
      transmission: 0.92,
      thickness: 1.8,
      attenuationColor: new THREE.Color(0xc4b5fd),
      attenuationDistance: 4.5,
      iridescence: 1.0,
      iridescenceIOR: 1.38,
      iridescenceThicknessRange: [120, 520],
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      envMapIntensity: 2.2
    }),
    chrome: new THREE.MeshPhysicalMaterial({
      color: 0xe2e8f0,
      metalness: 1.0,
      roughness: 0.04,
      iridescence: 0.85,
      iridescenceIOR: 1.3,
      iridescenceThicknessRange: [180, 480],
      clearcoat: 0.6,
      envMapIntensity: 2.4
    }),
    wire: new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      wireframe: true,
      transparent: true,
      opacity: 0.72
    })
  };

  const coreMaterials = {
    crystal: new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      emissive: 0x1e1b4b,
      emissiveIntensity: 0.45,
      metalness: 0.85,
      roughness: 0.12,
      iridescence: 1.0,
      iridescenceIOR: 1.45,
      envMapIntensity: 2.0
    }),
    chrome: new THREE.MeshPhysicalMaterial({
      color: 0xa78bfa,
      metalness: 1.0,
      roughness: 0.05,
      envMapIntensity: 2.4
    }),
    wire: new THREE.MeshBasicMaterial({
      color: 0xa78bfa,
      wireframe: true,
      transparent: true,
      opacity: 0.9
    })
  };

  // 5. Sculptural Interlocking Torus Rings + Floating Core
  const sculpture = new THREE.Group();
  scene.add(sculpture);

  const ringGeo = new THREE.TorusGeometry(1.32, 0.17, 48, 128);
  const ring1 = new THREE.Mesh(ringGeo, materials.crystal);
  ring1.rotation.set(Math.PI * 0.18, Math.PI * 0.12, 0);

  const ring2 = new THREE.Mesh(ringGeo, materials.crystal);
  ring2.rotation.set(Math.PI * 0.52, Math.PI * 0.36, Math.PI * 0.15);

  const ring3 = new THREE.Mesh(ringGeo, materials.crystal);
  ring3.rotation.set(-Math.PI * 0.34, Math.PI * 0.62, Math.PI * 0.25);

  const coreGeo = new THREE.OctahedronGeometry(0.36, 0);
  const coreMesh = new THREE.Mesh(coreGeo, coreMaterials.crystal);

  sculpture.add(ring1, ring2, ring3, coreMesh);

  // Subtle floating dust particles for spatial depth
  const particleCount = 48;
  const pPositions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    const r = 2.0 + Math.random() * 1.4;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    pPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    pPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    pPositions[i * 3 + 2] = r * Math.cos(phi);
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0x94a3b8,
    size: 0.032,
    transparent: true,
    opacity: 0.6
  });
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  // 6. Mode Switcher
  function setMode(mode) {
    if (!materials[mode]) return;
    ring1.material = materials[mode];
    ring2.material = materials[mode];
    ring3.material = materials[mode];
    coreMesh.material = coreMaterials[mode];
    pMat.color.setHex(mode === 'wire' ? 0x38bdf8 : mode === 'chrome' ? 0xa78bfa : 0x94a3b8);
    modeButtons.forEach((b) => b.classList.toggle('active', b.getAttribute('data-3d-mode') === mode));
  }

  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => setMode(btn.getAttribute('data-3d-mode')));
  });

  // 7. Pointer Drag + Subtle Cursor Parallax
  let isDragging = false;
  let lastX = 0;
  let lastY = 0;
  let targetRotX = 0.25;
  let targetRotY = 0.35;
  let currentRotX = 0.25;
  let currentRotY = 0.35;
  let pointerX = 0;
  let pointerY = 0;

  const canvasEl = renderer.domElement;
  canvasEl.style.cursor = 'grab';
  canvasEl.style.touchAction = 'none';

  canvasEl.addEventListener('pointerdown', (e) => {
    isDragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvasEl.setPointerCapture(e.pointerId);
    canvasEl.style.cursor = 'grabbing';
  });

  canvasEl.addEventListener('pointermove', (e) => {
    if (isDragging) {
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      targetRotY += dx * 0.0085;
      targetRotX += dy * 0.0085;
      lastX = e.clientX;
      lastY = e.clientY;
    }
  });

  function endDrag() {
    isDragging = false;
    canvasEl.style.cursor = 'grab';
  }
  canvasEl.addEventListener('pointerup', endDrag);
  canvasEl.addEventListener('pointercancel', endDrag);

  window.addEventListener('pointermove', (e) => {
    pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
    pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  // 8. Responsive Resize
  function handleResize() {
    const w = Math.max(wrap.clientWidth, 240);
    const h = Math.max(wrap.clientHeight, 240);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    const scale = w < 380 ? 0.86 : 1.0;
    sculpture.scale.setScalar(scale);
  }
  window.addEventListener('resize', handleResize);
  handleResize();

  // 9. Pause rendering when Hero is off-screen for 60fps scrolling
  let isVisible = true;
  let rafId = null;

  function renderFrame(time) {
    if (!isVisible) {
      rafId = null;
      return;
    }
    rafId = window.requestAnimationFrame(renderFrame);

    const t = time * 0.001;
    if (!prefersReduced) {
      if (!isDragging) {
        targetRotY += 0.0028;
      }
      coreMesh.rotation.x = t * 0.55;
      coreMesh.rotation.y = t * 0.8;
      particles.rotation.y = -t * 0.05;
      sculpture.position.y = Math.sin(t * 0.9) * 0.06;
    }

    const parallaxX = isDragging ? 0 : pointerY * 0.14;
    const parallaxY = isDragging ? 0 : pointerX * 0.22;

    currentRotX += (targetRotX + parallaxX - currentRotX) * 0.065;
    currentRotY += (targetRotY + parallaxY - currentRotY) * 0.065;

    sculpture.rotation.x = currentRotX;
    sculpture.rotation.y = currentRotY;

    renderer.render(scene, camera);
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0].isIntersecting;
        if (isVisible && rafId === null) {
          rafId = window.requestAnimationFrame(renderFrame);
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(hero);
  }

  rafId = window.requestAnimationFrame(renderFrame);
})();
