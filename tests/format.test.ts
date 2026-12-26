import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_FILTERS, dateTime, escapeHtml, money, queryParams, readSaved, resultUnit, safeSource, validateDates } from '../src/format';

describe('datos de contratación', () => {
  it('conserva una fecha civil sin inventar una hora ni restarle un día', () => {
    expect(dateTime('2024-07-31')).toMatch(/^31.*jul.*2024$/i);
    expect(dateTime('2026-01-01')).toMatch(/^1.*ene.*2026$/i);
    expect(dateTime('2026-02-30')).toBe('Sin información');
  });
  it('no presenta un monto ausente o cero como oportunidad gratuita', () => {
    expect(money(null, 'PEN')).toBe('No informado');
    expect(money(0, 'PEN')).toBe('No informado');
    expect(money('120.50', 'PEN')).toContain('120.50');
  });
  it('escapa contenido externo antes de dibujarlo', () => {
    expect(escapeHtml('<script>"x"</script>')).toBe('&lt;script&gt;&quot;x&quot;&lt;/script&gt;');
  });
  it('solo abre fuentes oficiales https', () => {
    expect(safeSource('javascript:alert(1)')).toContain('prod2.seace.gob.pe');
    expect(safeSource('https://seace.gob.pe.evil.example')).toContain('prod2.seace.gob.pe');
  });
  it('combina términos en una misma fila sin alterar la búsqueda guardada', () => {
    const search = { ...DEFAULT_FILTERS, q: '  venoclisis INEN ', entity: 'Neoplásicas' };
    const params = queryParams(search);
    expect(params.get('q')).toBe('venoclisis INEN');
    expect(params.get('q_mode')).toBe('terms');
    expect(params.get('entity')).toBe('Neoplásicas');
    expect(params.get('medical')).toBe('match');
    expect(search.q).toBe('  venoclisis INEN ');
    expect(queryParams({ ...DEFAULT_FILTERS, q: 'LP-ABR-38-2026-INEN-1' }).has('q_mode')).toBe(false);
  });
  it.each(['"equipo de venoclisis"', '“equipo de venoclisis”', '«equipo de venoclisis»'])('conserva la frase exacta %s', q => {
    const params = queryParams({ ...DEFAULT_FILTERS, q });
    expect(params.get('q')).toBe('equipo de venoclisis');
    expect(params.has('q_mode')).toBe(false);
  });
  it.each([['procesos', 'proceso'], ['publicaciones', 'publicación'], ['procesos consolidados', 'proceso consolidado']])('distingue una coincidencia en %s', (plural, singular) => {
    expect(resultUnit(1, plural)).toBe(singular);
    expect(resultUnit(0, plural)).toBe(plural);
    expect(resultUnit(2, plural)).toBe(plural);
  });
  it('codifica frases y omite filtros vacíos', () => {
    const params = queryParams({ ...DEFAULT_FILTERS, q: 'equipo & médico' });
    expect(params.get('q')).toBe('equipo & médico');
    expect(params.has('year')).toBe(false);
    expect(params.get('dataset')).toBe('all');
    expect(params.get('medical')).toBe('match');
    expect(queryParams({ ...DEFAULT_FILTERS, medical: 'all' }).get('medical')).toBe('match');
  });
  it('informa fechas invertidas', () => {
    expect(validateDates({ ...DEFAULT_FILTERS, date_from: '2026-12-01', date_to: '2026-11-01' })).toBeTruthy();
  });
  it('recupera búsquedas anteriores conservando la fuente y restringiendo la coincidencia médica', () => {
    const selections = ['all', 'historico', 'recientes'].map((dataset, index) => ({ ...DEFAULT_FILTERS, dataset, medical: ['all', 'review', 'match'][index] }));
    vi.stubGlobal('localStorage', { getItem: () => JSON.stringify(selections) });
    try {
      expect(readSaved().map(item => item.dataset)).toEqual(['all', 'historico', 'recientes']);
      expect(readSaved().every(item => item.medical === 'match')).toBe(true);
    } finally { vi.unstubAllGlobals(); }
  });
});
