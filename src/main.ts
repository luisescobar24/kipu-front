import './ui/theme.css';
import './intelligence.css';
import './bases.css';
import './bid-brief.css';
import './record.css';
import './market.css';
import './offer.css';
import './ui/workspace.css';
import './ui/opportunities.css';
import './ui/decision.css';
import { mountSourceVersions } from './application/source-versions';
import { mountOfferReviewer } from './application/offer-reviewer';
import { mountBases } from './bases';
import { mountProcedure } from './application/procedure-resources';
import { renderShell } from './views/shell';
import { renderOpportunityRow } from './views/opportunity-row';
import { el } from './ui/dom';
import { icon } from './ui/icons';
import { watchIntelligence } from './application/intelligence-watch';
import { updateIntelligenceView } from './views/intelligence-view';
import { recordFromHash, recordHref, recordSections, recordView, routeFromHash } from './application/navigation';
import type { AppRoute, BrowseRoute, RecordSection } from './application/navigation';
import { recordReturnLink, renderRecordPage, selectRecordSection } from './views/record-page';
import { dashboardController } from './application/dashboard-controller';
import { commercialWorkspace } from './application/commercial-workspace';
import { renderCommercial, renderOperations } from './views/dashboards';
import { API_BASE, api, ApiError, configurationError, downloadCsv, listingRevision } from './api';
import { showContinuity } from './application/continuity';
import { DEFAULT_FILTERS, dateTime, escapeHtml as e, number, queryParams, readSaved, resultUnit, validateDates } from './format';
import type { CollectorStatus, Filters, Metadata, Page, Procurement, Summary } from './types';

let filters: Filters = { ...DEFAULT_FILTERS };
let metadata: Metadata | null = null;
let metadataInProgress = false;
let currentPage: Page | null = null;
let returnAction: {id:string; action:string} | null = null;
let request: AbortController | null = null;
let refreshInProgress = false;
let statusInProgress = false;
let nextStatusCheck = 0;
let pollInProgress = false;
let lastDataRead: string | null = null;
let confirmedRevision: string | null = null;
let retryAt = 0;
let failures = 0;
let lastExport: { query: string; at: number } | null = null;
let exporting = false;
let detailRequest: AbortController | null = null;
let activeRecordId: string | null = null;
let activeRecord: Procurement | null = null;
let basesStarted = false;
let intelligenceStarted = false;
function mountDocumentFeatures(root:HTMLElement,recordId:string,signal:AbortSignal) {
  mountOfferReviewer(root.querySelector('[data-offer-review]')!,recordId,signal);
  mountSourceVersions(root,recordId,signal,()=>{
    basesStarted=false;
    root.querySelector('[data-offer-review]')?.dispatchEvent(new Event('offer-source-changed'));
    changeRecordSection(recordFromHash(location.hash)?.section||'general',false);
  });
}
let lastBrowseRoute: BrowseRoute = 'opportunities';
const browsePositions = new Map<BrowseRoute, number>();
let toastTimer: ReturnType<typeof setTimeout>;

el('#app').innerHTML = renderShell();

function toast(message: string) {
  el('#toast').textContent = message; el('#toast').hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { el('#toast').hidden = true; }, 4000);
}
function showDialog(html: string) {
  el('#dialog-body').innerHTML = html;
  const dialog = el<HTMLDialogElement>('#dialog');
  if (!dialog.open) dialog.showModal();
  document.dispatchEvent(new Event('kipu:visibility'));
}
el<HTMLDialogElement>('#dialog').addEventListener('close', () => document.dispatchEvent(new Event('kipu:visibility')));
el('#dialog-close').onclick = () => el<HTMLDialogElement>('#dialog').close();
el<HTMLDialogElement>('#dialog').addEventListener('click', event => { if (event.target === event.currentTarget) el<HTMLDialogElement>('#dialog').close(); });

