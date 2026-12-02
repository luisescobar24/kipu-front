import { icon } from './ui/icons';
import { dateTime, escapeHtml as e, money, number, safeSource } from './format';

type Amount = string | number | null;
interface Party { key: string; name: string; ruc: string | null; consortium: boolean; }
interface Item { key: string; description: string; quantity: Amount; unit: string | null; status: string | null; budget: Amount; currency: string | null; cubso?: string | null; family?: string | null; specification?: {compatibility?: string[]}; technical_evidence?: {excerpt: string; document_name: string; observed_at: string}[]; }
interface Bid { supplier: Party; item_key: string | null; amount: Amount; currency: string | null; quantity: Amount; submitted_at: string | null; }
interface Contract { number: string; supplier: Party; amount: Amount; currency: string | null; signed_at: string | null; ends_at: string | null; events: { kind: string; action: string; amount: Amount; currency: string | null; published_at: string | null }[]; }
interface Section { status: string; rows: number; note: string; observed_at: string | null; }
interface Comparable { process_id: string; record_id: string | null; nomenclature: string; entity: string; source_url: string; basis: string; similarity_score?: number; }
interface PublicationHistory {
  status: 'related' | 'no_matches'; checked_at: string; scanned_processes: number;
  related_processes: (Comparable & {description: string; published_at: string; matched_terms: string[]})[];
}
interface SupplierProof extends Comparable { kind: string; event_at: string; target_item_key: string; item_key: string; description: string; cubso: string | null; target_cubso?: string | null; criteria: string[]; warnings: string[]; contract_number: string | null; }
interface SupplierEntry { supplier: Party; submitted_bids: number; awards: number; contracts: number; same_buyer: number; identity_quality: string; participation_probability?: number; evidence?: SupplierProof[]; evidence_total?: number; }
export interface Price { kind: string; currency: string; unit: string; process_count: number; mean_unit_price?: string | null; mean_reference_total?: string | null; median_unit_price: string; min_unit_price: string; max_unit_price: string; reference_total: string; status: string; }
interface Analysis {
  status: string; as_of: string;
  candidate_policy?: string; supplier_status?: string;
  supplier_ranking: SupplierEntry[];
  suppliers_to_review?: SupplierEntry[];
  probabilities?: { status: string; model_version?: string; expires_at?: string };
  related_processes: Comparable[];
  items: { item_key: string; description: string; status: string; comparables: Comparable[]; prices: Price[] }[];
}
export interface IntelligenceResponse {
  status: 'available' | 'pending' | 'not_enriched';
  process: null | {
    id: string; enrichment_status: string; error_code: string | null; observed_at: string | null; next_review_at: string;
    analysis: Analysis | null; analysis_stale: boolean;
    history_search?: {status: 'pending' | 'running' | 'retry' | 'reading' | 'ready'; processes_found: number; dossiers_pending: number; completed_at: string | null} | null;
    publication_history?: PublicationHistory | null;
    dossier: null | { buyer_ruc: string | null; submission_deadline: string | null;
      timeline: { stage: string; starts_at: string | null; ends_at: string | null }[];
      items: Item[]; bids: Bid[]; awards: { supplier: Party; item_key: string | null; amount: Amount; currency: string | null }[];
      contracts: Contract[]; sections: Record<string, Section>; bidders_complete: boolean };
    evidence: { section: string; content_hash: string; observed_at: string; parser_version: string; source_url: string }[];
  };
}

const sectionNames: Record<string, string> = { items: 'Ítems', bids: 'Ofertas presentadas', contracts: 'Contratos',
  technical_specification: 'Especificaciones técnicas',
  bid_detail: 'Detalle de oferta', contract: 'Detalle de contrato', contract_items: 'Ítems del contrato',
  contract_guarantees: 'Garantías', contract_actions: 'Acciones del contrato', contract_investment: 'Proyecto de inversión', contract_disputes: 'Controversias' };
const statuses: Record<string, string> = { available: 'Leído', empty: 'Sin registros visibles', partial: 'Lectura parcial',
  not_visible: 'Sin enlace público', unpublished: 'Todavía no publicado', not_applicable: 'No aplica', error: 'Pendiente de reintento' };
