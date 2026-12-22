import type { ApiContract, Citation } from '../generated/api-contract';
import { dateTime, escapeHtml as e, number } from '../format';
import { renderDeadline } from './deadline';
import { icon } from '../ui/icons';

export type BidBrief = ApiContract['bid_brief'];
export const finalChecks = [
  { id: 'confirm-version', label: 'Confirmé en SEACE la versión de las bases y los formatos de anexos que usaré.' },
  { id: 'check-files', label: 'Contrasté los archivos de la oferta: datos, firmas, representación y sustento exigido.' },
  { id: 'confirm-deadline', label: 'Confirmé el cierre vigente y el envío de todos los archivos en SEACE.' },
];
const stageLabels: Record<string, string> = { offer: 'Documentos de la oferta', qualification: 'Acreditación y calificación', contract: 'Para perfeccionar el contrato', delivery: 'Para la entrega y conformidad', optional: 'Documentación facultativa' };
const dayLabels = { business: 'Días hábiles', calendar: 'Días calendario', mixed: 'Tipos de día distintos: revisar el cómputo', unspecified: 'Tipo de día por verificar' };

function source(citation: Citation, label = 'Ver página y referencia') {
  const kind=citation.kind==='pdf'?'PDF':citation.kind==='text'?'Texto':'Word';
  return `<button type="button" class="text-button bases-citation" data-brief-document="${e(citation.document_id)}" data-brief-page="${citation.page}" aria-label="${e(label)}: ${kind==='PDF'?'página PDF':'fragmento '+kind.toLowerCase()} ${citation.page} de ${e(citation.name)}">${e(label)} · ${kind} ${citation.page}</button>`;
}
function evidence(citations: Citation[]) {
  return citations.map(citation => `<div class="bid-evidence"><blockquote>${e(citation.quote)}</blockquote><p class="bases-source-name">${e(citation.name)}</p>${source(citation)}</div>`).join('');
}
function field(field: BidBrief['fields'][number]) {
  const preview = field.evidence[0]?.quote.replace(/\s+/g, ' ').slice(0, 170);
  return `<details class="bid-fact"><summary><span class="bid-fact-label">${e(field.label)} ${icon('chevron')}</span><span class="bid-fact-value ${field.status !== 'observed' ? 'bid-unresolved' : ''}">${field.status === 'observed' && preview ? `${e(preview)}${field.evidence[0]!.quote.length > 170 ? '…' : ''}` : field.status === 'review' ? 'Condición por revisar en las fuentes' : 'Por verificar en las bases'}</span></summary>${field.evidence.length ? evidence(field.evidence) : '<p class="quiet">No se localizó una condición suficiente en la lectura disponible. Confirma este punto en los TDR, EETT y anexos originales.</p>'}</details>`;
}
function normativeLink(title: string, href: string) {
  try {
    const url = new URL(href);
    if (url.protocol !== 'https:' || !(url.hostname === 'www.gob.pe' || url.hostname.endsWith('.gob.pe') || url.hostname === 'diariooficial.elperuano.pe')) return e(title);
    return `<a href="${e(url.href)}" target="_blank" rel="noopener noreferrer">${e(title)}</a>`;
  } catch { return e(title); }
}

