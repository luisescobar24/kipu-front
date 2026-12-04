import { API_BASE, api, ApiError } from './api';
import { escapeHtml as e } from './format';
import { icon } from './ui/icons';

export interface Citation { text: string; quote: string; document_id: string; name: string; kind: 'pdf' | 'docx'; page: number }
interface Answer { claims: Citation[]; message?: string; requires_review: boolean }
interface BasesDocument { id: string; name: string; kind: 'pdf' | 'docx'; page_count: number; unreadable: number[]; summary: Answer | null; summary_error: string | null; original_available: boolean }
interface Processing { status: string; worker_online: boolean }
interface Overview { status: string; documents: BasesDocument[]; chat_online: boolean; processing?: Processing | null }
interface Job { id: string; status: 'pending' | 'running' | 'complete' | 'failed'; answer?: Answer; error_code?: string }
export interface BasesPanes { summary: HTMLElement; reader: HTMLElement; chat: HTMLElement; openReader: () => void }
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
  return `<ul class="bases-findings">${answer.claims.map(c => `<li><h${level}>${e(c.text)}</h${level}>${renderQuote(c.quote)}<div class="bases-evidence-source">${c.document_id !== selectedDocument ? `<span class="bases-source-name">${e(c.name)}</span>` : ''}<button type="button" class="text-button bases-citation" data-bases-document="${e(c.document_id)}" data-bases-page="${c.page}" aria-label="Ver ${c.kind === 'pdf' ? 'página PDF' : 'fragmento Word'} ${c.page} de ${e(c.name)}">Ver ${c.kind === 'pdf' ? 'página PDF' : 'fragmento Word'} ${c.page} ${icon('arrow')}</button></div></li>`).join('')}</ul>`;
}

async function post<T>(path: string, body: unknown, signal: AbortSignal): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.any([signal, AbortSignal.timeout(30000)]) });
  const value = await response.json();
  if (!response.ok) throw new ApiError(typeof value.detail === 'string' ? value.detail : 'No se pudo enviar la consulta.', response.status);
  return value as T;
}
function pause(signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) { reject(signal.reason); return; }
    const cancel = () => { clearTimeout(timer); reject(signal.reason); };
    const timer = setTimeout(() => { signal.removeEventListener('abort', cancel); resolve(); }, 3000);
    signal.addEventListener('abort', cancel, { once: true });
  });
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
  if (state && ['pending', 'running', 'retry'].includes(state.status) && !state.worker_online) return ['Lectura en espera', 'El proceso local de lectura no registra actividad reciente. La tarea se conserva en cola.'];
  switch (state?.status) {
    case 'pending': return ['En cola de lectura', 'Esta convocatoria está programada para descargar y leer sus bases administrativas. El texto y el resumen aparecerán al finalizar el procesamiento.'];
    case 'running': return ['Lectura en proceso', 'Se están descargando o leyendo las bases administrativas de esta convocatoria. Puedes actualizar esta sección para comprobar el avance.'];
    case 'retry': return ['Lectura pendiente de reintento', 'Hubo un inconveniente al descargar o leer las bases. La tarea está programada para volver a intentarse.'];
    case 'review': case 'complete': return ['Lectura por revisar', 'El procesamiento terminó sin una lectura publicable en esta sección. Requiere revisión; puedes consultar los documentos en SEACE.'];
    case 'unavailable': return ['No se pudo completar la lectura', 'Los intentos automáticos no pudieron recuperar una lectura de estas bases. Consulta los documentos originales en SEACE.'];
    default: return ['Lectura de bases no disponible', 'Todavía no hay una lectura de las bases para esta convocatoria. Puedes consultar los documentos en SEACE o actualizar esta sección más tarde.'];
  }
}

