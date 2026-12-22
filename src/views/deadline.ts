import { escapeHtml as e } from '../format';

const cutoffDate = new Intl.DateTimeFormat('es-PE',{timeZone:'America/Lima',day:'numeric',month:'short',year:'numeric'});
const cutoffTime = new Intl.DateTimeFormat('es-PE',{timeZone:'America/Lima',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});

export function renderDeadline(deadline?: string | null): string {
  const valid=deadline && /(?:Z|[+-]\d{2}:\d{2})$/.test(deadline) && Number.isFinite(Date.parse(deadline));
  // SEACE puede indicar solo el día. El importador completa esas fechas a las 23:59:59 de Lima.
  const cutoff=valid ? new Date(deadline) : null;
  const clock=cutoff ? cutoffTime.format(cutoff) : '';
  const uncertain=clock==='23:59' && cutoff?.getUTCSeconds()===59;
  return cutoff && deadline
      ? uncertain ? `<span>${e(cutoffDate.format(cutoff))}</span> <span class="unknown-date">Hora por confirmar</span>`
        : `<time datetime="${e(deadline)}">${e(cutoffDate.format(cutoff))} <span>${e(clock)}</span></time>`
      : '<span class="unknown-date">Por confirmar</span>';
}
