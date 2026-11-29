import { describe, expect, it } from 'vitest';
import { routeFromHash, routePaths } from '../src/application/navigation';
import { completionPercent, recentHeartbeat } from '../src/domain/coverage';

describe('rutas estáticas y cobertura', () => {
  it('reconoce las tres vistas y conserva los enlaces nativos de ancla', () => {
    expect(routeFromHash('')).toBe('opportunities');
    expect(routeFromHash(routePaths.opportunities)).toBe('opportunities');
    expect(routeFromHash(routePaths.commercial)).toBe('commercial');
    expect(routeFromHash(routePaths.operations)).toBe('operations');
    expect(routeFromHash('#main-content')).toBeNull();
  });
  it('distingue un corpus vacío y un latido ausente de la actividad real', () => {
    expect(completionPercent(0, 0)).toBeNull();
    expect(completionPercent(3, 4)).toBe(75);
    expect(completionPercent(5, 4)).toBe(100);
    const now = Date.parse('2026-11-29T15:00:00Z');
    expect(recentHeartbeat('2026-11-29T14:59:30Z', now)).toBe(true);
    expect(recentHeartbeat('2026-11-29T14:50:00Z', now)).toBe(false);
    expect(recentHeartbeat(undefined, now)).toBe(false);
    expect(recentHeartbeat('fecha inválida', now)).toBe(false);
  });
});
