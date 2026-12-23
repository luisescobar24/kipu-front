import { api } from '../api';
import { dateTime,escapeHtml as e } from '../format';
import { basesSession } from './bases-session';
import type { ApiContract } from '../contracts';

function watchStatus(watch:ApiContract['revisions']['watch']) {
  if(watch?.status!=='retry')return '';
  return watch.error_code==='database_capacity_exceeded'
    ? 'La actualización está pendiente porque se alcanzó el límite de almacenamiento. Puedes consultar las versiones guardadas.'
    : 'La última comprobación no se completó. Se conserva la información anterior.';
}

function watchDates(watch:ApiContract['revisions']['watch']) {
  if(!watch)return '';
  const attempt=watch.last_attempt_at||watch.checked_at;
  return `${attempt?`Último intento registrado: ${e(dateTime(attempt))}<br>`:''}${watch.last_success_at?`Última observación exitosa de SEACE: ${e(dateTime(watch.last_success_at))}`:'Todavía no hay una fecha de observación exitosa registrada por este seguimiento.'}`;
}

export function mountSourceVersions(root:HTMLElement,recordId:string,signal:AbortSignal,onChange:()=>void) {
  const host=root.querySelector<HTMLElement>('[data-source-versions]')!;
  const session=basesSession(recordId);
  let busy=false;
  const load=async()=>{
    if (busy||signal.aborted||document.hidden)return;
    busy=true;
    try {
      const data=await api('revisions',`/api/v1/records/${recordId}/bases/revisions`,signal);
      if(signal.aborted)return;
      const versions=data.versions||[],changes=data.changes||[],coverage=data.watch?.coverage||{};
      session.legacyVersionId=versions.find(v=>v.legacy)?.id;
      if(!versions.length){
        const warning=watchStatus(data.watch);
        host.innerHTML=warning?`<p class="source-version-note">${e(warning)}</p>`:'';
        return;
      }
      const current=data.watch?.current_version_id||versions.find(v=>v.is_current)?.id;
      if(!session.versionId)session.versionId=current||versions[0]!.id;
      const selected=versions.find(v=>v.id===session.versionId);
      const old=!!current&&current!==session.versionId;
      const latestChange = changes[0];
      const keepFocus=host.querySelector('select')===document.activeElement;
      host.innerHTML=`<div class="source-version-bar"><div class="source-version-selector"><div class="source-version-caption"><label for="source-version">Versión del expediente</label><button class="text-button" type="button" data-version-check>Actualizar estado</button></div><select id="source-version">${versions.map(v=>`<option value="${e(v.id)}" ${v.id===session.versionId?'selected':''}>${e(dateTime(v.observed_at))} · ${v.is_current?'Última observada':'Conservada'}${v.legacy?' · lectura inicial':''}</option>`).join('')}</select></div></div><p class="source-version-note" role="status">${old?'Estás consultando una versión conservada. El cierre de la ficha corresponde al último cronograma observado. ':'Última versión observada. '}${selected?.reading_complete?'Lectura disponible.':'Lectura parcial.'} ${e(watchStatus(data.watch))}</p>${latestChange ? `<p class="record-change"><strong>${e(latestChange.title)}</strong> · SEACE · ${e(dateTime(latestChange.observed_at))}</p>` : ''}<details class="source-version-history"><summary>Cambios y cobertura del expediente</summary><p>${e(data.note)} ${watchDates(data.watch)}</p>${changes.length?`<ul>${changes.slice(0,12).map(change=>`<li><strong>${e(change.title)}</strong><span>${e(dateTime(change.observed_at))}</span>${change.before_value||change.after_value?`<p>${e(change.before_value||'Sin dato anterior')} → ${e(change.after_value||'Por verificar')}</p>`:''}</li>`).join('')}</ul>`:'<p>Primera versión conservada; todavía no hay cambios comparables.</p>'}<p class="quiet">${data.watch?.next_check_at?`Próxima comprobación programada: ${e(dateTime(data.watch.next_check_at))}. `:''}El seguimiento depende del trabajador local y de la disponibilidad de SEACE.</p>${Array.isArray(coverage.sections)?`<ul>${(coverage.sections as {section:string;status:string}[]).map(s=>`<li>${e(sectionName(s.section))}: ${e(s.status==='read'?'lectura disponible':s.status==='not_visible'?'acceso no visible':s.status==='partial'?'lectura parcial':'pendiente de reintento')}</li>`).join('')}</ul>`:''}</details>`;
      if(keepFocus)host.querySelector<HTMLSelectElement>('select')!.focus({preventScroll:true});
      host.querySelector<HTMLSelectElement>('select')!.onchange=event=>{
        session.versionId=(event.target as HTMLSelectElement).value;
        session.readerPage=1;session.summaryDocument=undefined;session.readerDocument=undefined;session.chatDocument=undefined;
        onChange();void load();
      };
      host.querySelector<HTMLButtonElement>('[data-version-check]')!.onclick=()=>void load();
    }catch {if(!signal.aborted)host.innerHTML='<p class="source-version-note">No se pudo consultar el historial de versiones. Se conserva la lectura seleccionada.</p>';}
    finally{busy=false;}
  };
  session.versionsReady=load();
}
function sectionName(section:string) {
  return ({documents:'Documentos y adjuntos',clarifications:'Consultas y observaciones',supervision_letters:'Oficios de supervisión',supervision_actions:'Acciones de supervisión',supervision_notifications:'Notificaciones de supervisión',general_actions:'Acciones generales',committee:'Comité y encargado'} as Record<string,string>)[section]||'Sección del expediente';
}
