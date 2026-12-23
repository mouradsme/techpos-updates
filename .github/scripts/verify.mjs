// verify.mjs <folder> <version>: every update manifest in the folder announces <version>, and its package is there and signed
// with the key the installed programs trust (PME_UPDATE_PUBKEY). Anything else would be refused by every customer's program.
import { createHash, createPublicKey, verify } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { basename, join } from 'node:path';
const [folder, version] = process.argv.slice(2);
const decode = text => Buffer.from(text, 'base64');
const trusted = decode(decode(process.env.PME_UPDATE_PUBKEY).toString().split('\n')[1]);
const key = createPublicKey({ key: Buffer.concat([Buffer.from('302a300506032b6570032100', 'hex'), trusted.subarray(10)]), format: 'der', type: 'spki' });
const manifests = readdirSync(folder).filter(name => name.endsWith('-stable.json'));
if (!manifests.length) throw new Error('No update manifest');
for (const name of manifests) {
  const manifest = JSON.parse(readFileSync(join(folder, name), 'utf8'));
  if (manifest.version !== version) throw new Error(`${name} announces ${manifest.version}, not ${version}`);
  for (const { url, signature } of Object.values(manifest.platforms)) {
    if (!url.startsWith(`${process.env.DOWNLOAD_BASE}/`)) throw new Error(`${name}: unexpected address ${url}`);
    const data = readFileSync(join(folder, basename(url)));
    const lines = decode(signature).toString().split('\n');
    const sig = decode(lines[1]);
    const message = sig.subarray(0, 2).toString() === 'ED' ? createHash('blake2b512').update(data).digest() : data;
    const comment = Buffer.concat([sig.subarray(10), Buffer.from(lines[2].slice('trusted comment: '.length))]);
    if (!verify(null, message, key, sig.subarray(10)) || !verify(null, comment, key, decode(lines[3]))) throw new Error(`${basename(url)} is not signed with the key the installed programs trust`);
    console.log(`${basename(url)}: version ${version}, signature valid`);
  }
}
