import type { ApiContract } from './generated/api-contract';

export type Dataset = 'all' | 'recientes' | 'historico';
export interface Filters {
  dataset: Dataset; q: string; entity: string; year: string; object: string;
  medical: 'all' | 'match' | 'review'; category: string; date_from: string; date_to: string;
  sort: 'newest' | 'oldest'; page: number; page_size: number;
}
export type Procurement = ApiContract['record'];
export type AntecedentSummary = NonNullable<ApiContract['records']['antecedents']>[string];
export type Page = ApiContract['records'];
export type Summary = ApiContract['summary'];
export type Metadata = ApiContract['metadata'];
export type CollectorStatus = ApiContract['collector'];
export type IntelligenceStatus = ApiContract['intelligence_status'];
export type CommercialOverview = ApiContract['commercial'];