export function renderBidBrief(report: BidBrief, checked: Set<string>, changed: boolean) {
  const primary = ['object', 'delivery', 'experience_amount'];
  const people = ['expert_profile','expert_experience','maintenance_profile','maintenance_experience'];
  const requirements = report.requirements;
  const count = requirements.length + finalChecks.length;
  const reviewed = requirements.filter(item => checked.has(item.id)).length + finalChecks.filter(item => checked.has(item.id)).length;
  const regime = { '32069': 'Las bases citan la Ley N.° 32069', '30225': 'Las bases citan la Ley N.° 30225', mixed: 'Se citan distintos regímenes: confirmar cuál aplica', unknown: 'Régimen normativo por verificar' }[report.regulation.regime];
  return `<section class="bid-brief" aria-label="Resumen para preparar tu oferta">
    <p class="bid-coverage">${number(report.coverage.pages_read)} de ${number(report.coverage.pages_expected)} páginas o fragmentos con texto · ${number(report.coverage.documents)} fuente${report.coverage.documents === 1 ? '' : 's'} con lectura${report.coverage.unreadable_pages ? ` · ${number(report.coverage.unreadable_pages)} páginas por revisar` : ''}.</p>
    ${report.coverage.other_documents ? `<p class="quiet">Hay ${number(report.coverage.other_documents)} lecturas conservadas de otros conjuntos o versiones en esta convocatoria. Consulta la versión correspondiente para revisar sus condiciones sin mezclar versiones.</p>` : ''}
    ${report.coverage.limited || report.coverage.unreadable_pages ? '<p class="bases-draft">La lectura disponible es parcial. Revisa los originales y las páginas pendientes antes de preparar tu oferta.</p>' : ''}
    ${report.source_issues?.length?`<section class="bid-section" aria-labelledby="bid-source-issues"><h4 id="bid-source-issues">Importes por verificar</h4><p>Las cifras y las letras expresan importes distintos en la lectura. Confirma el original y las aclaraciones; Kipu conserva ambas expresiones y no elige cuál prevalece.</p><div class="bid-facts">${report.source_issues.map(issue=>`<details class="bid-fact bid-source-issue"><summary><span class="bid-fact-label">En cifras: ${e(issue.numeric_text)} ${icon('chevron')}</span><span class="bid-fact-value">En letras: ${e(issue.written_text)}</span></summary>${evidence(issue.evidence)}</details>`).join('')}</div><p class="quiet">Esta comprobación está acotada a condiciones monetarias recuperadas y formatos reconocidos. Revisa también los demás importes.</p></section>`:''}
    <section class="bid-section" aria-labelledby="bid-conditions"><h4 id="bid-conditions">Condiciones para cumplir</h4><p class="quiet">La experiencia de la empresa y la del personal se revisan por separado. Cada condición conserva su texto de respaldo.</p>
      <div class="bid-facts">${report.fields.filter(item => primary.includes(item.id)).map(field).join('')}</div>
      <details class="bid-more"><summary>Personal y servicio técnico</summary><div class="bid-facts">${report.fields.filter(item=>people.includes(item.id)).map(field).join('')}</div></details>
      <details class="bid-more"><summary>Revisar EETT, presupuesto, capacitación y otras condiciones</summary><div class="bid-facts">${report.fields.filter(item => !primary.includes(item.id)&&!people.includes(item.id)).map(field).join('')}</div></details>
    </section>
    <details class="bid-section bid-task" data-brief-group="scoring"><summary><h4 id="bid-scoring">Dónde se obtienen puntos</h4><span>Factores de evaluación</span></summary><p class="quiet">Los requisitos mínimos y los factores puntuables tienen funciones distintas. La letra del apartado se conserva como aparece en las bases.</p>
      ${report.scoring ? `<div class="bid-score-summary"><p>Distribución máxima: <strong>precio ${report.scoring.price} de ${report.scoring.total} puntos</strong> · otros factores ${report.scoring.other} de ${report.scoring.total}.</p>${source(report.scoring.evidence, 'Ver distribución en las bases')}</div>` : '<p class="quiet">La distribución total está por verificar. Los valores no localizados permanecen pendientes.</p>'}
      ${report.factors.length ? `<table class="bid-factor-table"><caption class="sr-only">Factores de evaluación y puntajes declarados en las bases</caption><thead><tr><th>Factor</th><th>Puntaje máximo</th><th>Criterio y acreditación</th></tr></thead><tbody>${report.factors.map(factor => `<tr><th scope="row">${e(factor.code)}. ${e(factor.label)}</th><td>${factor.points_conflict ? 'Puntajes distintos: revisar' : factor.maximum_points === null ? 'Por verificar' : `${factor.maximum_points} puntos`}</td><td><details><summary>Ver criterio y sustento</summary>${evidence(factor.evidence)}</details></td></tr>`).join('')}</tbody></table>` : '<p class="bid-unresolved">No se pudieron delimitar los factores en la lectura disponible. Abre el capítulo de evaluación de las bases.</p>'}
    </details>
    <details class="bid-section bid-task" data-brief-group="documents"><summary><h4 id="bid-documents">Preparar una oferta completa</h4><span>${requirements.length} referencias por etapa</span></summary><p class="quiet">La lista distingue oferta, acreditación y obligaciones posteriores. Marca cada punto después de contrastar tus archivos; esta lectura no valida los documentos de tu empresa.</p>
      <p class="bid-review-progress" data-brief-progress role="status">Revisados por ti: ${reviewed} de ${count}.</p>
      ${changed ? '<p class="bases-draft">La lectura de las bases cambió. Las marcas anteriores no se aplican a esta versión; vuelve a contrastar los documentos.</p>' : ''}
      ${!requirements.length ? '<p class="bid-unresolved">La lista de documentos obligatorios está por verificar en las bases.</p>' : ['offer', 'qualification', 'contract', 'delivery', 'optional'].map(stage => {
        const items = requirements.filter(item => item.stage === stage);
        return items.length ? `<details class="bid-document-group"><summary>${stageLabels[stage]} <span>${items.length} referencias</span></summary><ul class="bid-checklist">${items.map(item => `<li><label><input type="checkbox" data-brief-check="${e(item.id)}" ${checked.has(item.id) ? 'checked' : ''}><span>${e(item.label)}<small>${item.required === null ? 'Confirmar si corresponde a tu oferta' : item.required ? 'Requisito identificado: contrastar su alcance' : 'Facultativo según el apartado leído'}</small></span></label><details class="bid-requirement-source"><summary>Requisito y acreditación</summary>${evidence(item.evidence)}${item.form ? source(item.form, 'Ver formato del anexo') : item.annex ? '<p class="quiet">El formato del anexo debe confirmarse en el original.</p>' : ''}</details></li>`).join('')}</ul></details>` : '';
      }).join('')}
      <fieldset class="bid-final-checks"><legend>Antes de enviar</legend>${finalChecks.map(item => `<label><input type="checkbox" data-brief-check="${item.id}" ${checked.has(item.id) ? 'checked' : ''}><span>${e(item.label)}</span></label>`).join('')}</fieldset><p class="quiet" data-brief-save role="status">Las marcas se conservan en este navegador para esta versión del documento.</p>
    </details>
    <details class="bid-section bid-task" data-brief-group="deadlines"><summary><h4 id="bid-times">Plazos y cronograma</h4><span>Fechas e inicio del cómputo</span></summary><p>${report.submission_deadline ? `Cierre leído para presentar ofertas: <strong>${renderDeadline(report.submission_deadline)}</strong>.` : 'El cierre para presentar ofertas está por confirmar en el cronograma de SEACE.'}${report.schedule_observed_at ? ` Lectura del expediente: ${e(dateTime(report.schedule_observed_at))}.` : ''}</p><p class="quiet">Confirma la fecha vigente en SEACE. Para cada plazo, revisa el tipo de día y el evento desde el que se cuenta.</p>
      ${report.deadlines.map(deadline => `<details class="bid-deadline"><summary>${e(deadline.label)} <span>${dayLabels[deadline.day_type]} · ${deadline.start_event ? e(deadline.start_event) : 'Inicio del cómputo por verificar'}</span></summary>${evidence([deadline.evidence])}</details>`).join('')}
      <details class="bid-regulation"><summary>Régimen y referencias normativas</summary><p>${regime}.</p><p class="quiet">${e(report.regulation.note)}</p>${evidence(report.regulation.evidence)}<ul>${report.regulation.references.map(reference => `<li>${normativeLink(reference.title, reference.url)}</li>`).join('')}</ul><p class="quiet">Referencias consultadas: ${e(report.regulation.reviewed_on)}. Contrasta las modificaciones que correspondan al procedimiento.</p></details>
    </details>
    <p class="bid-unresolved">Lo no localizado permanece por verificar. La lista de revisión no acredita admisión, calificación ni puntaje de tu empresa.</p>
    ${report.coverage.findings_limited ? '<p class="quiet">Las referencias están acotadas. Revisa también la lista completa en las bases.</p>' : ''}
  </section>`;
}
