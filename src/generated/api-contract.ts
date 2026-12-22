// Generated from contracts/public-api.schema.json; run npm run contracts:generate.

export type DocumentId = string;
export type Kind = "pdf" | "docx" | "text";
export type Name = string;
export type Page = number;
export type Quote = string;
export type Label = string;
export type Value = string;
export type Text = string;
export type Claims = Citation[];
export type Message = string | null;
export type Label1 = string;
export type ObservedAt = string | null;
export type Quote1 = string;
export type Url = string;
/**
 * @maxItems 9
 */
export type References = ProcedureReference[];
export type RequiresReview = boolean;
export type ErrorCode = string | null;
export type Id = string;
export type Status = "pending" | "running" | "complete" | "failed";
export type Extension = string;
export type Id1 = string;
export type Name1 = string;
export type PublishedText = string | null;
export type ReadingIds = string[];
export type ReadingStatus = "read" | "partial" | "pending" | "unreadable";
export type SourceSection = string;
export type Stage = string | null;
export type Files = SourceAttachment[];
export type InventoryComplete = boolean;
export type ObservedAt1 = string | null;
export type RecordId = string;
export type Status1 = "available" | "pending";
export type VersionId = string | null;
export type ChatOnline = boolean;
export type CurrentVersionId = string | null;
export type CreatedAt = string | null;
export type Id2 = string;
export type Kind1 = "pdf" | "docx" | "text";
export type Name2 = string;
export type OriginalAvailable = boolean;
export type PageCount = number;
export type SummaryError = string | null;
export type Unreadable = number[];
export type Documents = BasesDocument[];
export type Attempts = number | null;
export type NextAttemptAt = string | null;
export type Status2 = string;
export type UpdatedAt = string | null;
export type WorkerOnline = boolean;
export type SelectedVersionId = string | null;
export type Status3 = "available" | "pending" | "not_configured";
export type Documents1 = number;
export type FindingsLimited = boolean;
export type Limited = boolean;
export type OtherDocuments = number;
export type PagesExpected = number;
export type PagesRead = number;
export type UnreadablePages = number;
export type DayType = "business" | "calendar" | "mixed" | "unspecified";
export type Label2 = string;
export type StartEvent = string | null;
/**
 * @maxItems 12
 */
export type Deadlines = OfferDeadline[];
export type DocumentId1 = string | null;
export type Code = string;
/**
 * @minItems 1
 * @maxItems 3
 */
export type Evidence = Citation[];
export type Id3 = string;
export type Label3 = string;
export type MaximumPoints = number | null;
export type PointsConflict = boolean;
/**
 * @maxItems 18
 */
export type Factors = OfferFactor[];
/**
 * @maxItems 2
 */
export type Evidence1 = Citation[];
export type Group = "scope" | "qualification" | "delivery";
export type Id4 = string;
export type Label4 = string;
export type Status4 = "observed" | "review" | "not_found";
/**
 * @maxItems 20
 */
export type Fields = BriefField[];
export type Fingerprint = string;
export type GeneratedAt = string;
export type RecordId1 = string;
/**
 * @maxItems 2
 */
export type Evidence2 = Citation[];
export type Note = string;
export type Title = string;
export type Url1 = string;
/**
 * @maxItems 6
 */
export type References1 = RegulationReference[];
export type Regime = "32069" | "30225" | "mixed" | "unknown";
export type ReviewedOn = string;
export type Annex = string | null;
/**
 * @minItems 1
 * @maxItems 2
 */
export type Evidence3 = Citation[];
export type Id5 = string;
export type Label5 = string;
export type Required = boolean | null;
export type Stage1 = "offer" | "qualification" | "contract" | "delivery" | "optional";
/**
 * @maxItems 64
 */
export type Requirements = OfferRequirement[];
export type ScheduleObservedAt = string | null;
export type Other = number;
export type PricePoints = number;
export type Total = number;
export type SourceIssues = SourceIssue[] | null;
/**
 * @minItems 1
 * @maxItems 3
 */
export type Evidence4 = Citation[];
/**
 * @maxItems 3
 */
