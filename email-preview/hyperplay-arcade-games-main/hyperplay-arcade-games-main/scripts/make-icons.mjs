// One-time helper: renders the HyperPlay-Arcade logo into every icon size (already run; outputs are committed).
import sharp from 'sharp';
import fs from 'node:fs';
const svg = fs.readFileSync('public/favicon.svg');
const out = 'public/';
const png = (size) => sharp(svg, { density: 384 }).resize(size, size).png({ compressionLevel: 9 }).toBuffer();
for (const [name, size] of [['favicon-16x16.png',16],['favicon-32x32.png',32],['favicon-48x48.png',48],['favicon-96x96.png',96],['apple-touch-icon.png',180],['icon-192.png',192],['icon-512.png',512]]) fs.writeFileSync(out + name, await png(size));
// favicon.ico with 16/32/48 PNG frames
const frames = await Promise.all([16, 32, 48].map(png));
const header = Buffer.alloc(6); header.writeUInt16LE(1, 2); header.writeUInt16LE(frames.length, 4);
let offset = 6 + 16 * frames.length; const dir = [];
frames.forEach((buf, i) => { const e = Buffer.alloc(16); const s = [16,32,48][i]; e[0]=s; e[1]=s; e.writeUInt16LE(1,4); e.writeUInt16LE(32,6); e.writeUInt32LE(buf.length,8); e.writeUInt32LE(offset,12); offset += buf.length; dir.push(e); });
fs.writeFileSync(out + 'favicon.ico', Buffer.concat([header, ...dir, ...frames]));
// Social share image 1200x630: logo on the brand background
const logo = await png(360);
await sharp({ create: { width: 1200, height: 630, channels: 4, background: '#101525' } })
  .composite([{ input: logo, left: 420, top: 135 }]).png({ compressionLevel: 9 }).toFile(out + 'og-image.png');
console.log('icons ready');
