import { api } from '../api';
import { dateTime } from '../format';
import { EXAMPLE_PROFILE,MARKET_FAMILIES,profileTerms, readProfile, resetProfile, saveProfile, validateProfile } from '../domain/company-profile';
import type { CompanyProfile } from '../domain/company-profile';
import { renderMarket, renderProfile } from '../views/market';
import type { MarketReport } from '../views/market';

export function commercialWorkspace(root: HTMLElement) {
  let profile = readProfile();
  let report: MarketReport | null = null;
  let active = false;
  let request: AbortController | null = null;
  let timer: ReturnType<typeof setInterval> | undefined;
  root.innerHTML = renderProfile(profile);
  const results = root.querySelector<HTMLElement>('[data-market-results]')!;
  const feedback = root.querySelector<HTMLElement>('[data-market-feedback]')!;
  const form = root.querySelector<HTMLFormElement>('[data-profile-form]')!;
  const error = root.querySelector<HTMLElement>('[data-profile-error]')!;
  const kind = root.querySelector<HTMLElement>('[data-profile-kind]')!;
  const editor = root.querySelector<HTMLDetailsElement>('[data-profile-editor]')!;
  const summary = root.querySelector<HTMLElement>('[data-profile-summary]')!;
  const words: Record<string,string> = { resina_fotocurado: 'resina', equipo_infusion: 'infusión', jeringa_hipodermica: 'jeringa', jeringa_perfusora: 'jeringa' };
  let draftFamily = profile.family;
  const familyField = form.elements.namedItem('family') as HTMLSelectElement;
  familyField.onchange = () => {
    const required = form.elements.namedItem('required') as HTMLInputElement;
    if (required.value.trim() === words[draftFamily]) required.value = words[familyField.value] || '';
    draftFamily = familyField.value as CompanyProfile['family'];
  };

  const refresh = async () => {
    if (!active || request || document.hidden) return;
    const current = new AbortController();
    const family = profile.family;
    request = current;
    results.setAttribute('aria-busy', 'true');
    if (!report || report.family !== family) results.innerHTML = '<div class="dashboard-loading" role="status">Consultando compradores y antecedentes…<div class="skeleton-lines"><span></span><span></span></div></div>';
    try {
      const value = await api('market', `/api/v1/intelligence/market?family=${encodeURIComponent(family)}&months=36`, current.signal);
      if (current.signal.aborted || family !== profile.family) return;
      if (value.family !== family || value.months !== 36) throw Error('La respuesta no corresponde a la familia y período solicitados. Vuelve a actualizar.');
      report = value;
      results.innerHTML = renderMarket(value, profile);
      feedback.textContent = `Datos guardados consultados: ${dateTime(value.generated_at)}.`;
      feedback.classList.remove('field-error');
    } catch (cause) {
      if (current.signal.aborted) return;
      if (!report || report.family !== family) results.innerHTML = '<div class="error-state"><h2>Resultados pendientes de conexión</h2><p>El perfil se conserva. Usa «Actualizar análisis» para volver a consultar.</p></div>';
      feedback.textContent = cause instanceof Error ? cause.message : 'No pudimos actualizar los datos de esta familia.';
      feedback.classList.add('field-error');
    } finally {
      if (request === current) { request = null; results.setAttribute('aria-busy', 'false'); }
    }
  };

  const apply = (next: CompanyProfile) => {
    request?.abort(); request = null;
    profile = next;
    draftFamily = profile.family;
    kind.textContent = profile.example ? 'Perfil de ejemplo' : 'Perfil guardado en este navegador';
    summary.textContent = `${MARKET_FAMILIES[profile.family]} · ${profile.required.join(', ') || 'Sin palabras obligatorias'}`;
    error.hidden = true;
    try { saveProfile(profile); }
    catch { kind.textContent = 'Perfil disponible durante esta sesión'; }
    if (report?.family === profile.family) results.innerHTML = renderMarket(report, profile);
    else report = null;
    if (editor.open) { editor.open = false; editor.querySelector<HTMLElement>('summary')!.focus({ preventScroll: true }); }
    void refresh();
  };
  form.onsubmit = event => {
    event.preventDefault();
    const data = new FormData(form);
    try {
      apply(validateProfile({ version: 1, example: false, name: String(data.get('name') || ''),
        family: data.get('family'), required: profileTerms(String(data.get('required') || '')),
        excluded: profileTerms(String(data.get('excluded') || '')), regions: String(data.get('regions') || ''),
        currency: data.get('currency'), maximum: data.get('maximum') ? Number(data.get('maximum')) : null }));
    } catch (cause) { error.textContent = cause instanceof Error ? cause.message : 'Revisa el perfil.'; error.hidden = false; }
  };
  root.querySelector<HTMLButtonElement>('[data-profile-reset]')!.onclick = () => {
    let next: CompanyProfile;
    try { next = resetProfile(); } catch { next = { ...EXAMPLE_PROFILE,required:[...EXAMPLE_PROFILE.required],excluded:[] }; }
    for (const [name, value] of Object.entries({ name: next.name, family: next.family, required: next.required.join(', '), excluded: next.excluded.join(', '), regions: next.regions, maximum: next.maximum ?? '', currency: next.currency })) {
      const field = form.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement;
      field.value = String(value);
    }
    apply(next);
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { request?.abort(); request = null; results.setAttribute('aria-busy', 'false'); }
    else if (active) void refresh();
  });
  return {
    start() { if (active) return; active = true; void refresh(); timer = setInterval(() => { void refresh(); }, 60000); },
    stop() { active = false; clearInterval(timer); request?.abort(); request = null; results.setAttribute('aria-busy', 'false'); },
    refresh() { void refresh(); },
  };
}
