import {dateTime,escapeHtml as e,money,number} from '../format';
import type {AntecedentSummary,Procurement} from '../types';
import {icon} from '../ui/icons';
import {recordHref} from '../application/navigation';

export function antecedentLabel(summary?: AntecedentSummary): string {
  if(!summary) return 'Estado de antecedentes no disponible';
  const n=(value:number,singular:string,plural:string)=>`${number(value)} ${value===1 ? singular:plural}`;
  if(summary.state==='available') return [summary.suppliers ? n(summary.suppliers,'empresa con antecedentes','empresas con antecedentes'):'',
    summary.price_references ? n(summary.price_references,'referencia de precio','referencias de precio'):'',
    summary.suppliers_to_review ? n(summary.suppliers_to_review,'empresa por verificar','empresas por verificar'):''].filter(Boolean).join(' · ');
  if(summary.state==='review') return n(summary.suppliers_to_review,'empresa por verificar','empresas por verificar');
  if(summary.state==='related') return n(summary.related_processes,'proceso relacionado','procesos relacionados');
  if(summary.state==='preliminary') return summary.textual_references
    ? `Histórico preliminar · ${n(summary.textual_references,'coincidencia por descripción','coincidencias por descripción')}`
    : 'Histórico revisado · sin coincidencias por descripción';
  return {pending:'Antecedentes en cola',reading:'Leyendo expediente',retry:'Lectura pendiente de reintento',
    analyzing:'Preparando antecedentes',researching:'Buscando antecedentes históricos',outside_scope:'Producto sin análisis comercial automático',
    insufficient:'Sin antecedentes comparables en los datos leídos',unlinked:'Expediente sin lectura programada'}[summary.state];
}

const cutoffDate = new Intl.DateTimeFormat('es-PE',{timeZone:'America/Lima',day:'numeric',month:'short',year:'numeric'});
const cutoffTime = new Intl.DateTimeFormat('es-PE',{timeZone:'America/Lima',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});

export function renderOpportunityRow(record: Procurement,summary?: AntecedentSummary): string {
  const label=antecedentLabel(summary);
  const updating=summary?.updating && ['available','review','related','preliminary'].includes(summary.state);
  const change=summary?.last_change;
  const changeLabel={
    deadline_changed:'Cambio de cierre',deadline_unverified:'Cierre sin confirmar',schedule_changed:'Cambio de cronograma',
    document_added:'Documento incorporado',document_replaced:'Documento reemplazado',
  };
  const deadline=summary?.submission_deadline;
  const valid=deadline && /(?:Z|[+-]\d{2}:\d{2})$/.test(deadline) && Number.isFinite(Date.parse(deadline));
  // SEACE puede indicar solo el día. El importador completa esas fechas a las 23:59:59 de Lima.
  const cutoff=valid ? new Date(deadline) : null;
  const clock=cutoff ? cutoffTime.format(cutoff) : '';
  const uncertain=clock==='23:59' && cutoff?.getUTCSeconds()===59;
  const source=record.dataset==='historico'?'Histórico · proceso consolidado':'SEACE · publicación';
  return `<tr><td>
    <a class="record-link" href="${recordHref(record.id)}" data-record="${e(record.id)}" data-record-action="open"
       aria-label="${e(record.nomenclature)}" aria-describedby="description-${e(record.id)}">
      <span class="description" id="description-${e(record.id)}">${e(record.description)}</span>
      <span class="record-code">${e(record.nomenclature)}</span>
    </a>
    <span class="entity-name">${e(record.entity)}</span>
    <span class="object-label">${source} · ${e(dateTime(record.published_at))}</span>
    ${change ? `<span class="listing-change">${e(changeLabel[change.kind])} · ${e(dateTime(change.observed_at))}</span>` : ''}
    </td>
    <td class="date-cell"><span class="cell-label">Cierre de ofertas · Lima</span>${cutoff && deadline
      ? uncertain ? `<span>${e(cutoffDate.format(cutoff))}</span> <span class="unknown-date">Hora por confirmar</span>`
        : `<time datetime="${e(deadline)}">${e(cutoffDate.format(cutoff))} <span>${e(clock)}</span></time>`
      : '<span class="unknown-date">Por confirmar</span>'}</td>
    <td class="amount-cell"><span class="cell-label">Monto informado</span>${e(money(record.amount,record.currency))}</td>
    <td><details class="row-options" name="record-options" data-row-options="${e(record.id)}">
      <summary aria-label="Más información de ${e(record.nomenclature)}">Más ${icon('chevron')}</summary>
      <div class="row-options-content">
        <p>${e(record.object)} · ${record.year || 'Año no definido'}</p>
        <p class="antecedent-status">${e(label)}${updating ? ' · Actualización en curso':''}</p>
      <a class="antecedent-link" href="${recordHref(record.id, 'analisis')}" data-record="${e(record.id)}" data-record-action="analysis" data-antecedents="true" aria-label="Revisar antecedentes de ${e(record.nomenclature)}">Revisar antecedentes</a>
    </div></details></td></tr>`;
}
