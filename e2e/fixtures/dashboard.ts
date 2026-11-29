import type { CommercialOverview, IntelligenceStatus } from '../../src/types';
import { intelligence } from './intelligence';

export const commercialOverview: CommercialOverview = {
  generated_at: '2026-11-29T14:00:00Z', scope: 'pilot_families_last_3_years',
  counts: { processes: 1, suppliers: 1, price_references: 1 },
  families: [{ family: 'resina_fotocurado', processes: 1, complete_bidder_lists: 1 }],
  recent_processes: [{ process_id: 'process-test', record_id: 'test-record', nomenclature: 'LP-1-2026-TEST',
    entity: 'HOSPITAL DE PRUEBA', description: 'KIT DE RESINA FOTOCURADO DE 4G X 4 JERINGAS', year: 2026,
    published_at: '2026-11-17T15:00:00Z', observed_at: '2026-11-29T14:00:00Z',
    suppliers_ranked: 1, price_references: 1, enrichment_status: 'complete', analysis_ready: true }],
  suppliers: [{ id: 'ruc:20523290194', name: 'IMPORT MEDICA M&T S.A.C.', ruc: '20523290194',
    consortium: false, bid_processes: 1, award_processes: 0, contract_processes: 0 }],
  price_references: [{ process_id: 'process-test', record_id: 'test-record', nomenclature: 'LP-1-2026-TEST',
    item_key: '1', description: 'KIT DE RESINA FOTOCURADO DE 4G X 4 JERINGAS',
    price: intelligence.process!.analysis!.items[0].prices[0] }],
};

export const intelligenceStatus: IntelligenceStatus = {
  processes: 2, enriched: 1, complete_bidder_lists: 1, jobs: { complete: 1, pending: 1 },
  database_bytes: 10485760, database_limit_bytes: 471859200,
  runtime: { enabled: true, running: false, heartbeat: new Date().toISOString() },
  probabilities: { status: 'not_calibrated', reason: 'Se requiere una validación temporal.' },
};