const priceNames: Record<string, string> = { bid: 'Ofertas presentadas', award: 'Adjudicaciones', contract: 'Contratos' };

function amount(value: Amount, currency: string | null) {
  return e(money(value, currency || 'Sin moneda'));
}
function party(p: Party) {
  return `<strong>${e(p.name)}</strong><span class="quiet">${p.consortium ? 'Consorcio · ' : ''}${p.ruc ? `RUC ${e(p.ruc)}` : 'Identidad por nombre; RUC no publicado'}</span>`;
}
function recordLink(c: Comparable) {
  const url = new URL(location.href); url.search = ''; url.hash = '';
  if (c.record_id) url.searchParams.set('registro', c.record_id);
  return `<a href="${e(c.record_id ? url.href : safeSource(c.source_url))}" target="_blank" rel="noopener noreferrer">${e(c.nomenclature)} ${icon('external')}</a>`;
}

const criteriaNames: Record<string, string> = { description: 'descripción idéntica', cubso: 'código CUBSO', unit: 'unidad', ml: 'capacidad', presentation: 'presentación', application: 'uso', grams: 'gramaje', pack: 'contenido del kit', shades: 'tonos', gauge: 'calibre', needle: 'aguja', tip: 'conexión', insulin: 'tipo de jeringa', needle_length: 'medida de aguja', sterile: 'esterilidad', disposable: 'uso descartable', opaque: 'protección de la luz', burette: 'bureta', filter_microns: 'filtro', compatibility: 'compatibilidad indicada' };
const warningNames: Record<string, string> = { catalog_code_conflict: 'El código CUBSO es distinto. Verifica la equivalencia del producto en las bases.', device_compatibility_unknown: 'Compatibilidad con el equipo sin verificar.', application_unknown: 'Uso específico sin confirmar en uno de los ítems.', catalog_not_verified: 'Código CUBSO no verificable en ambos ítems.' };
function proofDate(value: string): string {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Intl.DateTimeFormat('es-PE', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(value + 'T00:00:00Z')) : dateTime(value);
}
function supplierProofs(proofs: SupplierProof[], total: number): string {
  if (!proofs.length) return '<p class="quiet">La fuente del antecedente todavía no está disponible en esta ficha.</p>';
  const groups=new Map<string,{proof:SupplierProof;events:SupplierProof[]}>();
  for(const proof of proofs) {
    const key=JSON.stringify([proof.process_id,proof.item_key,proof.target_item_key,proof.basis,proof.criteria,proof.warnings]);
    const group=groups.get(key);
    if(group) group.events.push(proof); else groups.set(key,{proof,events:[proof]});
  }
  return `<details class="supplier-proof"><summary>Ver ${number(groups.size)} ${groups.size === 1 ? 'proceso de respaldo' : 'procesos de respaldo'}</summary>${total > proofs.length ? `<p class="quiet">Se muestran ${number(proofs.length)} de ${number(total)} registros de respaldo.</p>` : ''}<ul class="supplier-proofs">${[...groups.values()].map(({proof:p,events}) => `<li>${recordLink(p)}<p>${e(p.entity)}</p><p>Ítem ${e(p.item_key)} · ${e(p.description)}</p><p class="quiet">Coincide en: ${e(p.criteria.map(c => criteriaNames[c] || c).join(', '))}.${p.cubso ? ` CUBSO del antecedente: ${e(p.cubso)}.` : ''}${p.target_cubso && p.target_cubso !== p.cubso ? ` CUBSO actual: ${e(p.target_cubso)}.` : ''}</p>${events.map(event=>`<p>${e(priceNames[event.kind] || event.kind)} · ${e(proofDate(event.event_at))}${event.contract_number ? ` · Contrato ${e(event.contract_number)}` : ''}</p>`).join('')}${p.warnings.length ? `<p class="sample-note">${e(p.warnings.map(w => warningNames[w] || 'Hay características pendientes de verificar.').join(' '))}</p>` : ''}</li>`).join('')}</ul></details>`;
}

