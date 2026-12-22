import { expect, it } from 'vitest';
import { searchExcerpt } from '../src/application/reading-search';

it('conserva la ortografía y presenta el texto externo como texto', () => {
  expect(searchExcerpt('En 20 DÍAS <img src=x>', 'dias')).toBe('En 20 <mark>DÍAS</mark> &lt;img src=x&gt;');
  expect(searchExcerpt('AÑO y ano', 'ano')).toBe('AÑO y <mark>ano</mark>');
  expect(searchExcerpt('S/ 1,200.00', '1,200.00')).toBe('S/ <mark>1,200.00</mark>');
  expect(searchExcerpt('<b>texto</b>', '<b>')).toBe('<mark>&lt;b&gt;</mark>texto&lt;/b&gt;');
});

it('marca los cortes del extracto sin recortar la frase encontrada', () => {
  const prefix = 'to de la convocatoria '.padEnd(56, ' ');
  const clipped = (prefix + 'Experiencia por S/ 183,600.00 ').padEnd(194, ' ') + 'Ciento';
  const result = searchExcerpt(clipped, 'experiencia');
  expect(result.startsWith('… de la convocatoria')).toBe(true);
  expect(result.endsWith('<mark>Experiencia</mark> por S/ 183,600.00…')).toBe(true);
  expect(searchExcerpt('x'.repeat(195)+'plazo', 'plazo')).toContain('<mark>plazo</mark>…');
});
