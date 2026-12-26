// Publish only the fields used by the read-only public contingency list.
import { writeFile, rename, appendFile } from 'node:fs/promises';

const official = 'https://prod2.seace.gob.pe/seacebus-uiwd-pub/buscadorPublico/buscadorPublico.xhtml';
function project(row) {
  const { id, entity, nomenclature, description, published_at, dataset } = row;
  if (![id, entity, nomenclature, description, published_at].every(v => typeof v === 'string' && v.trim() && v.length <= 5000)
      || !Number.isFinite(Date.parse(published_at)) || !['recientes','historico'].includes(dataset)) throw Error('Invalid row');
  let source_url = official;
  try {
    const url = new URL(row.source_url);
    if (url.protocol === 'https:' && !url.username && !url.password && !url.port &&
        (/^(.*\.)?seace\.gob\.pe$/.test(url.hostname) || url.hostname === 'contratacionesabiertas.oece.gob.pe')) {
      source_url = url.href;
    }
  } catch { /* A public search link remains available. */ }
  return { id, entity, nomenclature, description, published_at, dataset, source_url, medical: true };
}

async function read(url, previous) {
  try {
    const response = await fetch(url, {redirect:'error',signal: AbortSignal.timeout(previous ? 12000 : 90000)});
    if (!response.ok) return null;
    const page = await response.json();
    if (!Array.isArray(page.items) || !page.items.length || page.items.length > 20 ||
        !page.items.every(r => previous ? r.medical === true : Number.isInteger(r.medical_mask) && r.medical_mask > 0)) return null;
    const items = page.items.map(project);
    if (new Set(items.map(r => r.id)).size !== items.length) return null;
    if (previous && !Number.isFinite(Date.parse(page.captured_at))) return null;
    if (!previous && (page.page !== 1 || page.items.length !== Math.min(20,page.total))) return null;
    return { captured_at: previous ? page.captured_at : new Date().toISOString(), items };
  } catch { return null; }
}

let api;
try {
  api = new URL(process.env.API_URL);
  if (api.protocol !== 'https:' || ![api.origin, api.origin + '/'].includes(process.env.API_URL)) throw Error();
} catch { throw Error('Invalid public API origin'); }
const [current, previous] = await Promise.all([
  read(new URL('/api/v1/records?dataset=all&medical=match&sort=newest&page=1&page_size=20', api), false),
  read('https://luisescobar24.github.io/kipu-front/continuidad.json', true),
]);
const changed = !!current && JSON.stringify(current.items) !== JSON.stringify(previous?.items);
const snapshot = changed ? current : previous;
if (!snapshot) throw Error('No valid public list available. Keep the previous deployment.');
await writeFile('continuidad.tmp', JSON.stringify(snapshot));
await rename('continuidad.tmp', 'continuidad.json');
if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, 'changed=' + changed + '\n');
console.log('Public list:', snapshot.captured_at, snapshot.items.length, changed ? 'updated' : 'retained');
