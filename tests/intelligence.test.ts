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

  it('muestra referencias por descripción mientras el expediente sigue pendiente, sin inferir empresas o precios', () => {
    const sample=structuredClone(intelligence);
    sample.status='pending';sample.process!.dossier=null;
    sample.process!.publication_history={status:'related',checked_at:'2026-12-02T10:00:00Z',scanned_processes:20,
      related_processes:[{process_id:'old',record_id:'old-record',nomenclature:'LP-ANTERIOR',entity:'Hospital anterior',
        source_url:'https://prod2.seace.gob.pe/',basis:'description_only',description:'Desfibrilador <img src=x>',
        published_at:'2026-11-01T12:00:00Z',matched_terms:['desfibrilador']}]};
    const html=renderIntelligence(sample);
    expect(html).toContain('Primer cruce con el histórico');
    expect(html).toContain('LP-ANTERIOR');
    expect(html).toContain('registro=old-record');
    expect(html).toContain('Expediente pendiente de lectura en SEACE.');
    expect(html).not.toContain('supplier-position');
    expect(html).not.toContain('Mediana unitaria:');
    expect(html).not.toContain('<img');
    sample.process!.publication_history.related_processes=[];
    expect(renderIntelligence(sample)).toContain('Sin coincidencias por descripción en las publicaciones guardadas que se revisaron.');
  });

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

  it('explica la búsqueda automática sin ocultar la primera comparación disponible', () => {
    const sample=structuredClone(intelligence);
    sample.process!.history_search={status:'reading',processes_found:2,dossiers_pending:1,completed_at:null};
    const html=renderIntelligence(sample);
    expect(html).toContain('queda 1 expediente por leer');
    expect(html).toContain('La ficha se actualizará automáticamente.');
    expect(html).toContain('Empresas con antecedentes del producto');
    expect(html).toContain('Mediana unitaria:');
    sample.process!.history_search.status='retry';
    expect(renderIntelligence(sample)).toContain('Se conservan los antecedentes ya leídos.');
  });

  it('explica el producto que vincula una empresa y conserva el enlace a la fuente', () => {
    const html=renderIntelligence(structuredClone(intelligence));
    expect(html).toContain('Empresas con antecedentes del producto');
    expect(html).toContain('Ver 1 proceso de respaldo');
    expect(html).toContain('Coincide en: código CUBSO, gramaje, contenido del kit, unidad.');
    expect(html).toContain('registro=old-record');
    expect(html).toContain('Puede incluir otros hospitales de esa entidad.');
  });

  it('oculta rankings anteriores que todavía se basaban solo en la familia', () => {
    const sample=structuredClone(intelligence);
    delete sample.process!.analysis!.candidate_policy;
    const html=renderIntelligence(sample);
    expect(html).toContain('Los antecedentes se están recalculando');
    expect(html).not.toContain('supplier-position');
  });

  it('separa los catálogos en conflicto y nunca asigna probabilidades al antecedente por verificar', () => {
    const sample=structuredClone(intelligence);
    const analysis=sample.process!.analysis!;
    const lead=structuredClone(analysis.supplier_ranking[0]);
    lead.participation_probability=.99;
    lead.evidence![0].warnings=['catalog_code_conflict','device_compatibility_unknown'];
    lead.evidence![0].target_cubso='4214260900046128';
    analysis.supplier_ranking=[]; analysis.suppliers_to_review=[lead];
    analysis.probabilities={status:'calibrated'};
    const html=renderIntelligence(sample);
    expect(html).toContain('Antecedentes por verificar');
    expect(html).toContain('El código CUBSO es distinto.');
    expect(html).toContain('CUBSO actual: 4214260900046128');
    expect(html).not.toContain('Participación estimada:');
    expect(html).not.toContain('supplier-position');
  });

  it('distingue historial insuficiente y productos fuera del alcance de una lectura pendiente', () => {
    const sample=structuredClone(intelligence);
    sample.process!.analysis!.supplier_ranking=[];
    sample.process!.analysis!.supplier_status='insufficient_product_history';
    expect(renderIntelligence(sample)).toContain('No hay empresas con antecedentes del producto suficientemente comparables');
    sample.process!.analysis!.status='outside_pilot';
    sample.process!.analysis!.items=[];
    const html=renderIntelligence(sample);
    expect(html).toContain('El producto todavía no está cubierto');
    expect(html).not.toContain('El análisis de comparables está pendiente.');
  });
});
