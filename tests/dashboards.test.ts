import { describe, expect, it } from 'vitest';
import { commercialOverview, intelligenceStatus } from '../e2e/fixtures/dashboard';
import { renderCommercial, renderOperations, sourceIssue } from '../src/views/dashboards';

describe('verdad y recuperación en los paneles', () => {
  it('explica una limitación del portal y la recuperación sin mostrar códigos técnicos', () => {
    const intel = structuredClone(intelligenceStatus);
    intel.runtime.last_error = 'source_limit';
    const html = renderOperations({ collector: { worker_online: true, runtime: {}, objects: {}, interval_seconds: 60, mode: 'consulta_periodica', note: '' }, intelligence: intel });
    expect(html).toContain('SEACE limitó temporalmente las consultas');
    expect(html).toContain('reintentará respetando la espera del portal');
    expect(html).not.toContain('source_limit');
    expect(sourceIssue('unexpected')).toContain('volverá a intentarlo');
  });
  it('distingue un precio desconocido de cero referencias calculadas', () => {
    const overview = structuredClone(commercialOverview);
    overview.recent_processes[0].price_references = null;
    expect(renderCommercial(overview)).toContain('Referencias de precio: información no disponible');
    expect(renderCommercial(overview)).not.toContain('0 referencias de precio');
    overview.recent_processes[0].price_references = 0;
    expect(renderCommercial(overview)).toContain('0 referencias de precio');
  });
  it('muestra consultas pausadas aunque el proceso de Python siga respondiendo',()=>{
    const html=renderOperations({collector:{worker_online:true,runtime:{last_cycle_ok:false},objects:{},interval_seconds:60,mode:'consulta_periodica',note:'',
      source_access:{code:'seace_validacion_requerida',message:'Source validation',seconds:900,until:'2026-12-02T03:45:00Z'}},intelligence:structuredClone(intelligenceStatus)});
    expect(html).toContain('Consultas pausadas');
    expect(html).toContain('Próximo intento:');
    expect(html).toContain('SEACE está rechazando la validación');
    expect(html).not.toContain('seace_validacion_requerida');
  });
});