export type FieldIds = ("budget" | "experience_amount" | "bidder_experience")[];
export type Id6 = string;
export type Kind2 = "amount_words_disagree";
export type NumericText = string;
export type WrittenText = string;
export type SourceVersionId = string | null;
export type Status5 = "available" | "pending";
export type SubmissionDeadline = string | null;
export type Version = string;
export type Warnings = string[];
export type IntervalSeconds = number;
export type Mode = string;
export type Note1 = string;
export type CodigoError = string | null;
export type DesdeRevisado = string | null;
export type HastaRevisado = string | null;
export type Desde = string;
export type Hasta = string;
export type UltimaExitosa = string | null;
export type UltimoError = string | null;
export type UltimoIntento = string | null;
export type Enabled = boolean | null;
export type Heartbeat = string | null;
export type LastCycleOk = boolean | null;
export type LastCycleSeconds = number | null;
export type LastError = string | null;
export type LastFinished = string | null;
export type NextRun = string | null;
export type Running = boolean | null;
export type Code1 = string;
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
export type GeneratedAt1 = string;
export type Description = string;
export type ItemKey = string;
export type Nomenclature = string;
export type Currency = string;
export type Kind3 = string;
export type MaxUnitPrice = string;
export type MeanReferenceTotal = string | null;
export type MeanUnitPrice = string | null;
export type MedianUnitPrice = string;
export type MinUnitPrice = string;
export type ProcessCount = number;
export type ReferenceTotal = string;
export type Status6 = string;
export type Unit = string;
export type ProcessId = string;
export type RecordId2 = string | null;
export type PriceReferences1 = PriceReference[];
export type AnalysisReady = boolean;
export type Description1 = string;
export type EnrichmentStatus = string | null;
export type Entity = string;
export type Nomenclature1 = string;
export type ObservedAt2 = string | null;
export type PriceReferences2 = number | null;
export type ProcessId1 = string;
export type PublishedAt = string | null;
export type RecordId3 = string | null;
export type SuppliersRanked = number;
export type SuppliersToReview = number;
export type Year = number | null;
export type RecentProcesses = RecentProcess[];
export type Scope = string;
export type AwardProcesses = number;
export type BidProcesses = number;
export type Consortium = boolean;
export type ContractProcesses = number;
export type Id7 = string;
export type Name3 = string;
export type Ruc = string | null;
export type Suppliers1 = ObservedSupplier[];
export type DocumentId2 = string;
export type Id8 = string;
export type RecordId4 = string;
export type CreatedAt1 = string;
export type ErrorCode1 = string | null;
export type Id9 = string;
export type Question = string;
export type Status7 = "pending" | "running" | "complete" | "failed";
/**
 * @maxItems 40
 */
export type Turns = ConversationTurn[];
export type VersionId1 = string | null;
export type Note2 = string | null;
export type AsOf = string;
export type CandidatePolicy = string | null;
export type Basis = string;
export type Entity1 = string;
export type Nomenclature2 = string;
export type ProcessId2 = string;
export type RecordId5 = string | null;
export type SimilarityScore = number | null;
export type SourceUrl = string;
export type Comparables = Comparable[];
export type Description2 = string;
export type ItemKey1 = string;
export type Prices = Price[];
export type Status8 = string;
export type Items = AnalysisItem[];
export type ExpiresAt = string | null;
export type ModelVersion = string | null;
export type Reason = string | null;
export type Status9 = string;
export type RelatedProcesses = Comparable[];
export type Status10 = string;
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
export type Kind4 = string;
export type Nomenclature3 = string;
export type ProcessId3 = string;
export type RecordId6 = string | null;
export type SimilarityScore1 = number | null;
export type SourceUrl1 = string;
export type TargetCubso = string | null;
export type TargetItemKey = string;
export type Warnings1 = string[];
export type Evidence5 = SupplierProof[];
export type EvidenceTotal = number | null;
export type IdentityQuality = string;
export type ParticipationProbability = number | null;
export type SameBuyer = number;
export type SubmittedBids = number;
export type Consortium1 = boolean;
export type Key = string;
export type Name4 = string;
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
export type Kind5 = string;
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
export type Status11 = string | null;
export type DocumentName = string;
export type Excerpt = string;
export type ObservedAt3 = string;
export type TechnicalEvidence = TechnicalEvidence1[];
export type Unit1 = string | null;
export type Items1 = Item[];
export type CheckedAt = string | null;
export type Complete = boolean;
export type Label6 = string;
export type Value1 = string;
/**
 * @maxItems 8
 */
