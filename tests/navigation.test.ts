import { describe, expect, it } from 'vitest';
import { recordFromHash, recordHref, recordView, recordSections, routeFromHash, routePaths } from '../src/application/navigation';
import { completionPercent, recentHeartbeat } from '../src/domain/coverage';

describe('rutas estáticas y cobertura', () => {
  it('reconoce las tres vistas y conserva los enlaces nativos de ancla', () => {
    expect(routeFromHash('')).toBe('opportunities');
    expect(routeFromHash(routePaths.opportunities)).toBe('opportunities');
    expect(routeFromHash(routePaths.commercial)).toBe('commercial');
    expect(routeFromHash(routePaths.operations)).toBe('operations');
    expect(routeFromHash('#main-content')).toBeNull();
  });
  it('mantiene los seis enlaces guardados dentro de las tres vistas de decisión', () => {
    expect(recordSections.map(item=>item.label)).toEqual(['Resumen','Bases y chat','Mi oferta']);
    for (const section of ['general','resumen','documentos','asistente','oferta','analisis'] as const) {
      expect(recordFromHash('#/convocatoria/LP-42/'+section)).toEqual({id:'LP-42',section});
      expect(recordView(section)).toBe(({general:'resumen',resumen:'resumen',analisis:'resumen',
        documentos:'documentos',asistente:'documentos',oferta:'oferta'})[section]);
    }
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
  it('enlaza una convocatoria y una sección sin depender del servidor de archivos', () => {
    expect(recordFromHash(recordHref('test-record'))).toEqual({ id: 'test-record', section: 'general' });
    expect(recordFromHash(recordHref('test-record', 'documentos'))).toEqual({ id: 'test-record', section: 'documentos' });
    expect(routeFromHash(recordHref('test-record', 'analisis'))).toBe('record');
    for (const hash of ['#/convocatoria/%E0%A4%A', '#/convocatoria/a%2Fb', '#/convocatoria/a/no-existe', '#/convocatoria/<script>']) expect(recordFromHash(hash)).toBeNull();
  });
});
