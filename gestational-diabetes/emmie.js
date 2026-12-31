"use strict";

function startEmmie() {
  const T = THREE;
  const viewport = document.getElementById("emmieViewport");
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;

  const canvas = renderer.domElement;
  canvas.tabIndex = 0;
  canvas.setAttribute("aria-label", "Emmie, a fictional pregnant woman in a maternity dress. Drag or use arrow keys to rotate.");
  viewport.prepend(canvas);

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(34, 1, 0.05, 30);
  scene.add(new T.HemisphereLight(0xfff5e8, 0x72857a, 2.2));
  const key = new T.DirectionalLight(0xfff2e6, 3);
  key.position.set(-2.5, 4, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = -2;
  key.shadow.camera.right = 2;
  key.shadow.camera.top = 2.5;
  key.shadow.camera.bottom = -1;
  key.shadow.normalBias = 0.015;
  scene.add(key);
  const rim = new T.DirectionalLight(0xdcecf5, 1.5);
  rim.position.set(2, 2, -2);
  scene.add(rim);

  function material(color, extra = {}) {
    return new T.MeshStandardMaterial({ color, roughness: 0.65, ...extra });
  }
  const skin = material(0xbe886b, { roughness: 0.74 });
  const skinShade = material(0xb07860);
  const dress = material(0x906d7c, { roughness: 0.94 });
  const seam = material(0x775563, { roughness: 1 });
  const hair = material(0x3c2a26, { roughness: 0.82 });
  const hairLight = material(0x594036, { roughness: 0.9 });
  const eyeWhite = material(0xe4ddd4);
  const iris = material(0x4a342a);
  const pupil = material(0x181514);
  const lips = material(0x945d59);
  const shoes = material(0xe8dacf);
  const body = new T.Group();
  scene.add(body);

  function mesh(parent, geometry, finish, x = 0, y = 0, z = 0) {
    const node = new T.Mesh(geometry, finish);
    node.position.set(x, y, z);
    node.castShadow = true;
    node.receiveShadow = true;
    parent.add(node);
    return node;
  }
  function ellipsoid(parent, finish, position, scale) {
    const node = mesh(parent, new T.SphereGeometry(1, 40, 28), finish, ...position);
    node.scale.set(...scale);
    return node;
  }
  function curve(parent, points, radius, finish) {
    const path = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)));
    return mesh(parent, new T.TubeGeometry(path, 32, radius, 10, false), finish);
  }
  function limb(parent, start, end, startRadius, endRadius, finish, depth = 0.9) {
    const a = new T.Vector3(...start), b = new T.Vector3(...end);
    const axis = b.clone().sub(a);
    const node = mesh(parent, new T.CylinderGeometry(endRadius, startRadius, axis.length(), 32), finish);
    node.position.copy(a).lerp(b, 0.5);
    node.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), axis.normalize());
    node.scale.z = depth;
    return node;
  }

  // One continuous garment surface runs from hem to shoulders.
  // Front and back depths vary independently to form a pregnancy silhouette.
  const profiles = [
    [0.62, 0.240, 0.170, 0.150],
    [0.70, 0.232, 0.190, 0.152],
    [0.80, 0.222, 0.230, 0.155],
    [0.90, 0.221, 0.292, 0.154],
    [1.00, 0.218, 0.326, 0.145],
    [1.08, 0.207, 0.312, 0.134],
    [1.16, 0.187, 0.254, 0.123],
    [1.23, 0.172, 0.184, 0.115],
    [1.29, 0.183, 0.164, 0.111],
    [1.35, 0.202, 0.157, 0.106],
    [1.40, 0.210, 0.136, 0.099],
    [1.43, 0.202, 0.113, 0.091],
    [1.46, 0.137, 0.078, 0.076],
    [1.48, 0.074, 0.063, 0.063]
  ];
  const profileCurve = new T.CatmullRomCurve3(profiles.map(p => new T.Vector3(p[0], p[1], p[2])));
  // Interpolate each dimension smoothly while retaining a single closed mesh.
  const backCurve = new T.CatmullRomCurve3(profiles.map(p => new T.Vector3(p[0], p[3], 0)));
  const vertices = [], indices = [];
  const rings = 90, segments = 80;
  for (let ring = 0; ring <= rings; ring++) {
    const p = profileCurve.getPoint(ring / rings);
    const back = backCurve.getPoint(ring / rings).y;
    for (let j = 0; j <= segments; j++) {
      const angle = j / segments * Math.PI * 2;
      const front = Math.cos(angle);
      const clothFold = Math.pow(1 - ring / rings, 3) * 0.004 * Math.cos(angle * 12);
      vertices.push(
        Math.sin(angle) * (p.y + clothFold),
        p.x,
        front * (front >= 0 ? p.z + clothFold : back)
      );
      if (ring < rings && j < segments) {
        const a = ring * (segments + 1) + j, b = a + segments + 1;
        indices.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
  }
  const torso = new T.BufferGeometry();
  torso.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  torso.setIndex(indices);
  torso.computeVertexNormals();
  const dressMesh = mesh(body, torso, dress);
  dressMesh.material.side = T.DoubleSide;

  // Empire seam and a gently draped hem follow the garment's own contours.
  const waistPoints = [], hemPoints = [];
  for (let i = 0; i <= 64; i++) {
    const a = i / 64 * Math.PI * 2, c = Math.cos(a);
    waistPoints.push([Math.sin(a) * 0.174, 1.233, c * (c >= 0 ? 0.188 : 0.118)]);
    hemPoints.push([Math.sin(a) * 0.241, 0.624, c * (c >= 0 ? 0.172 : 0.152)]);
  }
  curve(body, waistPoints, 0.004, seam);
  curve(body, hemPoints, 0.0035, seam);

  for (const side of [-1, 1]) {
    limb(body, [side * 0.102, 0.77, 0], [side * 0.105, 0.43, 0.012], 0.078, 0.054, skin);
    ellipsoid(body, skin, [side * 0.105, 0.43, 0.012], [0.054, 0.064, 0.057]);
    limb(body, [side * 0.105, 0.43, 0.012], [side * 0.105, 0.105, 0.005], 0.057, 0.033, skin);
    ellipsoid(body, skin, [side * 0.105, 0.29, 0.002], [0.052, 0.105, 0.055]);
    ellipsoid(body, shoes, [side * 0.105, 0.053, 0.055], [0.052, 0.046, 0.105]);
    ellipsoid(body, skin, [side * 0.105, 0.086, 0.040], [0.033, 0.025, 0.059]);
  }

  // Relaxed arms connect to the shoulders; hands rest below the bump.
  for (const side of [-1, 1]) {
    ellipsoid(body, dress, [side * 0.200, 1.385, -0.005], [0.070, 0.092, 0.075]);
    const elbow = [side * 0.262, 1.125, 0.055];
    limb(body, [side * 0.211, 1.363, 0.005], elbow, 0.064, 0.044, skin);
    ellipsoid(body, skin, elbow, [0.045, 0.047, 0.045]);
    const wrist = [side * 0.154, 0.966, 0.239];
    limb(body, elbow, wrist, 0.044, 0.027, skin);
    const hand = new T.Group();
    hand.position.set(side * 0.125, 0.944, 0.271);
    hand.rotation.z = side * -0.52;
    body.add(hand);
    ellipsoid(hand, skin, [0, 0, 0], [0.038, 0.052, 0.020]);
    for (let finger = 0; finger < 4; finger++) {
      const x = (finger - 1.5) * 0.014;
      curve(hand, [[x,-0.018,0.005],[x,-0.051,0.008],[x,-0.069+(finger===0||finger===3?0.012:0),0]], 0.0065, skin);
    }
    ellipsoid(hand, skin, [side * -0.033, 0.008, 0.008], [0.012, 0.030, 0.011]).rotation.z = side * -0.6;
  }

  limb(body, [0,1.455,-0.008], [0,1.555,-0.003], 0.057, 0.050, skin);
  const head = new T.Group();
  head.position.set(0, 1.618, -0.005);
  head.rotation.z = -0.025;
  body.add(head);

  // An elongated face, shaped jaw, and smaller features use adult proportions.
  const faceGeometry = new T.SphereGeometry(1, 64, 48);
  const facePositions = faceGeometry.attributes.position;
  for (let i = 0; i < facePositions.count; i++) {
    const x = facePositions.getX(i), y = facePositions.getY(i), z = facePositions.getZ(i);
    const jaw = y < -0.18 ? 1 - (-y - 0.18) * 0.20 : 1;
    facePositions.setXYZ(i, x * 0.101 * jaw, y * 0.133, z * 0.088);
  }
  faceGeometry.computeVertexNormals();
  mesh(head, faceGeometry, skin);
  ellipsoid(head, skin, [0,-0.080,0.044], [0.057,0.041,0.045]);
  for (const side of [-1,1]) {
    ellipsoid(head, skin, [side*0.100,-0.004,0], [0.016,0.031,0.019]);
    ellipsoid(head, skinShade, [side*0.105,-0.004,0.010], [0.007,0.017,0.006]);
    ellipsoid(head, skin, [side*0.051,-0.015,0.068], [0.043,0.031,0.021]);
    ellipsoid(head, eyeWhite, [side*0.039,0.019,0.078], [0.023,0.010,0.009]);
    ellipsoid(head, iris, [side*0.038,0.019,0.086], [0.0075,0.008,0.0035]);
    ellipsoid(head, pupil, [side*0.038,0.019,0.089], [0.0037,0.0045,0.002]);
    ellipsoid(head, eyeWhite, [side*0.036,0.022,0.091], [0.0016,0.0016,0.001]);
    curve(head, [[side*0.017,0.022,0.084],[side*0.038,0.030,0.086],[side*0.060,0.023,0.078]], 0.0022, hair);
    curve(head, [[side*0.016,0.043,0.079],[side*0.036,0.049,0.081],[side*0.060,0.041,0.074]], 0.0038, hair);
  }
  ellipsoid(head, skin, [0,0.003,0.085], [0.012,0.033,0.015]);
  ellipsoid(head, skin, [0,-0.018,0.100], [0.017,0.012,0.014]);
  curve(head, [[-0.015,-0.023,0.103],[-0.007,-0.025,0.108]],0.0022,skinShade);
  curve(head, [[0.015,-0.023,0.103],[0.007,-0.025,0.108]],0.0022,skinShade);
  curve(head, [[-0.029,-0.052,0.078],[-0.012,-0.054,0.086],[0,-0.052,0.087],[0.012,-0.054,0.086],[0.029,-0.052,0.078]],0.0034,lips);
  curve(head, [[-0.027,-0.054,0.079],[0,-0.062,0.088],[0.027,-0.054,0.079]],0.004,lips);

  // A swept hairline and layered back hair frame the face.
  ellipsoid(head, hair, [0,0.026,-0.035], [0.111,0.129,0.079]);
  for (const side of [-1,1]) {
    ellipsoid(head,hair,[side*0.093,-0.061,-0.031],[0.036,0.125,0.056]);
    curve(head,[[side*0.088,0.066,0.040],[side*0.112,-0.020,0.020],[side*0.102,-0.128,-0.008],[side*0.074,-0.188,0.006]],0.018,hair);
  }
  for(let i=0;i<8;i++){
    const x=-0.068+i*0.018;
    curve(head,[[x,0.113,-0.005],[x+0.026,0.111,0.044],[0.091,0.059,0.050]],0.010,hair);
    if(i%2===0)curve(head,[[x,0.116,-0.008],[x+0.025,0.113,0.042],[0.094,0.056,0.048]],0.0012,hairLight);
  }
  const floor = mesh(scene,new T.CylinderGeometry(0.75,0.78,0.045,80),material(0xd8c8b8),0,0.002,0);
  floor.receiveShadow=true;

  let heading=0.26, tilt=0.07, distance=3.2, down=null;
  const target=new T.Vector3(0,0.91,0.035);
  function zoom(factor){distance=T.MathUtils.clamp(distance*factor,2.1,5);}
  document.getElementById("emmieZoomIn").onclick=()=>zoom(0.88);
  document.getElementById("emmieZoomOut").onclick=()=>zoom(1.14);
  document.getElementById("emmieReset").onclick=()=>{heading=0.26;tilt=0.07;distance=3.2;};
  canvas.onpointerdown=event=>{down=[event.clientX,event.clientY];canvas.setPointerCapture(event.pointerId);};
  canvas.onpointermove=event=>{
    if(!down)return;
    heading-=(event.clientX-down[0])*0.008;
    tilt=T.MathUtils.clamp(tilt+(event.clientY-down[1])*0.005,-0.35,0.8);
    down=[event.clientX,event.clientY];
  };
  canvas.onpointerup=canvas.onpointercancel=()=>{down=null;};
  canvas.addEventListener("wheel",event=>{event.preventDefault();zoom(Math.exp(Math.max(-150,Math.min(150,event.deltaY))*0.001));},{passive:false});
  canvas.onkeydown=event=>{
    if(event.key==="ArrowLeft")heading-=0.15;
    else if(event.key==="ArrowRight")heading+=0.15;
    else if(event.key==="ArrowUp")tilt=Math.min(0.8,tilt+0.1);
    else if(event.key==="ArrowDown")tilt=Math.max(-0.35,tilt-0.1);
    else return;
    event.preventDefault();
  };
  function resize(){
    camera.aspect=viewport.clientWidth/viewport.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(viewport.clientWidth,viewport.clientHeight,false);
  }
  new ResizeObserver(resize).observe(viewport);
  resize();
  renderer.setAnimationLoop(()=>{
    const fit=Math.max(1,0.82/camera.aspect);
    camera.position.set(Math.sin(heading)*distance*fit,0.91+Math.sin(tilt)*distance*fit,Math.cos(heading)*Math.cos(tilt)*distance*fit);
    camera.lookAt(target);
    renderer.render(scene,camera);
  });
}
try {
  startEmmie();
} catch(error) {
  document.getElementById("emmieError").hidden=false;
  console.error(error);
}