export type Cells = ProcedureCell[];
export type Id10 = string;
export type Title1 = string;
/**
 * @maxItems 40
 */
export type Entries = ProcedureEntry[];
export type Kind6 = string;
export type Label7 = string;
export type Note3 = string;
export type ObservedAt4 = string | null;
export type SourceUrl2 = string;
export type Status12 = "available" | "empty" | "partial" | "not_visible" | "not_applicable" | "error" | "pending";
export type ProcedureResources = ProcedureResource[];
export type Note4 = string;
export type ObservedAt5 = string | null;
export type Rows = number;
export type Status13 = string;
export type SubmissionDeadline1 = string | null;
export type EndsAt1 = string | null;
export type Stage2 = string;
export type StartsAt = string | null;
export type Timeline = TimelineEntry[];
export type EnrichmentStatus1 = string | null;
export type ErrorCode2 = string | null;
export type ContentHash = string;
export type ObservedAt6 = string;
export type ParserVersion = string;
export type Section1 = string;
export type SourceUrl3 = string;
export type Evidence6 = SourceEvidence[];
export type CompletedAt = string | null;
export type DossiersPending = number;
export type ProcessesFound = number;
export type Status14 = "pending" | "running" | "retry" | "reading" | "ready";
export type Id11 = string;
export type NextReviewAt = string | null;
export type ObservedAt7 = string | null;
export type CheckedAt1 = string;
export type Basis2 = string;
export type Description5 = string;
export type Entity3 = string;
export type MatchedTerms = string[];
export type Nomenclature4 = string;
export type ProcessId4 = string;
export type PublishedAt2 = string;
export type RecordId7 = string | null;
export type SimilarityScore2 = number | null;
export type SourceUrl4 = string;
export type RelatedProcesses1 = PublicationReference[];
export type ScannedProcesses = number;
export type Status15 = "related" | "no_matches";
export type RecordId8 = string | null;
export type Status16 = "available" | "pending" | "not_enriched";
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
export type RecordId9 = string | null;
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
export type Status17 = "insufficient_coverage";
export type VerifiedCompleteMonths = number;
export type Family2 = "resina_fotocurado" | "equipo_infusion" | "jeringa_hipodermica" | "jeringa_perfusora";
export type GeneratedAt2 = string;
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
export type Evidence7 = string[];
export type FirstSeen = string | null;
export type Id12 = string;
export type MedicalMask = number;
export type Nomenclature5 = string;
export type Object = string;
export type PublishedAt3 = string | null;
export type ReviewMask = number;
export type SourceId = string | null;
export type SourceUrl5 = string;
export type Version1 = string;
export type Year1 = number | null;
export type Opportunities = ProcurementRecord[];
export type CompleteProcesses = number;
export type MinimumProcesses = number;
export type Reason2 = string;
export type Status18 = "requires_evaluation" | "insufficient_data";
export type PeriodEnd = string;
export type PeriodStart = string;
export type AnalysisStale1 = boolean;
export type CalculatedAt = string | null;
export type Description7 = string;
export type EvidenceCutoff = string | null;
export type ItemKey5 = string;
export type Nomenclature6 = string;
export type ProcessId5 = string;
export type RecordId10 = string | null;
export type PriceReferences3 = MarketPriceReference[];
export type Suppliers2 = ObservedSupplier[];
export type Complete1 = boolean | null;
export type Cutoff = string | null;
export type Imported = number | null;
export type Note5 = string | null;
export type Source = string | null;
export type SourceTotal = number | null;
export type Grupo = string;
export type Id13 = string;
export type Nombre = string;
export type Revision = boolean;
export type Categorias = Category[];
export type Nota = string;
export type Version2 = string;
export type Notes1 = string[];
export type Objects1 = string[];
export type Years = number[];
export type Kind7 = ("pdf" | "docx" | "text") | null;
export type Limited1 = boolean;
/**
 * @minItems 4
 * @maxItems 4
 */
export type Bbox = unknown[];
/**
 * @minItems 4
 * @maxItems 4
 */