function renderSummary(summary: Summary) {
  const metrics = [
    ['Resultados en la selección', number(summary.total), resultUnit(summary.total, summary.unit)],
    ['Entidades convocantes', number(summary.entities), 'en los resultados filtrados'],
    ['Con coincidencia médica', number(summary.medical), `${number(summary.review)} con términos por revisar`],
  ];
  el('#metrics').innerHTML = metrics.map(([label, value, hint], index) => `<article class="metric ${index === 0 ? 'featured' : ''}"><p>${label}</p><strong>${value}</strong><span>${hint}</span></article>`).join('');
  el('#chart-title').textContent = filters.dataset === 'historico' ? 'Procesos por año de convocatoria' : filters.dataset === 'all' ? 'Procesos por mes de publicación' : 'Publicaciones por mes';
  const max = Math.max(...summary.series.map(item => item.total), 1);
  el('#chart').innerHTML = summary.series.length ? `<div class="bar-chart" role="img" aria-label="${e(summary.series.map(item => `${item.label || 'Sin fecha'}: ${item.total}`).join('; '))}">${summary.series.map(item => `<div class="bar-column" title="${e(item.label || 'Sin fecha')}: ${number(item.total)}"><span class="bar-value">${number(item.total)}</span><div class="bar-track"><div class="bar"></div></div><span class="bar-label">${e(item.label || 'S/f')}</span></div>`).join('')}</div>` : '<p class="quiet">Sin datos para representar.</p>';
  el('#chart').querySelectorAll<HTMLElement>('.bar').forEach((bar, index) => {
    bar.style.height = Math.max(summary.series[index].total / max * 100, 3) + '%';
  });
  el('#top-entities').innerHTML = summary.top_entities.length ? summary.top_entities.map((item, index) => `<li><span class="entity-rank">0${index + 1}</span><span>${e(item.entity)}</span><strong>${number(item.total)}</strong></li>`).join('') : '<li class="quiet">Sin entidades en esta selección.</li>';
}
function renderPage(page: Page) {
  const rows = el('#records');
  const focusedLink = rows.contains(document.activeElement)
    ? (document.activeElement as HTMLElement).closest<HTMLAnchorElement>('a[data-record-action]') : null;
  const focusedRecord = focusedLink?.dataset.record;
  const focusedAction = focusedLink?.dataset.recordAction;
  const openedRows=new Set(Array.from(rows.querySelectorAll<HTMLDetailsElement>('[data-row-options][open]')).map(menu=>menu.dataset.rowOptions));
  const focusedMenu=(document.activeElement as HTMLElement)?.closest<HTMLDetailsElement>('[data-row-options]')?.dataset.rowOptions;
  currentPage = page;
  el('#results-count').textContent = `${number(page.total)} ${resultUnit(page.total, page.unit)} · ${filters.q.trim() || 'Solo coincidencias médicas'}`;
  rows.innerHTML = page.items.map(record => renderOpportunityRow(record,page.antecedents?.[record.id])).join('');
  rows.querySelectorAll<HTMLDetailsElement>('[data-row-options]').forEach(menu=>{
    menu.open=openedRows.has(menu.dataset.rowOptions);
    menu.addEventListener('keydown',event=>{if(event.key==='Escape'){menu.open=false;menu.querySelector<HTMLElement>('summary')?.focus();}});
    if(focusedMenu===menu.dataset.rowOptions&&!focusedLink)menu.querySelector<HTMLElement>('summary')?.focus({preventScroll:true});
  });
  el('#empty').hidden = page.total !== 0;
  const totalPages = Math.max(Math.ceil(page.total / page.page_size), 1);
  el('#page-info').textContent = page.total ? `${number((page.page - 1) * page.page_size + 1)}–${number(Math.min(page.page * page.page_size, page.total))} de ${number(page.total)}` : '0 resultados';
  el<HTMLButtonElement>('#previous').disabled = page.page <= 1;
  el<HTMLButtonElement>('#next').disabled = page.page >= totalPages || page.page >= 10000;
  el<HTMLButtonElement>('#export').disabled = exporting || !page.total;
  el('#records').querySelectorAll<HTMLElement>('[data-record]').forEach(link => { link.onclick = event => {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    returnAction = {id:link.dataset.record!,action:link.dataset.recordAction!};
    openRecord(link.dataset.record!, link.dataset.antecedents === 'true');
  }; });
  if (focusedRecord && focusedAction) {
    const replacement = Array.from(rows.querySelectorAll<HTMLAnchorElement>('a[data-record-action]'))
      .find(link => link.dataset.record === focusedRecord && link.dataset.recordAction === focusedAction);
    (replacement ?? el('#results-title')).focus({ preventScroll: true });
  }
}
async function refresh(background = false) {
  if (background && (refreshInProgress || el<HTMLDialogElement>('#dialog').open ||
      (!failures && (!currentPage || filters.dataset === 'historico' || filters.page !== 1)))) return;
  el('#filter-error').hidden = true;
  const error = validateDates(filters);
  if (error) { el('#filter-error').textContent = error; el('#filter-error').hidden = false; return; }
  request?.abort();
  const activeRequest = new AbortController();
  request = activeRequest;
  const signal = activeRequest.signal;
  refreshInProgress = true;
  const copy = el('#continuity');
  const preview = new AbortController();
  let previewStarted = false;
  function showSavedList() {
    if (!API_BASE || signal.aborted || preview.signal.aborted || previewStarted || !copy.hidden) return;
    previewStarted = true;
    void showContinuity(copy, AbortSignal.any([signal, preview.signal]));
  }
  // Keep the original API call alive during a cold start. Only Pages serves the preview.
  const slowStart = background ? undefined : window.setTimeout(showSavedList, 5000);
  if (!background) {
    confirmedRevision = null;
    copy.hidden = true;
    el('#data-sync').hidden = true;
    el('#error-state').hidden = true; el('#loading').hidden = false; el('#search-results').hidden = true;
    el<HTMLButtonElement>('#refresh').disabled = true;
  }
  try {
    const params = queryParams(filters);
    let revision: string | null = null;
    if (background && !failures && lastDataRead) {
      revision = await listingRevision(signal);
      if (signal.aborted || currentRoute !== 'opportunities' || document.hidden) return;
      if (revision && confirmedRevision === revision && Date.now() - Date.parse(lastDataRead) < 300000) return;
    }
    const [page, summary] = await Promise.all([api('records', `/api/v1/records?${params}`, signal), api('summary', `/api/v1/summary?${params}`, signal)]);
    if (signal.aborted) return;
    if (page.items.some(record => record.medical_mask <= 0)) throw Error('La respuesta incluye registros fuera del filtro médico. Vuelve a actualizar.');
    renderSummary(summary); renderPage(page); el('#search-results').hidden = false;
    confirmedRevision = revision;
    failures = retryAt = 0;
    preview.abort();
    copy.hidden = true;
    el('#error-state').hidden = true;
    lastDataRead = new Date().toISOString();
    el('#data-sync').textContent = `Consulta del ${dateTime(lastDataRead)}`;
    if (filters.dataset !== 'historico' && filters.page === 1) {
      const interval = document.createElement('span');
      interval.className = 'sr-only';
      interval.textContent = ' · Actualización automática cada 15 segundos.';
      el('#data-sync').append(interval);
    }
    el('#data-sync').hidden = false;
  } catch (error) {
    if (signal.aborted) return;
    const unavailable = !(error instanceof ApiError) || ['network','timeout','contract'].includes(error.kind)
      || error.status >= 500 || [402,429].includes(error.status);
    if (!unavailable) failures = retryAt = 0;
    if (unavailable) {
      failures = Math.min(6, failures + 1);
      retryAt = Date.now() + Math.max(30000 * 2 ** (failures - 1),
        error instanceof ApiError ? (error.retryAfterSeconds ?? 0) * 1000 : 0);
    }
    if (background && currentPage && !el('#search-results').hidden) {
      el('#data-sync').textContent = `No pudimos actualizar ahora. Conservamos los resultados${lastDataRead ? ` de ${dateTime(lastDataRead)}` : ''}.`;
      el('#data-sync').hidden = false;
      return;
    }
    el('#error-state').innerHTML = `<h3>${API_BASE ? 'No pudimos cargar la información' : 'Conexión con datos en preparación'}</h3><p>${e(error instanceof Error ? error.message : 'Error inesperado.')}</p>${API_BASE ? '<button class="button outline" id="retry">Volver a intentar</button>' : '<p>Puedes conocer la interfaz mientras se completa la puesta en marcha. No se muestran datos simulados.</p>'}`;
    el('#error-state').hidden = false;
    if (API_BASE) el('#retry').onclick = () => void refresh();
    if (unavailable) showSavedList();
    else { preview.abort(); copy.hidden = true; }
  } finally {
    window.clearTimeout(slowStart);
    if (request === activeRequest) {
      refreshInProgress = false;
      el('#loading').hidden = true;
      el<HTMLButtonElement>('#refresh').disabled = false;
    }
  }
}
function syncForm() {
  for (const [key, value] of Object.entries(filters)) {
    const field = document.querySelector<HTMLInputElement | HTMLSelectElement>(`#filters [name="${key}"]`);
    if (field) field.value = String(value);
  }
  el<HTMLSelectElement>('#sort').value = filters.sort;
  el('#dataset-title').textContent = { all: 'Convocatorias médicas', recientes: 'Publicaciones médicas de SEACE', historico: 'Archivo histórico' }[filters.dataset];
  setDatasetNote();
  const tags = [filters.entity, filters.year, filters.object,
    filters.category ? el<HTMLSelectElement>('#category').selectedOptions[0]?.text || 'Categoría seleccionada' : '',
    filters.date_from && 'Desde '+filters.date_from, filters.date_to && 'Hasta '+filters.date_to].filter(Boolean);
  el('#active-filters').textContent = tags.join(' · ');
  el('#active-filters').hidden = tags.length === 0;
  if ([filters.dataset !== 'all', filters.entity, filters.year, filters.object, filters.category, filters.date_from, filters.date_to].some(Boolean)) {
    el('.filter-panel').classList.add('show-advanced');
    el('#filters-toggle').setAttribute('aria-expanded', 'true');
    el('#filters-toggle').innerHTML = `Menos filtros ${icon('chevron')}`;
  } else {
    el('.filter-panel').classList.remove('show-advanced');
    el('#filters-toggle').setAttribute('aria-expanded','false');
    el('#filters-toggle').innerHTML = `Más filtros ${icon('chevron')}`;
  }
}
function setDatasetNote() {
  const history = metadata?.coverage.historico;
  el('#dataset-note').textContent = filters.dataset === 'all'
    ? `Una entrada por proceso, priorizando la publicación de SEACE más reciente. ${history && !history.complete ? 'El histórico tiene cobertura parcial. ' : ''}Confirma los plazos de participación en la fuente oficial.`
    : filters.dataset === 'recientes'
    ? 'Publicaciones detectadas en el buscador de SEACE. Su vigencia se confirma en la fuente oficial.'
    : history && !history.complete
      ? `Importación parcial del histórico de bienes${history.cutoff ? `, con corte de fuente al ${dateTime(history.cutoff)}` : ''}. Los resultados corresponden a lo cargado; no representan todos los procesos del archivo de origen.`
      : 'Procesos consolidados de bienes. La cobertura corresponde al archivo importado; no equivale al conteo de publicaciones recientes.';
}
el<HTMLFormElement>('#filters').onsubmit = event => {
  event.preventDefault();
  const data = new FormData(el<HTMLFormElement>('#filters'));
  filters = { ...filters, ...Object.fromEntries(data), page: 1 } as Filters;
  syncForm();
  void refresh();
};
el('#filters-toggle').onclick = () => {
  const expanded = el('.filter-panel').classList.toggle('show-advanced');
  el('#filters-toggle').setAttribute('aria-expanded', String(expanded));
  el('#filters-toggle').innerHTML = `${expanded ? 'Menos filtros' : 'Más filtros'} ${icon('chevron')}`;
};
el<HTMLFormElement>('#filters').onreset = () => { filters = { ...DEFAULT_FILTERS }; setTimeout(() => { syncForm(); void refresh(); }, 0); };
el<HTMLSelectElement>('#sort').onchange = event => { filters.sort = (event.target as HTMLSelectElement).value as Filters['sort']; filters.page = 1; void refresh(); };
el('#previous').onclick = () => { filters.page--; void refresh(); };
el('#next').onclick = () => { filters.page++; void refresh(); };
el('#refresh').onclick = () => { void refresh(); void loadStatus(); };
el('#export').onclick = async () => {
  const query = queryParams(filters).toString();
  if (exporting) return;
  if (lastExport?.query === query && Date.now() - lastExport.at < 30000) {
    toast('Ya descargaste esta selección. Espera 30 segundos para repetir la exportación.');
    return;
  }
  exporting = true;
  const button = el<HTMLButtonElement>('#export'); button.disabled = true;
  try { await downloadCsv(filters); lastExport = {query,at:Date.now()}; toast('La descarga está lista.'); }
  catch (error) { toast(error instanceof Error ? error.message : 'No se pudo exportar.'); }
  finally { exporting = false; button.disabled = !currentPage?.total; }
};

