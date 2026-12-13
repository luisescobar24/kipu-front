export type BrowseRoute = 'opportunities' | 'commercial' | 'operations';
export type AppRoute = BrowseRoute | 'record';
export type RecordSection = 'general' | 'resumen' | 'documentos' | 'asistente' | 'oferta' | 'analisis';

export const recordSections: { id: RecordSection; label: string }[] = [
  { id: 'general', label: 'Información general' },
  { id: 'resumen', label: 'Resumen ejecutivo' },
  { id: 'documentos', label: 'Bases y documentos' },
  { id: 'asistente', label: 'Consultar las bases' },
  { id: 'oferta', label: 'Revisar mi oferta' },
  { id: 'analisis', label: 'Análisis comercial' },
];

export const routePaths: Record<BrowseRoute, string> = {
  opportunities: '#/oportunidades', commercial: '#/dashboard', operations: '#/estado',
};

export function recordHref(id: string, section: RecordSection = 'general'): string {
  return `#/convocatoria/${encodeURIComponent(id)}${section === 'general' ? '' : `/${section}`}`;
}

export function recordFromHash(hash: string): { id: string; section: RecordSection } | null {
  const match = /^#\/convocatoria\/([^/]+)(?:\/([^/]+))?\/?$/.exec(hash);
  if (!match) return null;
  try {
    const id = decodeURIComponent(match[1]!);
    const section = match[2] || 'general';
    if (!/^[a-zA-Z0-9_:-]{1,100}$/.test(id) || !recordSections.some(s => s.id === section)) return null;
    return { id, section: section as RecordSection };
  } catch { return null; }
}

export function routeFromHash(hash: string): AppRoute | null {
  if (recordFromHash(hash)) return 'record';
  const path = hash.replace(/\/$/, '');
  if (!path || path === '#' || path === '#/oportunidades') return 'opportunities';
  if (path === '#/dashboard' || path === '#/inteligencia') return 'commercial';
  if (path === '#/estado') return 'operations';
  return null; // Native in-page anchors keep their normal behavior.
}
