import { API_BASE, api } from './api';
import { containsCredential, basesSession, versionQuery, pendingExchange, submitQuestion, watchQuestion, restoreConversation, startConversation } from './application/bases-session';
import type { ApiContract, Citation as ContractCitation } from './generated/api-contract';
import { dateTime, escapeHtml as e, safeSource } from './format';
import { icon } from './ui/icons';
import { bidBrief } from './application/bid-brief';
import { fileReadings,readingLabel,readingLength,loadFileInventory,renderFileInventory } from './application/source-files';
import { readingSearch, readingSearchMarkup } from './application/reading-search';
import { sourceTables } from './views/source-tables';

export type Citation = ContractCitation;
type Overview = ApiContract['bases'];
type BasesDocument = Overview['documents'][number];
type Answer = NonNullable<BasesDocument['summary']>;
type Processing = NonNullable<Overview['processing']>;
export interface BasesPanes { summary: HTMLElement; reader: HTMLElement; chat: HTMLElement; activity?:HTMLElement; openReader: () => void; openActivity?:()=>void }
const mounts = new WeakMap<HTMLElement, AbortController>();

function renderQuote(quote: string): string {
  if (quote.length <= 520) return `<blockquote>${e(quote)}</blockquote>`;
  const beginning = quote.slice(0, 320);
  const end = beginning.lastIndexOf(' ');
  const excerpt = beginning.slice(0, end > 200 ? end : beginning.length).trimEnd();
  return `<div class="bases-quote"><blockquote class="bases-excerpt">${e(excerpt)}…</blockquote><details><summary><span class="quote-collapsed">Leer cita completa</span><span class="quote-expanded">Contraer cita</span></summary><blockquote>${e(quote)}</blockquote></details></div>`;
}

export function renderClaims(answer: Answer, selectedDocument?: string, level: 3 | 4 = 3): string {
  if (!answer.claims.length) return `<p class="quiet">${e(answer.message || 'No se encontraron datos suficientes en los fragmentos analizados.')}</p>`;
  return `<ul class="bases-findings">${answer.claims.map(c => `<li><h${level}>${e(c.text)}</h${level}>${renderQuote(c.quote)}<div class="bases-evidence-source">${c.document_id !== selectedDocument ? `<span class="bases-source-name">${e(c.name)}</span>` : ''}<button type="button" class="text-button bases-citation" data-bases-document="${e(c.document_id)}" data-bases-page="${c.page}" aria-label="Ver ${c.kind === 'pdf' ? 'página PDF' : c.kind==='text' ? 'fragmento de texto' : 'fragmento Word'} ${c.page} de ${e(c.name)}">Ver ${c.kind === 'pdf' ? 'página PDF' : c.kind==='text' ? 'fragmento de texto' : 'fragmento Word'} ${c.page} ${icon('arrow')}</button></div></li>`).join('')}</ul>`;
}

const headings = {
  summary: ['Resumen ejecutivo', 'Las condiciones encontradas en las bases, con referencias para verificarlas.'],
  reader: ['Bases y documentos', 'Consulta el texto por página y comprueba las referencias del resumen.'],
  chat: ['Consultar las bases', 'Haz preguntas sobre las condiciones del conjunto de bases seleccionado.'],
} as const;
function heading(kind: keyof typeof headings) {
  return `<div class="record-panel-heading"><h2 tabindex="-1">${headings[kind][0]}</h2><p>${headings[kind][1]}</p></div>`;
}

