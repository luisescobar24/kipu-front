import { describe, expect, it } from 'vitest';
import { readOfferReview, saveOfferReview } from '../src/domain/offer-review';
import { renderBidBrief } from '../src/views/bid-brief';
import { bidReport } from '../e2e/fixtures/bid-brief';

describe('revisión de oferta ligada a la versión de las bases', () => {
  it('recupera solo marcas de esa convocatoria, documento y versión', () => {
    const values = new Map<string, string>();
    const storage = { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value); } };
    expect(saveOfferReview(storage, 'record', 'document', 'v1', new Set(['annex-one', 'unknown']))).toBe(true);
    expect([...readOfferReview(storage, 'record', 'document', 'v1', ['annex-one']).checked]).toEqual(['annex-one']);
    expect(readOfferReview(storage, 'record', 'another-document', 'v1', ['annex-one']).checked.size).toBe(0);
    const changed = readOfferReview(storage, 'record', 'document', 'v2', ['annex-one']);
    expect(changed.changed).toBe(true);
    expect(changed.checked.size).toBe(0);
    expect(values.size).toBe(1);
    expect([...readOfferReview(storage, 'record', 'document', 'v1', ['annex-one']).checked]).toEqual(['annex-one']);
  });
  it('permite leer sin persistencia y conserva los pendientes sin declarar cumplimiento', () => {
    const storage = { getItem: () => '{invalid', setItem: () => { throw Error('blocked'); } };
    expect(readOfferReview(storage, 'record', 'doc', 'v1', []).checked.size).toBe(0);
    expect(saveOfferReview(storage, 'record', 'doc', 'v1', new Set())).toBe(false);
    const report = bidReport(); report.scoring = null;
    report.factors[0]!.maximum_points = null;
    report.fields[3]!.status = 'not_found'; report.fields[3]!.evidence = [];
    const html = renderBidBrief(report, new Set(), false);
    expect(html).toContain('Por verificar');
    expect(html).toContain('<td>Por verificar</td>');
    expect(html).not.toContain('<td>0 puntos</td>');
    expect(html).toContain('no valida los documentos de tu empresa');
  });
  it('escapa texto y no convierte referencias normativas ajenas en enlaces', () => {
    const report = bidReport();
    report.fields[0]!.evidence[0]!.quote = '<img src=x onerror=alert(1)>';
    report.regulation.references = [{ title: 'Fuente', url: 'javascript:alert(1)' }, { title: 'Otra fuente', url: 'https://example.org/fake-law' }];
    const html = renderBidBrief(report, new Set(), false);
    expect(html).toContain('&lt;img');
    expect(html).not.toContain('<img');
    expect(html).not.toContain('href="javascript:');
    expect(html).not.toContain('href="https://example.org');
  });
});