function openRecord(ident: string, focusAntecedents = false) {
  const destination = recordHref(ident, focusAntecedents ? 'analisis' : 'general');
  if (location.hash === destination) activateRoute('record', true);
  else location.hash = destination;
}

function changeRecordSection(section: RecordSection, focus = true) {
  if (!activeRecord || !detailRequest || detailRequest.signal.aborted) return;
  const root = el('#record-view');
  selectRecordSection(root, section);
  document.dispatchEvent(new Event('kipu:visibility'));
  if (section !== 'oferta' && !basesStarted) {
    basesStarted = true;
    void mountBases(activeRecord.id, {
      summary: root.querySelector<HTMLElement>('[data-bases-summary-pane]')!,
      reader: root.querySelector<HTMLElement>('[data-bases-reader-pane]')!,
      chat: root.querySelector<HTMLElement>('[data-bases-chat-pane]')!,
      activity:root.querySelector<HTMLElement>('[data-procedure-text]')!,
      openReader: () => navigateRecordSection('documentos'),
      openActivity:()=>navigateRecordSection('general'),
    }, detailRequest.signal);
  }
  if (section === 'analisis' && !intelligenceStarted) {
    intelligenceStarted = true;
    loadIntelligence(activeRecord.id, root.querySelector('[data-record-intelligence]')!, detailRequest.signal);
  }
  if (section === 'documentos') root.querySelector('[data-bases-reader-pane]')?.dispatchEvent(new Event('bases-reader-open'));
  document.title = `${recordSections.find(s => s.id === recordView(section))!.label} · ${activeRecord.nomenclature} · Kipu`;
  if (focus) {
    root.querySelector<HTMLElement>(`[data-record-panel="${section}"] h2`)?.focus({ preventScroll: true });
    const target = section === 'analisis' ? '[data-record-panel="analisis"]' : '.record-layout';
    root.querySelector(target)?.scrollIntoView({ block: 'start' });
  }
}

