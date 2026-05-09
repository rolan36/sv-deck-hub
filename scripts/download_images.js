import https from 'https';
import fs from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const cards = JSON.parse(fs.readFileSync(join(__dirname, '..', 'src', 'data', 'cards_full.json'), 'utf-8'));
const outDir = join(__dirname, '..', 'public', 'cards');

if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

const hashes = [...new Set(cards.map(c => c.card_image_hash).filter(Boolean))];
console.log(`Downloading ${hashes.length} card images...`);

function download(hash, retries = 3) {
  return new Promise((resolve, reject) => {
    const filePath = join(outDir, `${hash}.png`);
    if (fs.existsSync(filePath) && fs.statSync(filePath).size > 0) { resolve('skip'); return; }

    const attempt = (n) => {
      const req = https.get(`https://shadowverse-wb.com/uploads/card_image/chs/card/${hash}.png`, {
        headers: { Referer: 'https://shadowverse-wb.com/chs/deck/build' },
        timeout: 15000,
      }, (res) => {
        if (res.statusCode !== 200) {
          res.resume();
          if (n > 0) { setTimeout(() => attempt(n - 1), 1000); }
          else { reject(new Error(`HTTP ${res.statusCode}`)); }
          return;
        }
        const chunks = [];
        res.on('data', c => chunks.push(c));
        res.on('end', () => {
          const buf = Buffer.concat(chunks);
          if (buf.length > 1000) {
            fs.writeFileSync(filePath, buf);
            resolve('ok');
          } else if (n > 0) {
            setTimeout(() => attempt(n - 1), 1000);
          } else {
            reject(new Error('Too small'));
          }
        });
      });
      req.on('error', (e) => {
        if (n > 0) { setTimeout(() => attempt(n - 1), 2000); }
        else { reject(e); }
      });
      req.on('timeout', () => { req.destroy(); if (n > 0) attempt(n - 1); else reject(new Error('Timeout')); });
    };
    attempt(retries);
  });
}

async function main() {
  let ok = 0, fail = 0, skip = 0;
  for (let i = 0; i < hashes.length; i += 3) {
    const batch = hashes.slice(i, i + 3);
    const results = await Promise.allSettled(batch.map(download));
    for (const r of results) {
      if (r.status === 'fulfilled') { r.value === 'skip' ? skip++ : ok++; }
      else { fail++; }
    }
    process.stdout.write(`\r  ${Math.min(i + 3, hashes.length)}/${hashes.length} (ok:${ok} skip:${skip} fail:${fail})`);
    await new Promise(r => setTimeout(r, 300));
  }
  console.log(`\nDone! Downloaded: ${ok}, Skipped: ${skip}, Failed: ${fail}`);
}

main().catch(console.error);