export async function mountBases(recordId: string, panes: BasesPanes, externalSignal: AbortSignal): Promise<void> {
  mounts.get(panes.summary)?.abort();
  const mount = new AbortController(); mounts.set(panes.summary, mount);
  const signal = AbortSignal.any([externalSignal, mount.signal]);
  const base = `/api/v1/records/${encodeURIComponent(recordId)}/bases`;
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
      setBody(kind, `<div class="bases-empty"><h3>${e(title)}</h3><p>${e(message)}</p><button class="button outline" type="button" data-bases-refresh>Actualizar lectura ${icon('refresh')}</button></div>`);
      panes[kind].querySelector<HTMLButtonElement>('[data-bases-refresh]')!.onclick = () => void mountBases(recordId, panes, externalSignal);
    }
  };
  try {
    const overview = await api<Overview>(base, signal);
    if (signal.aborted) return;
    if (!overview.documents.length) { const [title, message] = processingNotice(overview.processing); empty(message, title); return; }
    const selectMarkup = (kind: string) => `<label class="bases-label" for="bases-document-${kind}">Documento<select id="bases-document-${kind}" data-bases-select>${overview.documents.map(d => `<option value="${e(d.id)}">${e(d.name)}</option>`).join('')}</select></label>`;
    const coverage = (d: BasesDocument) => `${d.page_count} ${d.kind === 'pdf' ? 'páginas PDF' : 'fragmentos de Word sin paginación física'}${d.unreadable.length ? ` · ${d.unreadable.length} por revisar` : ''}`;
    setBody('summary', `<div class="bases-document-context">${selectMarkup('summary')}<div class="bases-availability"><p class="quiet" data-bases-coverage></p><button type="button" class="text-button" data-bases-summary-refresh>Actualizar resumen ${icon('refresh')}</button></div></div><div data-bases-summary></div>`);
    setBody('reader', `<div class="bases-document-context">${selectMarkup('reader')}<p class="quiet" data-bases-coverage></p></div><form class="bases-page-controls" data-bases-page-form><label for="bases-page-number">Página o fragmento<input id="bases-page-number" type="number" min="1" step="1" value="1" required aria-describedby="bases-page-error" data-bases-number></label><button type="submit" class="button outline">Ver texto</button><a class="text-button" data-bases-original target="_blank" rel="noopener noreferrer" hidden>Abrir PDF original ${icon('external')}</a></form><p id="bases-page-error" class="field-error" role="alert" hidden></p><div class="bases-reader-toolbar"><button class="button outline" type="button" data-page-step="-1">${icon('arrow')} Anterior</button><p data-bases-page-label role="status">Elige una página para comenzar.</p><button class="button outline" type="button" data-page-step="1">Siguiente ${icon('arrow')}</button></div><pre data-bases-text tabindex="0" aria-label="Texto de la página seleccionada">Elige una página o abre una referencia del resumen.</pre><div class="bases-reader-footer"><button class="button outline" type="button" data-page-step="-1">${icon('arrow')} Página anterior</button><button class="button outline" type="button" data-page-step="1">Página siguiente ${icon('arrow')}</button></div>`);
    setBody('chat', `<div class="bases-document-context">${selectMarkup('chat')}<div class="bases-availability"><span data-bases-chat-status role="status"></span><button type="button" class="text-button" data-bases-availability>Actualizar disponibilidad</button></div></div><div class="bases-conversation" data-bases-messages role="log" aria-label="Conversación sobre las bases" aria-live="polite"></div><div class="bases-suggestions" data-bases-suggestions><h3>Empieza por una condición concreta</h3><p>Las respuestas incluyen referencias a las bases. Verifica las citas antes de decidir.</p><button type="button" class="button outline" data-question="¿Cuál es el plazo de entrega?">Plazo de entrega ${icon('arrow')}</button><button type="button" class="button outline" data-question="¿Qué experiencia debe acreditar el postor?">Experiencia del postor ${icon('arrow')}</button></div><form class="bases-question-form" data-bases-form><label class="bases-label" for="bases-question">Tu pregunta<textarea id="bases-question" data-bases-question rows="4" maxlength="1200" required placeholder="¿Qué documentos debo presentar con la oferta?"></textarea></label><p class="quiet">Puedes seguir leyendo las bases mientras se prepara la respuesta.</p><div class="bases-chat-actions"><button class="button primary" type="submit" data-bases-send>Consultar las bases ${icon('arrow')}</button><span data-bases-request-status role="status"></span></div></form>`);
    const query = <T extends HTMLElement>(kind: keyof typeof headings, selector: string) => panes[kind].querySelector<T>(selector)!;
    let summaryDocument = overview.documents[0]!, readerDocument = summaryDocument, chatDocument = summaryDocument;
    let currentPage = 1, readerOpened = false, pending = false;
    let pageRequest: AbortController | null = null;
    let history: string[] = [];
    const number = query<HTMLInputElement>('reader', '[data-bases-number]');
    const messages = query<HTMLElement>('chat', '[data-bases-messages]');
    const input = query<HTMLTextAreaElement>('chat', '[data-bases-question]');
    const send = query<HTMLButtonElement>('chat', '[data-bases-send]');
    const chatSelect = query<HTMLSelectElement>('chat', '[data-bases-select]');
    const requestStatus = query<HTMLElement>('chat', '[data-bases-request-status]');
    const renderSummary = () => {
      query<HTMLElement>('summary', '[data-bases-coverage]').textContent = coverage(summaryDocument);
      query<HTMLElement>('summary', '[data-bases-summary]').innerHTML = summaryDocument.summary
        ? `<p class="bases-draft">Borrador para revisión. Comprueba las condiciones en las páginas citadas.</p>${renderClaims(summaryDocument.summary, summaryDocument.id)}`
        : '<div class="bases-empty"><h3>Resumen pendiente</h3><p>La lectura del documento está disponible. Puedes revisar las bases mientras se genera o revisa su resumen.</p><button type="button" class="button outline" data-bases-open-reader>Leer las bases</button></div>';
      query<HTMLButtonElement>('summary', '[data-bases-open-reader]')?.addEventListener('click', panes.openReader, { signal });
    };
    query<HTMLButtonElement>('summary', '[data-bases-summary-refresh]').onclick = async event => {
      const button = event.currentTarget as HTMLButtonElement; button.disabled = true;
      try {
        const updated = await api<Overview>(base, signal);
        const document = updated.documents.find(d => d.id === summaryDocument.id);
        if (!signal.aborted && document) { summaryDocument = document; renderSummary(); }
      } catch { if (!signal.aborted) query<HTMLElement>('summary', '[data-bases-coverage]').textContent = 'No se pudo actualizar. Se conserva la última lectura.'; }
      finally { if (!signal.aborted) button.disabled = false; }
    };
    const renderAvailability = () => {
      send.disabled = pending || !overview.chat_online; chatSelect.disabled = pending;
      query<HTMLElement>('chat', '[data-bases-chat-status]').textContent = overview.chat_online ? 'Asistente disponible' : 'Asistente desconectado. Puedes consultar el texto de las bases.';
    };
    const readerControls = (busy = false) => {
      number.max = String(readerDocument.page_count);
      query<HTMLElement>('reader', '[data-bases-coverage]').textContent = coverage(readerDocument);
      panes.reader.querySelectorAll<HTMLButtonElement>('[data-page-step]').forEach(button => { button.disabled = busy || (Number(button.dataset.pageStep) < 0 ? currentPage <= 1 : currentPage >= readerDocument.page_count); });
      const original = query<HTMLAnchorElement>('reader', '[data-bases-original]'); original.hidden = !readerDocument.original_available;
      original.href = `${API_BASE}${base}/${readerDocument.id}/original.pdf#page=${currentPage}`;
    };
    const showPage = async (documentId: string, page: number, moveToText = false) => {
      const document = overview.documents.find(d => d.id === documentId);
      if (!document || !Number.isInteger(page) || page < 1 || page > document.page_count) return;
      pageRequest?.abort(); pageRequest = new AbortController(); const active = pageRequest;
      readerDocument = document; currentPage = page; readerOpened = true;
      query<HTMLSelectElement>('reader', '[data-bases-select]').value = document.id;
      number.value = String(page); readerControls(true);
      query<HTMLElement>('reader', '#bases-page-error').hidden = true; number.removeAttribute('aria-invalid');
      query<HTMLElement>('reader', '[data-bases-page-label]').textContent = `${document.kind === 'pdf' ? 'Página PDF' : 'Fragmento Word'} ${page} de ${document.page_count}`;
      const text = query<HTMLElement>('reader', '[data-bases-text]'); text.textContent = 'Cargando el texto de la página…'; text.setAttribute('aria-busy', 'true');
      try {
        const value = await api<{ text: string }>(`${base}/${documentId}/pages/${page}`, AbortSignal.any([signal, active.signal]));
        if (!signal.aborted && !active.signal.aborted) text.textContent = value.text || 'No se pudo recuperar texto legible de esta página. Comprueba el original en SEACE.';
      } catch (error) { if (!signal.aborted && !active.signal.aborted) text.textContent = error instanceof Error ? error.message : 'No se pudo abrir la página. Intenta nuevamente.'; }
      finally {
        if (!signal.aborted && !active.signal.aborted) {
          text.removeAttribute('aria-busy'); readerControls();
          if (moveToText && !panes.reader.closest('[hidden]')) { text.focus({ preventScroll: true }); text.scrollIntoView({ block: 'start', behavior: 'instant' }); }
        }
      }
    };
    query<HTMLSelectElement>('summary', '[data-bases-select]').onchange = event => { summaryDocument = overview.documents.find(d => d.id === (event.target as HTMLSelectElement).value)!; renderSummary(); };
    query<HTMLSelectElement>('reader', '[data-bases-select]').onchange = event => void showPage((event.target as HTMLSelectElement).value, 1, true);
    chatSelect.onchange = () => { chatDocument = overview.documents.find(d => d.id === chatSelect.value)!; history = []; messages.replaceChildren(); query<HTMLElement>('chat', '[data-bases-suggestions]').hidden = false; requestStatus.textContent = ''; };
    query<HTMLFormElement>('reader', '[data-bases-page-form]').onsubmit = event => {
      event.preventDefault(); const page = Number(number.value);
      if (!Number.isInteger(page) || page < 1 || page > readerDocument.page_count) {
        number.setAttribute('aria-invalid', 'true'); const error = query<HTMLElement>('reader', '#bases-page-error'); error.hidden = false;
        error.textContent = `Escribe un número entero entre 1 y ${readerDocument.page_count}.`; number.focus(); return;
      }
      void showPage(readerDocument.id, page, true);
    };
    panes.reader.querySelectorAll<HTMLButtonElement>('[data-page-step]').forEach(button => { button.onclick = () => void showPage(readerDocument.id, currentPage + Number(button.dataset.pageStep), true); });
    panes.reader.addEventListener('bases-reader-open', () => { if (!readerOpened) void showPage(readerDocument.id, 1); }, { signal });
    for (const root of [panes.summary, panes.chat]) root.addEventListener('click', event => {
      const citation = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-bases-document]');
      if (citation) { readerOpened = true; panes.openReader(); void showPage(citation.dataset.basesDocument!, Number(citation.dataset.basesPage), true); }
    }, { signal });
    panes.chat.querySelectorAll<HTMLButtonElement>('[data-question]').forEach(button => { button.onclick = () => { input.value = button.dataset.question!; input.focus(); }; });
    query<HTMLButtonElement>('chat', '[data-bases-availability]').onclick = async event => {
      const button = event.currentTarget as HTMLButtonElement; button.disabled = true;
      try { const updated = await api<Overview>(base, signal); overview.chat_online = updated.chat_online; renderAvailability(); }
      catch { query<HTMLElement>('chat', '[data-bases-chat-status]').textContent = 'No se pudo actualizar la disponibilidad. Intenta nuevamente.'; }
      finally { if (!signal.aborted) button.disabled = false; }
    };
    query<HTMLFormElement>('chat', '[data-bases-form]').onsubmit = async event => {
      event.preventDefault(); if (send.disabled) return;
      const draft = input.value, question = draft.trim(); if (!question) return;
      pending = true; renderAvailability(); requestStatus.textContent = 'Enviando consulta…';
      const entry = document.createElement('article'); entry.className = 'bases-exchange';
      entry.innerHTML = `<h3>${e(question)}</h3><div data-answer><p class="quiet">Esperando la respuesta del asistente…</p></div>`;
      messages.append(entry); query<HTMLElement>('chat', '[data-bases-suggestions]').hidden = true;
      try {
        const job = await post<Job>(`${base}/chat`, { document_id: chatDocument.id, question, history: history.slice(-3) }, signal);
        if (input.value === draft) input.value = '';
        requestStatus.textContent = 'Consulta en cola…'; let finished = false;
        for (let attempt = 0; attempt < 150 && !signal.aborted; attempt++) {
          await pause(signal); const value = await api<Job>(`${base}/chat/${job.id}`, signal);
          requestStatus.textContent = value.status === 'running' ? 'Preparando una respuesta con referencias…' : 'Consulta en cola…';
          if (value.status === 'failed') throw new Error('No se pudo completar la respuesta con referencias verificables. Revisa las bases o intenta una pregunta más concreta.');
          if (value.status === 'complete' && value.answer) { entry.querySelector('[data-answer]')!.innerHTML = renderClaims(value.answer, chatDocument.id, 4); history.push(question); finished = true; requestStatus.textContent = 'Respuesta lista'; break; }
        }
        if (!finished && !signal.aborted) throw new Error('La respuesta está tardando más de lo previsto. Intenta nuevamente más tarde.');
      } catch (error) { if (!signal.aborted) { if (error instanceof ApiError && error.status === 503) overview.chat_online = false; entry.querySelector('[data-answer]')!.textContent = error instanceof Error ? error.message : 'No se pudo completar la consulta.'; requestStatus.textContent = 'Consulta sin completar'; } }
      finally { if (!signal.aborted) { pending = false; renderAvailability(); } }
    };
    renderSummary(); renderAvailability(); readerControls();
    if (!panes.reader.closest('[hidden]')) void showPage(readerDocument.id, 1);
  } catch (error) { if (!signal.aborted) empty(error instanceof Error ? error.message : 'No se pudo consultar la lectura de las bases. Intenta nuevamente.'); }
}
