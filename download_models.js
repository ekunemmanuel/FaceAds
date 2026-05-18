import fs from 'fs';
import path from 'path';

const MANIFESTS = [
  'ssd_mobilenetv1_model-weights_manifest.json',
  'face_landmark_68_model-weights_manifest.json',
  'face_expression_model-weights_manifest.json',
  'age_gender_model-weights_manifest.json'
];

const BASE_URL = 'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/';
const DEST_DIR = 'public/models';

async function download() {
  if (!fs.existsSync(DEST_DIR)) fs.mkdirSync(DEST_DIR, { recursive: true });

  for (const manifestName of MANIFESTS) {
    console.log(`Processing manifest: ${manifestName}...`);
    try {
      // 1. Download Manifest
      const manifestUrl = `${BASE_URL}${manifestName}`;
      const manifestRes = await fetch(manifestUrl);
      if (!manifestRes.ok) throw new Error(`Failed to download manifest: ${manifestRes.status}`);
      const manifestData = await manifestRes.json();
      fs.writeFileSync(path.join(DEST_DIR, manifestName), JSON.stringify(manifestData));
      console.log(`- Saved manifest ${manifestName}`);

      // 2. Download all shards mentioned in manifest
      const shards = new Set();
      manifestData.forEach(item => {
        if (item.paths) {
          item.paths.forEach(p => shards.add(p));
        }
      });

      for (const shard of shards) {
        console.log(`  Downloading shard: ${shard}...`);
        const shardRes = await fetch(`${BASE_URL}${shard}`);
        if (!shardRes.ok) throw new Error(`Failed to download shard ${shard}: ${shardRes.status}`);
        const buffer = await shardRes.arrayBuffer();
        fs.writeFileSync(path.join(DEST_DIR, shard), Buffer.from(buffer));
        console.log(`  - Saved shard ${shard} (${buffer.byteLength} bytes)`);
      }
    } catch (err) {
      console.error(`Error processing ${manifestName}:`, err);
    }
  }
}

download();
