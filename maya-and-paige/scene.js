function startCampus3D() {
  const T = THREE;
  const vector = (x, y, z) => new T.Vector3(x, y, z);
  const viewport = document.getElementById("viewport");
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const canvas = renderer.domElement;
  canvas.tabIndex = 0;
  canvas.setAttribute("aria-label", "3D model. Use arrow keys to rotate and the buttons below to zoom or reset.");
  viewport.prepend(canvas);

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(36, 1, 0.1, 100);
  scene.add(new T.HemisphereLight(0xfff5df, 0x526860, 2.1));
  const sun = new T.DirectionalLight(0xffebcd, 3.1);
  sun.position.set(-4, 8, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 });
  sun.shadow.normalBias = 0.035;
  scene.add(sun);
  const rim = new T.DirectionalLight(0xc4f2ff, 1.2);
  rim.position.set(6, 4, -4);
  scene.add(rim);

  const material = (color, properties = {}) => new T.MeshStandardMaterial({ color, roughness: 0.62, ...properties });
  const colors = {
    dark: material(0x25292c, { roughness: 0.34 }), gray: material(0x444d52),
    silver: material(0xb0bfc3, { metalness: 0.45, roughness: 0.31 }),
    white: material(0xf7f6ef), patch: material(0xded8ce), aqua: material(0x70d1df),
    glass: material(0xd2f1f2, { transparent: true, opacity: 0.36, depthWrite: false }),
    green: material(0x266654), gold: material(0xdbac56, { metalness: 0.35 }),
    skin: material(0xad6444), hair: material(0x30201c), jacket: material(0x356b58),
    shirt: material(0xede2c5), jeans: material(0x3b4d61), shoe: material(0xefe9d9),
    brick: material(0xc17d5e), stone: material(0xf1dec2), window: material(0x507774),
    grass: material(0x8ba480), ground: material(0xcabfa9)
  };

  function group(parent, x = 0, y = 0, z = 0) {
    const node = new T.Group();
    parent.add(node);
    node.position.set(x, y, z);
    return node;
  }

  function mesh(parent, geometry, finish, x, y, z) {
    const node = new T.Mesh(geometry, finish);
    node.position.set(x, y, z);
    node.castShadow = !finish.transparent;
    node.receiveShadow = true;
    parent.add(node);
    return node;
  }

  function rounded(parent, w, h, d, radius, finish, x = 0, y = 0, z = 0) {
    const a = w / 2, b = h / 2, r = radius;
    const shape = new T.Shape();
    shape.moveTo(-a + r, -b);
    shape.lineTo(a - r, -b);
    shape.quadraticCurveTo(a, -b, a, -b + r);
    shape.lineTo(a, b - r);
    shape.quadraticCurveTo(a, b, a - r, b);
    shape.lineTo(-a + r, b);
    shape.quadraticCurveTo(-a, b, -a, b - r);
    shape.lineTo(-a, -b + r);
    shape.quadraticCurveTo(-a, -b, -a + r, -b);
    const bevel = Math.min(d * 0.16, 0.038);
    const geometry = new T.ExtrudeGeometry(shape, {
      depth: d - 2 * bevel, bevelEnabled: true, bevelSize: bevel,
      bevelThickness: bevel, bevelSegments: 3, curveSegments: 8, steps: 1
    });
    geometry.translate(0, 0, -d / 2 + bevel);
    return mesh(parent, geometry, finish, x, y, z);
  }

  function ball(parent, finish, x, y, z, sx, sy = sx, sz = sx) {
    const node = mesh(parent, new T.SphereGeometry(1, 24, 16), finish, x, y, z);
    node.scale.set(sx, sy, sz);
    return node;
  }

  function rod(parent, start, end, radius, finish, tip = radius) {
    const a = vector(...start), b = vector(...end), axis = b.clone().sub(a);
    const middle = a.clone().lerp(b, 0.5);
    const node = mesh(parent, new T.CylinderGeometry(tip, radius, axis.length(), 24), finish, ...middle.toArray());
    node.quaternion.setFromUnitVectors(vector(0, 1, 0), axis.normalize());
    return node;
  }

  function path(parent, points, radius, finish) {
    const curve = new T.CatmullRomCurve3(points.map((point) => vector(...point)));
    mesh(parent, new T.TubeGeometry(curve, 48, radius, 9, false), finish, 0, 0, 0);
    return curve;
  }

  function texture(width, height, paint) {
    const surface = document.createElement("canvas");
    surface.width = width;
    surface.height = height;
    paint(surface.getContext("2d"));
    const map = new T.CanvasTexture(surface);
    map.colorSpace = T.SRGBColorSpace;
    return map;
  }

  function label(parent, title, width, x, y, z, ink = "#233637") {
    const map = texture(512, 100, (ctx) => {
      ctx.fillStyle = ink;
      ctx.font = "bold 54px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(title, 256, 50);
    });
    const plane = new T.Mesh(new T.PlaneGeometry(width, width * 100 / 512),
      new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }));
    plane.position.set(x, y, z);
    parent.add(plane);
  }

  const badgeMaps = [];
  function marker(parent, list, index, x, y, z, size = 0.27) {
    badgeMaps[index] ||= texture(128, 128, (ctx) => {
      ctx.fillStyle = "#225747";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(64, 64, 54, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 64px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(index + 1, 64, 67);
    });
    const sprite = new T.Sprite(new T.SpriteMaterial({
      map: badgeMaps[index], depthTest: false, depthWrite: false
    }));
    sprite.userData.part = index;
    sprite.position.set(x, y, z);
    sprite.scale.set(size, size, 1);
    sprite.renderOrder = 10;
    parent.add(sprite);
    list.push(sprite);
    return sprite;
  }

  function platform(parent, radius, top, base) {
    rod(parent, [0, top - 0.22, 0], [0, top, 0], radius, base);
  }

  function pumpBody(parent) {
    rounded(parent, 1.86, 2.35, 0.07, 0.65, colors.patch, 0, 0, -0.22);
    rounded(parent, 1.54, 2.02, 0.48, 0.52, colors.white, 0, 0, 0.05);
    rounded(parent, 0.30, 0.19, 0.018, 0.08, colors.gray, 0, -0.70, 0.30);
    label(parent, "omnipod", 0.91, 0, 0.30, 0.30);
  }

  function pumpModel() {
    const root = group(scene), markers = [];
    platform(root, 2.25, -1.52, colors.ground);
    const skin = group(root);
    rounded(skin, 2.53, 2.55, 0.27, 0.36, material(0xf5b98f), 0, -0.03, -0.57);
    rounded(root, 1.86, 2.35, 0.07, 0.65, colors.patch, 0, 0, -0.36);
    rounded(root, 1.52, 2.02, 0.10, 0.51, colors.white, 0, 0, -0.26);
    const internals = group(root);
    rounded(internals, 1.28, 1.72, 0.09, 0.40, colors.green, 0, 0, -0.15);
    rounded(internals, 0.60, 0.77, 0.25, 0.17, colors.glass, 0.23, 0.40, 0.04);
    rounded(internals, 0.45, 0.58, 0.13, 0.13, colors.aqua, 0.23, 0.40, 0.03);
    rounded(internals, 0.35, 0.35, 0.09, 0.04, colors.dark, -0.35, 0.10, -0.04);
    rounded(internals, 0.41, 0.43, 0.16, 0.06, colors.silver, -0.28, -0.49, 0);
    rod(internals, [0.23,-0.04,0.03], [0.23,-0.37,0.03], 0.11, colors.gold);
    for (let i=0; i<4; i++) {
      rod(internals, [0.23,-0.08-i*0.07,0.03], [0.23,-0.10-i*0.07,0.03], 0.14, colors.silver);
    }
    path(internals, [[0.23,0.15,0.14],[0.48,0.07,0.14],[0.44,-0.53,0.12],[0,-0.72,0.03],[0,-0.88,-0.44]], 0.027, colors.aqua);
    marker(internals, markers, 1, 0.57, 0.54, 0.34);
    marker(internals, markers, 3, -0.48, 0.10, 0.25);
    marker(internals, markers, 4, 0.40, -0.21, 0.26);
    marker(internals, markers, 5, -0.40, -0.56, 0.27);
    marker(root, markers, 2, 0.68, -1.05, 0.13);
    const cover = group(root);
    rounded(cover, 1.54, 2.02, 0.40, 0.52, colors.white, 0, 0, 0.05);
    label(cover, "omnipod 5", 0.96, 0, 0.30, 0.256);
    rounded(cover, 0.30, 0.19, 0.018, 0.08, colors.gray, 0, -0.70, 0.257);
    marker(cover, markers, 0, -0.56, 0.66, 0.35);
    return { root, markers, cover, internals };
  }

  function cgmShell(parent) {
    rounded(parent, 1.73, 1.73, 0.055, 0.77, colors.patch);
    rounded(parent, 1.30, 1.30, 0.22, 0.60, colors.white, 0, 0, 0.15);
    label(parent, "dexcom G7", 0.93, 0, 0.01, 0.266);
  }

  function cgmModel() {
    const root = group(scene), markers = [];
    platform(root, 2.2, -1.42, colors.ground);
    const skin = group(root, 0, -0.12, -0.25);
    rounded(skin, 2.60, 2.02, 0.34, 0.21, material(0xf5b98f));
    rounded(skin, 2.56, 1.96, 0.12, 0.20, material(0xe8a17d), 0, 0, -0.21);
    rounded(skin, 2.50, 1.89, 0.13, 0.19, material(0xf1c270), 0, 0, -0.32);
    const patch = group(root);
    rounded(patch, 1.73, 1.73, 0.055, 0.77, colors.patch);
    marker(patch, markers, 2, -0.81, -0.47, 0.17);
    const pod = group(root, 0, 0, 0.13);
    rounded(pod, 1.15, 1.15, 0.07, 0.52, colors.green);
    rounded(pod, 0.33, 0.33, 0.06, 0.04, colors.dark, -0.13, 0.12, 0.07);
    ball(pod, colors.silver, 0.22, -0.21, 0.06, 0.19, 0.19, 0.045);
    marker(pod, markers, 1, 0.56, -0.15, 0.22);
    const cover = group(root, 0, 0, 0.29);
    rounded(cover, 1.30, 1.30, 0.16, 0.60, colors.white);
    label(cover, "dexcom G7", 0.93, 0, 0.01, 0.085);
    marker(cover, markers, 0, 0.54, 0.47, 0.18);
    const internals = group(root);
    path(internals, [[0,-0.12,0.11],[0,-0.40,-0.17],[0.09,-0.72,-0.27]], 0.024, colors.gold);
    marker(internals, markers, 3, 0.15, -0.69, 0.19);
    marker(internals, markers, 4, 1.13, -0.80, 0.02);
    return { root, markers, cover, internals, pod, patch };
  }

  function campusModel() {
    const root = group(scene), markers = [];
    platform(root, 2.86, 0, colors.grass);
    const plaza = rod(root, [0,-0.026,0.36], [0,0.016,0.36], 2.05, colors.ground);
    plaza.scale.z = 0.69;
    const library = group(root, -1.18, 0, -1.25);
    rounded(library, 2.10, 1.03, 0.79, 0.055, colors.brick, 0, 0.55, 0);
    rounded(library, 2.22, 0.13, 0.91, 0.035, colors.stone, 0, 1.10, 0);
    rounded(library, 0.42, 0.72, 0.05, 0.045, colors.window, 0, 0.38, 0.42);
    for (const x of [-0.73, -0.4, 0.4, 0.73]) {
      rounded(library, 0.20, 0.43, 0.05, 0.03, colors.stone, x, 0.59, 0.41);
      rounded(library, 0.14, 0.35, 0.02, 0.02, colors.window, x, 0.59, 0.445);
    }
    label(library, "CAMPUS LIBRARY", 1.08, 0, 0.94, 0.42, "#fff4d9");
    for (const [x, z, scale] of [[1.92,-1.05,1],[-2.17,0.18,0.78],[1.9,0.72,0.53]]) {
      rod(root, [x,0,z], [x,0.85 * scale,z], 0.08 * scale, colors.hair);
      ball(root, colors.jacket, x, 1.03 * scale, z, 0.47 * scale, 0.6 * scale, 0.46 * scale);
      ball(root, colors.grass, x - 0.20 * scale, 0.98 * scale, z + 0.14 * scale, 0.33 * scale);
    }

    const student = group(root, 0.36, 0.03, 0.72);
    rounded(student, 0.68, 0.91, 0.39, 0.17, colors.jacket, 0, 1.58, 0);
    rounded(student, 0.31, 0.77, 0.065, 0.1, colors.shirt, 0, 1.59, 0.21);
    rounded(student, 0.55, 0.33, 0.33, 0.13, colors.jeans, 0, 1.08, 0);
    for (const side of [-1, 1]) {
      rod(student, [side * 0.145,1.12,0], [side * 0.20,0.21,0.03], 0.122, colors.jeans, 0.156);
      rounded(student, 0.25, 0.17, 0.42, 0.074, colors.shoe, side * 0.20, 0.11, 0.13);
    }
    rod(student, [0,1.96,0], [0,2.17,0], 0.105, colors.skin);
    ball(student, colors.hair, 0, 2.30, -0.055, 0.31, 0.39, 0.245);
    ball(student, colors.hair, 0.11, 2.59, -0.13, 0.20, 0.18, 0.19);
    ball(student, colors.skin, 0, 2.29, 0.075, 0.254, 0.305, 0.226);
    for (const side of [-1, 1]) {
      ball(student, colors.hair, side * 0.091, 2.32, 0.285, 0.025, 0.017, 0.015);
      ball(student, colors.skin, side * 0.25, 2.28, 0.086, 0.045, 0.071, 0.046);
      ball(student, colors.gold, side * 0.26, 2.23, 0.122, 0.022);
    }
    ball(student, colors.skin, 0, 2.263, 0.30, 0.046, 0.038, 0.04);
    path(student, [[-0.071,2.205,0.279],[0,2.184,0.289],[0.071,2.205,0.279]], 0.011, colors.hair);
    ball(student, colors.hair, -0.046, 2.51, 0.122, 0.26, 0.11, 0.17).rotation.z = 0.28;
    rounded(student, 0.63, 0.76, 0.31, 0.17, colors.gold, 0, 1.61, -0.30);
    for (const side of [-1, 1]) {
      path(student, [[side*0.22,1.25,0.19],[side*0.24,1.58,0.25],[side*0.23,1.92,0.18],[side*0.23,2.02,-0.07],[side*0.23,1.88,-0.39]], 0.039, colors.gold);
    }
    rod(student, [-0.33,1.86,0], [-0.49,1.46,0.08], 0.102, colors.jacket, 0.121);
    rod(student, [-0.49,1.46,0.08], [-0.43,1.18,0.20], 0.072, colors.skin, 0.065);
    ball(student, colors.skin, -0.43, 1.16, 0.20, 0.08);
    rod(student, [0.33,1.86,0], [0.50,1.52,0.12], 0.103, colors.jacket, 0.124);
    rod(student, [0.50,1.52,0.12], [0.57,1.66,0.46], 0.071, colors.skin, 0.064);
    ball(student, colors.skin, 0.57, 1.66, 0.47, 0.087);
    const phone = group(student, 0.58, 1.75, 0.48);
    phone.rotation.z = -0.16;
    rounded(phone, 0.22, 0.39, 0.058, 0.041, colors.dark);
    rounded(phone, 0.176, 0.325, 0.012, 0.025, colors.white, 0, 0, 0.033);
    path(phone, [[-0.067,-0.04,0.045],[-0.023,-0.02,0.045],[0.015,-0.052,0.045],[0.069,0.011,0.045]], 0.009, colors.green);

    const monitor = group(student, -0.40, 1.70, 0.103);
    monitor.scale.setScalar(0.145);
    cgmShell(monitor);
    const pump = group(student, 0.39, 1.75, 0.105);
    pump.scale.setScalar(0.17);
    pumpBody(pump);
    const wireless = path(student, [[-0.41,1.7,0.17],[-0.42,2.03,0.34],[0,2.10,0.46],[0.41,1.98,0.34],[0.39,1.75,0.16]], 0.008,
      material(0x49b677, { transparent: true, opacity: 0.45 }));
    const delivery = path(student, [[0.43,1.82,0.16],[0.43,1.72,0.16],[0.39,1.62,0.13],[0.39,1.61,0.06]], 0.012, colors.aqua);
    marker(student, markers, 0, -0.63, 1.84, 0.32, 0.22);
    marker(student, markers, 1, 0.68, 1.94, 0.28, 0.22);
    marker(student, markers, 2, 0.66, 1.53, 0.28, 0.22);
    marker(student, markers, 3, 0.82, 1.81, 0.52, 0.22);

    const props = [group(root, -1.31, 0.03, 0.82), group(root, -1.31, 0.03, 0.82), group(root, -1.31, 0.03, 0.82)];
    const bench = props[0];
    for (const x of [-0.43,0.43]) rod(bench, [x,0,0], [x,0.31,0], 0.046, colors.gray);
    rounded(bench, 1.15, 0.11, 0.41, 0.035, colors.brick, 0, 0.33, 0);
    rounded(bench, 1.15, 0.27, 0.09, 0.035, colors.brick, 0, 0.53, -0.17);
    for (const prop of props.slice(1)) {
      rod(prop, [0,0,0], [0,0.69,0], 0.074, colors.gray);
      rod(prop, [0,0.65,0], [0,0.74,0], 0.46, colors.stone);
    }
    rod(props[1], [0,0.74,0], [0,0.78,0], 0.22, colors.white);
    const sandwich = rounded(props[1], 0.28, 0.21, 0.13, 0.06, colors.gold, 0, 0.85, 0);
    sandwich.rotation.x = -Math.PI / 2;
    const book = rounded(props[2], 0.42, 0.31, 0.07, 0.027, colors.jacket, 0, 0.79, 0);
    book.rotation.x = -Math.PI / 2;
    const pulses = [wireless, delivery].map((curve, index) => ({
      curve, beads: Array.from({ length: 3 }, () => ball(student, material(index ? 0x36baff : 0x6bec98, {
        emissive: index ? 0x08699d : 0x23864a, emissiveIntensity: 0.65
      }), 0, 0, 0, 0.034))
    }));
    return { root, markers, props, pulses, student };
  }


  const model = campusModel();
  model.student.position.x=-0.73;
  const paige=model.student.clone(true);
  paige.position.x=0.90;
  model.root.add(paige);
  paige.traverse(node=>{
    if(node.isMesh && node.material===colors.jacket) node.material=material(0x79569c);
    if(node.isMesh && node.material===colors.hair) node.material=material(0x68402c);
  });
  // The two wearable groups attach directly to Maya's upper arms.
  paige.children.filter(child => child.isGroup && ((Math.abs(child.position.y-1.70)<0.001 && Math.abs(child.position.x+0.40)<0.001) || (Math.abs(child.position.y-1.75)<0.001 && Math.abs(child.position.x-0.39)<0.001))).forEach(child=>paige.remove(child));
  paige.children.filter(child=>child.isSprite || child.isMesh && ((child.geometry.type==="TubeGeometry" && (child.material.transparent || child.material===colors.aqua)) || child.material.emissiveIntensity===0.65)).forEach(child=>paige.remove(child));

  model.markers.forEach(marker => { marker.visible = false; });
  const cues = factors.map(() => group(model.root, -1.22, 0.05, 0.9));
  // Meal on a campus table.
  rod(cues[0], [0,0,0], [0,0.63,0], 0.07, colors.gray);
  rod(cues[0], [0,0.61,0], [0,0.70,0], 0.47, colors.stone);
  rod(cues[0], [0,0.71,0], [0,0.74,0], 0.29, colors.white);
  rounded(cues[0],0.33,0.12,0.24,0.04,colors.gold,0,0.82,0);
  // An enlarged insulin molecule motif represents insulin action.
  for (let i=0;i<7;i++) {
    ball(cues[1],colors.aqua,Math.sin(i)*0.24,0.26+i*0.11,Math.cos(i)*0.12,0.09);
    if(i) rod(cues[1],[Math.sin(i-1)*0.24,0.26+(i-1)*0.11,Math.cos(i-1)*0.12],[Math.sin(i)*0.24,0.26+i*0.11,Math.cos(i)*0.12],0.025,colors.silver);
  }
  ball(cues[2],material(0xd27836),0,0.25,0,0.25);
  rod(cues[3],[0,0,0],[0,0.67,0],0.07,colors.gray);
  rounded(cues[3],0.83,0.08,0.58,0.03,colors.stone,0,0.70,0);
  rounded(cues[3],0.48,0.05,0.35,0.025,colors.jacket,0,0.77,0);
  const bed=cues[4];
  rounded(bed,1.02,0.22,0.65,0.08,colors.white,0,0.25,0);
  rounded(bed,0.65,0.08,0.65,0.04,colors.jacket,0.18,0.41,0);
  rounded(bed,0.25,0.12,0.47,0.05,colors.shirt,-0.34,0.43,0);
  rod(cues[5],[0,0.1,0],[0,0.66,0],0.16,colors.aqua);
  rod(cues[5],[0,0.66,0],[0,0.76,0],0.09,colors.white);
  ball(cues[6],colors.gold,0,0.68,0,0.28);
  for(let i=0;i<8;i++){
    const angle=i*Math.PI/4;
    rod(cues[6],[Math.cos(angle)*0.35,0.68+Math.sin(angle)*0.35,0],[Math.cos(angle)*0.48,0.68+Math.sin(angle)*0.48,0],0.025,colors.gold);
  }
  let heading = 0.18, tilt = 0.18, distance = 9.0, down = null;
  const target = vector(0, 1.25, 0.25);
  const hints = [
    "After a meal, glucose from carbohydrates enters the bloodstream.",
    "Insulin helps glucose move from the blood into cells.",
    "Muscles use glucose during activity. Effects can continue afterward.",
    "Stress can trigger hormones that affect glucose.",
    "Short sleep can reduce how efficiently the body uses insulin.",
    "Illness and dehydration can contribute to higher glucose.",
    "Morning hormone changes can contribute to a glucose rise."
  ];
  function zoom(factor) { distance = T.MathUtils.clamp(distance * factor, 4.2, 12); }
  document.getElementById("zoomIn").onclick = () => zoom(0.88);
  document.getElementById("zoomOut").onclick = () => zoom(1.14);
  document.getElementById("resetView").onclick = () => { heading=0.18; tilt=0.18; distance=9.0; };
  document.getElementById("deviceInfo").onclick = () => {
    const text = document.getElementById("deviceText");
    text.hidden = !text.hidden;
    document.getElementById("deviceInfo").setAttribute("aria-pressed", String(!text.hidden));
    if (!text.hidden) distance = 6.4;
  };
  canvas.addEventListener("pointerdown", event => {
    down=[event.clientX,event.clientY];
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", event => {
    if (!down) return;
    heading -= (event.clientX-down[0])*0.008;
    tilt = T.MathUtils.clamp(tilt+(event.clientY-down[1])*0.006,-0.25,1.1);
    down=[event.clientX,event.clientY];
  });
  canvas.addEventListener("pointerup", () => { down=null; });
  canvas.addEventListener("pointercancel", () => { down=null; });
  canvas.addEventListener("wheel", event => { event.preventDefault(); zoom(Math.exp(event.deltaY*0.001)); },{passive:false});
  canvas.addEventListener("keydown", event => {
    if (event.key==="ArrowLeft") heading-=0.15;
    else if(event.key==="ArrowRight") heading+=0.15;
    else if(event.key==="ArrowUp") tilt=Math.min(1.1,tilt+0.12);
    else if(event.key==="ArrowDown") tilt=Math.max(-0.25,tilt-0.12);
    else return;
    event.preventDefault();
  });
  const bubble = document.createElement("p");
  bubble.className="model-bubble";
  viewport.append(bubble);
  function resize() {
    camera.aspect=viewport.clientWidth/viewport.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(viewport.clientWidth,viewport.clientHeight,false);
  }
  new ResizeObserver(resize).observe(viewport);
  resize();
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  renderer.setAnimationLoop(time => {
    const active=window.beyondState?.factor ?? 4;
    bubble.textContent=hints[active];
    model.props.forEach(prop => { prop.visible=false; });
    cues.forEach((cue,i)=>{cue.visible=i===active;});
    model.student.rotation.z=active===2&&!reduced.matches?Math.sin(time*0.003)*0.035:0;
    model.student.position.y=0.03+(active===2&&!reduced.matches?Math.abs(Math.sin(time*0.003))*0.04:0);
    const fit=Math.max(1,1.12/camera.aspect);
    camera.position.set(distance*fit*Math.sin(heading)*Math.cos(tilt),1.25+distance*fit*Math.sin(tilt),0.25+distance*fit*Math.cos(heading)*Math.cos(tilt));
    camera.lookAt(target);
    model.pulses.forEach(({curve,beads},i)=>beads.forEach((bead,j)=>{
      bead.position.copy(curve.getPointAt(((reduced.matches?0:time*0.0003)+j/3)%1));
    }));
    renderer.render(scene,camera);
  });
}
try { startCampus3D(); } catch(error) {
  document.getElementById("modelError").hidden=false;
  console.error(error);
}
