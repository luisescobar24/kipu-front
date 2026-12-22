import { api } from '../api';
import type { ApiContract } from '../contracts';
import { escapeHtml as e } from '../format';
import { auditOffer,type OfferFile,type OfferFinding } from '../domain/offer-audit';
import { basesSession,versionQuery } from './bases-session';
import { readOfferFile,offerPageLabel } from './offer-files';
import { recordHref } from './navigation';

export function mountOfferReviewer(root:HTMLElement,recordId:string,signal:AbortSignal) {
  let files:OfferFile[]=[],brief:ApiContract['bid_brief']|null=null,busy=false,generation=0;
  let reader:AbortController|null=null;
  const cancelRead=()=>{reader?.abort();reader=null;};
  root.innerHTML=`<div class="record-panel-heading"><h2 tabindex="-1">Revisar mi oferta</h2><p>Contrasta tus archivos con los anexos y requisitos encontrados en el expediente seleccionado.</p></div><p class="offer-privacy">Los archivos se leen en este navegador. No se suben a Kipu ni se guardan para otra visita. Elimina la selección cuando termines.</p><form class="offer-input" data-offer-form><label for="offer-files">Archivos que presentarás<input id="offer-files" type="file" multiple accept=".pdf,.docx,.txt" aria-describedby="offer-file-help"></label><p id="offer-file-help" class="quiet">PDF con texto, DOCX o TXT. Hasta 10 archivos, 20 MB por archivo y 80 MB en total. Los PDF escaneados necesitan OCR.</p><label for="offer-ruc">RUC de la empresa <span class="quiet">(opcional, para contrastar datos)</span><input id="offer-ruc" inputmode="numeric" pattern="[0-9]{11}" maxlength="11" placeholder="11 dígitos" autocomplete="off"></label><div class="offer-actions"><button class="button primary" type="submit" data-offer-run disabled>Revisar archivos</button><button class="text-button" type="button" data-offer-clear disabled>Eliminar selección</button></div></form><p class="offer-status" role="status" aria-live="polite" data-offer-status>Selecciona todos los archivos de tu oferta para comenzar.</p><div data-offer-files></div><div data-offer-results></div>`;
  const input=root.querySelector<HTMLInputElement>('#offer-files')!,ruc=root.querySelector<HTMLInputElement>('#offer-ruc')!;
  const run=root.querySelector<HTMLButtonElement>('[data-offer-run]')!,clear=root.querySelector<HTMLButtonElement>('[data-offer-clear]')!;
  const status=root.querySelector<HTMLElement>('[data-offer-status]')!,results=root.querySelector<HTMLElement>('[data-offer-results]')!;
  const fileList=root.querySelector<HTMLElement>('[data-offer-files]')!;
  const fileView=()=>{fileList.innerHTML=files.length?`<details class="offer-files" open><summary>${files.length} archivos seleccionados</summary><ul>${files.map(file=>`<li><strong>${e(file.name)}</strong><span>${file.complete?'Texto leído':'Lectura pendiente o parcial'} · ${file.pages.length} ${file.kind==='pdf'?'páginas':'fragmentos'}</span><p>${e(file.note)}</p></li>`).join('')}</ul></details>`:'';};
  const reset=()=>{generation++;cancelRead();files=[];brief=null;busy=false;input.value='';ruc.value='';results.innerHTML='';fileView();run.disabled=true;clear.disabled=true;input.disabled=false;status.textContent='Se eliminaron los archivos y resultados de esta visita.';};
  clear.onclick=reset;
  input.onchange=async()=>{
    const selected=[...(input.files||[])];if(!selected.length)return;
    generation++;cancelRead();const current=generation;files=[];brief=null;results.innerHTML='';busy=true;run.disabled=true;input.disabled=true;clear.disabled=false;
    if(selected.length>10||selected.reduce((n,file)=>n+file.size,0)>80*1024*1024){busy=false;input.disabled=false;input.value='';status.textContent='La selección supera el límite. Elige hasta 10 archivos y 80 MB en total.';return;}
    let chars=0;
    reader=new AbortController();const reading=reader,readingSignal=AbortSignal.any([signal,reading.signal]);
    for(const [index,file] of selected.entries()){
      status.textContent=`Leyendo archivo ${index+1} de ${selected.length}: ${file.name}`;
      const parsed=await readOfferFile(file,readingSignal);
      if(signal.aborted||current!==generation)return;
      chars+=parsed.pages.reduce((n,p)=>n+p.text.length,0);
      if(chars>2000000){parsed.pages=[];parsed.complete=false;parsed.note='Se alcanzó el límite de texto de la selección. Revisa este archivo por separado.';}
      files.push(parsed);fileView();
    }
    if(reader===reading)reader=null;
    busy=false;input.disabled=false;run.disabled=false;
    status.textContent=files.some(file=>!file.complete)?'Hay archivos pendientes o parcialmente legibles. La revisión mostrará qué no se puede concluir.':'Archivos leídos. Puedes contrastarlos con la versión seleccionada del expediente.';
  };
  root.querySelector<HTMLFormElement>('form')!.onsubmit=async event=>{
    event.preventDefault();if(busy||!files.length||signal.aborted)return;
    const current=++generation;busy=true;run.disabled=true;status.textContent='Contrastando con los requisitos del expediente…';results.innerHTML='';
    try {
      brief=await api('bid_brief',`/api/v1/records/${recordId}/bases/brief${versionQuery(basesSession(recordId))}`,signal);
      if(signal.aborted||current!==generation)return;
      const version = basesSession(recordId).versionId;
      if (brief.record_id !== recordId || (version && brief.source_version_id && version !== brief.source_version_id))
        throw Error('No se pudo confirmar la versión de las bases. Actualiza el expediente antes de revisar la oferta.');
      if(brief.status!=='available')throw Error('La lectura de requisitos aún no está disponible. Consulta las bases o vuelve a intentarlo cuando termine.');
      const findings=auditOffer(brief,files,ruc.value);
      results.innerHTML=renderFindings(findings,brief,recordId);
      status.textContent='Revisión terminada. Comprueba primero los posibles campos pendientes y anexos no localizados.';
      results.querySelector<HTMLElement>('h3')?.focus({preventScroll:true});
    }catch(error){if(!signal.aborted&&current===generation)status.textContent=error instanceof Error?error.message:'No se pudo contrastar el expediente. Conservamos los archivos en esta visita; vuelve a intentarlo.';}
    finally{if(!signal.aborted&&current===generation){busy=false;run.disabled=false;}}
  };
  const changed=()=>{
    generation++;cancelRead();brief=null;busy=false;run.disabled=!files.length;input.disabled=false;
    results.innerHTML='';status.textContent=files.length?'Cambió la versión del expediente. Vuelve a revisar los archivos con las condiciones seleccionadas.':'Selecciona los archivos de tu oferta para comenzar.';
  };
  root.addEventListener('offer-source-changed',changed,{signal});
  ruc.oninput=()=>{if(results.innerHTML){results.innerHTML='';status.textContent='Cambiaste el RUC. Vuelve a revisar los archivos para actualizar el contraste.';}};
  signal.addEventListener('abort',()=>{generation++;cancelRead();files=[];brief=null;input.value='';results.innerHTML='';fileList.innerHTML='';},{once:true});
}

