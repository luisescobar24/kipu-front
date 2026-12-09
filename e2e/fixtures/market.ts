import type { MarketReport } from '../../src/views/market';

const opportunity = {
  id: 'market-resin', dataset: 'recientes' as const, entity: 'ENTIDAD EXCLUSIVA DE PRUEBA',
  nomenclature: 'RESINA-PRUEBA-1', description: 'Resina de fotocurado de 4 g, kit de 4 jeringas',
  year: 2026, published_at: '2026-12-01T10:00:00-05:00', object: 'Bien', amount: '1000', currency: 'PEN',
  medical_mask: 1, review_mask: 0, evidence: [], source_url: 'https://prod2.seace.gob.pe/',
  source_id: null, version: '3', first_seen: null,
};
export const marketReport: MarketReport = {
  generated_at: '2026-12-09T12:00:00-05:00', family: 'resina_fotocurado', period_start: '2024-01-01',
  period_end: '2026-12-09', months: 36,
  counts: { processes: 2, buyers: 1, items: 2, specified_items: 2, complete_bidder_lists: 2 },
  inventory: Array.from({ length: 36 }, (_, index) => ({ month: `${2024 + Math.floor(index / 12)}-${String(index % 12 + 1).padStart(2, '0')}`,
    processes: index === 35 ? 2 : 0, coverage: index === 35 ? 'observed_partial' as const : 'no_rows_not_proven_empty' as const })),
  buyers: [{ entity: 'ENTIDAD EXCLUSIVA DE PRUEBA', processes: 2, first_publication: '2026-11-01T10:00:00-05:00',
    last_publication: '2026-12-01T10:00:00-05:00', observed_gap_days: 30, record_id: 'market-resin' }],
  suppliers: [{ id: 'supplier-test', name: 'PROVEEDOR EXCLUSIVO DE PRUEBA', ruc: '20123456789', consortium: false,
    bid_processes: 2, award_processes: 1, contract_processes: 1 }],
  price_references: [{ process_id: 'test-process', record_id: 'market-resin', nomenclature: 'RESINA-PRUEBA-1',
    item_key: '1', description: opportunity.description, analysis_stale: true,
    calculated_at: '2026-12-09T12:00:00-05:00', evidence_cutoff: '2026-11-30T10:00:00-05:00',
    price: { kind: 'contract', unit: 'kit', currency: 'PEN', process_count: 2, mean_unit_price: '10',
      mean_reference_total: '100', median_unit_price: '10', min_unit_price: '9', max_unit_price: '11',
      reference_total: '100', status: 'limited_sample' } }],
  opportunities: [opportunity, { ...opportunity, id: 'unknown-price', nomenclature: 'RESINA-PRUEBA-2', amount: null }],
  candidates_examined: 2, candidate_limit: 300,
  participation: { status: 'insufficient_data', complete_processes: 2, minimum_processes: 160,
    reason: 'Se requieren procesos suficientes y validación temporal antes de mostrar probabilidades.' },
  demand: { status: 'insufficient_coverage', observed_months: 1, required_months: 24, verified_complete_months: 0,
    reason: 'Los meses sin registros son desconocidos; no se sustituyen por cero para entrenar.' },
  notes: ['Muestra exclusiva de prueba; no es un censo.', 'Verifica las condiciones en SEACE.',
    'El intervalo describe fechas observadas; no pronostica la próxima compra.'],
};