function navigateRecordSection(section: RecordSection) {
  if (!activeRecord) return;
  history.replaceState(history.state, '', recordHref(activeRecord.id, section));
  changeRecordSection(section);
}

async function loadRecordPage(ident: string, section: RecordSection, force = false) {
  const root = el('#record-view');
  if (!force && activeRecordId === ident && activeRecord) {
    if (detailRequest?.signal.aborted) { detailRequest = new AbortController(); basesStarted = false; intelligenceStarted = false; mountProcedure(root,ident,detailRequest.signal); mountDocumentFeatures(root,ident,detailRequest.signal); }
    root.querySelector('[data-record-return]')!.outerHTML = recordReturnLink(lastBrowseRoute);
    window.scrollTo(0, 0); changeRecordSection(section, section !== 'general');
    return;
  }
  detailRequest?.abort();
  const active = new AbortController(); detailRequest = active;
  activeRecordId = ident; activeRecord = null; basesStarted = false; intelligenceStarted = false;
  root.innerHTML = `${recordReturnLink(lastBrowseRoute)}<div class="record-loading" role="status" aria-busy="true"><h1>Convocatoria</h1><p>Consultando los datos de la publicación…</p><div class="record-skeleton"></div><div class="record-skeleton short"></div></div>`;
  window.scrollTo(0, 0);
  try {
    const record = await api('record', `/api/v1/records/${encodeURIComponent(ident)}`, active.signal);
    if (active.signal.aborted) return;
    // During a rolling deployment the detail endpoint can still lack the schedule fields.
    // A null supplied by the detail is authoritative, including a withdrawn deadline.
    const listed = currentPage?.antecedents?.[record.id];
    activeRecord = !('submission_deadline' in record) && listed?.submission_deadline && listed.observed_at
      ? {...record, submission_deadline: listed.submission_deadline, schedule_observed_at: listed.observed_at}
      : record;
    root.innerHTML = renderRecordPage(activeRecord, lastBrowseRoute);
    mountProcedure(root,record.id,active.signal);
    mountDocumentFeatures(root,record.id,active.signal);
    root.querySelectorAll<HTMLAnchorElement>('[data-record-section]').forEach(link => {
      link.onclick = event => { if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; event.preventDefault(); navigateRecordSection(link.dataset.recordSection as RecordSection); };
    });
    root.querySelector<HTMLButtonElement>('[data-record-copy]')!.onclick = () => void copy(new URL(recordHref(record.id, recordFromHash(location.hash)?.section), location.href).href);
    root.querySelector<HTMLButtonElement>('[data-record-name]')!.onclick = () => void copy(record.nomenclature);
    const destination = recordFromHash(location.hash)?.section || section;
    changeRecordSection(destination, currentRoute === 'record' && destination !== 'general');
    if (currentRoute === 'record' && destination === 'general') root.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true });
  } catch (error) {
    if (!active.signal.aborted) {
      root.innerHTML = `${recordReturnLink(lastBrowseRoute)}<div class="record-error"><h1 tabindex="-1">No se pudo abrir la convocatoria</h1><p>${e(error instanceof Error ? error.message : 'Intenta nuevamente.')}</p><button class="button outline" data-record-retry>Volver a intentar</button></div>`;
      root.querySelector<HTMLButtonElement>('[data-record-retry]')!.onclick = () => void loadRecordPage(ident, section, true);
    }
  }
}
function loadIntelligence(ident: string, section: HTMLElement, signal: AbortSignal) {
  let received = false;
  watchIntelligence({
    signal, visible: () => currentRoute === 'record' && activeRecordId === ident && !document.hidden && section.isConnected && !section.closest('[hidden]'),
    load: async activeSignal => {
      const result = await api('intelligence', `/api/v1/records/${encodeURIComponent(ident)}/intelligence`, activeSignal);
      if (!['available', 'pending', 'not_enriched'].includes(result.status)) throw new Error('Respuesta de análisis no reconocida.');
      return result;
    },
    onResult: result => { if (section.isConnected) { received = true; updateIntelligenceView(section, result); } },
    onError: () => {
      if (!section.isConnected) return;
      if (!received) section.innerHTML = '<h3>Histórico y análisis comercial</h3><p class="quiet">El análisis histórico no está disponible en este momento. Puedes consultar el detalle de la convocatoria en SEACE.</p>';
      else if (!section.querySelector('[data-intelligence-retry]')) {
        const notice = document.createElement('p'); notice.className = 'quiet'; notice.dataset.intelligenceRetry = '';
        notice.textContent = 'Actualización pendiente. Se conservan los antecedentes de la última lectura.'; section.append(notice);
      }
    },
  });
}
async function copy(value: string) {
  try { await navigator.clipboard.writeText(value); toast('Copiado al portapapeles.'); }
  catch { toast('El navegador no permite copiar automáticamente. Selecciona el texto para copiarlo.'); }
}
el('#save-search').onclick = () => {
  const saved = readSaved();
  const data = new FormData(el<HTMLFormElement>('#filters'));
  const selection = { ...filters, ...Object.fromEntries(data), page: 1 } as Filters;
  if (validateDates(selection)) { toast(validateDates(selection)!); return; }
  try {
    const signature = JSON.stringify(selection);
    localStorage.setItem('kipu.saved.v1', JSON.stringify([selection, ...saved.filter(item => JSON.stringify(item) !== signature)].slice(0, 5)));
    toast('Búsqueda guardada en este navegador.');
  } catch { toast('No pudimos guardar la búsqueda en este navegador.'); }
};
el('#saved-open').onclick = () => {
  const saved = readSaved();
  showDialog(`<h2 id="dialog-title">Mis búsquedas</h2><p class="quiet">Hasta cinco búsquedas guardadas en este navegador. Los avisos por correo se configuran por separado.</p><div class="saved-list">${saved.length ? saved.map((item, index) => `<div><button class="saved-search" data-saved="${index}"><strong>${e(item.q || item.entity || 'Todas las oportunidades')}</strong><span>${{ all: 'Todas las fuentes', recientes: 'Publicaciones de SEACE', historico: 'Archivo histórico' }[item.dataset]} · ${e(item.year || 'Todos los años')} · ${item.medical === 'match' ? 'Coincidencia médica' : item.medical === 'review' ? 'Por revisar' : 'Todas'}</span></button><button class="text-button" data-delete="${index}" aria-label="Eliminar búsqueda ${index + 1}">Eliminar</button></div>`).join('') : '<div class="empty-state"><h3>Aquí aparecerán tus búsquedas</h3><p>Elige tus filtros y pulsa «Guardar búsqueda».</p></div>'}</div>`);
  document.querySelectorAll<HTMLButtonElement>('[data-saved]').forEach(button => {
    button.onclick = () => {
      filters = { ...DEFAULT_FILTERS, ...saved[Number(button.dataset.saved)], medical: 'match', page: 1 };
      syncForm();
      el<HTMLDialogElement>('#dialog').close();
      if (currentRoute === 'opportunities') {
        window.scrollTo(0, 0);
        void refresh();
      } else {
        returnAction = null;
        browsePositions.set('opportunities', 0);
        applySavedSearch = true;
        location.hash = '#/oportunidades';
      }
    };
  });
  document.querySelectorAll<HTMLButtonElement>('[data-delete]').forEach(button => { button.onclick = () => { try { localStorage.setItem('kipu.saved.v1', JSON.stringify(saved.filter((_, i) => i !== Number(button.dataset.delete)))); el('#saved-open').click(); } catch { toast('No se pudo eliminar.'); } }; });
};
const alertsInfo = () => showDialog(`<h2 id="dialog-title">Alertas de nuevas convocatorias</h2><p>Kipu avisa a los destinatarios registrados cuando detecta una nueva convocatoria con «Coincidencia médica», aunque la publicación se haya recuperado con demora.</p><ol class="steps"><li><strong>Coincidencia médica.</strong><span>Se utiliza el diccionario y el criterio de la lista principal. Las publicaciones que quedan únicamente «por revisar» no generan correos.</span></li><li><strong>Recibe el aviso.</strong><span>El correo incluye la entidad, la descripción, las coincidencias del diccionario, las horas de publicación y detección, y un enlace al detalle.</span></li><li><strong>Revisa la oportunidad.</strong><span>Confirma las especificaciones y los plazos en SEACE antes de participar.</span></li></ol><div class="detail-note">Todos los destinatarios reciben las mismas alertas. No se aplican filtros por empresa ni palabras clave individuales. TI administra las altas y bajas. Los avisos no caducan por antigüedad y no se duplican por volver a revisar la misma publicación. Se intenta revisar cada minuto; las respuestas o restricciones de SEACE y la entrega de correo pueden causar demoras. El histórico y la base inicial no generan avisos.</div>`);
el('#alerts-info').onclick = alertsInfo;
el('#help-open').onclick = () => {
  showDialog(`<h2 id="dialog-title">Cómo usar Kipu</h2>
    <ol class="steps">
      <li><strong>Encuentra una convocatoria médica</strong><span>Combina producto, entidad o código en cualquier orden. Prueba con <strong>jeringas EsSalud</strong>. Usa comillas para buscar una frase exacta, como “equipo de venoclisis”.</span></li>
      <li><strong>Decide si te conviene postular</strong><span>En Resumen, revisa el cierre de ofertas, los requisitos y los factores que dan puntos. Confirma el cronograma en SEACE.</span></li>
      <li><strong>Comprueba las fuentes</strong><span>En Bases y chat, elige la versión y el documento. Puedes abrir las páginas citadas y consultar los adjuntos disponibles.</span></li>
      <li><strong>Revisa tus archivos</strong><span>Mi oferta compara los documentos en este navegador. Comprueba personalmente las alertas antes de presentar la oferta.</span></li>
    </ol><div class="dialog-actions"><a class="button outline" data-system-status href="#/estado">${icon('activity')} Estado del sistema</a></div>`);
  el('[data-system-status]').onclick = () => el<HTMLDialogElement>('#dialog').close();
};