export type Bbox1 = unknown[];
export type Blank = boolean | null;
export type Column = number;
export type ColumnSpan = number;
export type Complete2 = boolean;
export type Method = "cell_ocr" | null;
export type Row = number;
export type RowSpan = number;
export type Text1 = string;
/**
 * @maxItems 240
 */
export type Cells1 = TableCell[];
export type Columns = number;
export type Id14 = string;
export type Partial = boolean;
export type Rows1 = number;
/**
 * @maxItems 4
 */
export type Tables = RecoveredTable[];
export type Version3 = "grid-layout-1";
export type Name5 = string | null;
export type Position = number | null;
export type Text2 = string;
export type Note6 = string;
export type ObservedAt8 = string | null;
export type RecordId11 = string;
export type Resources = ProcedureResource[];
export type Status19 = "available" | "pending";
export type Id15 = string;
export type Status20 = "pending";
export type ConversationId = string | null;
export type DocumentId3 = string;
/**
 * @maxItems 3
 */
export type History = string[];
export type Question1 = string;
export type RequestId = string | null;
export type VersionId2 = string | null;
export type HasMore = boolean;
export type Excerpt1 = string;
export type Position1 = number;
/**
 * @maxItems 10
 */
export type Matches = ReadingMatch[];
export type Amount5 = string | null;
export type Currency7 = string;
export type Dataset1 = "recientes" | "historico";
export type Description8 = string;
export type Entity6 = string;
export type Evidence8 = string[];
export type FirstSeen1 = string | null;
export type Id16 = string;
export type MedicalMask1 = number;
export type Nomenclature7 = string;
export type Object1 = string;
export type PublishedAt4 = string | null;
export type ReviewMask1 = number;
export type ScheduleObservedAt1 = string | null;
export type SourceId1 = string | null;
export type SourceUrl6 = string;
export type SubmissionDeadline2 = string | null;
export type Version4 = string;
export type Year2 = number | null;
export type Kind8 =
  "deadline_changed" | "deadline_unverified" | "schedule_changed" | "document_added" | "document_replaced";
export type ObservedAt9 = string;
export type ObservedAt10 = string | null;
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
export type SubmissionDeadline3 = string | null;
export type Suppliers3 = number;
export type SuppliersToReview2 = number;
export type TextualReferences = number | null;
export type Updating = boolean;
export type Items3 = ProcurementRecord[];
export type Page1 = number;
export type PageSize = number;
export type Total1 = number;
export type Unit2 = string;
export type AfterValue = string | null;
export type BeforeValue = string | null;
export type Id17 = string;
export type Kind9 = string;
export type ObservedAt11 = string;
export type SourceDocumentId = string | null;
export type Title2 = string;
export type VersionId3 = string | null;
/**
 * @maxItems 40
 */
export type Changes = SourceChange[];
export type Note7 = string;
export type RecordId12 = string;
export type Status21 = "available" | "pending";
export type Documents2 = number;
export type Id18 = string;
export type InventoryComplete1 = boolean;
export type IsCurrent = boolean;
export type Legacy = boolean;
export type ObservedAt12 = string;
export type ReadingComplete = boolean;
/**
 * @maxItems 30
 */
export type Versions = SourceVersion[];
export type CheckedAt2 = string | null;
export type CurrentVersionId1 = string | null;
export type ErrorCode3 = string | null;
export type LastAttemptAt = string | null;
export type LastSuccessAt = string | null;
export type NextCheckAt = string | null;
export type Status22 = string;
export type Amount6 = string | number | null;
export type Currency8 = string;
export type Informed = number;
export type Amounts = CurrencyAmount[];
export type Dataset2 = "all" | "recientes" | "historico";
export type Entities = number;
export type FirstPublication1 = string | null;
export type LastPublication1 = string | null;
export type Medical = number;
export type Review = number;
export type Label8 = string | null;
export type Total2 = number;
export type Series = SeriesPoint[];
export type Entity7 = string;
export type Total3 = number;
export type TopEntities = EntityCount[];
export type Total4 = number;
export type Unit3 = string;

