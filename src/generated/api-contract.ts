// Generated from contracts/public-api.schema.json; run npm run contracts:generate.

export type DocumentId = string;
export type Kind = "pdf" | "docx";
export type Name = string;
export type Page = number;
export type Quote = string;
export type Text = string;
export type Claims = Citation[];
export type Message = string | null;
export type RequiresReview = boolean;
export type ErrorCode = string | null;
export type Id = string;
export type Status = "pending" | "running" | "complete" | "failed";
export type ChatOnline = boolean;
export type CreatedAt = string | null;
export type Id1 = string;
export type Kind1 = "pdf" | "docx";
export type Name1 = string;
export type OriginalAvailable = boolean;
export type PageCount = number;
export type SummaryError = string | null;
export type Unreadable = number[];
export type Documents = BasesDocument[];
export type Attempts = number | null;
export type NextAttemptAt = string | null;
export type Status1 = string;
export type UpdatedAt = string | null;
export type WorkerOnline = boolean;
export type Status2 = "available" | "pending" | "not_configured";
export type IntervalSeconds = number;
export type Mode = string;
export type Note = string;
export type DesdeRevisado = string | null;
export type HastaRevisado = string | null;
export type Desde = string;
export type Hasta = string;
export type UltimaExitosa = string | null;
export type UltimoError = string | null;
export type Enabled = boolean | null;
export type Heartbeat = string | null;
export type LastCycleOk = boolean | null;
export type LastCycleSeconds = number | null;
export type LastError = string | null;
export type LastFinished = string | null;
export type NextRun = string | null;
export type Running = boolean | null;
export type Code = string;
export type Message1 = string;
export type Seconds = number;
export type Until = string;
export type WorkerOnline1 = boolean;
export type PriceReferences = number;
export type Processes = number;
export type Suppliers = number;
export type CompleteBidderLists = number;
export type Family = string;
export type Processes1 = number;
export type Families = FamilyCounts[];
export type GeneratedAt = string;
export type Description = string;
export type ItemKey = string;
export type Nomenclature = string;
export type Currency = string;
export type Kind2 = string;
export type MaxUnitPrice = string;
export type MeanReferenceTotal = string | null;
export type MeanUnitPrice = string | null;
export type MedianUnitPrice = string;
export type MinUnitPrice = string;
export type ProcessCount = number;
export type ReferenceTotal = string;
export type Status3 = string;
export type Unit = string;
export type ProcessId = string;
export type RecordId = string | null;
export type PriceReferences1 = PriceReference[];
export type AnalysisReady = boolean;
export type Description1 = string;
export type EnrichmentStatus = string | null;
export type Entity = string;
export type Nomenclature1 = string;
export type ObservedAt = string | null;
export type PriceReferences2 = number | null;
export type ProcessId1 = string;
export type PublishedAt = string | null;
export type RecordId1 = string | null;
export type SuppliersRanked = number;
export type SuppliersToReview = number;
export type Year = number | null;
export type RecentProcesses = RecentProcess[];
export type Scope = string;
export type AwardProcesses = number;
export type BidProcesses = number;
export type Consortium = boolean;
export type ContractProcesses = number;
export type Id2 = string;
export type Name2 = string;
export type Ruc = string | null;
export type Suppliers1 = ObservedSupplier[];
export type Note1 = string | null;
export type AsOf = string;
export type CandidatePolicy = string | null;
export type Basis = string;
export type Entity1 = string;
export type Nomenclature2 = string;
export type ProcessId2 = string;
export type RecordId2 = string | null;
export type SimilarityScore = number | null;
export type SourceUrl = string;
export type Comparables = Comparable[];
export type Description2 = string;
export type ItemKey1 = string;
export type Prices = Price[];
export type Status4 = string;
export type Items = AnalysisItem[];
export type ExpiresAt = string | null;
export type ModelVersion = string | null;
export type Reason = string | null;
export type Status5 = string;
export type RelatedProcesses = Comparable[];
export type Status6 = string;
export type Awards = number;
export type Contracts = number;
export type Basis1 = string;
export type ContractNumber = string | null;
export type Criteria = string[];
export type Cubso = string | null;
export type Description3 = string;
export type Entity2 = string;
export type EventAt = string;
export type ItemKey2 = string;
export type Kind3 = string;
export type Nomenclature3 = string;
export type ProcessId3 = string;
export type RecordId3 = string | null;
export type SimilarityScore1 = number | null;
export type SourceUrl1 = string;
export type TargetCubso = string | null;
export type TargetItemKey = string;
export type Warnings = string[];
export type Evidence = SupplierProof[];
export type EvidenceTotal = number | null;
export type IdentityQuality = string;
export type ParticipationProbability = number | null;
export type SameBuyer = number;
export type SubmittedBids = number;
export type Consortium1 = boolean;
export type Key = string;
export type Name3 = string;
export type Ruc1 = string | null;
export type SupplierRanking = SupplierEntry[];
export type SupplierStatus = string | null;
export type SuppliersToReview1 = SupplierEntry[];
export type AnalysisStale = boolean;
export type Amount = string | number | null;
export type Currency1 = string | null;
export type ItemKey3 = string | null;
export type Awards1 = Award[];
export type BiddersComplete = boolean;
export type Amount1 = string | number | null;
export type Currency2 = string | null;
export type ItemKey4 = string | null;
export type Quantity = string | number | null;
export type SubmittedAt = string | null;
export type Bids = Bid[];
export type BuyerRuc = string | null;
export type Amount2 = string | number | null;
export type Currency3 = string | null;
export type EndsAt = string | null;
export type Action = string;
export type Amount3 = string | number | null;
export type Currency4 = string | null;
export type Kind4 = string;
export type PublishedAt1 = string | null;
export type Events = ContractEvent[];
export type Number = string;
export type SignedAt = string | null;
export type Contracts1 = Contract[];
export type Budget = string | number | null;
export type Cubso1 = string | null;
export type Currency5 = string | null;
export type Description4 = string;
export type Family1 = string | null;
export type Key1 = string;
export type Quantity1 = string | number | null;
export type Compatibility = string[] | null;
export type Status7 = string | null;
export type DocumentName = string;
export type Excerpt = string;
export type ObservedAt1 = string;
export type TechnicalEvidence = TechnicalEvidence1[];
export type Unit1 = string | null;
export type Items1 = Item[];
export type Note2 = string;
export type ObservedAt2 = string | null;
export type Rows = number;
export type Status8 = string;
export type SubmissionDeadline = string | null;
export type EndsAt1 = string | null;
export type Stage = string;
export type StartsAt = string | null;
export type Timeline = TimelineEntry[];
export type EnrichmentStatus1 = string | null;
export type ErrorCode1 = string | null;
export type ContentHash = string;
export type ObservedAt3 = string;
export type ParserVersion = string;
export type Section1 = string;
export type SourceUrl2 = string;
export type Evidence1 = SourceEvidence[];
export type CompletedAt = string | null;
export type DossiersPending = number;
export type ProcessesFound = number;
export type Status9 = "pending" | "running" | "retry" | "reading" | "ready";
export type Id3 = string;
export type NextReviewAt = string | null;
export type ObservedAt4 = string | null;
export type CheckedAt = string;
export type Basis2 = string;
export type Description5 = string;
export type Entity3 = string;
export type MatchedTerms = string[];
export type Nomenclature4 = string;
export type ProcessId4 = string;
export type PublishedAt2 = string;
export type RecordId4 = string | null;
export type SimilarityScore2 = number | null;
export type SourceUrl3 = string;
export type RelatedProcesses1 = PublicationReference[];
export type ScannedProcesses = number;
export type Status10 = "related" | "no_matches";
export type RecordId5 = string | null;
export type Status11 = "available" | "pending" | "not_enriched";
export type CompleteBidderLists1 = number;
export type DatabaseBytes = number;
export type DatabaseLimitBytes = number | null;
export type DatabaseSizeObservedAt = string | null;
export type Enriched = number;
export type Processes2 = number;
export type Entity4 = string;
export type FirstPublication = string;
export type LastPublication = string;
export type ObservedGapDays = number | null;
export type Processes3 = number;
export type RecordId6 = string | null;
export type Buyers = MarketBuyer[];
export type CandidateLimit = number;
export type CandidatesExamined = number;
export type Buyers1 = number;
export type CompleteBidderLists2 = number;
export type Items2 = number;
export type Processes4 = number;
export type SpecifiedItems = number;
export type ObservedMonths = number;
export type Reason1 = string;
export type RequiredMonths = number;
export type Status12 = "insufficient_coverage";
export type VerifiedCompleteMonths = number;
export type Family2 = "resina_fotocurado" | "equipo_infusion" | "jeringa_hipodermica" | "jeringa_perfusora";
export type GeneratedAt1 = string;
export type Coverage = "observed_partial" | "no_rows_not_proven_empty";
export type Month = string;
export type Processes5 = number;
export type Inventory = MarketMonth[];
export type Months = number;
export type Notes = string[];
export type Amount4 = string | null;
export type Currency6 = string;
export type Dataset = "recientes" | "historico";
export type Description6 = string;
export type Entity5 = string;
export type Evidence2 = string[];
export type FirstSeen = string | null;
export type Id4 = string;
export type MedicalMask = number;
export type Nomenclature5 = string;
export type Object = string;
export type PublishedAt3 = string | null;
export type ReviewMask = number;
export type SourceId = string | null;
export type SourceUrl4 = string;
export type Version = string;
export type Year1 = number | null;
export type Opportunities = ProcurementRecord[];
export type CompleteProcesses = number;
export type MinimumProcesses = number;
export type Reason2 = string;
export type Status13 = "requires_evaluation" | "insufficient_data";
export type PeriodEnd = string;
export type PeriodStart = string;
export type AnalysisStale1 = boolean;
export type CalculatedAt = string | null;
export type Description7 = string;
export type EvidenceCutoff = string | null;
export type ItemKey5 = string;
export type Nomenclature6 = string;
export type ProcessId5 = string;
export type RecordId7 = string | null;
export type PriceReferences3 = MarketPriceReference[];
export type Suppliers2 = ObservedSupplier[];
export type Complete = boolean | null;
export type Cutoff = string | null;
export type Imported = number | null;
export type Note3 = string | null;
export type Source = string | null;
export type SourceTotal = number | null;
export type Grupo = string;
export type Id5 = string;
export type Nombre = string;
export type Revision = boolean;
export type Categorias = Category[];
export type Nota = string;
export type Version1 = string;
export type Notes1 = string[];
export type Objects1 = string[];
export type Years = number[];
export type Kind5 = ("pdf" | "docx") | null;
export type Name4 = string | null;
export type Position = number | null;
export type Text1 = string;
export type Id6 = string;
export type Status14 = "pending";
export type DocumentId1 = string;
/**
 * @maxItems 3
 */
