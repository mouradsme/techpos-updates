// manifest.mjs <client|server> <version> <package> <out.json>: the file installed programs read to find an update.
// client: tauri-plugin-updater's format. server: the Linux server's own (its updates.rs). The signature is <package>.sig.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
const [kind, version, file, out] = process.argv.slice(2);
const url = `${process.env.DOWNLOAD_BASE}/${basename(file)}`;
const signature = readFileSync(`${file}.sig`, 'utf8').trim();
const notes = readFileSync(join(process.env.RUNNER_TEMP, 'notes.md'), 'utf8').split(/^---$/m)[0].trim();
const now = new Date().toISOString();
const bytes = readFileSync(file);
const manifest = kind === 'server'
  ? { product: 'pme-server', version, notes, published: now, platforms: { 'linux-x86_64': { url, sha256: createHash('sha256').update(bytes).digest('hex'), size: bytes.length, signature } } }
  : { version, notes, pub_date: now, platforms: { 'windows-x86_64': { url, signature } } };
writeFileSync(out, JSON.stringify(manifest, null, 2) + '\n');
