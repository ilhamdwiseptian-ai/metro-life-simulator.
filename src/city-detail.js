import * as THREE from 'three';

// Lightweight architectural detailing layered over the existing city kit.
// Keep geometry deliberately modest for Android GPUs.
export function addBuildingDetail(THREE, group) {
  const data = group.userData.building;
  if (!data || group.userData.detailLayer) return;
  const { w, h, d, shop } = data;
  const layer = new THREE.Group();
  layer.name = 'realistic-facade-detail';
  const trim = new THREE.MeshStandardMaterial({ color: '#d9d6ca', roughness: .62 });
  const dark = new THREE.MeshStandardMaterial({ color: '#263b43', roughness: .32, metalness: .18 });
  const glass = new THREE.MeshStandardMaterial({
    color: '#426b79', roughness: .2, metalness: .24,
    emissive: '#172c35', emissiveIntensity: .12
  });
  const warm = new THREE.MeshStandardMaterial({ color: '#c79a5b', roughness: .55, metalness: .18 });
  const concrete = new THREE.MeshStandardMaterial({ color: '#858b87', roughness: .9 });
  const add = (geo, mat, x, y, z, cast = true) => {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    layer.add(mesh);
    return mesh;
  };

  // Continuous floor ledges and framed windows on the street-facing facade.
  const floors = Math.max(2, Math.floor(h / 3.25));
  for (let floor = 0; floor < floors; floor++) {
    const y = 1.8 + floor * 3.15;
    if (y > h - .8) continue;
    add(new THREE.BoxGeometry(w * .94, .12, .18), trim, 0, y - .92, -d / 2 - .12, false);
    const count = Math.max(2, Math.floor((w - 2) / 2.8));
    for (let i = 0; i < count; i++) {
      const x = -w / 2 + 1.5 + i * ((w - 3) / Math.max(1, count - 1));
      add(new THREE.BoxGeometry(1.42, 1.72, .12), dark, x, y, -d / 2 - .15, false);
      add(new THREE.BoxGeometry(1.17, 1.47, .035), glass, x, y, -d / 2 - .225, false);
      add(new THREE.BoxGeometry(.045, 1.5, .045), trim, x, y, -d / 2 - .255, false);
      if (floor > 0 && i % 2 === 0 && w > 13) {
        add(new THREE.BoxGeometry(1.75, .09, .68), concrete, x, y - .98, -d / 2 - .42);
        add(new THREE.BoxGeometry(1.8, .07, .07), dark, x, y - .48, -d / 2 - .73);
        for (const side of [-.82, .82]) add(new THREE.BoxGeometry(.06, .46, .06), dark, x + side, y - .73, -d / 2 - .73);
      }
    }
  }

  // A defined entrance, canopy, and roof service equipment add scale cues.
  add(new THREE.BoxGeometry(Math.min(w * .42, 5.4), 2.65, .16), dark, 0, 1.35, -d / 2 - .18, false);
  add(new THREE.BoxGeometry(Math.min(w * .36, 4.7), 2.35, .045), glass, 0, 1.38, -d / 2 - .28, false);
  add(new THREE.BoxGeometry(Math.min(w * .52, 6.2), .18, 1.05), warm, 0, 2.85, -d / 2 - .62);
  add(new THREE.BoxGeometry(w * .72, .16, d * .72), concrete, 0, h + .12, 0);
  const unitCount = Math.max(1, Math.min(3, Math.floor(w / 8)));
  for (let i = 0; i < unitCount; i++) {
    const x = (i - (unitCount - 1) / 2) * 3.2;
    add(new THREE.BoxGeometry(1.8, .72, 1.25), dark, x, h + .55, 0);
    add(new THREE.BoxGeometry(1.35, .12, .85), trim, x, h + .94, 0, false);
  }
  if (shop) {
    add(new THREE.BoxGeometry(w * .76, .18, 1.0), warm, 0, 3.25, -d / 2 - .65);
    for (let x = -w * .32; x <= w * .32; x += 1.3) {
      add(new THREE.BoxGeometry(.07, .7, .07), dark, x, 2.85, -d / 2 - .7, false);
    }
  }
  group.add(layer);
  group.userData.detailLayer = layer;
}