export type History = string[];
export type Question = string;
export type RequestId = string | null;
export type ObservedAt5 = string | null;
export type PriceReferences4 = number;
export type RelatedProcesses2 = number;
export type State =
  | "unlinked"
  | "pending"
  | "reading"
  | "retry"
  | "analyzing"
  | "outside_scope"
  | "available"
  | "review"
  | "researching"
  | "related"
  | "insufficient"
  | "preliminary";
export type Suppliers3 = number;
export type SuppliersToReview2 = number;
export type TextualReferences = number | null;
export type Updating = boolean;
export type Items3 = ProcurementRecord[];
export type Page1 = number;
export type PageSize = number;
export type Total = number;
export type Unit2 = string;
export type Amount5 = string | number | null;
export type Currency7 = string;
export type Informed = number;
export type Amounts = CurrencyAmount[];
export type Dataset1 = "all" | "recientes" | "historico";
export type Entities = number;
export type FirstPublication1 = string | null;
export type LastPublication1 = string | null;
export type Medical = number;
export type Review = number;
export type Label = string | null;
export type Total1 = number;
export type Series = SeriesPoint[];
export type Entity6 = string;
export type Total2 = number;
export type TopEntities = EntityCount[];
export type Total3 = number;
export type Unit3 = string;

export interface ApiContract {
  answer: QuestionResult;
  bases: BasesOverview;
  collector: CollectorStatus;
  commercial: CommercialOverview;
  intelligence: IntelligenceResponse;
  intelligence_status: IntelligenceStatus;
  market: MarketReport;
  metadata: Metadata;
  page: BasesPage;
  question: QuestionAccepted;
  question_request: QuestionRequest;
  record: ProcurementRecord;
  records: RecordPage;
  summary: Summary;
}
export interface QuestionResult {
  answer?: Answer | null;
  error_code?: ErrorCode;
  id: Id;
  status: Status;
  [k: string]: unknown;
}
export interface Answer {
  claims: Claims;
  message?: Message;
  requires_review: RequiresReview;
  [k: string]: unknown;
}
export interface Citation {
  document_id: DocumentId;
  kind: Kind;
  name: Name;
  page: Page;
  quote: Quote;
  text: Text;
  [k: string]: unknown;
}
export interface BasesOverview {
  chat_online: ChatOnline;
  documents: Documents;
  processing?: BasesProcessing | null;
  status: Status2;
  [k: string]: unknown;
}
export interface BasesDocument {
  created_at?: CreatedAt;
  id: Id1;
  kind: Kind1;
  name: Name1;
  original_available: OriginalAvailable;
  page_count: PageCount;
  summary: Answer | null;
  summary_error: SummaryError;
  unreadable: Unreadable;
  [k: string]: unknown;
}
export interface BasesProcessing {
  attempts?: Attempts;
  next_attempt_at?: NextAttemptAt;
  status: Status1;
  updated_at?: UpdatedAt;
  worker_online: WorkerOnline;
  [k: string]: unknown;
}
export interface CollectorStatus {
  interval_seconds: IntervalSeconds;
  mode: Mode;
  note: Note;
  objects: Objects;
  runtime: WorkerRuntime;
  source_access?: SourceAccess | null;
  worker_online: WorkerOnline1;
  [k: string]: unknown;
}
export interface Objects {
  [k: string]: ObjectState;
}
export interface ObjectState {
  desde_revisado?: DesdeRevisado;
  hasta_revisado?: HastaRevisado;
  periodo_sin_recuperar?: CoverageGap | null;
  ultima_exitosa?: UltimaExitosa;
  ultimo_error?: UltimoError;
  [k: string]: unknown;
}
export interface CoverageGap {
  desde: Desde;
  hasta: Hasta;
  [k: string]: unknown;
}
export interface WorkerRuntime {
  enabled?: Enabled;
  heartbeat?: Heartbeat;
  last_cycle_ok?: LastCycleOk;
  last_cycle_seconds?: LastCycleSeconds;
  last_error?: LastError;
  last_finished?: LastFinished;
  next_run?: NextRun;
  running?: Running;
  [k: string]: unknown;
}
export interface SourceAccess {
  code: Code;
  message: Message1;
  seconds: Seconds;
  until: Until;
  [k: string]: unknown;
}
export interface CommercialOverview {
  counts: CommercialCounts;
  families: Families;
  generated_at: GeneratedAt;
  price_references: PriceReferences1;
  recent_processes: RecentProcesses;
  scope: Scope;
  suppliers: Suppliers1;
  [k: string]: unknown;
}
export interface CommercialCounts {
  price_references: PriceReferences;
  processes: Processes;
  suppliers: Suppliers;
  [k: string]: unknown;
}
export interface FamilyCounts {
  complete_bidder_lists: CompleteBidderLists;
  family: Family;
  processes: Processes1;
  [k: string]: unknown;
}
export interface PriceReference {
  description: Description;
  item_key: ItemKey;
  nomenclature: Nomenclature;
  price: Price;
  process_id: ProcessId;
  record_id: RecordId;
  [k: string]: unknown;
}
export interface Price {
  currency: Currency;
  kind: Kind2;
  max_unit_price: MaxUnitPrice;
  mean_reference_total?: MeanReferenceTotal;
  mean_unit_price?: MeanUnitPrice;
  median_unit_price: MedianUnitPrice;
  min_unit_price: MinUnitPrice;
  process_count: ProcessCount;
  reference_total: ReferenceTotal;
  status: Status3;
  unit: Unit;
  [k: string]: unknown;
}
export interface RecentProcess {
  analysis_ready: AnalysisReady;
  description: Description1;
  enrichment_status: EnrichmentStatus;
  entity: Entity;
  nomenclature: Nomenclature1;
  observed_at: ObservedAt;
  price_references: PriceReferences2;
  process_id: ProcessId1;
  published_at: PublishedAt;
  record_id: RecordId1;
  suppliers_ranked: SuppliersRanked;
  suppliers_to_review?: SuppliersToReview;
  year: Year;
  [k: string]: unknown;
}
export interface ObservedSupplier {
  award_processes: AwardProcesses;
  bid_processes: BidProcesses;
  consortium: Consortium;
  contract_processes: ContractProcesses;
  id: Id2;
  name: Name2;
  ruc: Ruc;
  [k: string]: unknown;
}
export interface IntelligenceResponse {
  note?: Note1;
  process: IntelligenceProcess | null;
  record_id?: RecordId5;
  status: Status11;
  [k: string]: unknown;
}
export interface IntelligenceProcess {
  analysis: Analysis | null;
  analysis_stale: AnalysisStale;
  dossier: Dossier | null;
  enrichment_status: EnrichmentStatus1;
  error_code: ErrorCode1;
  evidence: Evidence1;
  history_search?: HistorySearch | null;
  id: Id3;
  next_review_at: NextReviewAt;
  observed_at: ObservedAt4;
  publication_history?: PublicationHistory | null;
  [k: string]: unknown;
}
export interface Analysis {
  as_of: AsOf;
  candidate_policy?: CandidatePolicy;
  items: Items;
  probabilities?: Probabilities | null;
  related_processes: RelatedProcesses;
  status: Status6;
  supplier_ranking: SupplierRanking;
  supplier_status?: SupplierStatus;
  suppliers_to_review?: SuppliersToReview1;
  [k: string]: unknown;
}
export interface AnalysisItem {
  comparables: Comparables;
  description: Description2;
  item_key: ItemKey1;
  prices: Prices;
  status: Status4;
  [k: string]: unknown;
}
export interface Comparable {
  basis: Basis;
  entity: Entity1;
  nomenclature: Nomenclature2;
  process_id: ProcessId2;
  record_id: RecordId2;
  similarity_score?: SimilarityScore;
  source_url: SourceUrl;
  [k: string]: unknown;
}
export interface Probabilities {
  expires_at?: ExpiresAt;
  model_version?: ModelVersion;
  reason?: Reason;
  status: Status5;
  [k: string]: unknown;
}
export interface SupplierEntry {
  awards: Awards;
  contracts: Contracts;
  evidence?: Evidence;
  evidence_total?: EvidenceTotal;
  identity_quality: IdentityQuality;
  participation_probability?: ParticipationProbability;
  same_buyer: SameBuyer;
  submitted_bids: SubmittedBids;
  supplier: Party;
  [k: string]: unknown;
}
export interface SupplierProof {
  basis: Basis1;
  contract_number: ContractNumber;
  criteria: Criteria;
  cubso: Cubso;
  description: Description3;
  entity: Entity2;
  event_at: EventAt;
  item_key: ItemKey2;
  kind: Kind3;
  nomenclature: Nomenclature3;
  process_id: ProcessId3;
  record_id: RecordId3;
  similarity_score?: SimilarityScore1;
  source_url: SourceUrl1;
  target_cubso?: TargetCubso;
  target_item_key: TargetItemKey;
  warnings: Warnings;
  [k: string]: unknown;
}
export interface Party {
  consortium: Consortium1;
  key: Key;
  name: Name3;
  ruc: Ruc1;
  [k: string]: unknown;
}
export interface Dossier {
  awards: Awards1;
  bidders_complete: BiddersComplete;
  bids: Bids;
  buyer_ruc: BuyerRuc;
  contracts: Contracts1;
  items: Items1;
  sections: Sections;
  submission_deadline: SubmissionDeadline;
  timeline: Timeline;
  [k: string]: unknown;
}
export interface Award {
  amount: Amount;
  currency: Currency1;
  item_key: ItemKey3;
  supplier: Party;
  [k: string]: unknown;
}
export interface Bid {
  amount: Amount1;
  currency: Currency2;
  item_key: ItemKey4;
  quantity: Quantity;
  submitted_at: SubmittedAt;
  supplier: Party;
  [k: string]: unknown;
}
export interface Contract {
  amount: Amount2;
  currency: Currency3;
  ends_at: EndsAt;
  events: Events;
  number: Number;
  signed_at: SignedAt;
  supplier: Party;
  [k: string]: unknown;
}
export interface ContractEvent {
  action: Action;
  amount: Amount3;
  currency: Currency4;
  kind: Kind4;
  published_at: PublishedAt1;
  [k: string]: unknown;
}
export interface Item {
  budget: Budget;
  cubso?: Cubso1;
  currency: Currency5;
  description: Description4;
  family?: Family1;
  key: Key1;
  quantity: Quantity1;
  specification?: Specification;
  status: Status7;
  technical_evidence?: TechnicalEvidence;
  unit: Unit1;
  [k: string]: unknown;
}
export interface Specification {
  compatibility?: Compatibility;
  [k: string]: unknown;
}
export interface TechnicalEvidence1 {
  document_name: DocumentName;
  excerpt: Excerpt;
  observed_at: ObservedAt1;
  [k: string]: unknown;
}
export interface Sections {
  [k: string]: Section;
}
export interface Section {
  note: Note2;
  observed_at: ObservedAt2;
  rows: Rows;
  status: Status8;
  [k: string]: unknown;
}
export interface TimelineEntry {
  ends_at: EndsAt1;
  stage: Stage;
  starts_at: StartsAt;
  [k: string]: unknown;
}
export interface SourceEvidence {
  content_hash: ContentHash;
  observed_at: ObservedAt3;
  parser_version: ParserVersion;
  section: Section1;
  source_url: SourceUrl2;
  [k: string]: unknown;
}
export interface HistorySearch {
  completed_at: CompletedAt;
  dossiers_pending: DossiersPending;
  processes_found: ProcessesFound;
  status: Status9;
  [k: string]: unknown;
}
export interface PublicationHistory {
  checked_at: CheckedAt;
  related_processes: RelatedProcesses1;
  scanned_processes: ScannedProcesses;
  status: Status10;
  [k: string]: unknown;
}
export interface PublicationReference {
  basis: Basis2;
  description: Description5;
  entity: Entity3;
  matched_terms: MatchedTerms;
  nomenclature: Nomenclature4;
  process_id: ProcessId4;
  published_at: PublishedAt2;
  record_id: RecordId4;
  similarity_score?: SimilarityScore2;
  source_url: SourceUrl3;
  [k: string]: unknown;
}
export interface IntelligenceStatus {
  complete_bidder_lists: CompleteBidderLists1;
  database_bytes: DatabaseBytes;
  database_limit_bytes?: DatabaseLimitBytes;
  database_size_observed_at?: DatabaseSizeObservedAt;
  enriched: Enriched;
  jobs: Jobs;
  probabilities: Probabilities;
  processes: Processes2;
  runtime: WorkerRuntime;
  [k: string]: unknown;
}
export interface Jobs {
  [k: string]: number;
}
export interface MarketReport {
  buyers: Buyers;
  candidate_limit: CandidateLimit;
  candidates_examined: CandidatesExamined;
  counts: MarketCounts;
  demand: DemandReadiness;
  family: Family2;
  generated_at: GeneratedAt1;
  inventory: Inventory;
  months: Months;
  notes: Notes;
  opportunities: Opportunities;
  participation: ParticipationReadiness;
  period_end: PeriodEnd;
  period_start: PeriodStart;
  price_references: PriceReferences3;
  suppliers: Suppliers2;
  [k: string]: unknown;
}
export interface MarketBuyer {
  entity: Entity4;
  first_publication: FirstPublication;
  last_publication: LastPublication;
  observed_gap_days: ObservedGapDays;
  processes: Processes3;
  record_id: RecordId6;
  [k: string]: unknown;
}
export interface MarketCounts {
  buyers: Buyers1;
  complete_bidder_lists: CompleteBidderLists2;
  items: Items2;
  processes: Processes4;
  specified_items: SpecifiedItems;
  [k: string]: unknown;
}
export interface DemandReadiness {
  observed_months: ObservedMonths;
  reason: Reason1;
  required_months: RequiredMonths;
  status: Status12;
  verified_complete_months: VerifiedCompleteMonths;
  [k: string]: unknown;
}
export interface MarketMonth {
  coverage: Coverage;
  month: Month;
  processes: Processes5;
  [k: string]: unknown;
}
export interface ProcurementRecord {
  amount: Amount4;
  currency: Currency6;
  dataset: Dataset;
  description: Description6;
  entity: Entity5;
  evidence: Evidence2;
  first_seen: FirstSeen;
  id: Id4;
  medical_mask: MedicalMask;
  nomenclature: Nomenclature5;
  object: Object;
  published_at: PublishedAt3;
  review_mask: ReviewMask;
  source_id: SourceId;
  source_url: SourceUrl4;
  version: Version;
  year: Year1;
  [k: string]: unknown;
}
export interface ParticipationReadiness {
  complete_processes: CompleteProcesses;
  minimum_processes: MinimumProcesses;
  reason: Reason2;
  status: Status13;
  [k: string]: unknown;
}
export interface MarketPriceReference {
  analysis_stale: AnalysisStale1;
  calculated_at: CalculatedAt;
  description: Description7;
  evidence_cutoff: EvidenceCutoff;
  item_key: ItemKey5;
  nomenclature: Nomenclature6;
  price: Price;
  process_id: ProcessId5;
  record_id: RecordId7;
  [k: string]: unknown;
}
export interface Metadata {
  coverage: Coverage1;
  dictionary: Dictionary;
  notes: Notes1;
  objects: Objects1;
  years: Years;
  [k: string]: unknown;
}
export interface Coverage1 {
  [k: string]: Coverage2;
}
export interface Coverage2 {
  complete?: Complete;
  cutoff?: Cutoff;
  imported?: Imported;
  note?: Note3;
  source?: Source;
  source_total?: SourceTotal;
  [k: string]: unknown;
}
export interface Dictionary {
  categorias: Categorias;
  nota: Nota;
  version: Version1;
  [k: string]: unknown;
}
export interface Category {
  grupo: Grupo;
  id: Id5;
  nombre: Nombre;
  revision: Revision;
  [k: string]: unknown;
}
export interface BasesPage {
  kind?: Kind5;
  name?: Name4;
  position?: Position;
  text: Text1;
  [k: string]: unknown;
}
export interface QuestionAccepted {
  id: Id6;
  status: Status14;
  [k: string]: unknown;
}
export interface QuestionRequest {
  document_id: DocumentId1;
  history?: History;
  question: Question;
  request_id?: RequestId;
}
export interface RecordPage {
  antecedents?: Antecedents;
  items: Items3;
  page: Page1;
  page_size: PageSize;
  total: Total;
  unit: Unit2;
  [k: string]: unknown;
}
export interface Antecedents {
  [k: string]: AntecedentSummary;
}
export interface AntecedentSummary {
  observed_at: ObservedAt5;
  price_references: PriceReferences4;
  related_processes: RelatedProcesses2;
  state: State;
  suppliers: Suppliers3;
  suppliers_to_review: SuppliersToReview2;
  textual_references?: TextualReferences;
  updating: Updating;
  [k: string]: unknown;
}
export interface Summary {
  amounts: Amounts;
  dataset: Dataset1;
  entities: Entities;
  first_publication: FirstPublication1;
  last_publication: LastPublication1;
  medical: Medical;
  review: Review;
  series: Series;
  top_entities: TopEntities;
  total: Total3;
  unit: Unit3;
  [k: string]: unknown;
}
export interface CurrencyAmount {
  amount: Amount5;
  currency: Currency7;
  informed: Informed;
  [k: string]: unknown;
}
export interface SeriesPoint {
  label: Label;
  total: Total1;
  [k: string]: unknown;
}
export interface EntityCount {
  entity: Entity6;
  total: Total2;
  [k: string]: unknown;
}
