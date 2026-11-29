export type AppRoute = 'opportunities' | 'commercial' | 'operations';

export const routePaths: Record<AppRoute, string> = {
  opportunities: '#/oportunidades', commercial: '#/dashboard', operations: '#/estado',
};

export function routeFromHash(hash: string): AppRoute | null {
  const path = hash.replace(/\/$/, '');
  if (!path || path === '#' || path === '#/oportunidades') return 'opportunities';
  if (path === '#/dashboard' || path === '#/inteligencia') return 'commercial';
  if (path === '#/estado') return 'operations';
  return null; // Native in-page anchors keep their normal behavior.
}