function supplierEntries(entries: SupplierEntry[], calibrated: boolean, numbered=true): string {
  return entries.slice(0,5).map((r,i)=>`<li>${numbered ? `<span class="supplier-position">${i+1}</span>` : ''}<div>${party(r.supplier)}${calibrated && r.participation_probability!==undefined ? `<p>Participación estimada: ${e((r.participation_probability*100).toFixed(1))}%</p>` : ''}<p>${number(r.submitted_bids)} ${r.submitted_bids===1 ? 'proceso' : 'procesos'} con ofertas presentadas · ${number(r.awards)} con adjudicación · ${number(r.contracts)} con contrato</p><p class="quiet">${number(r.same_buyer)} ${r.same_buyer===1 ? 'antecedente' : 'antecedentes'} con la misma entidad convocante. Puede incluir otros hospitales de esa entidad.</p>${supplierProofs(r.evidence || [],r.evidence_total || 0)}</div></li>`).join('');
}

function renderPriceReference(p: Price): string {
  const average = p.mean_unit_price != null
    ? `<p>Promedio unitario: <strong>${amount(p.mean_unit_price, p.currency)}</strong> por ${e(p.unit)}</p>` : '';
  const averageTotal = p.mean_reference_total != null
    ? `<p>Referencia para la cantidad actual según el promedio: <strong>${amount(p.mean_reference_total, p.currency)}</strong></p>` : '';
  return `<div class="price-reference"><h5>${e(priceNames[p.kind] || p.kind)}</h5>
    <p class="quiet">Basado en ${number(p.process_count)} ${p.process_count === 1 ? 'proceso' : 'procesos'}.</p>
    ${average}<p>Mediana unitaria: <strong>${amount(p.median_unit_price, p.currency)}</strong> por ${e(p.unit)}</p>
    <p>Rango observado: ${amount(p.min_unit_price, p.currency)} a ${amount(p.max_unit_price, p.currency)}</p>
    ${averageTotal}<p>Referencia para la cantidad actual según la mediana: <strong>${amount(p.reference_total, p.currency)}</strong></p>
    ${p.status === 'limited_sample' ? '<p class="sample-note">Muestra limitada: menos de tres procesos.</p>' : ''}</div>`;
}

function renderPublicationHistory(history?: PublicationHistory | null): string {
  if (!history) return '';
  const references=history.related_processes.slice(0,5);
  return `<section class="intelligence-section"><h4>Primer cruce con el histórico</h4>
    <p class="quiet">Comparación preliminar con publicaciones guardadas, anteriores a esta convocatoria. Las especificaciones, empresas y precios de estos procesos están pendientes de verificar.</p>
    ${references.length ? `<ul class="comparable-list">${references.map(item=>`<li>${recordLink(item)}<span>${e(item.entity)} · ${e(dateTime(item.published_at))}</span><p>${e(item.description)}</p><p class="quiet">Coincidencias en la descripción: ${e(item.matched_terms.join(', '))}.</p></li>`).join('')}</ul>` : '<p class="quiet" role="status">Sin coincidencias por descripción en las publicaciones guardadas que se revisaron.</p>'}
    <p class="quiet">Revisado: ${e(dateTime(history.checked_at))}.</p></section>`;
}