let lastStatus: CollectorStatus | null = null;
async function loadStatus() {
  if (statusInProgress) return;
  statusInProgress = true;
  nextStatusCheck = Date.now() + 60000;
  try {
    lastStatus = await api('collector', '/api/v1/collector/status');
    const errors = lastStatus.runtime.last_cycle_ok===false || !!lastStatus.source_access || Object.values(lastStatus.objects).some(state => !!state.ultimo_error);
    el('#worker-dot').className = `status-dot ${lastStatus.worker_online && !errors ? '' : 'neutral'}`;
    el('#worker-label').textContent = !lastStatus.worker_online ? 'Seguimiento sin actividad reciente' : lastStatus.source_access ? 'Consultas SEACE en pausa' : errors ? 'Seguimiento con incidencias' : lastStatus.runtime.running ? 'Revisando SEACE' : `Seguimiento activo · cada ${Math.round(lastStatus.interval_seconds / 60)} min`;
    el('#coverage-open').title = lastStatus.note;
  } catch { el('#worker-label').textContent = 'Estado no disponible'; el('#worker-dot').className = 'status-dot neutral'; }
  finally { statusInProgress = false; }
}
async function coverageDialog() {
  if (!metadata) await loadMetadata();
  if (!lastStatus) await loadStatus();
  const history = metadata?.coverage.historico;
  const recent = metadata?.coverage.recientes;
  showDialog(`<h2 id="dialog-title">Fuentes y cobertura</h2><h3>Convocatorias recientes</h3><p>${e(recent?.note || 'Todavía no hay una cobertura reciente registrada en esta instalación.')}</p><div class="coverage-list">${lastStatus ? Object.entries(lastStatus.objects).map(([object, state]) => `<div><strong>${e(object)}</strong><span>Última lectura correcta: ${e(dateTime(state.ultima_exitosa))}</span><span>Período revisado: ${e(state.desde_revisado || '—')} a ${e(state.hasta_revisado || '—')}</span>${state.ultimo_error ? `<p class="field-error">${e(state.ultimo_error)}</p>` : ''}${state.periodo_sin_recuperar ? `<p class="field-error">Período sin recuperar: ${e(state.periodo_sin_recuperar.desde)} a ${e(state.periodo_sin_recuperar.hasta)}</p>` : ''}</div>`).join('') : '<p class="quiet">Estado del recolector no disponible.</p>'}</div><h3>Histórico de procesos consolidados</h3><p>${history ? `${number(history.imported || 0)} filas procesadas en la última importación. ${history.complete ? 'Importación completa del archivo de origen.' : 'Importación parcial; el conteo no representa todo el archivo de origen.'}` : 'Aún no se ha importado el histórico en esta instalación.'}</p>${history?.cutoff ? `<p>Corte de la fuente: ${e(dateTime(history.cutoff))}</p>` : ''}<p>${e(history?.note || '')}</p><div class="detail-note">La lista conjunta agrupa la misma entidad, nomenclatura completa y versión; conserva los reinicios como procesos distintos. La detección periódica puede tener demoras o interrupciones; publicar no significa que el proceso siga abierto.</div><div class="dialog-actions"><a class="button outline" href="https://www.gob.pe/oece" target="_blank" rel="noopener noreferrer">OECE ${icon('external')}</a><a class="text-button" href="https://contratacionesabiertas.oece.gob.pe/descargas" target="_blank" rel="noopener noreferrer">Datos abiertos oficiales ${icon('external')}</a></div>`);
}
const openCoverage = async () => {
  await coverageDialog();
  if (metadata?.notes.length) el('#dialog-body').querySelector('.dialog-actions')?.insertAdjacentHTML('beforebegin',
    `<h3>Productos y límites de cobertura</h3>${metadata.notes.map(note => `<p>${e(note)}</p>`).join('')}`);
};
el('#coverage-open').onclick = openCoverage;
el('#footer-coverage').onclick = openCoverage;

