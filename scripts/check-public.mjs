import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const files = /^(?:\.nojekyll|favicon\.svg|index\.html|kipu-pulso\.gif|continuidad\.json|assets\/(?:index|offer-zip\.worker|pdf|pdf\.worker\.min)-[\w-]+\.(?:m?js|css))$/;
const restricted = /(?:\bsk-(?:ant-|proj-)[\w-]{16,}|\bgh[pousr]_[\w-]{24,}|\bpostgres(?:ql)?:\/\/[^\s/:@]+:[^\s/@]+@|-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----|\bsb_secret_[\w-]{16,}|\beyJ[\w-]{16,}\.[\w-]{10,}\.[\w-]{16,}|\bVITE_(?!API_BASE_URL\b)[A-Z_0-9]{3,})/;
const fail = () => { throw Error('Publicación detenida. Revisa los archivos y la configuración pública.'); };
function fields(row, names) {
  return row && Object.keys(row).sort().join(',') === names;
}
function snapshot(data) {
  if (!fields(data, 'captured_at,items') || typeof data.captured_at !== 'string' ||
      !Number.isFinite(Date.parse(data.captured_at)) || !Array.isArray(data.items) ||
      !data.items.length || data.items.length > 20) fail();
  for (const row of data.items) {
    if (!fields(row, 'dataset,description,entity,id,medical,nomenclature,published_at,source_url') ||
        row.medical !== true || !['recientes','historico'].includes(row.dataset) ||
        !Object.entries(row).every(([k,v]) => k === 'medical' || (typeof v === 'string' && v.trim() && v.length <= 5000)) ||
        !Number.isFinite(Date.parse(row.published_at))) fail();
    const url = new URL(row.source_url);
    if (url.protocol !== 'https:' || url.port || url.username || url.password ||
        !(/^(?:.*\.)?seace\.gob\.pe$/.test(url.hostname) || url.hostname === 'contratacionesabiertas.oece.gob.pe')) fail();
  }
}

export async function checkPublic(root, requireSnapshot = false) {
  const seen = new Set();
  const application = /^assets\/main-[\w-]{8}\.(?:js|css)$/;
  const chunks = [];
  const entries = new Map();
  let html = '';
  async function visit(dir) {
    for (const item of await readdir(join(root,dir), {withFileTypes:true})) {
      const name = dir + item.name;
      if (item.isDirectory() && name === 'assets') { await visit('assets/'); continue; }
      if (!item.isFile() || (!files.test(name) && !application.test(name))) fail();
      const data = await readFile(join(root,name),'utf8');
      if (restricted.test(data)) fail();
      if (name === 'index.html') html = data;
      if (application.test(name)) chunks.push(name);
      if (/^assets\/index-[\w-]+\.js$/.test(name)) entries.set(name, data);
      if (name === 'continuidad.json') snapshot(JSON.parse(data));
      seen.add(name);
    }
  }
  try { await visit(''); } catch { fail(); }
  if (!seen.has('index.html') || (requireSnapshot && !seen.has('continuidad.json'))) fail();
  if (chunks.length || entries.size) {
    // Only one JS/CSS pair from the compiled app, referenced by the actual bootstrap.
    if (entries.size !== 1 || chunks.length !== 2 || !chunks.some(name => name.endsWith('.js')) ||
        !chunks.some(name => name.endsWith('.css'))) fail();
    const [[entry, source]] = entries;
    if (!html.includes('src="./' + entry + '"')) fail();
    const imports = new Set(Array.from(source.matchAll(/["'](?:\.\/|assets\/)(main-[\w-]{8}\.(?:css|js))["']/g),
      match => 'assets/' + match[1]));
    if (imports.size !== 2 || chunks.some(name => !imports.has(name))) fail();
  }
  console.log('Archivos públicos revisados',seen.size);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await checkPublic('dist', process.argv.includes('--snapshot'));
}