export function renderIntelligence(response: IntelligenceResponse): string {
  const process = response.process;
  if (!process || response.status === 'not_enriched') return '<h3>Histórico y análisis comercial</h3><p class="quiet">Este expediente todavía no se ha incorporado al enriquecimiento.</p>';
  const dossier = process.dossier;
  const preliminary=renderPublicationHistory(process.publication_history);
  if (!dossier) return `<h3>Histórico y análisis comercial</h3>${preliminary}<p class="quiet">Expediente pendiente de lectura en SEACE.${process.enrichment_status === 'retry' ? ' Se reintentará automáticamente.' : ''}</p>`;
  const analysis = process.analysis;
  const search=process.history_search;
  const searchMessage=!search ? '' : search.status==='pending' ? 'La búsqueda de históricos del producto está en cola y se iniciará automáticamente. Se conserva la primera comparación con los datos guardados.'
    : search.status==='running' ? 'Se están consultando históricos de SEACE para este producto. Los antecedentes se actualizarán al terminar su lectura.'
    : search.status==='retry' ? 'La consulta de históricos se reintentará automáticamente. Se conservan los antecedentes ya leídos.'
    : search.status==='reading' ? `La búsqueda localizó procesos para revisar; ${search.dossiers_pending===1 ? 'queda 1 expediente' : `quedan ${number(search.dossiers_pending)} expedientes`} por leer. La ficha se actualizará automáticamente.`
    : 'Se completó una búsqueda acotada de procesos relacionados en SEACE. Las coincidencias válidas se muestran a continuación.';
  const productPolicy = analysis?.candidate_policy === 'matching_product_v1';
  const coverage = Object.entries(dossier.sections).map(([key, value]) => `<li><span>${e(sectionNames[key.split(':')[0]] || 'Sección del expediente')}</span><span class="badge ${value.status === 'available' ? 'match' : 'neutral'}">${e(statuses[value.status] || value.status)}</span></li>`).join('');
  const timeline = dossier.timeline.map(t => `<li><strong>${e(t.stage)}</strong><span>${e(dateTime(t.starts_at))} — ${e(dateTime(t.ends_at))}</span></li>`).join('');
  const items = dossier.items.map(i => `<article class="intelligence-item"><h4>Ítem ${e(i.key)} · ${e(i.description)}</h4><p>${i.quantity ? `${e(number(Number(i.quantity)))} ${e(i.unit || 'unidad no publicada')}` : 'Cantidad no publicada'}${i.status ? ` · ${e(i.status)}` : ''}</p>${i.cubso ? `<p class="quiet">Código CUBSO: ${e(i.cubso)}</p>` : ''}<p class="quiet">Presupuesto del ítem: ${amount(i.budget, i.currency)}</p>${i.family && ['jeringa_perfusora','equipo_infusion'].includes(i.family) ? `<p class="quiet">${i.specification?.compatibility?.length ? `Modelos mencionados: ${e(i.specification.compatibility.join(', '))}.` : 'Compatibilidad con el equipo sin verificar. Revisa las especificaciones de las bases en SEACE.'}</p>` : ''}${i.technical_evidence?.length ? `<details><summary>Ver extracto de las bases</summary>${i.technical_evidence.map(t => `<p><strong>${e(t.document_name)}</strong></p><p>${e(t.excerpt)}</p><p class="quiet">Leído el ${e(dateTime(t.observed_at))}</p>`).join('')}</details>` : ''}</article>`).join('');
  const bids = dossier.bids.map(b => `<tr><td>${party(b.supplier)}</td><td>${b.item_key ? `Ítem ${e(b.item_key)}` : 'Ámbito del proceso'}</td><td>${amount(b.amount, b.currency)}${b.quantity ? `<span>${e(number(Number(b.quantity)))} unidades ofertadas</span>` : ''}</td></tr>`).join('');
  const awards = dossier.awards.map(a => `<li>${party(a.supplier)}<span>${a.item_key ? `Ítem ${e(a.item_key)} · ` : ''}${amount(a.amount, a.currency)}</span></li>`).join('');
  const contracts = dossier.contracts.map(c => `<article class="intelligence-item"><h4>Contrato ${e(c.number)}</h4><div class="intelligence-party">${party(c.supplier)}</div><p>${amount(c.amount, c.currency)}${c.signed_at ? ` · Suscrito ${e(c.signed_at)}` : ''}</p>${c.ends_at ? `<p class="quiet">Fin de vigencia informado: ${e(c.ends_at)}</p>` : ''}${c.events.length ? `<ul>${c.events.map(event => `<li>${e(event.action)}${event.amount ? ` · ${amount(event.amount, event.currency)}` : ''}${event.published_at ? ` · ${e(dateTime(event.published_at))}` : ''}</li>`).join('')}</ul>` : ''}</article>`).join('');
  const calibrated = analysis?.probabilities?.status === 'calibrated';
  const ranking = productPolicy ? supplierEntries(analysis?.supplier_ranking || [],calibrated) : '';
  const reviews = productPolicy ? supplierEntries(analysis?.suppliers_to_review || [],false,false) : '';
  const supplierEmpty = !analysis ? 'La comparación de productos está pendiente de análisis.'
    : analysis.status === 'outside_pilot' ? 'El producto todavía no está cubierto por la comparación automática. Revisa las bases y sus antecedentes en SEACE.'
    : !productPolicy ? 'Los antecedentes se están recalculando para comprobar el producto específico. La ficha se actualizará al terminar.'
    : analysis.supplier_status === 'comparable_history_without_suppliers' ? 'Hay productos comparables, pero las ofertas o contratos leídos no permiten vincular empresas. Revisa la información disponible en SEACE.'
    : 'No hay empresas con antecedentes del producto suficientemente comparables en los expedientes cargados. Revisa las bases y los procesos relacionados; la coincidencia de familia por sí sola no permite incluir una empresa.';
  const references = analysis?.items.map(i => `<article class="intelligence-item"><h4>Ítem ${e(i.item_key)} · ${e(i.description)}</h4>${i.prices.length ? i.prices.map(renderPriceReference).join('') : `<p class="quiet">${i.status === 'insufficient_specifications' ? 'Faltan especificaciones equivalentes para comparar precios.' : 'Todavía no hay importes históricos comparables para este ítem.'}</p>`}${i.comparables.length ? `<details><summary>${number(i.comparables.length)} ítems con especificación y unidad equivalentes</summary><ul class="comparable-list">${i.comparables.slice(0, 5).map(c => `<li>${recordLink(c)}<span>${e(c.entity)}</span></li>`).join('')}</ul></details>` : ''}</article>`).join('');
  const related = analysis?.related_processes.slice(0, 5).map(c => `<li>${recordLink(c)}<span>${e(c.entity)} · Misma familia de producto</span></li>`).join('');
  return `<h3>Expediente y antecedentes</h3><p class="quiet">Lectura del expediente: ${e(dateTime(process.observed_at))}${dossier.buyer_ruc ? ` · RUC de la entidad ${e(dossier.buyer_ruc)}` : ''}</p>${searchMessage ? `<p class="quiet history-search-status" role="status">${e(searchMessage)}</p>` : ''}
    ${preliminary}<details class="intelligence-section"><summary>Datos e información disponible</summary><ul class="coverage-list">${coverage}</ul>${timeline ? `<h4>Cronograma informado</h4><ol class="process-timeline">${timeline}</ol>` : ''}</details>
    <details class="intelligence-section"><summary>Ítems, ofertas y resultado de compra</summary>${items || '<p class="quiet">Los ítems todavía no se han podido leer.</p>'}<h4>Ofertas presentadas</h4><p class="quiet">${dossier.bidders_complete ? 'Listado público leído completo.' : 'La cobertura del listado de postores es incompleta o no está disponible.'}</p>${bids ? `<div class="table-scroll"><table class="intelligence-table"><thead><tr><th>Postor</th><th>Ítem</th><th>Monto ofertado</th></tr></thead><tbody>${bids}</tbody></table></div>` : '<p class="quiet">Sin ofertas observables en esta lectura.</p>'}<h4>Adjudicaciones</h4>${awards ? `<ul class="award-list">${awards}</ul>` : '<p class="quiet">Sin adjudicaciones observables.</p>'}<h4>Contratos</h4>${contracts || '<p class="quiet">Sin contratos observables.</p>'}<p class="quiet">La fecha final de vigencia no acredita entrega ni pago.</p></details>
    <section class="intelligence-section"><h4>Empresas con antecedentes del producto</h4>${ranking ? `<ol class="supplier-ranking">${ranking}</ol>` : `<p class="quiet" role="status">${e(reviews ? 'No hay coincidencias confirmadas. Los antecedentes con un código de catálogo distinto aparecen a continuación para su revisión.' : supplierEmpty)}</p>`}${reviews ? `<h5>Antecedentes por verificar</h5><p class="quiet">Coinciden la descripción, capacidad, uso y presentación, pero el código CUBSO es distinto. Estos antecedentes requieren verificar las bases; no se utilizan para calcular precios ni probabilidades de participación.</p><ul class="supplier-ranking supplier-review-list">${reviews}</ul>` : ''}<p class="quiet">El orden prioriza ofertas observadas, antecedentes con la entidad y procesos con contrato; entre antecedentes equivalentes considera los más recientes. No confirma quién postulará. Los porcentajes requieren un modelo validado con ganadores y no ganadores.</p></section>
    <section class="intelligence-section"><h4>Referencias de precio</h4>${references || `<p class="quiet">${analysis?.status === 'outside_pilot' ? 'El producto todavía no está cubierto por las referencias automáticas de precio.' : 'El análisis de comparables está pendiente.'}</p>`}<p class="quiet">El promedio y la mediana son referencias históricas. Cada proceso aporta una observación; las ofertas de un mismo ítem se resumen por su mediana. El rango observado no es un intervalo de predicción. Para decidir tu oferta, revisa también tus costos y las condiciones de la convocatoria.</p></section>
    ${related ? `<details class="intelligence-section"><summary>Otros procesos relacionados por familia</summary><p class="quiet">La coincidencia de familia ayuda a investigar proveedores; puede incluir productos con otras especificaciones.</p><ul class="comparable-list">${related}</ul></details>` : ''}
    ${analysis ? `<p class="quiet">Antecedentes considerados hasta ${e(dateTime(analysis.as_of))}.${process.analysis_stale ? ' Hay información nueva; el análisis se actualizará.' : ''}</p>` : ''}
    <details class="intelligence-section"><summary>Simular mi precio mínimo</summary><p>Introduce el costo total para esta oferta y tu margen sobre ventas. Incluye producto, transporte, garantías y otros costos que correspondan.</p><form id="offer-simulator" class="offer-simulator"><label for="offer-cost">Costo total de mi oferta</label><input id="offer-cost" name="cost" type="number" min="0.01" max="1000000000000" step="0.01" required><label for="offer-margin">Margen sobre ventas (%)</label><input id="offer-margin" name="margin" type="number" min="0" max="99.99" step="0.01" value="20" required><label class="cost-basis"><input type="checkbox" required> Uso la misma moneda y tratamiento de impuestos para costos y precio.</label><button class="button outline small" type="submit">Calcular precio mínimo</button><output id="offer-output" aria-live="polite"></output></form><p class="quiet">El cálculo se realiza en este navegador. Tus costos no se envían ni se guardan. El precio mínimo no asegura una adjudicación.</p></details>
    <details class="intelligence-section"><summary>Fuentes del análisis</summary><ul class="evidence-list">${process.evidence.slice(0, 12).map(s => `<li><a href="${e(safeSource(s.source_url))}" target="_blank" rel="noopener noreferrer">SEACE · ${e(sectionNames[s.section] || 'Detalle público')} ${icon('external')}</a><span>${e(dateTime(s.observed_at))} · Huella ${e(s.content_hash.slice(0, 12))}</span></li>`).join('')}</ul></details>`;
}