async function loadMetadata() {
  if (metadataInProgress) return;
  metadataInProgress = true;
  const feedback = el('#metadata-status');
  const retry = el<HTMLButtonElement>('#metadata-retry');
  const retryHadFocus = document.activeElement === retry;
  retry.disabled = true;
  try {
    const value = await api('metadata', '/api/v1/metadata');
    el('#year').innerHTML = '<option value="">Todos los años</option>' + value.years.map(year => `<option>${year}</option>`).join('');
    el('#category').innerHTML = '<option value="">Todas las categorías</option>' + value.dictionary.categorias.map((category, index) => `<option value="${index}">${e(category.nombre)}</option>`).join('');
    el<HTMLSelectElement>('#year').value = filters.year;
    el<HTMLSelectElement>('#category').value = filters.category;
    metadata = value;
    setDatasetNote();
    if (retryHadFocus && (document.activeElement === retry || document.activeElement === document.body)) {
      el('#filters-toggle').focus({ preventScroll: true });
    }
    feedback.hidden = true; retry.hidden = true;
  } catch {
    feedback.textContent = 'No pudimos cargar los años y categorías. Puedes seguir buscando por texto o reintentar estos filtros.';
    feedback.hidden = false; retry.hidden = false;
  } finally {
    metadataInProgress = false; retry.disabled = false;
  }
}
el('#metadata-retry').onclick = () => { void loadMetadata(); };