export interface ApiContract {
  answer: QuestionResult;
  attachments: SourceAttachments;
  bases: BasesOverview;
  bid_brief: BidBrief;
  collector: CollectorStatus;
  commercial: CommercialOverview;
  conversation: Conversation;
  intelligence: IntelligenceResponse;
  intelligence_status: IntelligenceStatus;
  market: MarketReport;
  metadata: Metadata;
  page: BasesPage;
  procedure: ProcedureOverview;
  question: QuestionAccepted;
  question_request: QuestionRequest;
  reading_search: ReadingSearch;
  record: ProcurementDetail;
  records: RecordPage;
  revisions: SourceRevisions;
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
  references?: References;
  requires_review: RequiresReview;
  [k: string]: unknown;
}
export interface Citation {
  document_id: DocumentId;
  kind: Kind;
  name: Name;
  page: Page;
  quote: Quote;
  table_pair?: TechnicalTablePair | null;
  text: Text;
  [k: string]: unknown;
}
export interface TechnicalTablePair {
  label: Label;
  value: Value;
  [k: string]: unknown;
}
export interface ProcedureReference {
  label: Label1;
  observed_at?: ObservedAt;
  quote: Quote1;
  url: Url;
  [k: string]: unknown;
}
export interface SourceAttachments {
  files?: Files;
  inventory_complete?: InventoryComplete;
  observed_at?: ObservedAt1;
  record_id: RecordId;
  status: Status1;
  version_id?: VersionId;
  [k: string]: unknown;
}
export interface SourceAttachment {
  extension: Extension;
  id: Id1;
  name: Name1;
  published_text?: PublishedText;
  reading_ids: ReadingIds;
  reading_status: ReadingStatus;
  source_section: SourceSection;
  stage?: Stage;
  [k: string]: unknown;
}
export interface BasesOverview {
  chat_online: ChatOnline;
  current_version_id?: CurrentVersionId;
  documents: Documents;
  processing?: BasesProcessing | null;
  selected_version_id?: SelectedVersionId;
  status: Status3;
  [k: string]: unknown;
}
export interface BasesDocument {
  created_at?: CreatedAt;
  id: Id2;
  kind: Kind1;
  name: Name2;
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
  status: Status2;
  updated_at?: UpdatedAt;
  worker_online: WorkerOnline;
  [k: string]: unknown;
}
export interface BidBrief {
  coverage: BriefCoverage;
  deadlines: Deadlines;
  document_id: DocumentId1;
  factors: Factors;
  fields: Fields;
  fingerprint: Fingerprint;
  generated_at: GeneratedAt;
  record_id: RecordId1;
  regulation: BriefRegulation;
  requirements: Requirements;
  schedule_observed_at: ScheduleObservedAt;
  scoring: BriefScoring | null;
  source_issues?: SourceIssues;
  source_version_id?: SourceVersionId;
  status: Status5;
  submission_deadline: SubmissionDeadline;
  version: Version;
  warnings: Warnings;
  [k: string]: unknown;
}
export interface BriefCoverage {
  documents: Documents1;
  findings_limited: FindingsLimited;
  limited: Limited;
  other_documents?: OtherDocuments;
  pages_expected: PagesExpected;
  pages_read: PagesRead;
  unreadable_pages: UnreadablePages;
  [k: string]: unknown;
}
export interface OfferDeadline {
  day_type: DayType;
  evidence: Citation;
  label: Label2;
  start_event?: StartEvent;
  [k: string]: unknown;
}
export interface OfferFactor {
  code: Code;
  evidence: Evidence;
  id: Id3;
  label: Label3;
  maximum_points: MaximumPoints;
  points_conflict: PointsConflict;
  [k: string]: unknown;
}
export interface BriefField {
  evidence: Evidence1;
  group: Group;
  id: Id4;
  label: Label4;
  status: Status4;
  [k: string]: unknown;
}
export interface BriefRegulation {
  evidence: Evidence2;
  note: Note;
  references: References1;
  regime: Regime;
  reviewed_on: ReviewedOn;
  [k: string]: unknown;
}
export interface RegulationReference {
  title: Title;
  url: Url1;
  [k: string]: unknown;
}
export interface OfferRequirement {
  annex: Annex;
  evidence: Evidence3;
  form: Citation | null;
  id: Id5;
  label: Label5;
  required: Required;
  stage: Stage1;
  [k: string]: unknown;
}
export interface BriefScoring {
  evidence: Citation;
  other: Other;
  price: PricePoints;
  total: Total;
  [k: string]: unknown;
}
export interface SourceIssue {
  evidence: Evidence4;
  field_ids: FieldIds;
  id: Id6;
  kind: Kind2;
  numeric_text: NumericText;
  written_text: WrittenText;
  [k: string]: unknown;
}
export interface CollectorStatus {
  interval_seconds: IntervalSeconds;
  mode: Mode;
  note: Note1;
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
  codigo_error?: CodigoError;
  desde_revisado?: DesdeRevisado;
  hasta_revisado?: HastaRevisado;
  periodo_sin_recuperar?: CoverageGap | null;
  ultima_exitosa?: UltimaExitosa;
  ultimo_error?: UltimoError;
  ultimo_intento?: UltimoIntento;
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
  code: Code1;
  message: Message1;
  seconds: Seconds;
  until: Until;
  [k: string]: unknown;
}
export interface CommercialOverview {
  counts: CommercialCounts;
  families: Families;
  generated_at: GeneratedAt1;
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
  record_id: RecordId2;
  [k: string]: unknown;
}
export interface Price {
  currency: Currency;
  kind: Kind3;
  max_unit_price: MaxUnitPrice;
  mean_reference_total?: MeanReferenceTotal;
  mean_unit_price?: MeanUnitPrice;
  median_unit_price: MedianUnitPrice;
  min_unit_price: MinUnitPrice;
  process_count: ProcessCount;
  reference_total: ReferenceTotal;
  status: Status6;
  unit: Unit;
  [k: string]: unknown;
}
export interface RecentProcess {
  analysis_ready: AnalysisReady;
  description: Description1;
  enrichment_status: EnrichmentStatus;
  entity: Entity;
  nomenclature: Nomenclature1;
  observed_at: ObservedAt2;
  price_references: PriceReferences2;
  process_id: ProcessId1;
  published_at: PublishedAt;
  record_id: RecordId3;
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
  id: Id7;
  name: Name3;
  ruc: Ruc;
  [k: string]: unknown;
}
export interface Conversation {
  document_id: DocumentId2;
  id: Id8;
  record_id: RecordId4;
  turns: Turns;
  version_id?: VersionId1;
  [k: string]: unknown;
}
export interface ConversationTurn {
  answer?: Answer | null;
  created_at: CreatedAt1;
  error_code?: ErrorCode1;
  id: Id9;
  question: Question;
  status: Status7;
  [k: string]: unknown;
}
export interface IntelligenceResponse {
  note?: Note2;
  process: IntelligenceProcess | null;
  record_id?: RecordId8;
  status: Status16;
  [k: string]: unknown;
}
export interface IntelligenceProcess {
  analysis: Analysis | null;
  analysis_stale: AnalysisStale;
  dossier: Dossier | null;
  enrichment_status: EnrichmentStatus1;
  error_code: ErrorCode2;
  evidence: Evidence6;
  history_search?: HistorySearch | null;
  id: Id11;
  next_review_at: NextReviewAt;
  observed_at: ObservedAt7;
  publication_history?: PublicationHistory | null;
  [k: string]: unknown;
}
export interface Analysis {
  as_of: AsOf;
  candidate_policy?: CandidatePolicy;
  items: Items;
  probabilities?: Probabilities | null;
  related_processes: RelatedProcesses;
  status: Status10;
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
  status: Status8;
  [k: string]: unknown;
}
export interface Comparable {
  basis: Basis;
  entity: Entity1;
  nomenclature: Nomenclature2;
  process_id: ProcessId2;
  record_id: RecordId5;
  similarity_score?: SimilarityScore;
  source_url: SourceUrl;
  [k: string]: unknown;
}
export interface Probabilities {
  expires_at?: ExpiresAt;
  model_version?: ModelVersion;
  reason?: Reason;
  status: Status9;
  [k: string]: unknown;
}
export interface SupplierEntry {
  awards: Awards;
  contracts: Contracts;
  evidence?: Evidence5;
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
  kind: Kind4;
  nomenclature: Nomenclature3;
  process_id: ProcessId3;
  record_id: RecordId6;
  similarity_score?: SimilarityScore1;
  source_url: SourceUrl1;
  target_cubso?: TargetCubso;
  target_item_key: TargetItemKey;
  warnings: Warnings1;
  [k: string]: unknown;
}
export interface Party {
  consortium: Consortium1;
  key: Key;
  name: Name4;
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
  procedure_resources?: ProcedureResources;
  sections: Sections;
  submission_deadline: SubmissionDeadline1;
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
  kind: Kind5;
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
  status: Status11;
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
  observed_at: ObservedAt3;
  [k: string]: unknown;
}
export interface ProcedureResource {
  checked_at?: CheckedAt;
  complete?: Complete;
  entries?: Entries;
  kind: Kind6;
  label: Label7;
  note?: Note3;
  observed_at?: ObservedAt4;
  source_url?: SourceUrl2;
  status: Status12;
  [k: string]: unknown;
}
export interface ProcedureEntry {
  cells: Cells;
  id: Id10;
  title: Title1;
  [k: string]: unknown;
}
export interface ProcedureCell {
  label: Label6;
  value: Value1;
  [k: string]: unknown;
}
export interface Sections {
  [k: string]: Section;
}
export interface Section {
  note: Note4;
  observed_at: ObservedAt5;
  rows: Rows;
  status: Status13;
  [k: string]: unknown;
}
export interface TimelineEntry {
  ends_at: EndsAt1;
  stage: Stage2;
  starts_at: StartsAt;
  [k: string]: unknown;
}
export interface SourceEvidence {
  content_hash: ContentHash;
  observed_at: ObservedAt6;
  parser_version: ParserVersion;
  section: Section1;
  source_url: SourceUrl3;
  [k: string]: unknown;
}
export interface HistorySearch {
  completed_at: CompletedAt;
  dossiers_pending: DossiersPending;
  processes_found: ProcessesFound;
  status: Status14;
  [k: string]: unknown;
}
export interface PublicationHistory {
  checked_at: CheckedAt1;
  related_processes: RelatedProcesses1;
  scanned_processes: ScannedProcesses;
  status: Status15;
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
  record_id: RecordId7;
  similarity_score?: SimilarityScore2;
  source_url: SourceUrl4;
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
  generated_at: GeneratedAt2;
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
  record_id: RecordId9;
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
  status: Status17;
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
  evidence: Evidence7;
  first_seen: FirstSeen;
  id: Id12;
  medical_mask: MedicalMask;
  nomenclature: Nomenclature5;
  object: Object;
  published_at: PublishedAt3;
  review_mask: ReviewMask;
  source_id: SourceId;
  source_url: SourceUrl5;
  version: Version1;
  year: Year1;
  [k: string]: unknown;
}
export interface ParticipationReadiness {
  complete_processes: CompleteProcesses;
  minimum_processes: MinimumProcesses;
  reason: Reason2;
  status: Status18;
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
  record_id: RecordId10;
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
  complete?: Complete1;
  cutoff?: Cutoff;
  imported?: Imported;
  note?: Note5;
  source?: Source;
  source_total?: SourceTotal;
  [k: string]: unknown;
}
export interface Dictionary {
  categorias: Categorias;
  nota: Nota;
  version: Version2;
  [k: string]: unknown;
}
export interface Category {
  grupo: Grupo;
  id: Id13;
  nombre: Nombre;
  revision: Revision;
  [k: string]: unknown;
}
export interface BasesPage {
  kind?: Kind7;
  layout?: TableLayout | null;
  name?: Name5;
  position?: Position;
  text: Text2;
  [k: string]: unknown;
}
export interface TableLayout {
  limited: Limited1;
  tables: Tables;
  version: Version3;
  [k: string]: unknown;
}
export interface RecoveredTable {
  bbox: Bbox;
  cells: Cells1;
  columns: Columns;
  id: Id14;
  partial: Partial;
  rows: Rows1;
  [k: string]: unknown;
}
export interface TableCell {
  bbox: Bbox1;
  blank?: Blank;
  column: Column;
  column_span: ColumnSpan;
  complete: Complete2;
  method?: Method;
  row: Row;
  row_span: RowSpan;
  text: Text1;
  [k: string]: unknown;
}
export interface ProcedureOverview {
  note?: Note6;
  observed_at?: ObservedAt8;
  record_id: RecordId11;
  resources?: Resources;
  status: Status19;
  [k: string]: unknown;
}
export interface QuestionAccepted {
  id: Id15;
  status: Status20;
  [k: string]: unknown;
}
export interface QuestionRequest {
  conversation_id?: ConversationId;
  document_id: DocumentId3;
  history?: History;
  question: Question1;
  request_id?: RequestId;
  version_id?: VersionId2;
}
export interface ReadingSearch {
  has_more: HasMore;
  matches: Matches;
  [k: string]: unknown;
}
export interface ReadingMatch {
  excerpt: Excerpt1;
  position: Position1;
  [k: string]: unknown;
}
export interface ProcurementDetail {
  amount: Amount5;
  currency: Currency7;
  dataset: Dataset1;
  description: Description8;
  entity: Entity6;
  evidence: Evidence8;
  first_seen: FirstSeen1;
  id: Id16;
  medical_mask: MedicalMask1;
  nomenclature: Nomenclature7;
  object: Object1;
  published_at: PublishedAt4;
  review_mask: ReviewMask1;
  schedule_observed_at?: ScheduleObservedAt1;
  source_id: SourceId1;
  source_url: SourceUrl6;
  submission_deadline?: SubmissionDeadline2;
  version: Version4;
  year: Year2;
  [k: string]: unknown;
}
export interface RecordPage {
  antecedents?: Antecedents;
  items: Items3;
  page: Page1;
  page_size: PageSize;
  total: Total1;
  unit: Unit2;
  [k: string]: unknown;
}
export interface Antecedents {
  [k: string]: AntecedentSummary;
}
export interface AntecedentSummary {
  last_change?: ListingChange | null;
  observed_at: ObservedAt10;
  price_references: PriceReferences4;
  related_processes: RelatedProcesses2;
  state: State;
  submission_deadline?: SubmissionDeadline3;
  suppliers: Suppliers3;
  suppliers_to_review: SuppliersToReview2;
  textual_references?: TextualReferences;
  updating: Updating;
  [k: string]: unknown;
}
export interface ListingChange {
  kind: Kind8;
  observed_at: ObservedAt9;
  [k: string]: unknown;
}
export interface SourceRevisions {
  changes?: Changes;
  note?: Note7;
  record_id: RecordId12;
  status: Status21;
  versions?: Versions;
  watch?: SourceWatch | null;
  [k: string]: unknown;
}
export interface SourceChange {
  after_value?: AfterValue;
  before_value?: BeforeValue;
  id: Id17;
  kind: Kind9;
  observed_at: ObservedAt11;
  source_document_id?: SourceDocumentId;
  title: Title2;
  version_id?: VersionId3;
  [k: string]: unknown;
}
export interface SourceVersion {
  documents: Documents2;
  id: Id18;
  inventory_complete: InventoryComplete1;
  is_current?: IsCurrent;
  legacy: Legacy;
  observed_at: ObservedAt12;
  reading_complete: ReadingComplete;
  [k: string]: unknown;
}
export interface SourceWatch {
  checked_at?: CheckedAt2;
  coverage?: Coverage3;
  current_version_id?: CurrentVersionId1;
  error_code?: ErrorCode3;
  last_attempt_at?: LastAttemptAt;
  last_success_at?: LastSuccessAt;
  next_check_at?: NextCheckAt;
  status: Status22;
  [k: string]: unknown;
}
export interface Coverage3 {
  [k: string]: unknown;
}
export interface Summary {
  amounts: Amounts;
  dataset: Dataset2;
  entities: Entities;
  first_publication: FirstPublication1;
  last_publication: LastPublication1;
  medical: Medical;
  review: Review;
  series: Series;
  top_entities: TopEntities;
  total: Total4;
  unit: Unit3;
  [k: string]: unknown;
}
export interface CurrencyAmount {
  amount: Amount6;
  currency: Currency8;
  informed: Informed;
  [k: string]: unknown;
}
export interface SeriesPoint {
  label: Label8;
  total: Total2;
  [k: string]: unknown;
}
export interface EntityCount {
  entity: Entity7;
  total: Total3;
  [k: string]: unknown;
}