/** Decimal arithmetic in cents; no costs leave the browser. Margin is a percentage of sales. */
export function minimumOffer(cost: string, marginPercent: string): string {
  const cents = (value: string) => {
    if (!/^\d+(?:\.\d{1,2})?$/.test(value)) throw new Error('Usa importes con hasta dos decimales.');
    const [whole, fraction = ''] = value.split('.');
    return BigInt(whole) * 100n + BigInt(fraction.padEnd(2, '0'));
  };
  const costCents = cents(cost), margin = cents(marginPercent);
  if (costCents <= 0n || costCents > 100000000000000n || margin >= 10000n) throw new Error('Revisa el costo y usa un margen entre 0 y menos de 100%.');
  const denominator = 10000n - margin;
  const result = (costCents * 10000n + denominator - 1n) / denominator;
  return `${result / 100n}.${(result % 100n).toString().padStart(2, '0')}`;
}

export function bindOfferSimulator(container: HTMLElement) {
  const form = container.querySelector<HTMLFormElement>('#offer-simulator');
  if (!form) return;
  form.onsubmit = event => {
    event.preventDefault();
    const output = form.querySelector<HTMLOutputElement>('#offer-output')!;
    const data = new FormData(form);
    try { output.textContent = `Precio mínimo: ${minimumOffer(String(data.get('cost')), String(data.get('margin')))} en la moneda de tus costos.`; }
    catch (error) { output.textContent = error instanceof Error ? error.message : 'Revisa los valores.'; }
  };
}
