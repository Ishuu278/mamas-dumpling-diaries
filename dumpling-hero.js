// ===== DUMPLING HERO — Three.js 3D Animated Background =====
// Renders two adorable steamed momo dumplings with steam, bokeh,
// cinematic rim lighting, and a slow orbiting camera.

(function initDumplingHero() {
  // ── Guard: only run if Three.js loaded and hero section exists ──
  if (typeof THREE === 'undefined') return;
  const heroSection = document.querySelector('.hero');
  if (!heroSection) return;

  // ── Color palette ──
  const NAVY     = 0x10204A;
  const CREAM    = 0xF3E6CB;
  const CORAL    = 0xF0997B;
  const WARM_AMB = 0x2A1A3A;

  // ── Canvas setup ──
  const canvas = document.createElement('canvas');
  canvas.id = 'dumpling-hero-canvas';
  canvas.style.cssText = `
    position: absolute;
    top: 0; left: 0;
    width: 100%; height: 100%;
    z-index: 0;
    pointer-events: none;
  `;
  heroSection.style.position = 'relative';
  heroSection.insertBefore(canvas, heroSection.firstChild);

  // Make sure hero content stays above the canvas
  heroSection.querySelectorAll('.container').forEach(c => {
    c.style.position = 'relative';
    c.style.zIndex = '2';
  });

  // ── Renderer ──
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(NAVY, 1);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  // ── Scene & Camera ──
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(NAVY, 0.06);

  const camera = new THREE.PerspectiveCamera(35, 2, 0.1, 100);
  camera.position.set(0, 2.8, 6.5);
  camera.lookAt(0, 0.6, 0);

  // ── Lighting ──
  // Soft ambient
  const ambient = new THREE.AmbientLight(0x8899BB, 0.35);
  scene.add(ambient);

  // Key light — warm from upper-left
  const keyLight = new THREE.DirectionalLight(0xFFF5E6, 1.3);
  keyLight.position.set(-3, 5, 4);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 0.5;
  keyLight.shadow.camera.far = 20;
  keyLight.shadow.camera.left = -4;
  keyLight.shadow.camera.right = 4;
  keyLight.shadow.camera.top = 4;
  keyLight.shadow.camera.bottom = -4;
  keyLight.shadow.bias = -0.001;
  scene.add(keyLight);

  // Fill light — soft cool from the right
  const fillLight = new THREE.DirectionalLight(0x99AACC, 0.4);
  fillLight.position.set(4, 3, -2);
  scene.add(fillLight);

  // Coral rim light — warm accent from behind (#F0997B)
  const rimLight = new THREE.PointLight(CORAL, 2.8, 15, 1.5);
  rimLight.position.set(0, 1.5, -3.5);
  scene.add(rimLight);

  // Secondary coral rim — subtle from side
  const rimLight2 = new THREE.PointLight(CORAL, 1.2, 10, 2);
  rimLight2.position.set(-3, 0.5, -1);
  scene.add(rimLight2);

  // Warm bounce from below (simulates table reflection)
  const bounceLight = new THREE.PointLight(0xFFE8CC, 0.6, 8, 2);
  bounceLight.position.set(0, -0.3, 2);
  scene.add(bounceLight);

  // ── Create Dumpling Geometry ──
  function createDumpling(x, z, scale, rotY) {
    const group = new THREE.Group();

    // Dumpling material — subsurface scattering look
    const dumplingMat = new THREE.MeshStandardMaterial({
      color: CREAM,
      roughness: 0.55,
      metalness: 0.02,
      emissive: 0x2A1500,
      emissiveIntensity: 0.04,
    });

    // Body — slightly flattened sphere (the bun shape)
    const bodyGeo = new THREE.SphereGeometry(1, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.65);
    const body = new THREE.Mesh(bodyGeo, dumplingMat);
    body.scale.set(1, 0.72, 1);
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    // Bottom cap (flat base)
    const baseGeo = new THREE.CircleGeometry(0.97, 48);
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0xE8D5B5,
      roughness: 0.7,
      metalness: 0.0,
    });
    const base = new THREE.Mesh(baseGeo, baseMat);
    base.rotation.x = -Math.PI / 2;
    base.position.y = 0.0;
    base.receiveShadow = true;
    group.add(base);

    // Pleated top — radial ridges
    const pleats = 12;
    const pleatMat = new THREE.MeshStandardMaterial({
      color: 0xEDE0C8,
      roughness: 0.5,
      metalness: 0.02,
    });
    for (let i = 0; i < pleats; i++) {
      const angle = (i / pleats) * Math.PI * 2;

      // Each pleat is a tapered shape radiating from center
      const pleatGeo = new THREE.CylinderGeometry(0.015, 0.04, 0.55, 6);
      const pleat = new THREE.Mesh(pleatGeo, pleatMat);
      const radius = 0.35;
      pleat.position.set(
        Math.cos(angle) * radius,
        0.62,
        Math.sin(angle) * radius
      );
      pleat.rotation.x = Math.PI / 2;
      pleat.rotation.z = -angle;
      // Tilt outward slightly
      pleat.rotation.y = 0.3;
      pleat.castShadow = true;
      group.add(pleat);
    }

    // Top knob — the gathered pinch point
    const knobGeo = new THREE.SphereGeometry(0.13, 24, 16);
    const knob = new THREE.Mesh(knobGeo, pleatMat);
    knob.position.y = 0.68;
    knob.scale.y = 0.7;
    knob.castShadow = true;
    group.add(knob);

    // Circular pleat ring around the top
    const ringGeo = new THREE.TorusGeometry(0.35, 0.04, 12, 48);
    const ring = new THREE.Mesh(ringGeo, pleatMat);
    ring.position.y = 0.58;
    ring.rotation.x = Math.PI / 2;
    ring.castShadow = true;
    group.add(ring);

    // Subtle surface wrinkle rings
    for (let r = 0; r < 3; r++) {
      const wrinkleGeo = new THREE.TorusGeometry(0.55 + r * 0.15, 0.012, 8, 48);
      const wrinkleMat = new THREE.MeshStandardMaterial({
        color: 0xEAD9BF,
        roughness: 0.6,
        metalness: 0.0,
        transparent: true,
        opacity: 0.35 - r * 0.08,
      });
      const wrinkle = new THREE.Mesh(wrinkleGeo, wrinkleMat);
      wrinkle.position.y = 0.35 - r * 0.12;
      wrinkle.rotation.x = Math.PI / 2 + (r * 0.1);
      group.add(wrinkle);
    }

    group.position.set(x, 0, z);
    group.scale.setScalar(scale);
    group.rotation.y = rotY;
    return group;
  }

  // Place two dumplings
  const dumpling1 = createDumpling(-0.7, 0.1, 1.0, 0.3);
  const dumpling2 = createDumpling(0.8, -0.15, 0.92, -0.5);
  scene.add(dumpling1);
  scene.add(dumpling2);

  // ── Base surface (dark plate / table suggestion) ──
  const tableGeo = new THREE.CylinderGeometry(3, 3.2, 0.08, 64);
  const tableMat = new THREE.MeshStandardMaterial({
    color: 0x0A1530,
    roughness: 0.85,
    metalness: 0.15,
  });
  const table = new THREE.Mesh(tableGeo, tableMat);
  table.position.y = -0.04;
  table.receiveShadow = true;
  scene.add(table);

  // ── Steam Particles ──
  const steamCount = 120;
  const steamGeo = new THREE.BufferGeometry();
  const steamPositions = new Float32Array(steamCount * 3);
  const steamVelocities = [];
  const steamOpacities = new Float32Array(steamCount);
  const steamSizes = new Float32Array(steamCount);

  function resetSteamParticle(i) {
    // Originate from dumpling tops
    const src = Math.random() > 0.5
      ? { x: -0.7, z: 0.1 }
      : { x: 0.8, z: -0.15 };
    steamPositions[i * 3]     = src.x + (Math.random() - 0.5) * 0.35;
    steamPositions[i * 3 + 1] = 0.7 + Math.random() * 0.2;
    steamPositions[i * 3 + 2] = src.z + (Math.random() - 0.5) * 0.35;
    steamVelocities[i] = {
      x: (Math.random() - 0.5) * 0.003,
      y: 0.006 + Math.random() * 0.008,
      z: (Math.random() - 0.5) * 0.003,
      life: 0,
      maxLife: 120 + Math.random() * 120,
    };
    steamOpacities[i] = 0;
    steamSizes[i] = 8 + Math.random() * 12;
  }

  for (let i = 0; i < steamCount; i++) {
    resetSteamParticle(i);
    // Stagger initial life phase so steam is visible from the start
    steamVelocities[i].life = Math.random() * steamVelocities[i].maxLife;
  }

  steamGeo.setAttribute('position', new THREE.BufferAttribute(steamPositions, 3));
  steamGeo.setAttribute('aOpacity', new THREE.BufferAttribute(steamOpacities, 1));
  steamGeo.setAttribute('aSize', new THREE.BufferAttribute(steamSizes, 1));

  const steamMat = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(0xFFFFFF) },
    },
    vertexShader: `
      attribute float aOpacity;
      attribute float aSize;
      varying float vOpacity;
      void main() {
        vOpacity = aOpacity;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * (300.0 / -mvPos.z);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      varying float vOpacity;
      void main() {
        float dist = length(gl_PointCoord - vec2(0.5));
        if (dist > 0.5) discard;
        float alpha = smoothstep(0.5, 0.0, dist) * vOpacity;
        gl_FragColor = vec4(uColor, alpha * 0.4);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const steamPoints = new THREE.Points(steamGeo, steamMat);
  scene.add(steamPoints);

  // ── Bokeh Background Particles ──
  const bokehCount = 60;
  const bokehGeo = new THREE.BufferGeometry();
  const bokehPos = new Float32Array(bokehCount * 3);
  const bokehSizes = new Float32Array(bokehCount);
  const bokehPhases = [];

  for (let i = 0; i < bokehCount; i++) {
    bokehPos[i * 3]     = (Math.random() - 0.5) * 14;
    bokehPos[i * 3 + 1] = Math.random() * 6 - 1;
    bokehPos[i * 3 + 2] = -3 - Math.random() * 8;
    bokehSizes[i] = 5 + Math.random() * 20;
    bokehPhases.push({
      speed: 0.002 + Math.random() * 0.004,
      offset: Math.random() * Math.PI * 2,
      driftX: (Math.random() - 0.5) * 0.002,
      driftY: 0.001 + Math.random() * 0.002,
    });
  }

  bokehGeo.setAttribute('position', new THREE.BufferAttribute(bokehPos, 3));
  bokehGeo.setAttribute('aSize', new THREE.BufferAttribute(bokehSizes, 1));

  const bokehMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColor1: { value: new THREE.Color(CORAL) },
      uColor2: { value: new THREE.Color(0x6B8EC4) },
    },
    vertexShader: `
      attribute float aSize;
      varying float vSize;
      void main() {
        vSize = aSize;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * (300.0 / -mvPos.z);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor1;
      uniform vec3 uColor2;
      uniform float uTime;
      varying float vSize;
      void main() {
        float dist = length(gl_PointCoord - vec2(0.5));
        if (dist > 0.5) discard;
        // Soft circle with glowy edge
        float ring = smoothstep(0.35, 0.45, dist) * 0.3;
        float core = smoothstep(0.5, 0.0, dist) * 0.5;
        float alpha = (core + ring) * 0.25;
        vec3 col = mix(uColor1, uColor2, sin(uTime * 0.5 + vSize) * 0.5 + 0.5);
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const bokehPoints = new THREE.Points(bokehGeo, bokehMat);
  scene.add(bokehPoints);

  // ── Animation Loop ──
  let time = 0;
  const clock = new THREE.Clock();
  const ORBIT_SPEED = 0.08;   // slow orbit
  const ORBIT_RADIUS = 6.5;
  const CAMERA_HEIGHT = 2.8;
  const DOLLY_AMPLITUDE = 0.5;

  // Limit to ~30fps
  const FPS = 30;
  const FRAME_INTERVAL = 1 / FPS;
  let accumulator = 0;

  function animate() {
    requestAnimationFrame(animate);
    const delta = clock.getDelta();
    accumulator += delta;
    if (accumulator < FRAME_INTERVAL) return;
    accumulator -= FRAME_INTERVAL;
    time += FRAME_INTERVAL;

    // ── Camera orbit ──
    const angle = time * ORBIT_SPEED;
    const dolly = ORBIT_RADIUS + Math.sin(time * 0.15) * DOLLY_AMPLITUDE;
    camera.position.x = Math.sin(angle) * dolly;
    camera.position.z = Math.cos(angle) * dolly;
    camera.position.y = CAMERA_HEIGHT + Math.sin(time * 0.2) * 0.15;
    camera.lookAt(0, 0.5, 0);

    // ── Gentle dumpling breathing ──
    const breathe = Math.sin(time * 1.5) * 0.008;
    dumpling1.scale.setScalar(1.0 + breathe);
    dumpling2.scale.setScalar(0.92 + breathe * 0.9);
    dumpling1.rotation.y = 0.3 + Math.sin(time * 0.3) * 0.02;
    dumpling2.rotation.y = -0.5 + Math.cos(time * 0.3) * 0.02;

    // ── Update steam ──
    const positions = steamGeo.attributes.position.array;
    const opacities = steamGeo.attributes.aOpacity.array;
    for (let i = 0; i < steamCount; i++) {
      const v = steamVelocities[i];
      v.life++;
      if (v.life > v.maxLife) {
        resetSteamParticle(i);
        continue;
      }
      const progress = v.life / v.maxLife;
      positions[i * 3]     += v.x + Math.sin(time * 2 + i) * 0.001;
      positions[i * 3 + 1] += v.y;
      positions[i * 3 + 2] += v.z + Math.cos(time * 2 + i * 0.5) * 0.001;
      // Fade in then out
      if (progress < 0.15) {
        opacities[i] = progress / 0.15;
      } else if (progress > 0.6) {
        opacities[i] = 1 - (progress - 0.6) / 0.4;
      } else {
        opacities[i] = 1;
      }
      // Slow down as it rises
      v.y *= 0.999;
      // Spread out
      v.x *= 1.002;
      v.z *= 1.002;
    }
    steamGeo.attributes.position.needsUpdate = true;
    steamGeo.attributes.aOpacity.needsUpdate = true;

    // ── Update bokeh ──
    const bPos = bokehGeo.attributes.position.array;
    for (let i = 0; i < bokehCount; i++) {
      const p = bokehPhases[i];
      bPos[i * 3]     += p.driftX;
      bPos[i * 3 + 1] += p.driftY * 0.5;
      // Wrap around
      if (bPos[i * 3 + 1] > 5) {
        bPos[i * 3 + 1] = -1;
        bPos[i * 3] = (Math.random() - 0.5) * 14;
      }
    }
    bokehGeo.attributes.position.needsUpdate = true;
    bokehMat.uniforms.uTime.value = time;

    // ── Rim light gentle pulse ──
    rimLight.intensity = 2.8 + Math.sin(time * 0.8) * 0.4;

    // ── Render ──
    renderer.render(scene, camera);
  }

  // ── Resize handler ──
  function handleResize() {
    const rect = heroSection.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', handleResize);
  handleResize();

  // ── Visibility-based pause ──
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        clock.start();
      } else {
        clock.stop();
      }
    });
  }, { threshold: 0.1 });
  observer.observe(heroSection);

  // Start
  animate();
})();
