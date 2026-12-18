import { icon } from '../ui/icons';

export function renderShell(): string {
  return `
  <header class="site-header"><div class="shell header-inner">
    <a class="brand" href="#/oportunidades" aria-label="Kipu, inicio"><span class="brand-mark">k<span></span></span><span>kipu<span class="brand-caption">Contratación pública</span></span></a>
    <nav class="main-nav" aria-label="Principal">
      <a class="route-link" data-route="opportunities" href="#/oportunidades">${icon('search')}<span>Oportunidades</span></a>
      <a class="route-link" data-route="commercial" href="#/dashboard">${icon('chart')}<span>Análisis comercial</span></a>
      <a class="route-link" data-route="operations" href="#/estado">${icon('activity')}<span>Estado del sistema</span></a>
    </nav><div class="header-tools"><button id="saved-open" class="nav-button" aria-label="Mis búsquedas">${icon('bookmark')}<span>Mis búsquedas</span></button><button id="help-open" class="nav-button" aria-label="Cómo funciona">${icon('help')}<span>Cómo funciona</span></button></div>
    <div class="workspace-signature"><p>Contratación médica en Perú<span>Fuentes públicas · SEACE / OECE</span></p></div>
  </div></header>
  <main id="main-content" tabindex="-1">
    <div class="shell workspace">
      <section id="explorer-view" aria-label="Explorar oportunidades">
      <div class="page-heading"><div><h1 tabindex="-1">Oportunidades de contratación</h1><p>Convocatorias médicas y antecedentes históricos de cobertura parcial.</p></div><div class="page-status"><span class="source-label">SEACE · Perú</span><button id="coverage-open" class="status-link"><span id="worker-dot" class="status-dot neutral"></span><span id="worker-label">Consultando estado</span> ${icon('chevron')}</button></div></div>
      <div class="workspace-grid">
        <aside class="filter-panel" aria-label="Filtros de oportunidades"><form id="filters"><div class="search-command"><div class="search-field">
          <label for="q">Producto o palabra clave</label><div class="search-input">${icon('search')}<input id="q" name="q" type="search" maxlength="200" placeholder="Busca por producto, equipo o insumo médico…" autocomplete="off"></div></div><button class="button primary" type="submit">${icon('search')} Buscar oportunidades</button></div>
          <div class="filter-tools"><button type="button" id="filters-toggle" class="advanced-toggle" aria-controls="extra-filters" aria-expanded="false">Más filtros ${icon('chevron')}</button><span class="badge match">Solo coincidencias médicas</span><div class="filter-secondary"><button type="reset" class="text-button">Limpiar</button><button class="text-button" id="save-search" type="button">${icon('bookmark')} Guardar búsqueda</button></div></div><input id="medical" name="medical" type="hidden" value="match">
          <p id="metadata-status" class="field-error" role="status" hidden></p><button type="button" id="metadata-retry" class="text-button" hidden>Reintentar años y categorías</button>
          <div id="extra-filters" class="advanced-fields">
          <div class="filter-field"><label for="dataset">Procedencia</label><select id="dataset" name="dataset"><option value="all">Todas las fuentes</option><option value="recientes">Publicaciones de SEACE</option><option value="historico">Archivo histórico</option></select></div>
          <div class="filter-field"><label for="entity">Entidad convocante</label><input id="entity" name="entity" maxlength="200" placeholder="Nombre de la entidad"></div>
          <div class="field-pair"><div><label for="year">Año de convocatoria</label><select id="year" name="year"><option value="">Todos los años</option></select></div></div>
          <div class="filter-field"><label for="object">Objeto de contratación</label><select id="object" name="object"><option value="">Todos los objetos</option><option>Bien</option><option>Servicio</option><option>Obra</option><option>Consultoría de Obra</option></select></div>
          <div class="filter-field"><label for="category">Categoría del producto</label><select id="category" name="category"><option value="">Todas las categorías</option></select></div>
          <fieldset class="date-fields"><legend>Fecha de publicación</legend><div><label for="date_from">Desde</label><input id="date_from" name="date_from" type="date"></div><div><label for="date_to">Hasta</label><input id="date_to" name="date_to" type="date"></div></fieldset>
          </div>
          <p id="filter-error" class="field-error" role="alert" hidden></p>
        </form></aside>
        <div class="content-column" id="resultados" tabindex="-1">
          <div class="content-heading"><div><h2 id="dataset-title">Convocatorias médicas</h2></div><button id="refresh" class="button outline small">${icon('refresh')} Actualizar</button></div>
          <p id="data-sync" class="context-note" role="status" hidden></p>
          <div id="error-state" class="error-state" role="alert" hidden></div>
          <div id="loading" class="loading" role="status"><span class="spinner"></span><span>Consultando oportunidades…<br><span class="quiet">El primer acceso puede tardar cerca de un minuto.</span></span></div>
          <section id="continuity" class="card continuity" aria-label="Última lista guardada" hidden></section>
          <div id="search-results" hidden>
            <details class="selection-breakdown"><summary>Distribución de esta búsqueda</summary><p id="dataset-note" class="context-note">Una lista por proceso, con su procedencia. Confirma los plazos de participación en SEACE.</p><section class="metrics selection-metrics" aria-label="Resumen de la selección" id="metrics"></section><div class="insight-grid"><section class="card chart-card"><div class="card-title"><h3 id="chart-title">Actividad por mes</h3></div><div id="chart"></div></section><section class="card entities-card"><div class="card-title"><h3>Entidades de esta búsqueda</h3></div><ol id="top-entities"></ol></section></div></details>
            <section class="card results-card" aria-labelledby="results-title"><div class="results-toolbar"><div><h3 id="results-title" tabindex="-1">Convocatorias encontradas</h3><p id="results-count"></p></div><div class="result-actions"><label class="sr-only" for="sort">Ordenar resultados</label><select id="sort"><option value="newest">Más recientes</option><option value="oldest">Más antiguas</option></select><button id="export" class="button outline small">${icon('download')} Exportar CSV</button></div></div>
              <div class="table-scroll"><table><caption class="sr-only">Resultados de la búsqueda de contrataciones públicas</caption><thead><tr><th>Convocatoria / entidad</th><th>Producto o servicio</th><th>Publicación</th><th>Monto informado</th><th><span class="sr-only">Ver detalle</span></th></tr></thead><tbody id="records"></tbody></table></div>
              <div id="empty" class="empty-state" hidden><span class="empty-symbol">${icon('search')}</span><h3>No encontramos coincidencias</h3><p>Prueba otra palabra, amplía las fechas o ajusta la categoría médica.</p></div>
              <div class="pagination"><span id="page-info"></span><div><button id="previous" class="button outline small" aria-label="Página anterior">Anterior</button><button id="next" class="button outline small" aria-label="Página siguiente">Siguiente</button></div></div>
            </section>
          </div>
          <div class="email-strip"><span class="email-icon">${icon('mail')}</span><div><h3>Las oportunidades también pueden llegar a tu correo</h3><p>Avisos de nuevas coincidencias médicas del diccionario, con un enlace al detalle.</p></div><button id="alerts-info" class="text-button">Ver cómo funciona</button></div>
        </div>
      </div>
      </section>
      <section id="commercial-view" class="dashboard-view" hidden aria-label="Análisis comercial">
        <div class="page-heading"><div><h1 tabindex="-1">Análisis comercial</h1><p>Empresas, procesos relacionados y precios documentados en las familias piloto.</p></div><button class="button outline" data-dashboard-refresh>${icon('refresh')} Actualizar análisis</button></div>
        <div id="commercial-support"></div><h2 class="commercial-corpus-title">Panorama general de las familias piloto</h2><p class="dashboard-feedback context-note" role="status"></p><div data-dashboard-body></div>
      </section>
      <section id="operations-view" class="dashboard-view" hidden aria-label="Estado del sistema">
        <div class="page-heading"><div><h1 tabindex="-1">Estado del sistema</h1><p>Comprueba la captura de publicaciones, el enriquecimiento y la cobertura de la fuente.</p></div><button class="button outline" data-dashboard-refresh>${icon('refresh')} Actualizar estado</button></div>
        <p class="dashboard-feedback context-note" role="status"></p><div data-dashboard-body></div>
      </section>
      <section id="record-view" class="record-page" hidden aria-label="Detalle de la convocatoria"></section>
      <footer><span class="footer-brand">kipu<span>Una conexión con nuevas oportunidades.</span></span><p>Fuente: SEACE / OECE · Datos públicos de Perú<br>Las coincidencias no sustituyen la revisión de la convocatoria oficial.</p><button id="footer-coverage" class="text-button">Fuentes y cobertura</button></footer>
    </div>
  </main>
  <dialog id="dialog" aria-labelledby="dialog-title"><div class="dialog-top"><button id="dialog-close" class="icon-button" aria-label="Cerrar">${icon('close')}</button></div><div id="dialog-body"></div></dialog>
  <div id="toast" class="toast" role="status" hidden></div>`;
}
