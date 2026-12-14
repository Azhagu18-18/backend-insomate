import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const root = 'c:/Users/USER/Downloads/InsoMate/supplied_assets';
for (const dir of ['laptops', 'brand']) {
  const fullDir = path.join(root, dir);
  console.log(`=== ${dir} ===`);
  for (const f of fs.readdirSync(fullDir)) {
    const m = await sharp(path.join(fullDir, f)).metadata();
    console.log(`${f} | ${m.width}x${m.height} | orient:${m.orientation || 1} | ${m.format}`);
  }
}