async function init() {
  if (configurationError()) { el('#worker-label').textContent = 'Pendiente de conexión'; }
  await Promise.allSettled([refresh(), loadStatus(), loadMetadata()]);
}
// Keep links sent in existing email alerts usable on GitHub Pages.
const legacyRecord = new URLSearchParams(location.search).get('registro');
if (legacyRecord && /^[a-zA-Z0-9_:-]{1,100}$/.test(legacyRecord) && !recordFromHash(location.hash)) {
  const url = new URL(location.href); url.searchParams.delete('registro'); url.hash = recordHref(legacyRecord);
  history.replaceState(history.state, '', url);
}
let currentRoute: AppRoute = routeFromHash(location.hash) ?? 'opportunities';
let searchStarted = false;
let applySavedSearch = false;
const commercialOverview = dashboardController({ root: el('#commercial-view'),
  load: signal => api('commercial', '/api/v1/intelligence/overview', signal),
  render: renderCommercial, onOpen: ident => { openRecord(ident, true); } });
const market = commercialWorkspace(el('#commercial-support'));
const commercial = { start() { commercialOverview.start(); market.start(); }, stop() { commercialOverview.stop(); market.stop(); } };
el('#commercial-view [data-dashboard-refresh]').addEventListener('click', () => market.refresh());
const operations = dashboardController({ root: el('#operations-view'),
  load: async signal => {
    const [collector, intelligence] = await Promise.all([
      api('collector', '/api/v1/collector/status', signal), api('intelligence_status', '/api/v1/intelligence/status', signal),
    ]);
    return { collector, intelligence };
  }, render: renderOperations, onOpen: ident => { void openRecord(ident); } });

