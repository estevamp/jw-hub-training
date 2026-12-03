/* JW Hub Training — 3D entrance scene.
   The existing game engine remains responsible for movement, collisions,
   account creation, authentication and the transition into the 2D Home Page. */
(() => {
  const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
  let active = null;

  const makeTexture = (THREE, width, height, paint) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    paint(ctx, width, height);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    return texture;
  };

  async function create(canvas, options = {}) {
    if (active) return active;
    let selectedCharacter = options.character === 'sofia' ? 'sofia' : 'pedrinho';
    const THREE = await import(THREE_URL);
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#77c9f3');
    scene.fog = new THREE.Fog('#a5dcf5', 24, 52);

    const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 100);
    const resize = () => {
      const width = Math.max(1, canvas.clientWidth || 800);
      const height = Math.max(1, canvas.clientHeight || 600);
      const portrait = width / height < 0.9;
      camera.aspect = width / height;
      camera.fov = portrait ? 64 : 48;
      camera.position.set(0, portrait ? 13.4 : 9.3, portrait ? 20.8 : 16.8);
      camera.lookAt(0, portrait ? 1.5 : 1.8, -1.35);
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    const mat = (color, roughness = 0.86, metalness = 0) =>
      new THREE.MeshStandardMaterial({ color, roughness, metalness });
    const materials = {
      grass: mat('#6f9e49'),
      grassLight: mat('#82ad55'),
      stone: mat('#b7a58b'),
      stoneLight: mat('#d0bda0'),
      stoneDark: mat('#897963'),
      mortar: mat('#695e50'),
      wood: mat('#79502d'),
      woodLight: mat('#a8753d'),
      roof: mat('#234c82', 0.7),
      roofLight: mat('#3971aa', 0.72),
      iron: mat('#202b31', 0.45, 0.65),
      gold: mat('#e4b858', 0.4, 0.45),
      leaf1: mat('#397b38'),
      leaf2: mat('#579a42'),
      leaf3: mat('#75aa4d'),
      leafDark: mat('#285e35'),
      water: new THREE.MeshStandardMaterial({
        color: '#49d5f2', roughness: 0.18, metalness: 0.22,
        emissive: '#147cbd', emissiveIntensity: 0.28
      }),
      black: mat('#161b20', 0.68),
      skin: mat('#d99a72'),
      hair: mat('#211b18'),
      pants: mat('#24466a'),
      shirt: mat('#20262c')
    };

    const box = (parent, w, h, d, x, y, z, material, cast = true) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
      mesh.position.set(x, y, z);
      mesh.castShadow = cast;
      mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    };
    const cylinder = (parent, rt, rb, h, x, y, z, material, segments = 12) => {
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segments), material);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    };
    const sphere = (parent, rx, ry, rz, x, y, z, material) => {
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), material);
      mesh.scale.set(rx, ry, rz);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    };

    const hemi = new THREE.HemisphereLight('#e7f7ff', '#66704c', 2.15);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight('#fff1cf', 3.1);
    sun.position.set(-8, 15, 9);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1536, 1536);
    sun.shadow.camera.left = -18;
    sun.shadow.camera.right = 18;
    sun.shadow.camera.top = 18;
    sun.shadow.camera.bottom = -18;
    sun.shadow.bias = -0.00025;
    scene.add(sun);

    // Open lawns and a broad, irregular cobblestone approach.
    const lawn = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), materials.grass);
    lawn.rotation.x = -Math.PI / 2;
    lawn.position.set(0, -0.13, -5);
    lawn.receiveShadow = true;
    scene.add(lawn);

    const pathStoneMats = [
      mat('#cbb891'), mat('#d6c5a2'), mat('#bda981'), mat('#d9c9a8'),
      mat('#c4b18d'), mat('#b5a17c')
    ];
    for (let row = 0; row < 34; row++) {
      const z = 8.8 - row * 0.72;
      const width = z > 1 ? 12.2 : (z > -3.3 ? 10.2 : 7.0);
      const count = Math.ceil(width / 0.88);
      for (let col = 0; col < count; col++) {
        const x = -width / 2 + col * 0.88 + ((row % 2) * 0.18);
        const jitter = Math.sin(row * 7.13 + col * 3.17) * 0.06;
        const tile = box(
          scene,
          0.79 + (col % 3) * 0.045, 0.095, 0.61 + ((row + col) % 3) * 0.035,
          x + jitter, 0.015, z,
          pathStoneMats[(row * 5 + col * 3) % pathStoneMats.length],
          false
        );
        tile.rotation.y = Math.sin(row * 1.7 + col) * 0.035;
      }
    }
    // Edging stones, little weeds and scattered rocks.
    for (let side of [-1, 1]) {
      for (let i = 0; i < 16; i++) {
        const z = 7.5 - i * 0.92;
        const x = side * (5.7 + Math.sin(i * 2.1) * 0.55);
        const rock = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.18 + (i % 3) * 0.055, 0),
          pathStoneMats[(i + 2) % pathStoneMats.length]
        );
        rock.position.set(x, 0.1, z);
        rock.scale.y = 0.55;
        rock.rotation.set(i * 0.31, i * 0.7, i * 0.17);
        rock.castShadow = true;
        scene.add(rock);
      }
    }

    // Low-poly tree with a broad canopy, matching the reference illustration.
    const makeTree = (x, z, scale = 1, broad = false) => {
      const group = new THREE.Group();
      group.position.set(x, 0, z);
      group.scale.setScalar(scale);
      scene.add(group);
      cylinder(group, 0.23, 0.38, broad ? 3.1 : 2.2, 0, 1.45, 0, mat('#65442b'), 9);
      const crownY = broad ? 3.65 : 2.75;
      const radius = broad ? 1.9 : 1.35;
      const leaves = [materials.leaf1, materials.leaf2, materials.leaf3, materials.leafDark];
      const clusters = broad ? [
        [-0.8, 0.1, 0], [0.5, 0.35, 0.2], [0, 0.65, -0.55],
        [-0.2, -0.25, 0.7], [0.95, -0.05, -0.4], [-1.0, 0.55, -0.5],
        [0, 1.0, 0.05]
      ] : [[0, 0.1, 0], [-0.45, 0.4, 0.12], [0.42, 0.45, -0.15], [0, 0.85, 0]];
      clusters.forEach((p, i) => {
        const r = radius * (0.62 + (i % 3) * 0.1);
        const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), leaves[i % leaves.length]);
        crown.position.set(p[0] * (broad ? 1.2 : 0.8), crownY + p[1] * (broad ? 1.1 : 0.8), p[2] * (broad ? 1.2 : 0.8));
        crown.castShadow = true;
        crown.receiveShadow = true;
        group.add(crown);
      });
      return group;
    };
    makeTree(-9.2, -0.9, 1.28, true);
    makeTree(-10.4, -5.9, 0.84, true);
    makeTree(10.0, -1.9, 1.1, true);
    makeTree(9.5, -7.2, 0.78, false);
    makeTree(-7.2, -9.8, 0.74, false);
    makeTree(8.0, 3.0, 0.68, false);

    // Small planting beds and flowers along the path.
    const makePlanter = (x, z, scale = 1) => {
      cylinder(scene, 0.42 * scale, 0.5 * scale, 0.42 * scale, x, 0.22 * scale, z, materials.wood, 10);
      for (let i = 0; i < 7; i++) {
        const a = i * Math.PI * 2 / 7;
        sphere(scene, 0.17 * scale, 0.21 * scale, 0.17 * scale,
          x + Math.cos(a) * 0.25 * scale, 0.65 * scale, z + Math.sin(a) * 0.23 * scale,
          i % 2 ? materials.leaf2 : materials.leaf1);
      }
      for (let i = 0; i < 4; i++) {
        const a = i * 1.7;
        sphere(scene, 0.065 * scale, 0.065 * scale, 0.065 * scale,
          x + Math.cos(a) * 0.25 * scale, 0.82 * scale, z + Math.sin(a) * 0.2 * scale,
          mat(i % 2 ? '#f4d56c' : '#e28c65'));
      }
    };
    makePlanter(-3.2, 1.75, 0.78);
    makePlanter(4.2, 1.55, 0.82);
    makePlanter(-5.2, -2.9, 0.7);
    makePlanter(5.2, -3.0, 0.72);

    // Clouds sit high above the far buildings, with a soft illustrated silhouette.
    const makeCloud = (x, y, z, s = 1) => {
      const g = new THREE.Group();
      g.position.set(x, y, z);
      g.scale.setScalar(s);
      scene.add(g);
      [[0,0,0,1.0],[0.7,0.1,0.05,0.75],[-0.7,0.05,0.04,0.8],[0.15,0.42,0,0.72],[-0.35,0.35,0.02,0.62]].forEach((p) => {
        sphere(g, p[3] * 0.85, p[3] * 0.7, p[3] * 0.62, p[0], p[1], p[2], mat('#f3f9ff'));
      });
    };
    makeCloud(-7.3, 7.8, -9.0, 1.1);
    makeCloud(7.4, 8.5, -10.0, 1.25);
    makeCloud(-2.8, 8.7, -15.0, 0.8);
    makeCloud(2.4, 7.4, -6.5, 0.68);

    // Main building visible through the gate.
    const building = new THREE.Group();
    building.position.set(0, 0, -13.2);
    scene.add(building);
    box(building, 7.1, 3.25, 1.15, 0, 1.72, -0.35, mat('#d7d6c8'));
    box(building, 7.5, 0.35, 1.4, 0, 3.38, -0.34, materials.stoneLight);
    // Blue central gable and roof wings.
    const gableShape = new THREE.Shape();
    gableShape.moveTo(-2.25, 0); gableShape.lineTo(0, 2.15); gableShape.lineTo(2.25, 0); gableShape.closePath();
    const gable = new THREE.Mesh(new THREE.ShapeGeometry(gableShape), materials.roofLight);
    gable.position.set(0, 3.45, 0.24);
    gable.castShadow = true;
    building.add(gable);
    const roofLeft = box(building, 3.9, 0.24, 1.85, -2.0, 3.6, -0.1, materials.roof);
    roofLeft.rotation.z = -0.08;
    const roofRight = box(building, 3.9, 0.24, 1.85, 2.0, 3.6, -0.1, materials.roof);
    roofRight.rotation.z = 0.08;
    for (let x of [-2.5, -0.85, 0.85, 2.5]) {
      box(building, 0.72, 1.05, 0.13, x, 2.1, 0.28, mat('#7dbbe4'));
      box(building, 0.82, 0.11, 0.2, x, 2.68, 0.26, materials.stoneLight);
      box(building, 0.82, 0.11, 0.2, x, 1.56, 0.26, materials.stoneLight);
      box(building, 0.1, 1.25, 0.2, x - 0.41, 2.12, 0.27, materials.stoneLight);
      box(building, 0.1, 1.25, 0.2, x + 0.41, 2.12, 0.27, materials.stoneLight);
    }
    box(building, 1.25, 2.25, 0.25, 0, 1.48, 0.32, mat('#66513b'));
    box(building, 1.48, 0.16, 0.35, 0, 2.65, 0.32, materials.stoneLight);
    const crestTexture = makeTexture(THREE, 256, 300, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#f0c66a';
      ctx.beginPath(); ctx.moveTo(w * .5, 15); ctx.lineTo(w * .88, 55); ctx.lineTo(w * .82, 205);
      ctx.lineTo(w * .5, 280); ctx.lineTo(w * .18, 205); ctx.lineTo(w * .12, 55); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#174b83';
      ctx.beginPath(); ctx.moveTo(w * .5, 28); ctx.lineTo(w * .81, 65); ctx.lineTo(w * .75, 195);
      ctx.lineTo(w * .5, 252); ctx.lineTo(w * .25, 195); ctx.lineTo(w * .19, 65); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 108px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('✦', w * .5, h * .49);
    });
    const crest = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.9), new THREE.MeshBasicMaterial({ map: crestTexture, transparent: true }));
    crest.position.set(0, 4.15, 0.3);
    building.add(crest);

    // Fountain in the center of the garden path.
    cylinder(scene, 1.2, 1.35, 0.35, 0, 0.2, -7.5, materials.stoneDark, 20);
    cylinder(scene, 1.02, 1.1, 0.16, 0, 0.44, -7.5, materials.stoneLight, 20);
    cylinder(scene, 0.88, 0.9, 0.09, 0, 0.57, -7.5, materials.water, 20);
    cylinder(scene, 0.18, 0.28, 0.72, 0, 0.88, -7.5, materials.stoneLight, 10);
    sphere(scene, 0.28, 0.12, 0.28, 0, 1.3, -7.5, materials.water);
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      const jet = cylinder(scene, 0.035, 0.06, 0.52, Math.cos(a) * 0.35, 1.12, -7.5 + Math.sin(a) * 0.35, materials.water, 7);
      jet.rotation.z = Math.cos(a) * 0.25;
      jet.rotation.x = Math.sin(a) * 0.25;
    }

    // Stone gate pillars.
    const makePillar = (x) => {
      const g = new THREE.Group();
      g.position.set(x, 0, -0.15);
      scene.add(g);
      box(g, 1.25, 0.42, 1.3, 0, 0.22, 0, materials.stoneDark);
      box(g, 1.03, 3.25, 1.02, 0, 2.0, 0, materials.stone);
      for (let y = 0.55; y < 3.35; y += 0.82) {
        box(g, 1.045, 0.045, 1.035, 0, y, 0.01, materials.mortar, false);
        box(g, 0.94, 0.32, 0.055, 0, y + 0.19, 0.54, materials.stoneLight, false);
      }
      box(g, 1.28, 0.32, 1.32, 0, 3.75, 0, materials.stoneLight);
      box(g, 1.42, 0.18, 1.46, 0, 3.96, 0, materials.stoneDark);
      return g;
    };
    makePillar(-4.25);
    makePillar(4.25);

    // Suspended illuminated LOG IN marquee with individual warm bulbs.
    const signGroup = new THREE.Group();
    signGroup.position.set(0, 4.5, -0.08);
    scene.add(signGroup);
    box(signGroup, 7.6, 1.22, 0.28, 0, 0, 0, materials.iron);
    box(signGroup, 7.42, 1.05, 0.13, 0, 0, 0.18, mat('#452f1d'));
    const signTexture = makeTexture(THREE, 1024, 256, (ctx, w, h) => {
      ctx.fillStyle = '#30251b'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#f1b64a'; ctx.lineWidth = 12; ctx.strokeRect(12, 12, w - 24, h - 24);
      ctx.shadowColor = '#ffba32'; ctx.shadowBlur = 24;
      ctx.fillStyle = '#ffe293'; ctx.font = '900 154px system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('LOG IN', w / 2, h / 2 + 7);
    });
    const signFace = new THREE.Mesh(
      new THREE.PlaneGeometry(7.15, 0.91),
      new THREE.MeshBasicMaterial({ map: signTexture })
    );
    signFace.position.set(0, 0, 0.27);
    signGroup.add(signFace);
    for (let i = 0; i < 22; i++) {
      const x = -3.55 + i * 0.338;
      sphere(signGroup, 0.055, 0.055, 0.045, x, 0.54, 0.265, mat('#ffd56e', 0.2, 0.1));
      sphere(signGroup, 0.055, 0.055, 0.045, x, -0.54, 0.265, mat('#ffd56e', 0.2, 0.1));
    }
    for (let i = 0; i < 3; i++) {
      const y = -0.3 + i * 0.3;
      sphere(signGroup, 0.05, 0.05, 0.045, -3.68, y, 0.265, mat('#ffd56e', 0.2, 0.1));
      sphere(signGroup, 0.05, 0.05, 0.045, 3.68, y, 0.265, mat('#ffd56e', 0.2, 0.1));
    }

    // Iron gate leaves are hinged to the stone pillars and swing outward.
    const makeGateLeaf = (side) => {
      const hinge = new THREE.Group();
      hinge.position.set(side * 3.72, 0.15, 0.48);
      scene.add(hinge);
      const direction = side < 0 ? 1 : -1;
      const width = 2.85;
      const center = direction * width / 2;
      const metal = materials.iron;
      box(hinge, width, 0.16, 0.13, center, 2.25, 0, metal);
      box(hinge, width, 0.14, 0.13, center, 0.28, 0, metal);
      box(hinge, 0.17, 2.12, 0.14, center, 1.25, 0, metal);
      for (let i = 0; i <= 6; i++) {
        const x = direction * (0.18 + i * 0.43);
        cylinder(hinge, 0.045, 0.045, 2.1, x, 1.25, 0, metal, 7);
        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.28, 6), materials.gold);
        tip.position.set(x, 2.47, 0);
        tip.castShadow = true;
        hinge.add(tip);
      }
      box(hinge, width * 0.92, 0.09, 0.12, center, 1.25, 0.02, metal);
      return hinge;
    };
    const leftGate = makeGateLeaf(-1);
    const rightGate = makeGateLeaf(1);

    // Blue JW Hub pennants hanging beside the entrance.
    const bannerTexture = makeTexture(THREE, 256, 320, (ctx, w, h) => {
      ctx.fillStyle = '#143f7b'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#e9bc60'; ctx.lineWidth = 8; ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = '#e9bc60'; ctx.beginPath(); ctx.moveTo(w * .5, 75); ctx.lineTo(w * .79, 115);
      ctx.lineTo(w * .72, 230); ctx.lineTo(w * .5, 280); ctx.lineTo(w * .28, 230); ctx.lineTo(w * .21, 115); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#1b5792'; ctx.font = 'bold 115px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('✦', w * .5, h * .57);
    });
    const makeBanner = (x) => {
      const pole = cylinder(scene, 0.045, 0.045, 1.7, x, 3.05, 0.3, materials.iron, 8);
      const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.18), new THREE.MeshBasicMaterial({ map: bannerTexture, side: THREE.DoubleSide }));
      flag.position.set(x, 2.78, 0.31);
      scene.add(flag);
      box(scene, 1.0, 0.07, 0.07, x, 3.42, 0.31, materials.iron);
    };
    makeBanner(-5.55);
    makeBanner(5.55);

    // Registration kiosk at the left of the gate.
    const booth = new THREE.Group();
    booth.position.set(-3.25, 0, 0.65);
    scene.add(booth);
    box(booth, 3.65, 0.25, 2.9, 0, 0.13, -0.05, materials.stoneDark);
    box(booth, 3.5, 1.95, 0.22, 0, 1.05, -1.18, materials.stone);
    box(booth, 0.22, 2.15, 2.55, -1.63, 1.12, -0.04, materials.stone);
    box(booth, 0.22, 2.15, 2.55, 1.63, 1.12, -0.04, materials.stone);
    box(booth, 0.24, 2.1, 0.25, -1.55, 1.12, 1.18, materials.stoneLight);
    box(booth, 0.24, 2.1, 0.25, 1.55, 1.12, 1.18, materials.stoneLight);
    // Blue tiled canopy roof, built as two pitched planes.
    const r1 = box(booth, 2.0, 0.23, 3.1, -0.9, 2.32, -0.03, materials.roof);
    r1.rotation.z = -0.24;
    const r2 = box(booth, 2.0, 0.23, 3.1, 0.9, 2.32, -0.03, materials.roof);
    r2.rotation.z = 0.24;
    box(booth, 3.95, 0.17, 0.22, 0, 2.61, -0.03, materials.roofLight);
    // Counter, monitor, potted plant and a warm hanging lamp.
    box(booth, 3.15, 0.22, 0.56, 0, 1.18, 1.22, materials.wood);
    box(booth, 3.25, 0.09, 0.64, 0, 1.33, 1.22, materials.woodLight);
    box(booth, 0.52, 0.58, 0.16, 0.62, 1.67, 0.46, materials.black);
    box(booth, 0.42, 0.43, 0.04, 0.62, 1.69, 0.55, mat('#607d8d'));
    box(booth, 0.17, 0.09, 0.14, 0.62, 1.36, 0.48, materials.iron);
    cylinder(booth, 0.14, 0.18, 0.22, 1.15, 1.48, 0.95, materials.wood, 9);
    for (let i = 0; i < 4; i++) sphere(booth, 0.14, 0.18, 0.14, 1.15 + Math.cos(i * 1.6) * 0.11, 1.75 + (i % 2) * 0.12, 0.95, materials.leaf2);

    const makePerson = (shirtMat, pantsMat, hairMat, skinMat, faceForward = false, isGirl = false) => {
      const root = new THREE.Group();
      box(root, 0.55, 0.72, 0.32, 0, 1.05, 0, shirtMat);
      box(root, 0.42, 0.45, 0.38, 0, 1.68, 0, skinMat);
      sphere(root, 0.24, 0.23, 0.22, 0, 1.89, -0.015, hairMat);
      box(root, 0.46, 0.17, 0.41, 0, 1.82, 0.0, hairMat);
      if (isGirl) {
        const dress = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.39, 0.42, 10), shirtMat);
        dress.position.set(0, 0.73, 0.015);
        dress.castShadow = true;
        dress.receiveShadow = true;
        root.add(dress);
        cylinder(root, 0.075, 0.105, 0.38, 0.17, 1.56, -0.16, hairMat, 8);
        cylinder(root, 0.11, 0.11, 0.045, 0.17, 1.76, -0.16, mat('#d8aa4b'), 8);
      }
      const legs = [];
      for (let s of [-1, 1]) {
        const leg = new THREE.Group();
        leg.position.set(s * 0.16, 0.7, 0);
        root.add(leg);
        box(leg, 0.19, 0.65, 0.22, 0, -0.31, 0, isGirl ? skinMat : pantsMat);
        box(leg, 0.23, 0.13, 0.34, 0, -0.64, 0.05, materials.black);
        legs.push(leg);
      }
      const arms = [];
      for (let s of [-1, 1]) {
        const arm = new THREE.Group();
        arm.position.set(s * 0.34, 1.31, 0);
        root.add(arm);
        box(arm, 0.17, 0.54, 0.2, 0, -0.25, 0, shirtMat);
        sphere(arm, 0.095, 0.11, 0.1, 0, -0.54, 0, skinMat);
        arms.push(arm);
      }
      if (faceForward) {
        for (let s of [-1, 1]) {
          sphere(root, 0.035, 0.045, 0.025, s * 0.105, 1.7, 0.205, mat('#201915'));
        }
        box(root, 0.1, 0.035, 0.025, 0, 1.57, 0.205, mat('#8b4c42'));
      }
      root.userData.legs = legs;
      root.userData.arms = arms;
      return root;
    };

    const attendant = makePerson(mat('#20252c'), materials.black, mat('#211b1a'), materials.skin, true);
    attendant.position.set(-0.35, 0, 0.28);
    attendant.scale.set(0.92, 0.92, 0.92);
    booth.add(attendant);

    // A-frame registration sign to the left of the kiosk.
    const plaque = new THREE.Group();
    plaque.position.set(-6.45, 0, 1.28);
    plaque.rotation.y = 0.12;
    scene.add(plaque);
    box(plaque, 1.85, 1.35, 0.14, 0, 0.85, 0, materials.wood);
    box(plaque, 1.66, 1.17, 0.045, 0, 0.87, 0.085, mat('#ead8b5'));
    const plaqueTexture = makeTexture(THREE, 512, 384, (ctx, w, h) => {
      ctx.fillStyle = '#ead8b5'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#705032'; ctx.lineWidth = 12; ctx.strokeRect(8, 8, w - 16, h - 16);
      ctx.fillStyle = '#28241e'; ctx.font = '900 62px system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('GUICHÊ DE', w / 2, h * 0.34);
      ctx.fillText('CADASTRO', w / 2, h * 0.62);
    });
    const plaqueFace = new THREE.Mesh(new THREE.PlaneGeometry(1.63, 1.14), new THREE.MeshBasicMaterial({ map: plaqueTexture }));
    plaqueFace.position.set(0, 0.87, 0.115);
    plaque.add(plaqueFace);
    box(plaque, 0.12, 0.9, 0.13, -0.61, 0.52, 0.02, materials.wood);
    box(plaque, 0.12, 0.9, 0.13, 0.61, 0.52, 0.02, materials.wood);

    // Announcements board, bench and lamp on the right side of the entrance.
    const board = new THREE.Group();
    board.position.set(6.35, 0, 0.58);
    scene.add(board);
    box(board, 2.7, 2.35, 0.22, 0, 1.62, 0, materials.wood);
    box(board, 2.48, 1.7, 0.06, 0, 1.67, 0.15, mat('#c99a63'));
    const boardTexture = makeTexture(THREE, 512, 384, (ctx, w, h) => {
      ctx.fillStyle = '#e7d8bb'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#173f7c'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = 'bold 49px system-ui, sans-serif'; ctx.fillText('Welcome', w / 2, h * .25);
      ctx.fillText('to', w / 2, h * .46);
      ctx.font = 'bold 57px system-ui, sans-serif'; ctx.fillText('JW Hub!', w / 2, h * .68);
    });
    const boardFace = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 1.48), new THREE.MeshBasicMaterial({ map: boardTexture }));
    boardFace.position.set(0, 1.66, 0.195);
    board.add(boardFace);
    const header = makeTexture(THREE, 512, 100, (ctx, w, h) => {
      ctx.fillStyle = '#633d23'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#f3dfbd'; ctx.font = 'bold 46px system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('ANNOUNCEMENTS', w / 2, h / 2);
    });
    const headerFace = new THREE.Mesh(new THREE.PlaneGeometry(2.48, 0.44), new THREE.MeshBasicMaterial({ map: header }));
    headerFace.position.set(0, 2.67, 0.18);
    board.add(headerFace);
    box(board, 0.14, 1.1, 0.18, -1.05, 0.55, 0, materials.wood);
    box(board, 0.14, 1.1, 0.18, 1.05, 0.55, 0, materials.wood);

    const bench = new THREE.Group();
    bench.position.set(6.28, 0, 2.6);
    scene.add(bench);
    box(bench, 2.3, 0.16, 0.48, 0, 0.75, 0, materials.woodLight);
    box(bench, 2.3, 0.14, 0.18, 0, 1.22, -0.22, materials.wood);
    box(bench, 2.3, 0.14, 0.18, 0, 1.48, -0.22, materials.wood);
    for (let s of [-1, 1]) {
      box(bench, 0.12, 0.8, 0.12, s * 0.88, 0.42, 0, materials.iron);
      box(bench, 0.12, 0.12, 0.65, s * 0.88, 0.55, 0, materials.iron);
    }
    const lamp = new THREE.Group();
    lamp.position.set(8.35, 0, -0.3);
    scene.add(lamp);
    cylinder(lamp, 0.055, 0.09, 3.7, 0, 1.85, 0, materials.iron, 9);
    cylinder(lamp, 0.36, 0.24, 0.25, 0, 3.45, 0, materials.black, 10);
    sphere(lamp, 0.2, 0.23, 0.2, 0, 3.22, 0, mat('#ffe4a0', 0.25, 0,));
    const point = new THREE.PointLight('#ffd98c', 1.1, 5);
    point.position.set(8.35, 3.15, -0.3);
    scene.add(point);

    // A few small shrubs and flowers make the edges feel less bare.
    const makeBush = (x, z, s = 1) => {
      sphere(scene, 0.55 * s, 0.42 * s, 0.5 * s, x, 0.38 * s, z, materials.leaf1);
      sphere(scene, 0.4 * s, 0.38 * s, 0.42 * s, x - 0.35 * s, 0.48 * s, z + 0.12 * s, materials.leaf2);
      sphere(scene, 0.42 * s, 0.36 * s, 0.4 * s, x + 0.3 * s, 0.43 * s, z - 0.15 * s, materials.leaf3);
    };
    makeBush(-7.1, 1.7, 0.95);
    makeBush(-2.7, 2.7, 0.66);
    makeBush(3.1, 2.8, 0.72);
    makeBush(7.5, 1.5, 0.9);
    makeBush(-5.1, -3.7, 0.82);
    makeBush(5.5, -4.0, 0.8);

    // Keep both player models ready so resets can switch the selected character.
    const player = new THREE.Group();
    const boyPlayer = makePerson(materials.shirt, materials.pants, materials.hair, materials.skin, false, false);
    const girlPlayer = makePerson(mat('#b64f83'), materials.pants, mat('#4a3027'), materials.skin, false, true);
    player.add(boyPlayer, girlPlayer);
    player.position.set(0, 0, 2.25);
    player.scale.set(1.12, 1.12, 1.12);
    scene.add(player);
    const setCharacter = value => {
      selectedCharacter = value === 'sofia' ? 'sofia' : 'pedrinho';
      boyPlayer.visible = selectedCharacter !== 'sofia';
      girlPlayer.visible = selectedCharacter === 'sofia';
    };
    setCharacter(selectedCharacter);
    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.62, 18),
      new THREE.MeshBasicMaterial({ color: '#1c2b20', transparent: true, opacity: 0.25 })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.018;
    player.add(shadow);

    // A little circular glint on the top of the fountain adds movement to the scene.
    const waterGlow = new THREE.PointLight('#5ddfff', 0.8, 4);
    waterGlow.position.set(0, 1.5, -7.5);
    scene.add(waterGlow);

    let lastAspect = 1;
    const raycaster = new THREE.Raycaster();
    const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const pointerNdc = new THREE.Vector2();
    const groundPoint = new THREE.Vector3();
    const screenToMap = (clientX, clientY) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      if (!raycaster.ray.intersectPlane(groundPlane, groundPoint)) return null;
      return {
        x: 600 + groundPoint.x / 0.0225,
        y: 560 + groundPoint.z / 0.0225
      };
    };

    const update = (frame = {}) => {
      const mapX = Number.isFinite(frame.x) ? frame.x : 600;
      const mapY = Number.isFinite(frame.y) ? frame.y : 660;
      const worldX = (mapX - 600) * 0.0225;
      const worldZ = (mapY - 560) * 0.0225;
      player.position.x += (worldX - player.position.x) * 0.72;
      player.position.z += (worldZ - player.position.z) * 0.72;

      const walking = !!frame.walking;
      const phase = Number(frame.phase) || 0;
      const swing = walking ? Math.sin(phase * 1.8) * 0.42 : 0;
      const activePlayer = selectedCharacter === 'sofia' ? girlPlayer : boyPlayer;
      activePlayer.userData.legs.forEach((leg, i) => { leg.rotation.x = swing * (i === 0 ? 1 : -1); });
      activePlayer.userData.arms.forEach((arm, i) => { arm.rotation.x = -swing * (i === 0 ? 1 : -1) * 0.7; });
      player.position.y = walking ? Math.abs(Math.sin(phase * 3.6)) * 0.045 : 0;
      const angles = {
        up: Math.PI, down: 0, left: -Math.PI / 2, right: Math.PI / 2,
        northeast: (3 * Math.PI) / 4, northwest: -(3 * Math.PI) / 4,
        southeast: Math.PI / 4, southwest: -Math.PI / 4
      };
      if (angles[frame.facing] !== undefined) player.rotation.y = angles[frame.facing];

      const openness = Math.max(0, Math.min(1, Number(frame.gateOpening) || 0));
      leftGate.rotation.y = -openness * 1.28;
      rightGate.rotation.y = openness * 1.28;

      const t = performance.now() * 0.001;
      waterGlow.intensity = 0.65 + Math.sin(t * 2.1) * 0.18;
      renderer.render(scene, camera);
    };

    active = { update, screenToMap, setCharacter, dispose: () => { observer.disconnect(); renderer.dispose(); } };
    update({ x: 600, y: 660, facing: 'up' });
    return active;
  }

  window.JWHubEntrance3D = {
    create: (canvas) => create(canvas)
  };
})();