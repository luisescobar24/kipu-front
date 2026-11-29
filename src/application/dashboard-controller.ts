import { dateTime } from '../format';

interface DashboardOptions<T> {
  root: HTMLElement;
  load: (signal: AbortSignal) => Promise<T>;
  render: (data: T) => string;
  onOpen: (recordId: string) => void;
}

/** View lifecycle owns its requests; leaving a route cancels reads and polling. */
export function dashboardController<T>(options: DashboardOptions<T>) {
  const root = options.root;
  const body = root.querySelector<HTMLElement>('[data-dashboard-body]')!;
  const feedback = root.querySelector<HTMLElement>('.dashboard-feedback')!;
  const button = root.querySelector<HTMLButtonElement>('[data-dashboard-refresh]')!;
  let active = false, loaded = false;
  let request: AbortController | null = null;
  let timer: ReturnType<typeof setInterval> | undefined;
  const refresh = async () => {
    if (!active || request || document.hidden) return;
    const current = new AbortController();
    request = current;
    button.disabled = true;
    body.setAttribute('aria-busy', 'true');
    if (!loaded) body.innerHTML = '<div class="dashboard-loading" role="status">Consultando datos almacenados…<div class="skeleton-lines" aria-hidden="true"><span></span><span></span><span></span></div></div>';
    try {
      const data = await options.load(current.signal);
      if (current.signal.aborted) return;
      body.innerHTML = options.render(data);
      loaded = true;
      feedback.textContent = `Última consulta: ${dateTime(new Date().toISOString())}.`;
      feedback.classList.remove('field-error');
    } catch {
      if (current.signal.aborted) return;
      if (!loaded) body.innerHTML = '<div class="error-state"><h2>No pudimos cargar este panel</h2><p>Comprueba la conexión y pulsa el botón de actualizar para volver a intentar.</p></div>';
      feedback.textContent = loaded ? 'La actualización no se completó. Se conservan los datos de la consulta anterior.' : 'Consulta pendiente de conexión con la API.';
      feedback.classList.add('field-error');
    } finally {
      if (request === current) {
        request = null;
        button.disabled = false;
        body.setAttribute('aria-busy', 'false');
      }
    }
  };
  button.onclick = () => { void refresh(); };
  root.addEventListener('click', event => {
    const target = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-record]');
    if (target?.dataset.record) options.onOpen(target.dataset.record);
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && active) void refresh(); });
  return {
    start() { if (active) return; active = true; void refresh(); timer = setInterval(() => { void refresh(); }, 30000); },
    stop() { active = false; clearInterval(timer); request?.abort(); request = null; button.disabled = false; },
  };
}