function activateRoute(route: AppRoute, focus = false) {
  const previous = currentRoute;
  if (previous === 'record' && route !== 'record') detailRequest?.abort();
  if (previous !== 'record' && route === 'record') browsePositions.set(previous, window.scrollY);
  if (route !== 'record') lastBrowseRoute = route;
  currentRoute = route;
  const views = { opportunities: '#explorer-view', commercial: '#commercial-view', operations: '#operations-view', record: '#record-view' };
  for (const [key, selector] of Object.entries(views)) el(selector).hidden = key !== route;
  document.dispatchEvent(new Event('kipu:visibility'));
  document.querySelectorAll<HTMLAnchorElement>('[data-route]').forEach(link => {
    if (link.dataset.route === (route === 'record' ? lastBrowseRoute : route)) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current');
  });
  commercial.stop(); operations.stop();
  if (route === 'commercial') commercial.start();
  if (route === 'operations') operations.start();
  if (route === 'opportunities') {
    if (!searchStarted) { searchStarted = true; void init(); }
    else if (applySavedSearch) void refresh();
    if (applySavedSearch) window.scrollTo(0, 0);
    applySavedSearch = false;
  }
  if (route === 'record') {
    const record = recordFromHash(location.hash);
    if (record) void loadRecordPage(record.id, record.section);
    return;
  }
  if (focus) {
    el<HTMLDialogElement>('#dialog').close();
    el(views[route]).querySelector<HTMLElement>('h1')?.focus({ preventScroll: true });
  }
  document.title = `${route === 'opportunities' ? 'Oportunidades' : route === 'commercial' ? 'Análisis comercial' : 'Estado del sistema'} · Kipu`;
  if (previous === 'record') {
    const origin = returnAction;
    returnAction = null;
    if (route === 'opportunities' && origin) {
      const links = Array.from(el('#records').querySelectorAll<HTMLElement>('[data-record-action]'));
      const target = links.find(a=>a.dataset.record===origin.id && a.dataset.recordAction===origin.action);
      const menu = target?.closest('details');
      if (menu) menu.open = true;
      (target ?? el('#results-title')).focus({preventScroll:true});
    }
    requestAnimationFrame(() => {
      if (currentRoute===route) window.scrollTo(0, browsePositions.get(route) || 0);
    });
  }
}
activateRoute(currentRoute);
window.addEventListener('hashchange', () => { const route = routeFromHash(location.hash); if (route) activateRoute(route, true); });
document.addEventListener('click', event => {
  if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const anchor = (event.target as HTMLElement).closest<HTMLAnchorElement>('a[href]');
  if (!anchor || anchor.target === '_blank' || anchor.hasAttribute('download')) return;
  const url = new URL(anchor.href, location.href);
  const ident = url.searchParams.get('registro');
  if (url.origin === location.origin && url.pathname === location.pathname && ident && /^[a-zA-Z0-9_:-]{1,100}$/.test(ident)) {
    event.preventDefault(); openRecord(ident);
  }
});
async function pollUpdates() {
  if (currentRoute !== 'opportunities' || document.hidden || configurationError() || pollInProgress || Date.now() < retryAt) return;
  pollInProgress = true;
  try {
    // The collector targets a minute. A slow status request must never
    // prevent subsequent 15-second listing revision checks.
    if (Date.now() >= nextStatusCheck) void loadStatus();
    await refresh(true);
  } finally { pollInProgress = false; }
}
setInterval(() => { void pollUpdates(); }, 15000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) void pollUpdates(); });
window.addEventListener('online', () => { void pollUpdates(); });
