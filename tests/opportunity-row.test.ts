import {describe,expect,it} from 'vitest';
import {antecedentLabel,renderOpportunityRow} from '../src/views/opportunity-row';
import type {AntecedentSummary,Procurement} from '../src/types';

const summary: AntecedentSummary={state:'pending',suppliers:0,suppliers_to_review:0,price_references:0,related_processes:0,updating:false,observed_at:null};
const record: Procurement={id:'one',dataset:'recientes',entity:'Hospital',nomenclature:'LP-1',description:'<img src=x onerror=alert(1)>',
  year:2026,published_at:null,object:'Bien',amount:null,currency:'PEN',medical_mask:1,review_mask:0,evidence:[],source_url:'',source_id:null,version:'3',first_seen:null};

describe('antecedentes visibles en las oportunidades',()=>{
  it('no deduce un cierre de la publicación ni de una fecha sin zona',()=>{
    const current={...record,published_at:'2026-10-12T01:30:00Z'};
    for(const submission_deadline of [undefined,'2026-12-24','2026-12-24T15:00:00']){
      expect(renderOpportunityRow(current,{...summary,submission_deadline})).toContain('Por confirmar');
    }
  });
  it('distingue el fin de día inferido del cierre informado con precisión de minutos',()=>{
    for(const submission_deadline of ['2026-12-24T23:59:59-05:00','2026-12-25T04:59:59Z']){
      const html=renderOpportunityRow(record,{...summary,submission_deadline});
      expect(html).toMatch(/24 .*2026.*Hora por confirmar/);
      expect(html).not.toContain('23:59');
    }
    expect(renderOpportunityRow(record,{...summary,submission_deadline:'2026-12-25T04:59:00Z'})).toContain('23:59');
  });
  it('distingue una lectura pendiente de un producto sin cobertura y de una búsqueda sin coincidencias',()=>{
    expect(antecedentLabel(summary)).toBe('Antecedentes en cola');
    expect(antecedentLabel({...summary,state:'outside_scope'})).toBe('Producto sin análisis comercial automático');
    expect(antecedentLabel({...summary,state:'insufficient'})).toBe('Sin antecedentes comparables en los datos leídos');
  });
  it('separa las empresas por verificar de las confirmadas y de las referencias de precio',()=>{
    expect(antecedentLabel({...summary,state:'review',suppliers_to_review:1})).toBe('1 empresa por verificar');
    expect(antecedentLabel({...summary,state:'available',suppliers:2,price_references:1,suppliers_to_review:1})).toBe('2 empresas con antecedentes · 1 referencia de precio · 1 empresa por verificar');
  });
  it('distingue el cruce por descripción de las empresas y los precios verificados',()=>{
    expect(antecedentLabel({...summary,state:'preliminary',textual_references:1})).toBe('Histórico preliminar · 1 coincidencia por descripción');
    expect(antecedentLabel({...summary,state:'preliminary',textual_references:0})).toBe('Histórico revisado · sin coincidencias por descripción');
  });
  it('permite llegar a los antecedentes de la fila y escapa el contenido de la fuente',()=>{
    const html=renderOpportunityRow(record,{...summary,state:'review',suppliers_to_review:1,updating:true});
    expect(html).toContain('1 empresa por verificar · Actualización en curso');
    expect(html).toContain('data-antecedents="true"');
    expect(html).toContain('Revisar antecedentes de LP-1');
    expect(html).not.toContain('<img');
  });
});
