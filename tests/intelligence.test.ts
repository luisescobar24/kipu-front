import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { minimumOffer, renderIntelligence } from '../src/intelligence';
import { intelligence } from '../e2e/fixtures/intelligence';

describe('precio mínimo con margen sobre ventas', () => {
  it('incluye el margen en el precio de venta y redondea hacia arriba en céntimos', () => {
    expect(minimumOffer('800', '20')).toBe('1000.00');
    expect(minimumOffer('100', '30')).toBe('142.86');
    expect(minimumOffer('0.01', '0')).toBe('0.01');
    expect(minimumOffer('1000000000000', '20')).toBe('1250000000000.00');
  });
  it('rechaza márgenes inválidos, valores no finitos y precisión no soportada', () => {
    for (const [cost, margin] of [['0', '20'], ['100', '100'], ['100', '-1'], ['NaN', '20'], ['100.001', '20']]) {
      expect(() => minimumOffer(cost, margin)).toThrow();
    }
  });
});

describe('referencias de precio por cantidad solicitada', () => {
  beforeEach(() => vi.stubGlobal('location', { href: 'http://127.0.0.1:5173/' }));
  afterEach(() => vi.unstubAllGlobals());

  it('muestra promedio y mediana con sus totales y conserva el aviso de muestra limitada', () => {
    const sample = structuredClone(intelligence);
    const price = sample.process!.analysis!.items[0].prices[0];
    price.mean_unit_price = '450.00';
    price.mean_reference_total = '270000.00';
    const html = renderIntelligence(sample);
    expect(html).toContain('Promedio unitario:');
    expect(html).toContain('450.00');
    expect(html).toContain('Mediana unitaria:');
    expect(html).toContain('400.00');
    expect(html).toContain('Referencia para la cantidad actual según el promedio:');
    expect(html).toContain('270,000.00');
    expect(html).toContain('240,000.00');
    expect(html).toContain('Muestra limitada: menos de tres procesos.');
  });

  it('conserva las referencias antiguas sin presentar su mediana como un promedio', () => {
    const sample = structuredClone(intelligence);
    const price = sample.process!.analysis!.items[0].prices[0];
    delete price.mean_unit_price;
    delete price.mean_reference_total;
    const html = renderIntelligence(sample);
    expect(html).toContain('Mediana unitaria:');
    expect(html).not.toContain('Promedio unitario:');
    expect(html).not.toContain('Referencia para la cantidad actual según el promedio:');
  });
});