function processingNotice(state?: Processing | null): [string, string] {
  if (state && ['pending', 'running', 'retry'].includes(state.status) && !state.worker_online) return ['Lectura en espera', 'El lector de Kipu no registra actividad reciente. La solicitud sigue en cola. Mientras tanto, consulta los originales en SEACE.'];
  switch (state?.status) {
    case 'pending': return ['En cola de lectura', 'Esta convocatoria está programada para descargar y leer sus bases administrativas. El texto y el resumen aparecerán al finalizar el procesamiento.'];
    case 'running': return ['Lectura en proceso', 'Se están descargando o leyendo las bases administrativas de esta convocatoria. Puedes actualizar esta sección para comprobar el avance.'];
    case 'retry': {
      const waiting = state.attempts === 0;
      const message = waiting ? 'Las bases siguen en cola para su primera lectura.' : 'La última lectura quedó pendiente.';
      const next = state.next_attempt_at;
      const schedule = next && Date.parse(next) > Date.now()
        ? `Kipu podrá volver a intentarlo a partir del ${dateTime(next)} (hora de Lima).`
        : 'Kipu volverá a intentarlo cuando llegue su turno.';
      return [waiting ? 'En cola de lectura' : 'Lectura pendiente de reintento', `${message} ${schedule}`];
    }
    case 'review': case 'complete': return ['Lectura por revisar', 'El procesamiento terminó sin una lectura publicable en esta sección. Requiere revisión; puedes consultar los documentos en SEACE.'];
    case 'unavailable': return ['No se pudo completar la lectura', 'Los intentos automáticos no pudieron recuperar una lectura de estas bases. Consulta los documentos originales en SEACE.'];
    default: return ['Bases pendientes de lectura', 'Kipu aún no tiene el texto de las bases. Para saber si ya se publicaron, usa «Consultar en SEACE» y busca el código de la convocatoria.'];
  }
}

