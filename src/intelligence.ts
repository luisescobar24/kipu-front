import { icon } from './ui/icons';
import { dateTime, escapeHtml as e, money, number, safeSource } from './format';

type Amount = string | number | null;
interface Party { key: string; name: string; ruc: string | null; consortium: boolean; }
interface Item { key: string; description: string; quantity: Amount; unit: string | null; status: string | null; budget: Amount; currency: string | null; }
interface Bid { supplier: Party; item_key: string | null; amount: Amount; currency: string | null; quantity: Amount; submitted_at: string | null; }
interface Contract { number: string; supplier: Party; amount: Amount; currency: string | null; signed_at: string | null; ends_at: string | null; events: { kind: string; action: string; amount: Amount; currency: string | null; published_at: string | null }[]; }
interface Section { status: string; rows: number; note: string; observed_at: string | null; }
interface Comparable { process_id: string; record_id: string | null; nomenclature: string; entity: string; source_url: string; basis: string; similarity_score?: number; }
export interface Price { kind: string; currency: string; unit: string; process_count: number; mean_unit_price?: string | null; mean_reference_total?: string | null; median_unit_price: string; min_unit_price: string; max_unit_price: string; reference_total: string; status: string; }
interface Analysis {
  status: string; as_of: string;
  supplier_ranking: { supplier: Party; submitted_bids: number; awards: number; contracts: number; same_buyer: number; identity_quality: string; participation_probability?: number }[];
  probabilities?: { status: string; model_version?: string; expires_at?: string };
  related_processes: Comparable[];
  items: { item_key: string; description: string; status: string; comparables: Comparable[]; prices: Price[] }[];
}
export interface IntelligenceResponse {
  status: 'available' | 'pending' | 'not_enriched';
  process: null | {
    id: string; enrichment_status: string; error_code: string | null; observed_at: string | null; next_review_at: string;
    analysis: Analysis | null; analysis_stale: boolean;
    dossier: null | { buyer_ruc: string | null; submission_deadline: string | null;
      timeline: { stage: string; starts_at: string | null; ends_at: string | null }[];
      items: Item[]; bids: Bid[]; awards: { supplier: Party; item_key: string | null; amount: Amount; currency: string | null }[];
      contracts: Contract[]; sections: Record<string, Section>; bidders_complete: boolean };
    evidence: { section: string; content_hash: string; observed_at: string; parser_version: string; source_url: string }[];
  };
}

