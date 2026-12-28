import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { checkPublic } from './check-public.mjs';

test('publish only the application chunks referenced by the entry script', async () => {
  const root = await mkdtemp(join(tmpdir(), 'kipu-frame-check-'));
  await mkdir(join(root, 'assets'));
  const put = (file, value) => writeFile(join(root, file), value);
  const entry = 'assets/index-ABCd1234.js';
  const main = 'assets/main-mnAB_01-.js';
  const style = 'assets/main-ABcd1234.css';
  await put('index.html', '<script type="module" src="./' + entry + '"></script>');
  await put(entry, 'void import("./main-mnAB_01-.js");');
  await put(main, 'export const enabled=true;');
  await assert.rejects(checkPublic(root));
  await put(style, 'body{color:black}');
  await assert.rejects(checkPublic(root));
  await put(entry, 'const css="assets/main-ABcd1234.css"; void import("./main-mnAB_01-.js");');
  await checkPublic(root);
  await put(main, 'VITE_' + 'SYNTHETIC_SECRET');
  await assert.rejects(checkPublic(root));
  await put(main, 'export const enabled=true;');
  await put('assets/main-notused1.js', 'export const unused=true;');
  await assert.rejects(checkPublic(root));
});

test('publish only the intended files and medical fields', async () => {
  const root = await mkdtemp(join(tmpdir(), 'kipu-check-'));
  const put = (file, value) => writeFile(join(root,file), value);
  const row = {id:'fixture',entity:'Demo',description:'Prueba',nomenclature:'Demo',
    dataset:'recientes',medical:true,source_url:'https://prod2.seace.gob.pe/',published_at:'2026-01-01'};
  const save = item => put('continuidad.json', JSON.stringify({captured_at:row.published_at,items:[item]}));
  await put('index.html','<html></html>');
  await assert.rejects(checkPublic(root,true));
  await save(row);
  await checkPublic(root,true);
  for (const extra of [{private:'example'},{medical:false},{source_url:'https://example.org'}]) {
    await save({...row,...extra});
    await assert.rejects(checkPublic(root,true));
  }
  await save(row);
  await put('index.html','VITE_'+'SYNTHETIC_SECRET');
  await assert.rejects(checkPublic(root));
  await put('index.html','<html></html>');
  await put('.env','synthetic');
  await assert.rejects(checkPublic(root));
});
