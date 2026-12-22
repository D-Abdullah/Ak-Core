// Server for the Angular proofs. It listens on 127.0.0.1 only and serves a fixed list of modules: the packages of the import map, the kit
// build and what they import. The list is built before the server starts, each file is checked with realpath to be inside its own folder,
// and a request is only a lookup in that list: no request text ever becomes a path (DS102B-01).
import { createServer, request } from 'node:http';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, realpathSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, sep } from 'node:path';

const PACKAGES = ['@angular/core', '@angular/common', '@angular/compiler', '@angular/platform-browser', '@angular/forms', '@angular/cdk', 'rxjs', 'tslib'];

/** Files reachable from `entries` (relative to `root`) through relative imports, as url → content. Throws on a file outside `root`. */
export function modules(root, entries, prefix) {
  const base = realpathSync(root); const files = new Map(); const queue = [...entries];
  while (queue.length) {
    const rel = queue.pop(); const url = prefix + rel.split(sep).join('/'); if (files.has(url)) continue;
    const real = realpathSync(join(base, rel)); if (!real.startsWith(base + sep) || !statSync(real).isFile()) throw new Error(`not a file inside ${prefix}: ${rel}`);
    const text = readFileSync(real, 'utf8'); files.set(url, text); files.set(url.replace(/\.js$/, ''), text); // imports without the extension
    for (const m of text.matchAll(/(?:\bfrom|\bimport)\s*\(?\s*['"](\.{1,2}\/[^'"]+)['"]/g)) {
      const to = join(dirname(rel), m[1]); const hit = [to, to + '.js'].find((p) => /\.m?js$/.test(p) && existsSync(join(base, p)));
      if (hit) queue.push(relative(base, join(base, hit)));
    }
  }
  return files;
}

/** The import map and all files for the kit build in `dist` with the packages in `nm`. */
export function kit(dist, nm) {
  const imports = { kit: '/kit/public-api.js' }; const entries = [];
  for (const p of PACKAGES) {
    const pkg = JSON.parse(readFileSync(join(nm, p, 'package.json'), 'utf8'));
    for (const [k, v] of Object.entries(pkg.exports ?? {})) {
      if (k.includes('*') || k.endsWith('.json')) continue;
      const pick = (x) => typeof x === 'string' ? x : x ? pick(x.es2015 ?? x.module ?? x.import ?? x.default) : null;
      const f = pick(v); if (!f || !/\.m?js$/.test(f)) continue;
      const rel = `${p}/${f.replace(/^\.\//, '')}`; if (!existsSync(join(nm, rel))) continue;
      imports[p + k.slice(1)] = `/nm/${rel}`; entries.push(rel);
    }
  }
  return { imports, files: new Map([...modules(nm, entries, '/nm/'), ...modules(dist, ['public-api.js'], '/kit/')]) };
}

/** `pages` is a Map of url → [content type, text]; it may be filled later. */
export async function serve(files, pages) {
  const server = createServer((q, r) => {
    const page = pages.get(q.url); const file = page ? null : files.get(q.url);
    if (q.method !== 'GET' || (!page && file === undefined)) { r.statusCode = 404; return r.end(); }
    r.setHeader('content-type', page ? page[0] : 'text/javascript'); r.end(page ? page[1] : file);
  });
  await new Promise((ok, no) => { server.once('error', no); server.listen(0, '127.0.0.1', ok); });
  return { server, port: server.address().port, origin: `http://127.0.0.1:${server.address().port}` };
}

/** Raw request, without the URL clean-up of fetch. */
const get = (port, path) => new Promise((ok, no) => request({ host: '127.0.0.1', port, path }, (r) => { let t = ''; r.on('data', (d) => { t += d; }); r.on('end', () => ok([r.statusCode, t])); }).on('error', no).end());

/** Checks of the server itself, with a sentinel file outside both folders. `check(id, name, ok, got)` */
export async function selfTest({ server, port }, check) {
  const dir = mkdtempSync(join(tmpdir(), 'ng-server-')); // removed below; mkdtempSync throws when it cannot create it
  try {
    const secret = 'SENTINEL-OUTSIDE'; mkdirSync(join(dir, 'root')); writeFileSync(join(dir, 'secret.js'), secret);
    check('DS102B-01', 'listens on 127.0.0.1 only', server.address().address === '127.0.0.1', server.address());
    const up = '..%2f'.repeat(24); const abs = join(dir, 'secret.js').slice(1); const bad = [];
    const paths = [`/nm/${up}${abs}`, `/kit/${up}${abs}`, `/nm/${'../'.repeat(24)}${abs}`, `/nm/${up.replaceAll('%2f', '%5c')}${abs}`, `/kit/%2e%2e/%2e%2e/package.json`, '/nm/@angular/core/package.json', '/nm/%', '/nm/%00', `//${abs}`];
    for (const p of paths) { const [s, t] = await get(port, p); if (s !== 404 || t.includes(secret)) bad.push([p, s]); }
    check('DS102B-01', 'traversal, malformed and unlisted paths give 404 without content', bad.length === 0, bad);
    symlinkSync(join(dir, 'secret.js'), join(dir, 'root', 'link.js')); writeFileSync(join(dir, 'root', 'a.js'), "import './link.js';");
    let refused = false; try { modules(join(dir, 'root'), ['a.js'], '/x/'); } catch { refused = true; }
    let refusedUp = false; writeFileSync(join(dir, 'root', 'b.js'), "import '../secret.js';"); try { modules(join(dir, 'root'), ['b.js'], '/x/'); } catch { refusedUp = true; }
    check('DS102B-01', 'a link or an import that leaves the folder stops the list', refused && refusedUp, { refused, refusedUp });
    const [s, t] = await get(port, '/kit/public-api.js'); check('DS102B-01', 'a listed module is served', s === 200 && t.length > 0, s);
  } finally { rmSync(dir, { recursive: true, force: true }); }
}
