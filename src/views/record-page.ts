import { dateTime, escapeHtml as e, money, safeSource } from '../format';
import { recordHref, recordSections, recordView, routePaths } from '../application/navigation';
import type { BrowseRoute, RecordSection } from '../application/navigation';
import type { Procurement } from '../types';
import { renderDeadline } from './deadline';
import { icon } from '../ui/icons';

const browseLabels: Record<BrowseRoute, string> = {
  opportunities: 'Volver a resultados', commercial: 'Volver al análisis', operations: 'Volver al estado del sistema',
};

export function recordReturnLink(origin: BrowseRoute): string {
  return `<a class="record-back" href="${routePaths[origin]}" data-record-return>${icon('arrow')} ${browseLabels[origin]}</a>`;
}

export function renderRecordPage(record: Procurement, origin: BrowseRoute): string {
  const classification = record.medical_mask ? 'Coincidencia médica' : record.review_mask ? 'Por revisar' : 'Sin coincidencia médica';
  return `${recordReturnLink(origin)}
    <header class="record-header">
      <div class="record-identity"><h1 tabindex="-1">${e(record.nomenclature)}</h1><p class="record-entity">${e(record.entity)}</p>
        <span class="badge ${record.medical_mask ? 'match' : record.review_mask ? 'review' : 'neutral'}">${classification}</span>
      </div>
      <div class="record-actions"><a class="record-official-link" href="${e(safeSource(record.source_url))}" target="_blank" rel="noopener noreferrer">Consultar en SEACE ${icon('external')}</a><details class="record-tools"><summary>Compartir</summary><button class="text-button" data-record-copy>Copiar enlace</button></details></div>
    </header>
    <div class="record-layout">
      <nav class="record-navigation" aria-label="Secciones de la convocatoria">
        ${recordSections.map(s => `<a href="${recordHref(record.id, s.id)}" data-record-section="${s.id}">${s.label}</a>`).join('')}
      </nav>
      <div class="record-content">
        <section data-record-panel="general" aria-label="Información general">
          <h2 class="sr-only" tabindex="-1">Información general</h2>
          <p class="record-description">${e(record.description)}</p>
          <dl class="record-facts">
            <div><dt>Cierre de ofertas · Lima</dt><dd data-decision-deadline>${renderDeadline(record.schedule_observed_at ? record.submission_deadline : null)}${record.schedule_observed_at && record.submission_deadline ? `<small>SEACE · observado el ${e(dateTime(record.schedule_observed_at))}</small>` : ''}</dd></div>
            <div><dt>Monto informado</dt><dd>${e(money(record.amount, record.currency))}</dd></div>
            <div><dt>${record.dataset === 'historico' ? 'Histórico consolidado' : 'Publicado en SEACE'}</dt><dd>${e(dateTime(record.published_at))}</dd></div>
          </dl>
          <div class="record-context"><span>${e(record.object)} · ${record.year || 'Año no informado'}</span>
            <a href="${recordHref(record.id,'analisis')}" data-record-section="analisis">Análisis comercial ${icon('arrow')}</a>
          </div>
        </section>
        <section class="record-panel" data-record-panel="analisis" aria-label="Análisis comercial de esta convocatoria" hidden>
          <div class="record-panel-heading"><h2 tabindex="-1">Análisis comercial</h2><p>Antecedentes, proveedores y precios observados.</p></div>
          <div data-record-intelligence class="intelligence-view"><p class="quiet" role="status">Consultando el expediente almacenado…</p></div>
        </section>
        <div data-source-versions></div>
        <section class="record-panel" data-record-panel="resumen" aria-label="Resumen ejecutivo" hidden>
          <div data-bases-summary-pane></div>
          <details class="record-activity" data-procedure-disclosure>
            <summary>Consultas, supervisión e historial de SEACE</summary>
            <section class="procedure-overview" data-procedure-scope="all"></section>
          </details>
          <details class="record-classification"><summary>Palabras y categorías identificadas</summary><div class="keywords">${record.evidence.length ? record.evidence.map(item => `<span>${e(item)}</span>`).join('') : '<p class="quiet">Sin coincidencias en el diccionario.</p>'}</div><p class="quiet">Las coincidencias del diccionario ayudan a encontrar publicaciones; no confirman su adecuación a tu empresa.</p></details>
          <details class="record-source-help"><summary>Cómo ubicar esta convocatoria en SEACE</summary><p>Si el enlace abre el buscador, utiliza la nomenclatura <strong>${e(record.nomenclature)}</strong>.</p><button type="button" class="text-button" data-record-name>Copiar nomenclatura</button></details>
          <section class="procedure-text" data-procedure-text hidden></section>
        </section>
        <div class="record-panel" data-bases-workspace hidden>
          <nav class="bases-modes" aria-label="Herramientas de las bases">
            <a href="${recordHref(record.id,'documentos')}" data-record-section="documentos">Leer documentos</a>
            <a href="${recordHref(record.id,'asistente')}" data-record-section="asistente">Preguntar</a>
          </nav>
          <section data-record-panel="documentos" aria-label="Bases y documentos" hidden><div data-bases-reader-pane></div></section>
          <section data-record-panel="asistente" aria-label="Consultar las bases" hidden><div data-bases-chat-pane></div></section>
        </div>
        <section class="record-panel" data-record-panel="oferta" aria-label="Revisar mi oferta" hidden><div data-offer-review></div></section>
      </div>
    </div>`;
}

export function selectRecordSection(root: HTMLElement, section: RecordSection): void {
  const view = recordView(section);
  root.querySelector<HTMLElement>('[data-bases-workspace]')!.hidden = view !== 'documentos';
  root.querySelectorAll<HTMLElement>('[data-record-panel]').forEach(panel => {
    const id = panel.dataset.recordPanel;
    panel.hidden = id !== section && !(view === 'resumen' && (id === 'general' || id === 'resumen'));
  });
  root.querySelectorAll<HTMLAnchorElement>('[data-record-section]').forEach(link => {
    const selected = link.closest('.record-navigation') ? view : section;
    if (link.dataset.recordSection === selected) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}
