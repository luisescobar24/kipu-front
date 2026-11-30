import type { IntelligenceResponse } from '../../src/intelligence';

export const intelligence: IntelligenceResponse = {
  status: 'available', process: {
    id: 'process-test', enrichment_status: 'complete', error_code: null, observed_at: '2026-11-28T20:00:00Z', next_review_at: '2026-11-29T20:00:00Z', analysis_stale: false,
    dossier: {
      buyer_ruc: '20602251641', submission_deadline: '2026-12-20T23:59:00-05:00',
      timeline: [{ stage: 'Presentación de ofertas', starts_at: '2026-12-20T00:01:00-05:00', ends_at: '2026-12-20T23:59:00-05:00' }],
      items: [{ key: '1', description: 'KIT DE RESINA FOTOCURADO DE 4G X 4 JERINGAS', quantity: '600', unit: 'Unidad', status: 'Convocado', budget: '252000', currency: 'PEN' }],
      bids: [{ supplier: { key: 'ruc:20523290194', name: 'IMPORT MEDICA <img src=x onerror=alert(1)>', ruc: '20523290194', consortium: false }, item_key: '1', amount: '240000', currency: 'PEN', quantity: '600', submitted_at: '2023-12-28T19:28:23-05:00' }],
      awards: [], contracts: [], bidders_complete: false,
      sections: { items: { status: 'available', rows: 1, note: '', observed_at: '2026-11-28T20:00:00Z' }, bids: { status: 'partial', rows: 1, note: '', observed_at: '2026-11-28T20:00:00Z' }, contracts: { status: 'not_visible', rows: 0, note: '', observed_at: '2026-11-28T20:00:00Z' } },
    },
    analysis: {
      status: 'antecedents_available', as_of: '2026-11-28T20:00:00Z', candidate_policy: 'matching_product_v1', supplier_status: 'available',
      supplier_ranking: [{ supplier: { key: 'ruc:20523290194', name: 'IMPORT MEDICA M&T S.A.C.', ruc: '20523290194', consortium: false }, submitted_bids: 1, awards: 0, contracts: 0, same_buyer: 1, identity_quality: 'ruc', evidence_total: 1,
        evidence: [{ process_id: 'historic', record_id: 'old-record', nomenclature: 'AS-SM-28-2023-DIRIS LS-2', entity: 'DIRIS LIMA SUR', source_url: 'https://prod2.seace.gob.pe/', basis: 'same_catalog_and_attributes', kind: 'bid', event_at: '2023-12-28T19:28:23-05:00', target_item_key: '1', item_key: '1', description: 'KIT DE RESINA FOTOCURADO DE 4G X 4 JERINGAS', cubso: '4215245300135867', criteria: ['cubso','grams','pack','unit'], warnings: [], contract_number: null }] }],
      related_processes: [{ process_id: 'historic', record_id: 'old-record', nomenclature: 'AS-SM-28-2023-DIRIS LS-2', entity: 'DIRIS LIMA SUR', source_url: 'https://prod2.seace.gob.pe/', basis: 'same_family' }],
      items: [{ item_key: '1', description: 'KIT DE RESINA FOTOCURADO DE 4G X 4 JERINGAS', status: 'descriptive_reference', comparables: [], prices: [{ kind: 'bid', currency: 'PEN', unit: 'Unidad', process_count: 1, mean_unit_price: '400.00', mean_reference_total: '240000.00', median_unit_price: '400.00', min_unit_price: '400.00', max_unit_price: '400.00', reference_total: '240000.00', status: 'limited_sample' }] }],
    },
    evidence: [{ section: 'bids', content_hash: 'a'.repeat(64), observed_at: '2026-11-28T20:00:00Z', parser_version: 'test', source_url: 'https://prod2.seace.gob.pe/' }],
  },
};
