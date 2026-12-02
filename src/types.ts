import type { Price } from './intelligence';

export type Dataset = 'recientes' | 'historico';
export interface Filters {
  dataset: Dataset; q: string; entity: string; year: string; object: string;
  medical: 'all' | 'match' | 'review'; category: string; date_from: string; date_to: string;
  sort: 'newest' | 'oldest'; page: number; page_size: number;
}
export interface Procurement {
  id: string; dataset: Dataset; entity: string; nomenclature: string; description: string;
  year: number | null; published_at: string | null; object: string; amount: string | number | null;
  currency: string; medical_mask: number; review_mask: number; evidence: string[];
  source_url: string; source_id: string | null; version: string; first_seen: string | null;
}
export interface AntecedentSummary {
  state: 'unlinked' | 'pending' | 'reading' | 'retry' | 'analyzing' | 'outside_scope' | 'available' | 'review' | 'researching' | 'related' | 'insufficient' | 'preliminary';
  suppliers: number; suppliers_to_review: number; price_references: number; related_processes: number;
  textual_references?: number;
  updating: boolean; observed_at: string | null;
}
export interface Page { items: Procurement[]; total: number; page: number; page_size: number; unit: string; antecedents?: Record<string,AntecedentSummary>; }
export interface Summary {
  total: number; entities: number; medical: number; review: number;
  first_publication: string | null; last_publication: string | null;
  amounts: { currency: string; informed: number; amount: string | number }[];
  top_entities: { entity: string; total: number }[];
  series: { label: string | null; total: number }[]; dataset: Dataset; unit: string;
}
export interface Metadata {
  dictionary: { version: string; categorias: { id: string; nombre: string; grupo: string; revision: boolean }[]; nota: string };
  years: number[]; objects: string[];
  coverage: Record<string, { complete?: boolean; imported?: number; source_total?: number; cutoff?: string; note?: string; source?: string }>;
  notes: string[];
}
export interface CollectorStatus {
  worker_online: boolean;
  source_access?: {code: string; message: string; until: string; seconds: number} | null;
  runtime: { heartbeat?: string; next_run?: string; running?: boolean; last_finished?: string; last_cycle_seconds?: number; last_cycle_ok?: boolean };
  objects: Record<string, { ultima_exitosa?: string; ultimo_error?: string; desde_revisado?: string; hasta_revisado?: string; periodo_sin_recuperar?: { desde: string; hasta: string } }>;
  interval_seconds: number; mode: string; note: string;
}

export interface IntelligenceStatus {
  processes: number; enriched: number; complete_bidder_lists: number;
  jobs: Record<string, number>; database_bytes: number; database_limit_bytes?: number;
  runtime: { enabled?: boolean; running?: boolean; heartbeat?: string; last_error?: string | null };
  probabilities: { status: string; reason?: string };
}

export interface CommercialOverview {
  generated_at: string; scope: string;
  counts: { processes: number; suppliers: number; price_references: number };
  families: { family: string; processes: number; complete_bidder_lists: number }[];
  recent_processes: { process_id: string; record_id: string | null; nomenclature: string; entity: string;
    description: string; year: number | null; published_at: string | null; observed_at: string | null;
    suppliers_ranked: number; suppliers_to_review?: number; price_references: number | null; enrichment_status: string; analysis_ready: boolean }[];
  suppliers: { id: string; name: string; ruc: string | null; consortium: boolean;
    bid_processes: number; award_processes: number; contract_processes: number }[];
  price_references: { process_id: string; record_id: string | null; nomenclature: string;
    item_key: string; description: string; price: Price }[];
}
