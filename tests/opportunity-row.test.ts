import {describe,expect,it} from 'vitest';
import {antecedentLabel,renderOpportunityRow} from '../src/views/opportunity-row';
import type {AntecedentSummary,Procurement} from '../src/types';

const summary: AntecedentSummary={state:'pending',suppliers:0,suppliers_to_review:0,price_references:0,related_processes:0,updating:false,observed_at:null};
const record: Procurement={id:'one',dataset:'recientes',entity:'Hospital',nomenclature:'LP-1',description:'<img src=x onerror=alert(1)>',
  year:2026,published_at:null,object:'Bien',amount:null,currency:'PEN',medical_mask:1,review_mask:0,evidence:[],source_url:'',source_id:null,version:'3',first_seen:null};

describe('antecedentes visibles en las oportunidades',()=>{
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