export async function mountBases(recordId: string, panes: BasesPanes, externalSignal: AbortSignal): Promise<void> {
  mounts.get(panes.summary)?.abort();
  const mount = new AbortController(); mounts.set(panes.summary, mount);
  const signal = AbortSignal.any([externalSignal, mount.signal]);
  if(panes.activity){panes.activity.hidden=true;panes.activity.replaceChildren();}
  const base = `/api/v1/records/${encodeURIComponent(recordId)}/bases`;
  const session = basesSession(recordId);
  const kinds = ['summary', 'reader', 'chat'] as const;
  const focusedPane = kinds.find(kind => panes[kind].contains(document.activeElement));
  for (const kind of kinds) {
    panes[kind].className = `bases-view bases-${kind}`;
    panes[kind].innerHTML = `${heading(kind)}<div data-bases-body><p class="quiet" role="status">Consultando la lectura de las bases…</p></div>`;
  }
  if (focusedPane) panes[focusedPane].querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
  const setBody = (kind: keyof typeof headings, html: string) => { panes[kind].querySelector<HTMLElement>('[data-bases-body]')!.innerHTML = html; };
  const empty = (message: string, title = 'Lectura de bases no disponible') => {
    for (const kind of ['summary', 'reader', 'chat'] as const) {
      setBody(kind, `<div class="bases-empty"><h3>${e(title)}</h3><p>${e(message)}</p><button class="button outline" type="button" data-bases-refresh>Comprobar estado ${icon('refresh')}</button></div>`);
      panes[kind].querySelector<HTMLButtonElement>('[data-bases-refresh]')!.onclick = () => void mountBases(recordId, panes, externalSignal);
    }
  };
  try {
    await session.versionsReady;
    if(signal.aborted)return;
    const [overview,files]=await Promise.all([api('bases',base+versionQuery(session),signal),loadFileInventory(recordId,session.versionId,signal)]);
    if (session.versionId && overview.selected_version_id && session.versionId !== overview.selected_version_id)
      throw Error('Las bases recibidas corresponden a otra versión. Actualiza el expediente para volver a consultar.');
    session.versionId=overview.selected_version_id||session.versionId;
    if (signal.aborted) return;
    if(files.inventory?.version_id&&overview.selected_version_id&&files.inventory.version_id!==overview.selected_version_id){
      files.inventory=null;files.notice='El inventario cambió durante la consulta. Actualiza la lectura para comprobar los archivos de esta versión.';
    }
    const documents=fileReadings(overview.documents,files.inventory);
    if (!documents.length) {
      const [title,message]=processingNotice(overview.processing);empty(message,title);
      if(files.inventory?.files?.length || files.inventory?.inventory_complete || files.notice){
        panes.reader.querySelector('[data-bases-body]')!.insertAdjacentHTML('afterbegin',renderFileInventory(files.inventory,files.notice));
      }
      return;
    }
    const sourceNames:Record<string,string>={documents:'Documentos del procedimiento',clarifications:'Consultas y respuestas',supervision_letters:'Oficios de supervisión',supervision_actions:'Acciones de supervisión',supervision_notifications:'Notificaciones de supervisión',general_actions:'Acciones generales',committee:'Comité y encargado'};
    const documentLabel=(d:BasesDocument)=>`${readingLabel(d,files.inventory)} · ${readingLength(d)}`;
    const selectMarkup = (kind: string) => `<label class="bases-label" for="bases-document-${kind}">Documento consultado<select id="bases-document-${kind}" data-bases-select>${documents.map(d => `<option value="${e(d.id)}" title="${e(d.name)}">${e(documentLabel(d))}</option>`).join('')}</select></label>`;
    const coverage = (d: BasesDocument) => `${readingLength(d)}${d.kind==='docx'?' sin paginación física':''}${d.unreadable.length ? ` · ${d.unreadable.length} por revisar` : ''}`;
    setBody('summary', `<div class="bases-document-context">${selectMarkup('summary')}<div class="bases-availability"><p class="quiet" data-bases-coverage></p><button type="button" class="text-button" data-bases-summary-refresh>Actualizar resumen ${icon('refresh')}</button></div></div><div data-bid-brief></div><details class="bases-previous-summary" data-bases-extracts><summary>Extractos del documento con citas</summary><div data-bases-summary></div></details>`);
    setBody('reader', `${renderFileInventory(files.inventory,files.notice)}<div class="bases-document-context">${selectMarkup('reader')}<p class="quiet" data-bases-coverage></p></div>${readingSearchMarkup}<form class="bases-page-controls" data-bases-page-form><label for="bases-page-number">Página o fragmento<input id="bases-page-number" type="number" min="1" step="1" value="1" required aria-describedby="bases-page-error" data-bases-number></label><button type="submit" class="button outline">Ver texto</button><a class="text-button" data-bases-original target="_blank" rel="noopener noreferrer" hidden>Abrir PDF original ${icon('external')}</a></form><p id="bases-page-error" class="field-error" role="alert" hidden></p><div class="bases-reader-toolbar"><button class="button outline" type="button" data-page-step="-1">${icon('arrow')} Anterior</button><p data-bases-page-label role="status">Elige una página para comenzar.</p><button class="button outline" type="button" data-page-step="1">Siguiente ${icon('arrow')}</button></div><pre data-bases-text tabindex="0" aria-label="Texto de la página seleccionada">Elige una página o abre una referencia del resumen.</pre><div class="bases-reader-footer"><button class="button outline" type="button" data-page-step="-1">${icon('arrow')} Página anterior</button><button class="button outline" type="button" data-page-step="1">Página siguiente ${icon('arrow')}</button></div>`);
    setBody('chat', `<div class="bases-document-context">${selectMarkup('chat')}<div class="bases-availability"><span data-bases-chat-status role="status"></span><button type="button" class="text-button" data-bases-availability>Actualizar disponibilidad</button></div></div><div class="bases-conversation" data-bases-messages role="log" aria-label="Conversación sobre las bases" aria-live="polite"></div><div class="bases-suggestions" data-bases-suggestions><h3>Empieza por una condición concreta</h3><p>Las respuestas incluyen referencias a las bases. Verifica las citas antes de decidir.</p><button type="button" class="button outline" data-question="¿Cuál es el plazo de entrega?">Plazo de entrega ${icon('arrow')}</button><button type="button" class="button outline" data-question="¿Qué experiencia debe acreditar el postor?">Experiencia del postor ${icon('arrow')}</button></div><form class="bases-question-form" data-bases-form><label class="bases-label" for="bases-question">Tu pregunta<textarea id="bases-question" aria-describedby="bases-chat-privacy" data-bases-question rows="4" maxlength="1200" required placeholder="¿Qué documentos debo presentar con la oferta?"></textarea></label><p id="bases-chat-privacy" class="quiet">Cuando Claude está activo, recibe tu pregunta y fragmentos públicos de las bases. Evita claves y datos confidenciales.</p><div class="bases-chat-actions"><button class="button primary" type="submit" data-bases-send>Consultar las bases ${icon('arrow')}</button><span data-bases-request-status role="status"></span></div></form>`);
    const query = <T extends HTMLElement>(kind: keyof typeof headings, selector: string) => panes[kind].querySelector<T>(selector)!;
    const findDocument = (id?: string) => documents.find(document => document.id === id) || documents[0]!;
    let summaryDocument = findDocument(session.summaryDocument), readerDocument = findDocument(session.readerDocument);
    let chatDocument = findDocument(pendingExchange(session)?.documentId || session.chatDocument);
    session.chatDocument = chatDocument.id;
    let currentPage = Math.min(session.readerPage, readerDocument.page_count), readerOpened = false;
    let pageRequest: AbortController | null = null;
    let activityRequest:AbortController|null=null;
    const number = query<HTMLInputElement>('reader', '[data-bases-number]');
    const messages = query<HTMLElement>('chat', '[data-bases-messages]');
    const input = query<HTMLTextAreaElement>('chat', '[data-bases-question]');
    const send = query<HTMLButtonElement>('chat', '[data-bases-send]');
    const chatSelect = query<HTMLSelectElement>('chat', '[data-bases-select]');
    const requestStatus = query<HTMLElement>('chat', '[data-bases-request-status]');
    query<HTMLSelectElement>('summary', '[data-bases-select]').value = summaryDocument.id;
    query<HTMLSelectElement>('reader', '[data-bases-select]').value = readerDocument.id;
    chatSelect.value = chatDocument.id; number.value = String(currentPage); input.value = session.draft;
    const safeDraft = () => {
      const blocked = containsCredential(input.value);
      input.setCustomValidity(blocked ? 'Retira la credencial antes de enviar tu pregunta.' : '');
      session.draft = blocked ? '' : input.value;
      if (blocked) input.reportValidity();
      return !blocked;
    };
    input.oninput = safeDraft;
    let briefController: ReturnType<typeof bidBrief> | null = null;
    const renderSummary = () => {
      query<HTMLElement>('summary', '[data-bases-coverage]').textContent = coverage(summaryDocument);
      query<HTMLElement>('summary', '[data-bases-summary]').innerHTML = summaryDocument.summary
        ? `<p class="bases-draft">Borrador para revisión. Comprueba las condiciones en las páginas citadas.</p>${renderClaims(summaryDocument.summary, summaryDocument.id)}`
        : '<div class="bases-empty"><h3>Resumen pendiente</h3><p>La lectura del documento está disponible. Puedes revisar las bases mientras se genera o revisa su resumen.</p><button type="button" class="button outline" data-bases-open-reader>Leer las bases</button></div>';
      query<HTMLButtonElement>('summary', '[data-bases-open-reader]')?.addEventListener('click', panes.openReader, { signal });
      briefController?.select(summaryDocument.id);
    };
    query<HTMLButtonElement>('summary', '[data-bases-summary-refresh]').onclick = async event => {
      const button = event.currentTarget as HTMLButtonElement; button.disabled = true;
      try {
        const updated = await api('bases', base+versionQuery(session), signal);
        const document = updated.documents.find(d => d.id === summaryDocument.id);
        if (!signal.aborted && document) { summaryDocument = document; renderSummary(); briefController?.refresh(); }
      } catch { if (!signal.aborted) query<HTMLElement>('summary', '[data-bases-coverage]').textContent = 'No se pudo actualizar. Se conserva la última lectura.'; }
      finally { if (!signal.aborted) button.disabled = false; }
    };
    const renderAvailability = () => {
      const pending = !!pendingExchange(session);
      send.disabled = pending || !overview.chat_online; chatSelect.disabled = pending;
      query<HTMLElement>('chat', '[data-bases-chat-status]').textContent = overview.chat_online ? 'Asistente disponible' : 'Asistente desconectado. Puedes consultar el texto de las bases.';
    };
    const readerControls = (busy = false) => {
      number.max = String(readerDocument.page_count);
      query<HTMLElement>('reader', '[data-bases-coverage]').textContent = coverage(readerDocument);
      panes.reader.querySelectorAll<HTMLButtonElement>('[data-page-step]').forEach(button => { button.disabled = busy || (Number(button.dataset.pageStep) < 0 ? currentPage <= 1 : currentPage >= readerDocument.page_count); });
      const original = query<HTMLAnchorElement>('reader', '[data-bases-original]'); original.hidden = !readerDocument.original_available;
      original.href = `${API_BASE}${base}/${readerDocument.id}/original.pdf${versionQuery(session)}#page=${currentPage}`;
    };
    const resetSearch = readingSearch(query('reader', '.reading-search'), base, session.versionId,
      () => readerDocument, (id, page) => void showPage(id, page, true), signal);
    const showPage = async (documentId: string, page: number, moveToText = false) => {
      const document = documents.find(d => d.id === documentId);
      if (!document || !Number.isInteger(page) || page < 1 || page > document.page_count) return;
      pageRequest?.abort(); pageRequest = new AbortController(); const active = pageRequest;
      if (readerDocument.id !== documentId) resetSearch();
      readerDocument = document; currentPage = page; readerOpened = true;
      session.readerDocument = documentId; session.readerPage = page;
      query<HTMLSelectElement>('reader', '[data-bases-select]').value = document.id;
      number.value = String(page); readerControls(true);
      query<HTMLElement>('reader', '#bases-page-error').hidden = true; number.removeAttribute('aria-invalid');
      query<HTMLElement>('reader', '[data-bases-page-label]').textContent = `${document.kind === 'pdf' ? 'Página PDF' : document.kind==='text' ? 'Fragmento de texto' : 'Fragmento Word'} ${page} de ${document.page_count}`;
      const text = query<HTMLElement>('reader', '[data-bases-text]'); text.textContent = 'Cargando el texto de la página…'; text.setAttribute('aria-busy', 'true');
      let tables=panes.reader.querySelector<HTMLElement>('[data-source-tables]');
      if(!tables){tables=globalThis.document.createElement('div');tables.dataset.sourceTables='';text.before(tables);}
      tables.replaceChildren();
      try {
        const value = await api('page', `${base}/${documentId}/pages/${page}${versionQuery(session)}`, AbortSignal.any([signal, active.signal]));
        if (!signal.aborted && !active.signal.aborted) {
          text.textContent = value.text || 'No se pudo recuperar texto legible de esta página. Comprueba el original en SEACE.';
          tables.innerHTML=sourceTables(value.layout);
        }
      } catch (error) { if (!signal.aborted && !active.signal.aborted) text.textContent = error instanceof Error ? error.message : 'No se pudo abrir la página. Intenta nuevamente.'; }
      finally {
        if (!signal.aborted && !active.signal.aborted) {
          text.removeAttribute('aria-busy'); readerControls();
          if (moveToText && !panes.reader.closest('[hidden]')) {
            const target=tables.querySelector<HTMLElement>('[role="region"]')||text;
            target.focus({ preventScroll: true }); target.scrollIntoView({ block: 'start', behavior: 'instant' });
          }
        }
      }
    };
    const openCitation=(documentId:string,page:number)=>{
      const source=overview.documents.find(document=>document.id===documentId);
      if(!source||!Number.isInteger(page)||page<1||page>source.page_count)return;
      if(documents.some(document=>document.id===documentId)){
        readerOpened=true;panes.openReader();void showPage(documentId,page,true);return;
      }
      if(!panes.activity||!panes.openActivity)return;
      activityRequest?.abort();activityRequest=new AbortController();const active=activityRequest;
      const host=panes.activity;host.hidden=false;
      host.innerHTML=`<details class="activity-source" open><summary>${e(sourceNames[source.name.split(' —')[0]!]||'Texto de SEACE')}</summary><p class="quiet">Lectura de actividad correspondiente a la versión seleccionada del expediente.</p><pre tabindex="0" aria-label="Texto de la actividad de SEACE" aria-busy="true">Consultando el texto conservado…</pre></details>`;
      panes.openActivity();const content=host.querySelector<HTMLPreElement>('pre')!;
      void api('page',`${base}/${documentId}/pages/${page}${versionQuery(session)}`,AbortSignal.any([signal,active.signal])).then(value=>{
        if(!signal.aborted&&!active.signal.aborted)content.textContent=value.text||'No se conservó texto legible. Consulta la fuente en SEACE.';
      }).catch(()=>{if(!signal.aborted&&!active.signal.aborted)content.textContent='No se pudo consultar este texto. Conservamos la referencia; vuelve a abrirla para reintentar.';}).finally(()=>{
        if(!signal.aborted&&!active.signal.aborted){content.removeAttribute('aria-busy');content.focus({preventScroll:true});host.scrollIntoView({block:'start'});}
      });
    };
    panes.reader.addEventListener('click',event=>{
      const button=(event.target as Element).closest<HTMLButtonElement>('[data-file-reading]');
      if(button)openCitation(button.dataset.fileReading!,1);
    },{signal});
    query<HTMLSelectElement>('summary', '[data-bases-select]').onchange = event => { summaryDocument = documents.find(d => d.id === (event.target as HTMLSelectElement).value)!; session.summaryDocument = summaryDocument.id; renderSummary(); };
    query<HTMLSelectElement>('reader', '[data-bases-select]').onchange = event => void showPage((event.target as HTMLSelectElement).value, 1, true);
    const memoryNote = document.createElement('p'); memoryNote.className = 'quiet';
    const newConversation = document.createElement('button'); newConversation.type = 'button'; newConversation.className = 'text-button';
    newConversation.textContent = 'Nueva conversación';
    messages.before(newConversation, memoryNote);
    newConversation.onclick = () => { if (startConversation(session, chatDocument.id)) memoryNote.textContent = 'Comenzamos otra conversación sobre estas bases.'; };
    const restore = () => {
      if (document.hidden || panes.chat.closest('[hidden]')) return;
      void restoreConversation(session, base, chatDocument.id, signal).then(() => {
        if (!signal.aborted && !memoryNote.textContent) memoryNote.textContent = 'Puedes retomar la conversación al recargar esta pestaña.';
      }).catch(() => { if (!signal.aborted) memoryNote.textContent = 'No se pudo recuperar el historial. Puedes continuar la consulta y volver a intentarlo al abrir esta sección.'; });
    };
    document.addEventListener('kipu:visibility', restore, { signal });
    chatSelect.onchange = () => { chatDocument = findDocument(chatSelect.value); session.chatDocument = chatDocument.id; renderChat(); restore(); };
    query<HTMLFormElement>('reader', '[data-bases-page-form]').onsubmit = event => {
      event.preventDefault(); const page = Number(number.value);
      if (!Number.isInteger(page) || page < 1 || page > readerDocument.page_count) {
        number.setAttribute('aria-invalid', 'true'); const error = query<HTMLElement>('reader', '#bases-page-error'); error.hidden = false;
        error.textContent = `Escribe un número entero entre 1 y ${readerDocument.page_count}.`; number.focus(); return;
      }
      void showPage(readerDocument.id, page, true);
    };
    panes.reader.querySelectorAll<HTMLButtonElement>('[data-page-step]').forEach(button => { button.onclick = () => void showPage(readerDocument.id, currentPage + Number(button.dataset.pageStep), true); });
    panes.reader.addEventListener('bases-reader-open', () => { if (!readerOpened) void showPage(readerDocument.id, currentPage); }, { signal });
    for (const root of [panes.summary, panes.chat]) root.addEventListener('click', event => {
      const citation = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-bases-document]');
      if (citation)openCitation(citation.dataset.basesDocument!,Number(citation.dataset.basesPage));
    }, { signal });
    panes.chat.querySelectorAll<HTMLButtonElement>('[data-question]').forEach(button => { button.onclick = () => { session.draft = input.value = button.dataset.question!; safeDraft(); input.focus(); }; });
    query<HTMLButtonElement>('chat', '[data-bases-availability]').onclick = async event => {
      const button = event.currentTarget as HTMLButtonElement; button.disabled = true;
      try { const updated = await api('bases', base+versionQuery(session), signal); overview.chat_online = updated.chat_online; renderAvailability(); }
      catch { query<HTMLElement>('chat', '[data-bases-chat-status]').textContent = 'No se pudo actualizar la disponibilidad. Intenta nuevamente.'; }
      finally { if (!signal.aborted) button.disabled = false; }
    };
    const renderChat = () => {
      if (signal.aborted) return;
      const entries = session.exchanges.filter(entry => entry.documentId === chatDocument.id && entry.versionId===session.versionId);
      const keys = new Set(entries.map(entry => entry.key));
      messages.querySelectorAll<HTMLElement>('[data-exchange]').forEach(node => { if (!keys.has(node.dataset.exchange!)) node.remove(); });
      for (const entry of entries) {
        let node = messages.querySelector<HTMLElement>(`[data-exchange="${entry.key}"]`);
        if (!node) {
          node = document.createElement('article'); node.className = 'bases-exchange'; node.dataset.exchange = entry.key;
          node.innerHTML = `<h3>${e(entry.question)}</h3><div data-answer></div>`; messages.append(node);
        }
        const revision = `${entry.state}:${entry.error || ''}`;
        if (node.dataset.revision === revision) continue;
        node.dataset.revision = revision;
        const answer = node.querySelector<HTMLElement>('[data-answer]')!;
        if (entry.answer) answer.innerHTML = entry.answer.message
          ? `<p class="bases-chat-answer">${e(entry.answer.message)}</p>${entry.answer.claims.length ? `<details class="bases-chat-sources"><summary>Ver ${entry.answer.claims.length} referencia${entry.answer.claims.length === 1 ? '' : 's'} en las bases</summary>${renderClaims(entry.answer, entry.documentId, 4)}</details>` : ''}${entry.answer.references?.length ? `<details class="bases-chat-sources"><summary>Fuentes del expediente en SEACE</summary>${entry.answer.references.map(reference=>`<div class="bid-evidence"><h4>${e(reference.label)}</h4><blockquote>${e(reference.quote)}</blockquote><p class="quiet">${reference.observed_at ? `Observado: ${e(reference.observed_at)}` : 'Fecha por verificar'}</p><a href="${e(safeSource(reference.url))}" target="_blank" rel="noopener noreferrer">Consultar fuente</a></div>`).join('')}</details>` : ''}`
          : renderClaims(entry.answer, entry.documentId, 4);
        else answer.textContent = entry.error || 'Esperando la respuesta del asistente…';
        if (entry.state === 'failed' && entry.httpStatus === 503) overview.chat_online = false;
      }
      const latest = entries.at(-1);
      newConversation.disabled = Boolean(pendingExchange(session));
      requestStatus.textContent = !latest ? '' : latest.state === 'sending' ? 'Enviando consulta…'
        : latest.state === 'complete' ? 'Respuesta lista' : latest.state === 'failed' ? 'Consulta sin completar'
        : latest.error ? 'Comprobación pendiente' : latest.state === 'running' ? 'Preparando una respuesta con referencias…' : 'Consulta en cola…';
      if (input.value !== session.draft) input.value = session.draft;
      query<HTMLElement>('chat', '[data-bases-suggestions]').hidden = entries.length > 0;
      renderAvailability();
    };
    session.listeners.add(renderChat);
    signal.addEventListener('abort', () => session.listeners.delete(renderChat), { once: true });
    const watching = watchQuestion({ session, base, signal,
      visible: () => !document.hidden && navigator.onLine !== false && !panes.chat.closest('[hidden]') && !document.querySelector('dialog[open]') });
    for (const type of ['visibilitychange', 'kipu:visibility']) document.addEventListener(type, watching.wake, { signal });
    for (const type of ['online', 'offline']) window.addEventListener(type, watching.wake, { signal });
    query<HTMLFormElement>('chat', '[data-bases-form]').onsubmit = async event => {
      event.preventDefault(); if (send.disabled) return;
      if (!safeDraft()) return;
      await submitQuestion(session, base, chatDocument.id);
    };
    const extracts = query<HTMLDetailsElement>('summary', '[data-bases-extracts]');
    let userToggledExtracts = false;
    extracts.querySelector('summary')!.addEventListener('click', () => { userToggledExtracts = true; }, { signal });
    briefController = bidBrief(query<HTMLElement>('summary', '[data-bid-brief]'), recordId, signal,
      openCitation,
      structured => {
        if (!userToggledExtracts && !extracts.contains(document.activeElement)) extracts.open = !structured;
      });
    renderSummary(); renderChat(); readerControls(); restore();
    if (!panes.reader.closest('[hidden]')) void showPage(readerDocument.id, currentPage);
  } catch (error) { if (!signal.aborted) empty(error instanceof Error ? error.message : 'No se pudo consultar la lectura de las bases. Intenta nuevamente.'); }
}
