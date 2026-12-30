import { mkdir, writeFile, stat } from 'node:fs/promises';
import { dirname, join } from 'node:path';

// Download CC BY 4.0 GLB files during CI build, then serve them same-origin.
// The model host blocks browser cross-origin reads from third-party sites.
const root = 'public/models';
const assets = [
  ['player/casual-man.glb', 'https://models.vinish.dev/people/casual-man.glb'],
  ['city/building-h-city-kit-commercial-kenney.glb', 'https://screenrove.com/assets/files/kenney-city-kit-commercial/building-h-city-kit-commercial-kenney.glb'],
  ['city/building-f-city-kit-commercial-kenney.glb', 'https://screenrove.com/assets/files/kenney-city-kit-commercial/building-f-city-kit-commercial-kenney.glb'],
  ['city/building-a-city-kit-commercial-kenney.glb', 'https://screenrove.com/assets/files/kenney-city-kit-commercial/building-a-city-kit-commercial-kenney.glb'],
  ['casual-people/man-in-hoodie.glb', 'https://models.vinish.dev/casual-people/man-in-hoodie.glb'],
  ['casual-people/woman-in-summer-dress.glb', 'https://models.vinish.dev/casual-people/woman-in-summer-dress.glb'],
  ['casual-people/man-in-shorts-and-cap.glb', 'https://models.vinish.dev/casual-people/man-in-shorts-and-cap.glb'],
  ['casual-people/woman-in-denim-jacket.glb', 'https://models.vinish.dev/casual-people/woman-in-denim-jacket.glb'],
  ['casual-people/man-in-flannel-shirt.glb', 'https://models.vinish.dev/casual-people/man-in-flannel-shirt.glb'],
  ['casual-people/woman-in-oversized-sweater.glb', 'https://models.vinish.dev/casual-people/woman-in-oversized-sweater.glb'],
  ['casual-people/older-man-in-cardigan.glb', 'https://models.vinish.dev/casual-people/older-man-in-cardigan.glb'],
  ['casual-people/woman-in-puffer-jacket.glb', 'https://models.vinish.dev/casual-people/woman-in-puffer-jacket.glb'],
  ['casual-people/man-with-backpack.glb', 'https://models.vinish.dev/casual-people/man-with-backpack.glb'],
  ['casual-people/woman-in-dungarees.glb', 'https://models.vinish.dev/casual-people/woman-in-dungarees.glb'],
  ['casual-people/man-in-polo-shirt.glb', 'https://models.vinish.dev/casual-people/man-in-polo-shirt.glb'],
  ['casual-people/woman-in-tracksuit.glb', 'https://models.vinish.dev/casual-people/woman-in-tracksuit.glb'],
  ['business-people/businessman-with-briefcase.glb', 'https://models.vinish.dev/business-people/businessman-with-briefcase.glb'],
  ['business-people/businesswoman-with-tablet.glb', 'https://models.vinish.dev/business-people/businesswoman-with-tablet.glb'],
  ['business-people/man-walking-with-phone.glb', 'https://models.vinish.dev/business-people/man-walking-with-phone.glb'],
  ['business-people/woman-with-coffee.glb', 'https://models.vinish.dev/business-people/woman-with-coffee.glb'],
  ['business-people/male-presenter.glb', 'https://models.vinish.dev/business-people/male-presenter.glb'],
  ['business-people/female-presenter.glb', 'https://models.vinish.dev/business-people/female-presenter.glb'],
  ['business-people/man-in-three-piece-suit.glb', 'https://models.vinish.dev/business-people/man-in-three-piece-suit.glb'],
  ['business-people/woman-with-clipboard.glb', 'https://models.vinish.dev/business-people/woman-with-clipboard.glb'],
  ['business-people/senior-executive.glb', 'https://models.vinish.dev/business-people/senior-executive.glb'],
  ['business-people/man-in-blazer-and-chinos.glb', 'https://models.vinish.dev/business-people/man-in-blazer-and-chinos.glb'],
  ['business-people/woman-with-handbag.glb', 'https://models.vinish.dev/business-people/woman-with-handbag.glb'],
  ['business-people/man-carrying-laptop.glb', 'https://models.vinish.dev/business-people/man-carrying-laptop.glb'],
];

async function download(path, url) {
  const destination = join(root, path);
  try {
    const existing = await stat(destination);
    if (existing.size > 1000) return;
  } catch {}
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(45000), headers: { 'User-Agent': 'MetroLifeCity-build/1.0' } });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const bytes = Buffer.from(await response.arrayBuffer());
      if (bytes.length < 1000 || bytes.toString('ascii', 0, 4) !== 'glTF') throw new Error('Invalid GLB response');
      await mkdir(dirname(destination), { recursive: true });
      await writeFile(destination, bytes);
      console.log(`Downloaded ${path} (${(bytes.length / 1024).toFixed(0)} KB)`);
      return;
    } catch (error) {
      lastError = error;
      console.warn(`Attempt ${attempt}/3 failed for ${path}: ${error.message}`);
      await new Promise(resolve => setTimeout(resolve, attempt * 1500));
    }
  }
  throw new Error(`Could not download required character asset ${path}: ${lastError?.message}`);
}

for (let i = 0; i < assets.length; i += 3) {
  await Promise.all(assets.slice(i, i + 3).map(([path, url]) => download(path, url)));
}
console.log(`Prepared ${assets.length} same-origin character models.`);
