/* ==========================================================================
   Greenback Building Management Inc. — 3D Scroll-Driven Architectural Tour
   Inspired by templates-bnb-website: fixed WebGL stage, scroll-interpolated
   camera waypoints, lifting roof cutaway, view-offset framing, & clickable zones
   ========================================================================== */

(function () {
  const TOUR_STATE = {
    target: 0,
    onRoomClick: null,
    ready: false
  };
  window.GreenbackTour = TOUR_STATE;

  // Waypoints matching Home tour stops: [camera [x,y,z], target [x,y,z], cardSide]
  // Coordinates in Three.js world space (Y up): facility spans X:[-8..8], Z:[-6..6]
  const STOPS = [
    { slug: 'arrival',      camera: [-13, 6.2, 16.5], target: [0.5, 1.8, 0],   side: 'left'  },
    { slug: 'overview',     camera: [0, 19.5, 12.5],  target: [0, 0.5, -0.4],  side: 'right' },
    { slug: 'janitorial',   camera: [-5.2, 6.2, 8.2], target: [-4.6, 0.8, 2.5],side: 'left'  },
    { slug: 'maintenance',  camera: [1.0, 6.4, 8.4],  target: [0.4, 0.9, 2.5], side: 'right' },
    { slug: 'construction', camera: [8.8, 7.2, 7.6],  target: [5.2, 1.4, 1.5], side: 'left'  },
    { slug: 'datacentre',   camera: [-5.5, 6.2, -7.8],target: [-4.2, 1.0, -2.6],side: 'right' },
    { slug: 'industrial',   camera: [5.8, 6.8, -8.2], target: [4.2, 1.2, -2.6],side: 'left'  },
    { slug: 'departure',    camera: [15.5, 7.5, 15.5],target: [0, 1.6, 0],     side: 'right' }
  ];

  function smootherstep(x) {
    const t = Math.max(0, Math.min(1, x));
    return t * t * t * (t * (t * 6 - 15) + 10);
  }

  function makeGridTexture(bgHex, lineHex, cells) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = lineHex;
    ctx.lineWidth = 2;
    const step = 256 / cells;
    for (let i = 0; i <= cells; i++) {
      ctx.beginPath();
      ctx.moveTo(i * step, 0);
      ctx.lineTo(i * step, 256);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * step);
      ctx.lineTo(256, i * step);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  function initStage() {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canvas = document.getElementById('stage-3d');
    const loaderEl = document.getElementById('tour-loader');

    if (prefersReduced || typeof window.THREE === 'undefined' || !canvas) {
      if (loaderEl) loaderEl.setAttribute('data-done', 'true');
      return;
    }

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        antialias: true,
        powerPreference: 'high-performance'
      });
    } catch (e) {
      if (loaderEl) loaderEl.setAttribute('data-done', 'true');
      return;
    }

    document.documentElement.style.setProperty('--load', '40%');

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x071f11);
    scene.fog = new THREE.FogExp2(0x071f11, 0.019);

    let width = window.innerWidth;
    let height = window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height, false);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.5, 160);

    // Lighting — crisp Forest + Lime + Navy architectural mood
    const hemi = new THREE.HemisphereLight(0xd9f2df, 0x071f11, 0.95);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff8eb, 1.65);
    sun.position.set(16, 24, 14);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 70;
    sun.shadow.camera.left = -16;
    sun.shadow.camera.right = 16;
    sun.shadow.camera.top = 16;
    sun.shadow.camera.bottom = -16;
    scene.add(sun);

    const limeFill = new THREE.PointLight(0x76c900, 1.4, 26);
    limeFill.position.set(-7, 6, 8);
    scene.add(limeFill);

    const navyRim = new THREE.PointLight(0x3a7bd5, 1.2, 26);
    navyRim.position.set(-6, 5, -9);
    scene.add(navyRim);

    // Ground plane & subtle architectural coordinate grid
    const groundGeo = new THREE.CircleGeometry(90, 64);
    const groundMat = new THREE.MeshStandardMaterial({ color: 0x092414, roughness: 0.92, metalness: 0.05 });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.05;
    ground.receiveShadow = true;
    scene.add(ground);

    const grid = new THREE.GridHelper(64, 48, 0x76c900, 0x164a2b);
    grid.position.y = -0.02;
    grid.material.transparent = true;
    grid.material.opacity = 0.22;
    scene.add(grid);

    // Facility Campus Root
    const campus = new THREE.Group();
    scene.add(campus);

    // Concrete site plinth
    const plinth = new THREE.Mesh(
      new THREE.BoxGeometry(17.5, 0.28, 12.2),
      new THREE.MeshStandardMaterial({ color: 0x1a3827, roughness: 0.8 })
    );
    plinth.position.set(0, 0.1, 0);
    plinth.receiveShadow = true;
    campus.add(plinth);

    // Lime perimeter safety border
    const plinthEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(17.6, 0.3, 12.3)),
      new THREE.LineBasicMaterial({ color: 0x76c900, transparent: true, opacity: 0.65 })
    );
    plinthEdges.position.copy(plinth.position);
    campus.add(plinthEdges);

    // Shared materials
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xe7ede8, roughness: 0.65, metalness: 0.08 });
    const darkWallMat = new THREE.MeshStandardMaterial({ color: 0x0b2e1a, roughness: 0.55, metalness: 0.2 });
    const navyMat = new THREE.MeshStandardMaterial({ color: 0x0e2a4d, roughness: 0.4, metalness: 0.35 });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xa6e3c0,
      transparent: true,
      opacity: 0.24,
      roughness: 0.1,
      metalness: 0.1
    });
    const limeMat = new THREE.MeshStandardMaterial({
      color: 0x76c900,
      emissive: 0x4b8500,
      emissiveIntensity: 0.7,
      roughness: 0.3
    });

    // Helper to build clickable interactive zone
    const pickables = [];
    const zoneOverlays = {};

    function registerZone(slug, x, z, w, d) {
      const group = new THREE.Group();
      group.name = 'room_' + slug;
      group.position.set(x, 0.25, z);

      // Subtle hover highlight floor pad
      const padMat = new THREE.MeshBasicMaterial({
        color: 0x76c900,
        transparent: true,
        opacity: 0.0,
        depthWrite: false
      });
      const pad = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.15, d - 0.15), padMat);
      pad.rotation.x = -Math.PI / 2;
      pad.position.y = 0.03;
      pad.name = 'room_' + slug;
      group.add(pad);

      // Invisible click hit-box volume
      const hit = new THREE.Mesh(
        new THREE.BoxGeometry(w, 2.8, d),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hit.position.y = 1.4;
      hit.name = 'room_' + slug;
      group.add(hit);
      pickables.push(hit);
      zoneOverlays[slug] = padMat;

      campus.add(group);
      return group;
    }

    // ---- ZONE 1: Commercial Office & Janitorial Wing (Front Left) ----
    const janFloorTex = makeGridTexture('#e9efe9', '#c4d1c6', 6);
    const zJan = registerZone('janitorial', -4.8, 2.6, 5.4, 4.6);
    const janFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(5.4, 4.6),
      new THREE.MeshStandardMaterial({ map: janFloorTex, roughness: 0.35, metalness: 0.1 })
    );
    janFloor.rotation.x = -Math.PI / 2;
    janFloor.receiveShadow = true;
    zJan.add(janFloor);
    // Reception desk + desks + clean glass wall
    const recDesk = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.85, 0.7), darkWallMat);
    recDesk.position.set(0, 0.42, 0.9);
    recDesk.castShadow = true;
    zJan.add(recDesk);
    const recTop = new THREE.Mesh(new THREE.BoxGeometry(2.46, 0.08, 0.76), limeMat);
    recTop.position.set(0, 0.87, 0.9);
    zJan.add(recTop);
    for (let dx of [-1.4, 1.3]) {
      const desk = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.65, 0.8), wallMat);
      desk.position.set(dx, 0.33, -0.9);
      desk.castShadow = true;
      zJan.add(desk);
    }
    const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(5.4, 2.6, 0.08), glassMat);
    frontGlass.position.set(0, 1.3, 2.28);
    zJan.add(frontGlass);

    // ---- ZONE 2: Building Maintenance & Operations Hub (Front Center) ----
    const maintTex = makeGridTexture('#dfe5e1', '#b4c0b8', 5);
    const zMaint = registerZone('maintenance', 0.4, 2.6, 4.4, 4.6);
    const maintFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(4.4, 4.6),
      new THREE.MeshStandardMaterial({ map: maintTex, roughness: 0.5 })
    );
    maintFloor.rotation.x = -Math.PI / 2;
    maintFloor.receiveShadow = true;
    zMaint.add(maintFloor);
    // Inspection console & equipment lockers
    for (let lx = -1.4; lx <= 1.4; lx += 0.95) {
      const locker = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.8, 0.6), darkWallMat);
      locker.position.set(lx, 0.9, -1.6);
      locker.castShadow = true;
      zMaint.add(locker);
    }
    const opsTable = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.75, 1.1), navyMat);
    opsTable.position.set(0, 0.38, 0.4);
    opsTable.castShadow = true;
    zMaint.add(opsTable);
    const opsBeacon = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.14, 16), limeMat);
    opsBeacon.position.set(0, 0.82, 0.4);
    zMaint.add(opsBeacon);

    // ---- ZONE 3: Pre & Post-Construction Bay (Right Wing) ----
    const zConst = registerZone('construction', 5.4, 0.4, 5.2, 9.0);
    const constFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(5.2, 9.0),
      new THREE.MeshStandardMaterial({ color: 0x9aa69e, roughness: 0.85 })
    );
    constFloor.rotation.x = -Math.PI / 2;
    constFloor.receiveShadow = true;
    zConst.add(constFloor);
    // Steel frame beams & safety barrier
    const beamMat = new THREE.MeshStandardMaterial({ color: 0x24392c, metalness: 0.65, roughness: 0.35 });
    for (let bx of [-2.1, 2.1]) {
      for (let bz of [-3.5, 0, 3.5]) {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.4, 0.18), beamMat);
        col.position.set(bx, 1.7, bz);
        col.castShadow = true;
        zConst.add(col);
      }
      const topBeam = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 7.2), beamMat);
      topBeam.position.set(bx, 3.35, 0);
      zConst.add(topBeam);
    }
    // Miniature animated tower crane
    const craneGroup = new THREE.Group();
    craneGroup.position.set(0.6, 0, -2.0);
    const mast = new THREE.Mesh(new THREE.BoxGeometry(0.28, 4.8, 0.28), limeMat);
    mast.position.y = 2.4;
    craneGroup.add(mast);
    const jibPivot = new THREE.Group();
    jibPivot.position.y = 4.75;
    const jib = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.18, 0.22), new THREE.MeshStandardMaterial({ color: 0xf2c200, roughness: 0.4 }));
    jib.position.x = 0.9;
    jibPivot.add(jib);
    craneGroup.add(jibPivot);
    zConst.add(craneGroup);

    // ---- ZONE 4: Data Centre & Controlled Cleanroom (Back Left) ----
    const dcTex = makeGridTexture('#0e2a4d', '#244b7a', 8);
    const zDC = registerZone('datacentre', -4.2, -2.6, 6.6, 4.6);
    const dcFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(6.6, 4.6),
      new THREE.MeshStandardMaterial({ map: dcTex, roughness: 0.25, metalness: 0.4 })
    );
    dcFloor.rotation.x = -Math.PI / 2;
    dcFloor.receiveShadow = true;
    zDC.add(dcFloor);
    // Server rack rows with glowing Lime LEDs
    const serverLeds = [];
    for (let rz of [-1.1, 0.9]) {
      for (let rx = -2.2; rx <= 2.2; rx += 1.1) {
        const rack = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.1, 0.85), darkWallMat);
        rack.position.set(rx, 1.05, rz);
        rack.castShadow = true;
        zDC.add(rack);
        const ledMat = new THREE.MeshBasicMaterial({ color: 0x76c900 });
        const led = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.04), ledMat);
        led.position.set(rx, 1.75, rz + 0.44);
        zDC.add(led);
        serverLeds.push({ mat: ledMat, phase: rx + rz });
      }
    }

    // ---- ZONE 5: Industrial Plant & Rotation Camp Bay (Back Center/Right) ----
    const zInd = registerZone('industrial', 1.2, -2.6, 3.6, 4.6);
    const indFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(3.6, 4.6),
      new THREE.MeshStandardMaterial({ color: 0x24392c, roughness: 0.75 })
    );
    indFloor.rotation.x = -Math.PI / 2;
    indFloor.receiveShadow = true;
    zInd.add(indFloor);
    for (let tx of [-0.9, 0.9]) {
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 2.3, 20), wallMat);
      tank.position.set(tx, 1.15, -0.8);
      tank.castShadow = true;
      zInd.add(tank);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.67, 0.67, 0.18, 20), limeMat);
      band.position.set(tx, 1.7, -0.8);
      zInd.add(band);
    }

    // Interior & Exterior Structural Walls
    const wallSpecs = [
      // [x, y, z, w, h, d, mat]
      [-7.6, 1.45, 0, 0.22, 2.7, 10.0, darkWallMat],  // West outer wall
      [-2.1, 1.45, 0, 11.2, 2.7, 0.18, wallMat],      // Central spine corridor wall
      [-2.0, 1.45, 2.6, 0.16, 2.6, 4.6, wallMat],     // Janitorial / Maint divider
      [2.7, 1.45, 0, 0.2, 2.7, 9.8, darkWallMat],     // Construction wing divider
      [-2.1, 1.45, -4.9, 11.2, 2.7, 0.22, darkWallMat] // North outer wall
    ];
    wallSpecs.forEach(function (w) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w[3], w[4], w[5]), w[6]);
      m.position.set(w[0], w[1], w[2]);
      m.castShadow = true;
      m.receiveShadow = true;
      campus.add(m);
    });

    // ---- Animated Lifting Roof Group (opens smoothly during scroll tour!) ----
    const roofGroup = new THREE.Group();
    const roofMat = new THREE.MeshStandardMaterial({
      color: 0x0b2e1a,
      roughness: 0.45,
      metalness: 0.25,
      transparent: true,
      opacity: 1
    });
    const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.28, 10.2), roofMat);
    roofSlab.position.set(-2.3, 2.95, 0);
    roofSlab.castShadow = true;
    roofGroup.add(roofSlab);

    const roofTrimMat = new THREE.MeshBasicMaterial({
      color: 0x76c900,
      transparent: true,
      opacity: 0.9
    });
    const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(10.9, 0.08, 10.3), roofTrimMat);
    roofTrim.position.set(-2.3, 3.12, 0);
    roofGroup.add(roofTrim);

    // Rooftop HVAC units
    for (let hx of [-5.2, -1.8, 1.0]) {
      const hvac = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.55, 1.2), roofMat);
      hvac.position.set(hx, 3.4, -2.2);
      roofGroup.add(hvac);
    }
    campus.add(roofGroup);

    // Clean-air ambient particles
    const pCount = 120;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 32;
      pPos[i * 3 + 1] = Math.random() * 10 + 0.5;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 26;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const particles = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({ color: 0x76c900, size: 0.09, transparent: true, opacity: 0.6 })
    );
    scene.add(particles);

    // Prepare camera waypoint anchors
    const anchors = STOPS.map(function (s) {
      return {
        camera: new THREE.Vector3(s.camera[0], s.camera[1], s.camera[2]),
        target: new THREE.Vector3(s.target[0], s.target[1], s.target[2]),
        shift: s.side === 'left' ? 1 : -1
      };
    });

    // Pointer tracking & raycasting for interactive 3D rooms
    const pointer = new THREE.Vector2(0, 0);
    const raycaster = new THREE.Raycaster();
    let hoveredSlug = null;

    function onPointerMove(e) {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;

      if (document.body.classList.contains('subpage')) return;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(pickables, false);
      const hitName = hits.length ? hits[0].object.name : null;
      const slug = hitName && hitName.startsWith('room_') ? hitName.slice(5) : null;

      if (slug !== hoveredSlug) {
        if (hoveredSlug && zoneOverlays[hoveredSlug]) zoneOverlays[hoveredSlug].opacity = 0;
        hoveredSlug = slug;
        if (hoveredSlug && zoneOverlays[hoveredSlug]) zoneOverlays[hoveredSlug].opacity = 0.22;
        document.body.style.cursor = hoveredSlug ? 'pointer' : '';
      }
    }

    function onCanvasClick() {
      if (document.body.classList.contains('subpage')) return;
      if (hoveredSlug && TOUR_STATE.onRoomClick) {
        TOUR_STATE.onRoomClick(hoveredSlug);
      }
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    canvas.addEventListener('click', onCanvasClick);

    function onResize() {
      width = window.innerWidth;
      height = window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    }
    window.addEventListener('resize', onResize, { passive: true });

    // Signal Tour Ready
    document.documentElement.style.setProperty('--load', '100%');
    document.documentElement.dataset.tour = 'ready';
    TOUR_STATE.ready = true;
    if (loaderEl) loaderEl.setAttribute('data-done', 'true');

    // Animation loop
    let currentPos = 0;
    const eye = new THREE.Vector3();
    const look = new THREE.Vector3();
    const drift = new THREE.Vector2();
    const clock = new THREE.Clock();

    function animate() {
      requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();

      // Smoothly damp scroll position
      currentPos = THREE.MathUtils.damp(currentPos, TOUR_STATE.target, 3.4, delta);
      const last = anchors.length - 1;
      const p = THREE.MathUtils.clamp(currentPos, 0, last);
      const i = Math.min(Math.floor(p), last - 1);
      const f = smootherstep(p - i);

      eye.lerpVectors(anchors[i].camera, anchors[i + 1].camera, f);
      look.lerpVectors(anchors[i].target, anchors[i + 1].target, f);

      drift.x = THREE.MathUtils.damp(drift.x, pointer.x * 0.35, 2.5, delta);
      drift.y = THREE.MathUtils.damp(drift.y, pointer.y * 0.2, 2.5, delta);
      eye.x += drift.x;
      eye.y += drift.y;

      camera.position.copy(eye);
      camera.lookAt(look);

      // Frame the 3D building beside the floating card (just like Tour.tsx!)
      const wide = width > 760;
      const shift = THREE.MathUtils.lerp(anchors[i].shift, anchors[i + 1].shift, f);
      const aspect = width / height;
      camera.fov = aspect < 1 ? Math.min(64, 38 / Math.pow(aspect, 0.68)) : 38;
      camera.setViewOffset(
        width,
        height,
        wide ? -shift * width * 0.16 : 0,
        wide ? 0 : height * 0.16,
        width,
        height
      );

      // Roof lifts off smoothly between arrival (0) and departure (last)
      const open = THREE.MathUtils.clamp(Math.min(p, last - p) * 1.45, 0, 1);
      roofGroup.position.y = open * 5.2;
      roofMat.opacity = 1 - open;
      roofTrimMat.opacity = (1 - open) * 0.9;
      roofGroup.visible = open < 0.99;

      // Living facility micro-animations
      jibPivot.rotation.y = Math.sin(elapsed * 0.35) * 0.7;
      particles.rotation.y = elapsed * 0.025;
      serverLeds.forEach(function (item) {
        const pulse = 0.55 + 0.45 * Math.sin(elapsed * 3.2 + item.phase);
        item.mat.color.setRGB(0.46 * pulse, 0.79 * pulse, 0);
      });

      renderer.render(scene, camera);
    }

    animate();
  }

  window.GreenbackFacility3D = {
    init: initStage,
    stops: STOPS
  };
})();
