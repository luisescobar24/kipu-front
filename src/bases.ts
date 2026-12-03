import { API_BASE, api, ApiError } from './api';
import { escapeHtml as e } from './format';

export interface Citation { text: string; quote: string; document_id: string; name: string; kind: 'pdf' | 'docx'; page: number }
interface Answer { claims: Citation[]; message?: string; requires_review: boolean; coverage?: { unreadable: number[] } }
interface BasesDocument { id: string; name: string; kind: 'pdf' | 'docx'; page_count: number; unreadable: number[]; summary: Answer | null; summary_error: string | null; original_available: boolean }
interface Overview { status: string; documents: BasesDocument[]; chat_online: boolean }
interface Job { id: string; status: 'pending' | 'running' | 'complete' | 'failed'; answer?: Answer; error_code?: string }

export function renderClaims(answer: Answer): string {
  if (!answer.claims.length) return `<p>${e(answer.message || 'No se encontraron datos suficientes en los fragmentos analizados.')}</p>`;
  return `<ul class="bases-findings">${answer.claims.map(c => `<li><p>${e(c.text)}</p><span class="bases-source-name">${e(c.name)}</span><button type="button" class="text-button bases-citation" data-bases-document="${e(c.document_id)}" data-bases-page="${c.page}">${c.kind === 'pdf' ? 'Página PDF' : 'Fragmento Word'} ${c.page}</button><blockquote>${e(c.quote)}</blockquote></li>`).join('')}</ul>`;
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

export async function mountBases(recordId: string, root: HTMLElement, signal: AbortSignal): Promise<void> {
  root.className = 'bases-view';
  root.innerHTML = '<h3>Bases administrativas</h3><p class="quiet" role="status">Consultando la lectura de las bases…</p>';
  const base = `/api/v1/records/${encodeURIComponent(recordId)}/bases`;
  try {
    const overview = await api<Overview>(base, signal);
    if (signal.aborted) return;
    if (!overview.documents.length) {
      root.innerHTML = '<h3>Bases administrativas</h3><p class="quiet">Todavía no hay una lectura de las bases para esta convocatoria. La prueba inicial comprende cinco convocatorias; puedes consultar los documentos en SEACE.</p>';
      return;
    }
    root.innerHTML = `<h3>Bases administrativas</h3><label class="bases-label">Documento<select data-bases-select>${overview.documents.map(d => `<option value="${e(d.id)}">${e(d.name)}</option>`).join('')}</select></label><div data-bases-summary></div><details class="bases-reader"><summary>Consultar el texto por página</summary><div class="bases-page-controls"><label>Página o fragmento <input data-bases-number type="number" min="1" value="1"></label><button type="button" class="button outline" data-bases-read>Ver texto</button><a class="text-button" data-bases-original target="_blank" rel="noopener noreferrer" hidden>Abrir PDF original</a></div><p data-bases-page-label class="quiet"></p><pre data-bases-text>Elige una página o pulsa una referencia del resumen.</pre></details><details class="bases-chat"><summary>Preguntar sobre estas bases</summary><p class="quiet">Las respuestas se apoyan en fragmentos del documento seleccionado. Comprueba las citas antes de tomar una decisión.</p><div data-bases-messages role="log" aria-label="Conversación sobre las bases" aria-live="polite"></div><form data-bases-form><label class="bases-label">Tu pregunta<textarea data-bases-question rows="2" maxlength="1200" required placeholder="¿Qué experiencia debe acreditar el postor?"></textarea></label><div class="bases-chat-actions"><button class="button primary" type="submit" data-bases-send>Consultar las bases</button><span data-bases-chat-status role="status"></span></div></form></details>`;
    let selected = overview.documents[0]!;
    let pageDocument = selected;
    let history: string[] = [];
    let pageRequest: AbortController | null = null;
    const query = <T extends HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
    const number = query<HTMLInputElement>('[data-bases-number]');
    const status = query<HTMLElement>('[data-bases-chat-status]');
    const messages = query<HTMLElement>('[data-bases-messages]');
    const send = query<HTMLButtonElement>('[data-bases-send]');
    const select = query<HTMLSelectElement>('[data-bases-select]');
    const render = () => {
      number.max = String(selected.page_count); number.value = '1';
      query('[data-bases-summary]').innerHTML = `<p class="quiet">${selected.page_count} ${selected.kind === 'pdf' ? 'páginas del PDF' : 'fragmentos de Word sin paginación física'}${selected.unreadable.length ? ` · ${selected.unreadable.length} por revisar` : ''}</p><h4>Resumen ejecutivo</h4>${selected.summary ? '<p class="bases-draft">Borrador con referencias · análisis de fragmentos seleccionados</p>' + renderClaims(selected.summary) : '<p class="quiet">El resumen está pendiente de generación o revisión. Puedes consultar el texto disponible.</p>'}`;
      send.disabled = !overview.chat_online;
      status.textContent = overview.chat_online ? 'Asistente local disponible' : 'Asistente local desconectado';
      const original = query<HTMLAnchorElement>('[data-bases-original]'); original.hidden = !selected.original_available;
      original.href = `${API_BASE}${base}/${selected.id}/original.pdf#page=1`;
    };
    const showPage = async (documentId: string, page: number) => {
      const document = overview.documents.find(d => d.id === documentId);
      if (!document || !Number.isInteger(page) || page < 1 || page > document.page_count) return;
      pageDocument = document;
      number.max = String(document.page_count);
      pageRequest?.abort(); pageRequest = new AbortController();
      const active = pageRequest;
      const reader = query<HTMLDetailsElement>('.bases-reader'); reader.open = true;
      number.value = String(page);
      query('[data-bases-page-label]').textContent = `${document.kind === 'pdf' ? 'Página PDF' : 'Fragmento Word'} ${page} · ${document.name}`;
      query('[data-bases-text]').textContent = 'Cargando texto…';
      const link = query<HTMLAnchorElement>('[data-bases-original]'); link.hidden = !document.original_available;
      link.href = `${API_BASE}${base}/${documentId}/original.pdf#page=${page}`;
      try {
        const value = await api<{ text: string }>(`${base}/${documentId}/pages/${page}`, AbortSignal.any([signal, active.signal]));
        if (!signal.aborted && !active.signal.aborted) query('[data-bases-text]').textContent = value.text || 'No se pudo recuperar texto legible de esta página.';
      } catch (error) { if (!signal.aborted && !active.signal.aborted) query('[data-bases-text]').textContent = error instanceof Error ? error.message : 'No se pudo abrir la página.'; }
    };
    render();
    select.onchange = () => { pageRequest?.abort(); selected = overview.documents.find(d => d.id === select.value)!; pageDocument = selected; history = []; messages.replaceChildren(); query('[data-bases-page-label]').textContent = ''; query('[data-bases-text]').textContent = 'Elige una página o pulsa una referencia del resumen.'; render(); };
    query<HTMLButtonElement>('[data-bases-read]').onclick = () => void showPage(pageDocument.id, Number(number.value));
    root.addEventListener('click', event => {
      const citation = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-bases-document]');
      if (citation) { void showPage(citation.dataset.basesDocument!, Number(citation.dataset.basesPage)); query('.bases-reader').scrollIntoView({ block: 'nearest' }); }
    }, { signal });
    query<HTMLFormElement>('[data-bases-form]').onsubmit = async event => {
      event.preventDefault();
      if (send.disabled) return;
      const input = query<HTMLTextAreaElement>('[data-bases-question]'); const question = input.value.trim();
      if (!question) return;
      send.disabled = true; select.disabled = true; status.textContent = 'Enviando consulta…';
      const entry = document.createElement('article'); entry.className = 'bases-exchange';
      entry.innerHTML = `<h4>${e(question)}</h4><div data-answer><p class="quiet">Esperando al asistente local…</p></div>`;
      messages.append(entry);
      try {
        const job = await post<Job>(`${base}/chat`, { document_id: selected.id, question, history: history.slice(-3) }, signal);
        input.value = '';
        let finished = false;
        for (let attempt = 0; attempt < 150 && !signal.aborted; attempt++) {
          await pause(signal);
          const value = await api<Job>(`${base}/chat/${job.id}`, signal);
          status.textContent = value.status === 'running' ? 'Leyendo los fragmentos de estas bases…' : 'Consulta en espera…';
          if (value.status === 'failed') throw new Error('El asistente no pudo completar una respuesta con citas verificables. Puedes revisar el texto o intentar una pregunta más concreta.');
          if (value.status === 'complete' && value.answer) {
            entry.querySelector('[data-answer]')!.innerHTML = renderClaims(value.answer);
            history.push(question); finished = true; break;
          }
        }
        if (!finished && !signal.aborted) throw new Error('La respuesta está tardando más de lo previsto. Intenta nuevamente más tarde.');
      } catch (error) { if (!signal.aborted) entry.querySelector('[data-answer]')!.textContent = error instanceof Error ? error.message : 'No se pudo completar la consulta.'; }
      finally { if (!signal.aborted) { send.disabled = false; select.disabled = false; status.textContent = 'Consulta finalizada'; } }
    };
  } catch (error) {
    if (!signal.aborted) root.innerHTML = `<h3>Bases administrativas</h3><p class="quiet">${e(error instanceof Error ? error.message : 'No se pudo consultar la lectura de las bases.')}</p>`;
  }
}