const sectionNames: Record<string, string> = { items: 'Ítems', bids: 'Ofertas presentadas', contracts: 'Contratos',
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

export function renderIntelligence(response: IntelligenceResponse): string {
  const process = response.process;
  if (!process || response.status === 'not_enriched') return '<h3>Histórico y análisis comercial</h3><p class="quiet">Este expediente todavía no se ha incorporado al enriquecimiento.</p>';
  const dossier = process.dossier;
  if (!dossier) return `<h3>Histórico y análisis comercial</h3><p class="quiet">Expediente pendiente de lectura en SEACE.${process.enrichment_status === 'retry' ? ' Se reintentará automáticamente.' : ''}</p>`;
  const analysis = process.analysis;
  const coverage = Object.entries(dossier.sections).map(([key, value]) => `<li><span>${e(sectionNames[key.split(':')[0]] || 'Sección del expediente')}</span><span class="badge ${value.status === 'available' ? 'match' : 'neutral'}">${e(statuses[value.status] || value.status)}</span></li>`).join('');
  const timeline = dossier.timeline.map(t => `<li><strong>${e(t.stage)}</strong><span>${e(dateTime(t.starts_at))} — ${e(dateTime(t.ends_at))}</span></li>`).join('');
  const items = dossier.items.map(i => `<article class="intelligence-item"><h4>Ítem ${e(i.key)} · ${e(i.description)}</h4><p>${i.quantity ? `${e(number(Number(i.quantity)))} ${e(i.unit || 'unidad no publicada')}` : 'Cantidad no publicada'}${i.status ? ` · ${e(i.status)}` : ''}</p><p class="quiet">Presupuesto del ítem: ${amount(i.budget, i.currency)}</p></article>`).join('');
  const bids = dossier.bids.map(b => `<tr><td>${party(b.supplier)}</td><td>${b.item_key ? `Ítem ${e(b.item_key)}` : 'Ámbito del proceso'}</td><td>${amount(b.amount, b.currency)}${b.quantity ? `<span>${e(number(Number(b.quantity)))} unidades ofertadas</span>` : ''}</td></tr>`).join('');
  const awards = dossier.awards.map(a => `<li>${party(a.supplier)}<span>${a.item_key ? `Ítem ${e(a.item_key)} · ` : ''}${amount(a.amount, a.currency)}</span></li>`).join('');
  const contracts = dossier.contracts.map(c => `<article class="intelligence-item"><h4>Contrato ${e(c.number)}</h4><div class="intelligence-party">${party(c.supplier)}</div><p>${amount(c.amount, c.currency)}${c.signed_at ? ` · Suscrito ${e(c.signed_at)}` : ''}</p>${c.ends_at ? `<p class="quiet">Fin de vigencia informado: ${e(c.ends_at)}</p>` : ''}${c.events.length ? `<ul>${c.events.map(event => `<li>${e(event.action)}${event.amount ? ` · ${amount(event.amount, event.currency)}` : ''}${event.published_at ? ` · ${e(dateTime(event.published_at))}` : ''}</li>`).join('')}</ul>` : ''}</article>`).join('');
  const calibrated = analysis?.probabilities?.status === 'calibrated';
  const ranking = analysis?.supplier_ranking.slice(0, 5).map((r, i) => `<li><span class="supplier-position">${i + 1}</span><div>${party(r.supplier)}${calibrated && r.participation_probability !== undefined ? `<p>Participación estimada: ${e((r.participation_probability * 100).toFixed(1))}%</p>` : ''}<p>${number(r.submitted_bids)} procesos con ofertas presentadas · ${number(r.awards)} con adjudicación · ${number(r.contracts)} con contrato</p><p class="quiet">${number(r.same_buyer)} antecedentes con esta entidad</p></div></li>`).join('');
  const references = analysis?.items.map(i => `<article class="intelligence-item"><h4>Ítem ${e(i.item_key)} · ${e(i.description)}</h4>${i.prices.length ? i.prices.map(renderPriceReference).join('') : `<p class="quiet">${i.status === 'insufficient_specifications' ? 'Faltan especificaciones equivalentes para comparar precios.' : 'Todavía no hay importes históricos comparables para este ítem.'}</p>`}${i.comparables.length ? `<details><summary>${number(i.comparables.length)} ítems con especificación y unidad equivalentes</summary><ul class="comparable-list">${i.comparables.slice(0, 5).map(c => `<li>${recordLink(c)}<span>${e(c.entity)}</span></li>`).join('')}</ul></details>` : ''}</article>`).join('');
  const related = analysis?.related_processes.slice(0, 5).map(c => `<li>${recordLink(c)}<span>${e(c.entity)} · Misma familia de producto</span></li>`).join('');
  return `<h3>Expediente y antecedentes</h3><p class="quiet">Lectura del expediente: ${e(dateTime(process.observed_at))}${dossier.buyer_ruc ? ` · RUC de la entidad ${e(dossier.buyer_ruc)}` : ''}</p>
    <details class="intelligence-section"><summary>Datos e información disponible</summary><ul class="coverage-list">${coverage}</ul>${timeline ? `<h4>Cronograma informado</h4><ol class="process-timeline">${timeline}</ol>` : ''}</details>
    <details class="intelligence-section"><summary>Ítems, ofertas y resultado de compra</summary>${items || '<p class="quiet">Los ítems todavía no se han podido leer.</p>'}<h4>Ofertas presentadas</h4><p class="quiet">${dossier.bidders_complete ? 'Listado público leído completo.' : 'La cobertura del listado de postores es incompleta o no está disponible.'}</p>${bids ? `<div class="table-scroll"><table class="intelligence-table"><thead><tr><th>Postor</th><th>Ítem</th><th>Monto ofertado</th></tr></thead><tbody>${bids}</tbody></table></div>` : '<p class="quiet">Sin ofertas observables en esta lectura.</p>'}<h4>Adjudicaciones</h4>${awards ? `<ul class="award-list">${awards}</ul>` : '<p class="quiet">Sin adjudicaciones observables.</p>'}<h4>Contratos</h4>${contracts || '<p class="quiet">Sin contratos observables.</p>'}<p class="quiet">La fecha final de vigencia no acredita entrega ni pago.</p></details>
    <section class="intelligence-section"><h4>Empresas con antecedentes de participación</h4>${ranking ? `<ol class="supplier-ranking">${ranking}</ol>` : '<p class="quiet">Todavía no hay antecedentes suficientes de empresas en procesos relacionados.</p>'}<p class="quiet">El orden resume antecedentes observados. Las probabilidades de participación requieren un modelo validado con ofertas de ganadores y no ganadores.</p></section>
    <section class="intelligence-section"><h4>Referencias de precio</h4>${references || '<p class="quiet">El análisis de comparables está pendiente.</p>'}<p class="quiet">El promedio y la mediana son referencias históricas. Cada proceso aporta una observación; las ofertas de un mismo ítem se resumen por su mediana. El rango observado no es un intervalo de predicción. Para decidir tu oferta, revisa también tus costos y las condiciones de la convocatoria.</p></section>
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
