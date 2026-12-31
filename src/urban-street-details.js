// Detailed street furniture and traffic-control layer for the procedural city.
export function addUrbanStreetDetails(THREE, scene) {
  const group = new THREE.Group();
  group.name = 'urban-street-detail-layer';
  scene.add(group);
  const mat = (color, roughness = .7, metalness = 0) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const asphaltMark = mat('#f4e7bd', .9);
  const white = mat('#e8e9e4', .8);
  const dark = mat('#202c31', .48, .55);
  const metal = mat('#68777a', .38, .72);
  const red = new THREE.MeshStandardMaterial({ color: '#d9473f', emissive: '#3a0805', emissiveIntensity: .25 });
  const amber = new THREE.MeshStandardMaterial({ color: '#e5a53c', emissive: '#3a2105', emissiveIntensity: .22 });
  const green = new THREE.MeshStandardMaterial({ color: '#42b879', emissive: '#092d18', emissiveIntensity: .24 });
  const add = (geo, material, x, y, z, cast = true) => {
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };

  // Raised reflective lane studs and short broken center lines.
  for (const z of [0, -62, 62]) {
    for (let x = -124; x <= 124; x += 12) {
      add(new THREE.BoxGeometry(4.4, .035, .17), asphaltMark, x, .09, z, false);
      add(new THREE.BoxGeometry(.18, .045, .28), white, x + 2.2, .09, z, false);
    }
  }
  for (const x of [-66, 66]) {
    for (let z = -70; z <= 70; z += 12) {
      add(new THREE.BoxGeometry(.17, .035, 4.4), asphaltMark, x, .09, z, false);
    }
  }

  // Clearly marked pedestrian crossings at the four main junctions.
  for (const [cx, cz] of [[-66, 0], [66, 0], [0, -62], [0, 62]]) {
    for (let i = -5; i <= 5; i++) {
      add(new THREE.BoxGeometry(1.05, .045, 4.2), white, cx + i * 1.28, .105, cz - 9.6, false);
      add(new THREE.BoxGeometry(4.2, .045, 1.05), white, cx - 9.6, .105, cz + i * 1.28, false);
    }
    add(new THREE.BoxGeometry(5.4, .045, .16), asphaltMark, cx, .11, cz - 13, false);
  }

  function trafficSignal(x, z, rotation = 0) {
    const pole = new THREE.Group();
    pole.position.set(x, 0, z);
    pole.rotation.y = rotation;
    group.add(pole);
    const cylinder = (r1, r2, h, y, material) => {
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, 10), material);
      mesh.position.y = y;
      mesh.castShadow = true;
      pole.add(mesh);
    };
    cylinder(.095, .13, 4.6, 2.3, metal);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.3, .12, .12), metal);
    arm.position.set(.58, 4.45, 0); pole.add(arm);
    const housing = new THREE.Mesh(new THREE.BoxGeometry(.48, 1.25, .38), dark);
    housing.position.set(1.05, 3.55, 0); pole.add(housing);
    for (const [y, material] of [[3.95, red], [3.55, amber], [3.15, green]]) {
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(.135, 12, 10), material);
      lamp.position.set(1.05, y, .205); pole.add(lamp);
    }
    const base = new THREE.Mesh(new THREE.CylinderGeometry(.25, .3, .18, 12), dark);
    base.position.y = .09; pole.add(base);
  }

  for (const [x, z, rot] of [
    [-75, -11, 0], [-57, 11, Math.PI], [57, -11, 0], [75, 11, Math.PI],
    [-9, -73, Math.PI / 2], [9, -51, -Math.PI / 2],
    [-9, 51, Math.PI / 2], [9, 73, -Math.PI / 2]
  ]) trafficSignal(x, z, rot);

  // Street-name blades, pedestrian bollards and fire hydrants.
  function streetSign(x, z, text, rotation = 0) {
    const pole = new THREE.Group(); pole.position.set(x, 0, z); pole.rotation.y = rotation; group.add(pole);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(.045, .06, 3.1, 8), metal);
    post.position.y = 1.55; pole.add(post);
    const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#1d5360'; ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = '#e9e5d7'; ctx.lineWidth = 7; ctx.strokeRect(5, 5, 502, 118);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 48px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, 256, 65);
    const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace;
    const board = new THREE.Mesh(new THREE.PlaneGeometry(3.1, .78), new THREE.MeshBasicMaterial({ map: texture, side: THREE.DoubleSide }));
    board.position.set(0, 2.85, 0); pole.add(board);
  }
  streetSign(-72, -14, 'NEW HORIZON', 0);
  streetSign(72, 14, 'CITY CENTER', Math.PI);
  streetSign(-14, 67, 'RIVERSIDE AVE', Math.PI / 2);
  streetSign(14, -67, 'MARKET STREET', -Math.PI / 2);

  for (const [x, z] of [[-82, 13], [-78, 13], [82, -13], [78, -13], [-13, -82], [-13, -78], [13, 82], [13, 78]]) {
    add(new THREE.CylinderGeometry(.12, .14, .85, 10), amber, x, .43, z);
    add(new THREE.CylinderGeometry(.15, .15, .08, 10), dark, x, .84, z);
  }
  for (const [x, z] of [[-53, 15], [53, -15], [-53, -75], [53, 75]]) {
    add(new THREE.CylinderGeometry(.22, .28, .85, 12), red, x, .43, z);
    add(new THREE.TorusGeometry(.19, .045, 8, 12), white, x, .7, z).rotation.x = Math.PI / 2;
  }
  return group;
}