function renderFindings(findings:OfferFinding[],brief:ApiContract['bid_brief'],recordId:string) {
  const attention=findings.filter(f=>['attention','not_located','unknown'].includes(f.state));
  const located=findings.filter(f=>f.state==='located'),manual=findings.filter(f=>f.state==='review');
  const item=(finding:OfferFinding)=>{
    const sources=finding.requirements||(finding.requirement?[finding.requirement]:[]);
    const label=sources.length===1?`Requisito en las bases · ${e(sources[0]!.name)} · ${sources[0]!.kind==='pdf'?'página PDF':'fragmento'} ${sources[0]!.page}`:`Requisitos en las bases (${sources.length})`;
    return `<li class="offer-finding"><h4>${e(finding.label)}</h4><p>${e(finding.note)}</p>${finding.evidence.map(c=>`<details><summary>${e(c.fileName)} · ${offerPageLabel(c.kind,c.position)}</summary><blockquote>${e(c.quote)}</blockquote></details>`).join('')}${sources.length?`<details><summary>${label}</summary>${sources.map(c=>`${sources.length>1?`<p><strong>${e(c.name)} · ${c.kind==='pdf'?'página PDF':'fragmento'} ${c.page}</strong></p>`:''}<blockquote>${e(c.quote)}</blockquote>`).join('')}<a href="${recordHref(recordId,'documentos')}">Consultar las bases</a></details>`:''}</li>`;
  };
  return `<section class="offer-report"><h3 tabindex="-1">Resultado de la revisión</h3><p>Preparación de la oferta; requiere comprobación humana. No certifica admisión, firmas ni cumplimiento técnico y no presenta archivos en SEACE.</p><p class="offer-version">Versión del expediente: ${e(brief.source_version_id?.slice(0,12)||'lectura inicial')}. ${brief.coverage.limited||brief.coverage.findings_limited?'La lectura de requisitos es parcial; la lista puede omitir condiciones.':'Confirma todos los requisitos en las bases vigentes.'}</p><div class="offer-report-group"><h3>Por comprobar primero <span>${attention.length}</span></h3>${attention.length?`<ul>${attention.map(item).join('')}</ul>`:'<p>No se encontraron alertas con estas reglas. Revisa también los controles humanos y el expediente completo.</p>'}</div><details class="offer-report-group"><summary>Anexos identificados en el texto (${located.length})</summary><p>Identificar un encabezado no acredita que el anexo esté completo ni firmado.</p><ul>${located.map(item).join('')}</ul></details><details class="offer-report-group"><summary>Controles que requieren criterio humano (${manual.length})</summary><ul>${manual.map(item).join('')}</ul></details>${brief.factors.length?`<details class="offer-report-group"><summary>Factores que pueden diferenciar tu oferta (${brief.factors.length})</summary><ul>${brief.factors.map(f=>`<li><strong>${e(f.label)}</strong><p>${f.maximum_points!==null?`Hasta ${f.maximum_points} puntos observados. `:''}Verifica el sustento de la mejora ofrecida. No se asignan puntos automáticamente.</p></li>`).join('')}</ul></details>`:''}</section>`;
}
