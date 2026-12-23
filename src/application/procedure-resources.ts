import { api } from '../api';
import { dateTime, escapeHtml as e, safeSource } from '../format';
import type { ApiContract } from '../generated/api-contract';
import { icon } from '../ui/icons';

type Report = ApiContract['procedure'];
const statuses: Record<string,string> = { available:'Lectura disponible',empty:'Sin registros en la lectura',partial:'Lectura parcial',not_visible:'Acceso público no visible',not_applicable:'No corresponde',pending:'Lectura pendiente',error:'Lectura pendiente de reintento' };
const groups = [
  { label:'Documentos y aclaraciones', kinds:['documents','clarifications'] },
  { label:'Actuaciones e historial del procedimiento', kinds:['general_actions','procedure_history'] },
  { label:'Supervisión', kinds:['supervision_letters','supervision_actions','supervision_notifications'] },
  { label:'Responsables y expediente de obra', kinds:['committee','work_file'] },
];

export function renderProcedure(report: Report, scope = 'all'): string {
  const selected=(report.resources||[]).map(resource=>({...resource,entries:resource.entries||[]})).filter(resource=>resource.status!=='not_applicable' &&
    (scope==='documents' ? resource.kind==='documents' : scope==='review' ? ['clarifications','general_actions','supervision_letters','supervision_actions','supervision_notifications'].includes(resource.kind) : true));
  const title=scope==='documents' ? 'Documentos registrados en SEACE' : scope==='review' ? 'Cambios y aclaraciones del expediente' : 'Actividad de la convocatoria';
  const heading=`<div class="procedure-heading"><h2>${title}</h2><p>${report.observed_at ? `Última lectura del expediente: ${e(dateTime(report.observed_at))}` : 'La fecha de revisión se mostrará al completar la lectura.'}</p></div>`;
  if(!selected.length) return `${heading}<p class="procedure-pending">${e(report.note || 'La lectura de estos apartados está pendiente. Revisa la información vigente en SEACE.')}</p>`;
  return `${heading}<p class="quiet">Cada apartado conserva su fecha y cobertura. Los adjuntos pendientes de lectura se comprueban en la fuente.</p>${groups.map(group=>{
    const resources=selected.filter(resource=>group.kinds.includes(resource.kind));
    if(!resources.length)return '';
    const count=resources.reduce((total,resource)=>total+resource.entries.length,0);
    return `<details class="procedure-group"><summary><strong>${group.label}</strong><span>${count ? `${count} ${count===1 ? 'registro observado' : 'registros observados'}` : 'Revisar estado de lectura'}</span>${icon('chevron')}</summary>${resources.map(resource=>
      `<section class="procedure-resource"><h3>${e(resource.label)}</h3><p class="procedure-status">${e(statuses[resource.status] || 'Por verificar')}${resource.observed_at ? ` · Datos observados: ${e(dateTime(resource.observed_at))}` : ''}${resource.checked_at && resource.checked_at!==resource.observed_at ? ` · Último intento: ${e(dateTime(resource.checked_at))}` : ''}</p>${resource.note ? `<p class="quiet">${e(resource.note)}</p>` : ''}
      ${resource.entries.length ? `<ul class="procedure-entries">${resource.entries.map(entry=>`<li><details><summary>${e(entry.title)}</summary><dl>${entry.cells.map(cell=>`<div><dt>${e(cell.label)}</dt><dd>${e(cell.value)}</dd></div>`).join('')}</dl></details></li>`).join('')}</ul>` : ''}
      ${resource.source_url ? `<a class="procedure-source" href="${e(safeSource(resource.source_url))}" target="_blank" rel="noopener noreferrer">Consultar la fuente en SEACE</a>` : ''}</section>`).join('')}</details>`;
  }).join('')}`;
}

export function mountProcedure(root: HTMLElement,recordId: string,signal: AbortSignal) {
  const slots=[...root.querySelectorAll<HTMLElement>('[data-procedure-scope]')];
  let report: Report | null=null;let request: AbortController | null=null;
  const visible=()=>!document.hidden && slots.some(slot=>!slot.closest('[hidden],details:not([open])'));
  const render=()=>{if(report)for(const slot of slots)slot.innerHTML=renderProcedure(report,slot.dataset.procedureScope);};
  const load=async()=>{
    if(signal.aborted||!visible()||request||report)return;
    const active=new AbortController();request=active;
    for(const slot of slots)slot.innerHTML='<p class="quiet" role="status">Consultando la actividad guardada del expediente…</p>';
    try{
      const value=await api('procedure',`/api/v1/records/${encodeURIComponent(recordId)}/procedure`,AbortSignal.any([signal,active.signal]));
      if(signal.aborted||active.signal.aborted)return;
      if(value.record_id!==recordId)throw Error('La lectura no corresponde a esta convocatoria.');
      report=value;render();
    }catch{
      if(!signal.aborted&&!active.signal.aborted)for(const slot of slots)slot.innerHTML='<p class="quiet">La actividad del expediente no pudo recuperarse. Puedes continuar con la lectura de las bases.</p><button class="text-button" type="button" data-procedure-retry>Reintentar actividad</button>';
    }finally{if(request===active)request=null;}
  };
  const wake=()=>{if(!visible()){request?.abort();request=null;}else void load();};
  root.querySelectorAll('[data-procedure-disclosure]').forEach(node => node.addEventListener('toggle', wake, {signal}));
  root.addEventListener('click',event=>{if((event.target as Element).closest('[data-procedure-retry]'))void load();},{signal});
  document.addEventListener('kipu:visibility',wake,{signal});
  document.addEventListener('visibilitychange',wake,{signal});
  signal.addEventListener('abort',()=>request?.abort(),{once:true});
  queueMicrotask(wake);
}
