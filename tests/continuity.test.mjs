import { afterEach, beforeEach, expect, test, vi } from 'vitest';

// Execute the actual Pages entry point without touching the network or the deployed file.
const files = vi.hoisted(() => ({ writeFile: vi.fn(), rename: vi.fn(), appendFile: vi.fn() }));
vi.mock('node:fs/promises', () => files);

const row = {
  id: '1', entity: 'Hospital', nomenclature: 'LP-1', description: 'Equipo médico',
  published_at: '2026-12-01T08:00:00Z', dataset: 'recientes', source_url: 'https://prod2.seace.gob.pe/',
};
const live = { ...row, medical_mask: 1 };
const page = { page: 1, total: 1, items: [live] };
const saved = { captured_at: '2026-12-02T00:00:00Z', items: [{ ...row, medical: true }] };

beforeEach(() => {
  vi.resetModules();
  vi.stubEnv('API_URL', 'https://api.example.test');
  vi.stubEnv('GITHUB_OUTPUT', 'output');
  vi.spyOn(console, 'log').mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.clearAllMocks();
});

async function run(current, previous = saved) {
  vi.stubGlobal('fetch', vi.fn(async input => {
    const data = new URL(input).hostname === 'api.example.test' ? current : previous;
    if (data instanceof Error) throw data;
    return data instanceof Response ? data : Response.json(data);
  }));
  await import('../scripts/continuity.mjs');
  expect(files.rename).toHaveBeenCalledWith('continuidad.tmp', 'continuidad.json');
  return JSON.parse(files.writeFile.mock.calls[0][1]);
}

test.each([
  ['misma página', page],
  ['restricción', new Response(null, {status: 402})],
  ['API caída', new Response(null, {status: 503})],
  ['desconexión', new Error('offline')],
  ['sin resultados', { ...page, items: [], total: 0 }],
  ['incompleta', { ...page, total: 20 }],
  ['duplicados', { ...page, total: 2, items: [live, live] }],
  ['sin coincidencia médica', { ...page, items: [{ ...live, medical_mask: 0 }] }],
])('conserva contenido y fecha sin solicitar despliegue ante %s', async (_, current) => {
  expect(await run(current)).toEqual(saved);
  expect(files.appendFile).toHaveBeenCalledWith('output', 'changed=false\n');
});

test('publica solo campos públicos y reemplaza un enlace ajeno a la fuente oficial', async () => {
  const changed = { ...live, id: '2', source_url: 'https://seace.gob.pe.example.test/', extra: 'omit' };
  const snapshot = await run({ ...page, items: [changed] });
  expect(snapshot.items).toEqual([{
    ...row, id: '2', source_url: expect.stringMatching(/^https:\/\/prod2\.seace\.gob\.pe\//), medical: true,
  }]);
  expect(files.writeFile).toHaveBeenCalledBefore(files.rename);
  expect(files.rename).toHaveBeenCalledBefore(files.appendFile);
  expect(files.appendFile).toHaveBeenCalledWith('output', 'changed=true\n');
});

test('detiene la publicación si las dos lecturas son inválidas', async () => {
  await expect(run(null, { ...saved, captured_at: 'inválida' })).rejects.toThrow('No valid public list');
  expect(files.writeFile).not.toHaveBeenCalled();
  expect(files.rename).not.toHaveBeenCalled();
  expect(files.appendFile).not.toHaveBeenCalled();
});
