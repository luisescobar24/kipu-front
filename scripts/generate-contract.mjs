import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { compile } from 'json-schema-to-typescript';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import standaloneCode from 'ajv/dist/standalone/index.js';

const raw = (await readFile(new URL('../contracts/public-api.schema.json', import.meta.url), 'utf8')).replace(/\r\n?/g, '\n');
const schema = JSON.parse(raw);
const hash = createHash('sha256').update(raw).digest('hex');
const banner = '// Generated from contracts/public-api.schema.json; run npm run contracts:generate.\n';
const types = await compile(schema, 'ApiContract', { bannerComment: banner.trim(), unknownAny: true, ignoreMinAndMaxItems: true });
const ajv = new Ajv2020({ strict: true, allErrors: false, code: { source: true, esm: true } });
addFormats(ajv);
ajv.addSchema(schema);
const exports = Object.fromEntries(Object.keys(schema.properties).map(key => [key, `${schema.$id}#/properties/${key}`]));
let validators = standaloneCode(ajv, exports);
// Ajv's runtime helpers are CJS; statically import them so browser CSP needs no eval/require.
const imports = [];
for (const [index, module] of [...new Set([...validators.matchAll(/require\("([^"]+)"\)/g)].map(match => match[1]))].entries()) {
  const name = `runtime${index}`;
  imports.push(`import ${name} from '${module}.js';`);
  validators = validators.replaceAll(`require("${module}").default`, `(typeof ${name} === 'function' ? ${name} : ${name}.default)`)
    .replaceAll(`require("${module}")`, name);
}
validators = '// @ts-nocheck\n' + banner + imports.join('\n') + '\n' + validators + '\n';
const outputs = new Map([
  ['api-contract.ts', types], ['api-validators.ts', validators],
  ['contract-version.ts', `${banner}export const CONTRACT_SHA256 = '${hash}';\n`],
]);
const folder = new URL('../src/generated/', import.meta.url);
await mkdir(folder, { recursive: true });
for (const [name, value] of outputs) {
  const target = new URL(name, folder);
  if (process.argv.includes('--check')) {
    if ((await readFile(target, 'utf8').catch(() => '')).replace(/\r\n?/g, '\n') !== value) throw new Error(`Regenerate ${name}: npm run contracts:generate`);
  } else await writeFile(target, value);
}
