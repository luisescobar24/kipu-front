import { api, ApiError } from '../api';
import { escapeHtml as e } from '../format';

// The reader returns at most 56 characters before the match and 200 in total.
// Keep the original spelling for display, including any amounts in the source.
export function searchExcerpt(raw: string, term: string): string {
  const fold = (value: string) => value.replace(/[A-ZÁÉÍÓÚÜÑáéíóúü]/g, letter =>
    letter.toLowerCase().normalize('NFD').replace(/[\u0301\u0308]/g, '').normalize('NFC'));
  const start = fold(raw).indexOf(fold(term));
  if (!term || start < 0) return e(raw);
  let before = raw.slice(0, start);
  let after = raw.slice(start + term.length);
  if (Array.from(before).length >= 56) before = '…' + before.replace(/^\S*/, '');
  if (Array.from(raw).length >= 200) after = after.replace(/\S*$/, '').trimEnd() + '…';
  return e(before) + '<mark>' + e(raw.slice(start, start + term.length)) + '</mark>' + e(after);
}

export const readingSearchMarkup = `<details class="reading-search">
  <summary>Buscar en este documento</summary>
  <form role="search" aria-label="Texto del documento">
    <label for="reading-term">Palabra o frase</label>
    <div><input type="search" id="reading-term" required minlength="3" maxlength="80" autocomplete="off" placeholder="Plazo de entrega">
    <button class="button outline" type="submit">Buscar</button></div>
  </form>
  <p class="quiet">Solo se busca en el texto disponible. Verifica las páginas sin lectura en el original.</p>
  <p role="status"></p>
  <div data-reading-list></div>
  <button class="text-button" data-reading-next hidden type="button">Ver más resultados</button>
</details>`;

type Context = { id: string; kind: string; page_count: number };
export function readingSearch(root: HTMLElement, base: string, version: string | undefined,
  selected: () => Context, open: (id: string, page: number) => void, signal: AbortSignal) {
  const form = root.querySelector('form')!;
  const input = form.querySelector('input')!;
  const submit = form.querySelector('button')!;
  const status = root.querySelector<HTMLElement>('[role=status]')!;
  const list = root.querySelector<HTMLElement>('[data-reading-list]')!;
  const more = root.querySelector<HTMLButtonElement>('[data-reading-next]')!;
  let request: AbortController | undefined;
  let after = 0;

  function clear() {
    request?.abort();
    after = 0;
    submit.disabled = false;
    more.hidden = true;
    more.disabled = false;
    list.replaceChildren();
    status.textContent = '';
  }

  async function find(append: boolean) {
    if (!append) clear();
    const term = input.value.trim().replace(/\s+/g, ' ');
    if (term.length < 3) {
      status.textContent = 'Escribe al menos tres caracteres.';
      input.focus();
      return;
    }
    const doc = selected();
    const params = new URLSearchParams({ q: term });
    if (version) params.set('version_id', version);
    if (append) params.set('after', String(after));
    const active = request = new AbortController();
    const stop = AbortSignal.any([active.signal, signal]);
    submit.disabled = more.disabled = true;
    status.textContent = 'Buscando en el texto disponible…';
    try {
      const data = await api('reading_search', `${base}/${doc.id}/search?${params}`, stop);
      if (stop.aborted || doc.id !== selected().id) return;
      const label = doc.kind === 'pdf' ? 'Página' : 'Fragmento';
      const group = document.createDocumentFragment();
      let last = after;
      for (const hit of data.matches) {
        if (hit.position <= last || hit.position > doc.page_count) throw new Error('Página fuera del documento');
        last = hit.position;
        const item = document.createElement('button');
        item.type = 'button';
        item.innerHTML = `<strong>${label} ${last}</strong><span>${searchExcerpt(hit.excerpt, term)}</span>`;
        item.onclick = () => open(doc.id, hit.position);
        group.append(item);
      }
      const first = group.firstElementChild as HTMLButtonElement | null;
      list.append(group);
      after = last;
      more.hidden = !data.has_more || !first;
      status.textContent = !after ? 'Sin coincidencias en el texto disponible. Prueba con otra palabra.'
        : `${list.childElementCount} ${list.childElementCount === 1 ? 'resultado' : 'resultados'}${more.hidden ? '' : ' · Hay más'}`;
      if (append) first?.focus();
    } catch (error) {
      if (!stop.aborted) status.textContent = error instanceof ApiError && error.status === 429
        ? 'Se alcanzó el límite de búsquedas. Intenta más tarde o revisa el original.'
        : 'No se pudo buscar en esta versión. Vuelve a intentarlo o abre el original.';
    } finally {
      if (!stop.aborted) submit.disabled = more.disabled = false;
    }
  }

  input.oninput = clear;
  form.onsubmit = event => { event.preventDefault(); void find(false); };
  more.onclick = () => void find(true);
  return () => { clear(); input.value = ''; };
}
