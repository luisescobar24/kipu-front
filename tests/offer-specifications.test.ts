import {expect,it} from 'vitest';
import {auditOffer,type OfferFile} from '../src/domain/offer-audit';
import {compareOfferSpecifications} from '../src/domain/offer-specifications';
import {bidReport} from '../e2e/fixtures/bid-brief';

const file=(text:string,id='offer',complete=true):OfferFile=>({id,name:id+'.txt',kind:'text',complete,note:'',pages:[{position:3,text}]});
function report(quote:string){const value=bidReport();value.fields.find(f=>f.id==='specifications')!.evidence[0]!.quote=quote;return value;}
const findings=(source:string,offered:string)=>compareOfferSpecifications(report(source),[file(offered)]);

it('contrasta celdas contiguas verificadas sin unir líneas libres o citas alteradas',()=>{
  const quote='| Material |\n| Polimero';
  const brief=report(quote),source=brief.fields.find(f=>f.id==='specifications')!.evidence[0]!;
  const files=[file('Material: Polímero')];
  expect(compareOfferSpecifications(brief,files)).toEqual([]);
  source.table_pair={label:'| Material |',value:'| Polimero'};
  const found=compareOfferSpecifications(brief,files)[0]!;
  expect(found.state).toBe('review');expect(found.note).toContain('tabla OCR');
  expect(found.requirement!.quote).toBe(quote);expect(found.evidence[0]?.quote).toBe('Material: Polímero');
  source.table_pair.value='Acero';
  expect(compareOfferSpecifications(brief,files)).toEqual([]);
});

it('binds each parameter to its own source and local file evidence',()=>{
  const result=findings('Capacidad de muestras: ≥ 40 posiciones.\nCapacidad de reactivos: 80 posiciones.',
    'Capacidad de muestras: 30 posiciones.\nCapacidad de reactivos: 80 posiciones.');
  expect(result).toHaveLength(2);
  expect(result[0]!.state).toBe('attention');expect(result[0]!.note).toContain('fuera del límite');
  expect(result[0]!.requirement!.quote).toBe('Capacidad de muestras: ≥ 40 posiciones.');
  expect(result[0]!.evidence[0]!.quote).toBe('Capacidad de muestras: 30 posiciones.');
  expect(result[0]!.evidence[0]!.position).toBe(3);
  expect(result[1]!.state).toBe('review');expect(result[1]!.note).toContain('no acredita cumplimiento');
});

it.each([
  ['≥ 40 posiciones','39 posiciones','attention'],['≥ 40 posiciones','40 posiciones','review'],
  ['≤ 40 posiciones','41 posiciones','attention'],['≤ 40 posiciones','40 posiciones','review'],
  ['> 40 posiciones','40 posiciones','attention'],['< 40 posiciones','40 posiciones','attention'],
  ['al menos 40 posiciones','45 posiciones','review'],['como máximo 40 posiciones','45 posiciones','attention'],
])('compares only an explicit bound: %s versus %s',(required,offered,state)=>{
  expect(findings('Capacidad: '+required,'Capacidad: '+offered)[0]!.state).toBe(state);
});

it('does not infer the direction of a limit from a technical parameter name',()=>{
  const result=findings('Volumen de reacción mínimo: 100 uL.','Volumen de reacción mínimo: 80 μL.')[0]!;
  expect(result.state).toBe('attention');expect(result.note).toContain('difiere');
  expect(result.note).not.toContain('fuera del límite');
});

it('preserves OCR noise and optional configurations from the public analyzer bases, physical page 22',()=>{
  // Literal excerpt reviewed against the original; do not clean its trailing OCR into an exact value.
  const source='B. Características Técnicas O\n= Velocidad / Rendimiento: 200 pruebas fotométricas por hora (hasta 400 T/H con módulo ISE Ss\n= opcional). 12\nCapacidad de muestras: 40 posiciones (expandibles). Ww\n= Capacidad de reactivos: 80 posiciones. ”\n= Volumen de reacción mínimo: 100 uL. >';
  const value=report(source);value.fields.find(f=>f.id==='specifications')!.evidence[0]!.page=22;
  const result=compareOfferSpecifications(value,[file('Velocidad / Rendimiento: 400 pruebas por hora\nCapacidad de muestras: 30 posiciones\nCapacidad de reactivos: 70 posiciones\nVolumen de reacción mínimo: 80 uL')]);
  expect(result).toHaveLength(4);
  expect(result.every(f=>f.state==='review'&&f.requirement!.page===22)).toBe(true);
  expect(result.find(f=>f.label.includes('reactivos'))!.requirement!.quote).toBe('= Capacidad de reactivos: 80 posiciones. ”');
});

it('does not convert units or assume photometric throughput is an optional ISE throughput',()=>{
  expect(findings('Volumen: 100 uL.','Volumen: 0,10 mL.')[0]!.note).toContain('unidades');
  expect(findings('Rendimiento: 200 pruebas fotométricas por hora.','Rendimiento: 200 pruebas por hora.')[0]!.note).toContain('unidades');
  const optional=findings('Rendimiento: 200 pruebas fotométricas por hora (hasta 400 con módulo ISE opcional).','Rendimiento: 400 pruebas por hora.')[0]!;
  expect(optional.state).toBe('review');expect(optional.note).toContain('alternativas');
});

it('leaves ranges, ambiguous decimals and extra conditions to review',()=>{
  for(const text of ['entre 20 y 40 posiciones','1,000 posiciones','40 posiciones expandibles','hasta 40 posiciones']){
    const result=findings('Capacidad: '+text,'Capacidad: 30 posiciones')[0]!;
    expect(result.state).toBe('review');expect(result.note).toContain('no se eligió');
  }
});

it('keeps conflicting requirements and multiple item contexts instead of picking a favorable source',()=>{
  const value=report('Capacidad: ≥ 40 posiciones');
  const source=value.fields.find(f=>f.id==='specifications')!.evidence[0]!;
  value.fields.find(f=>f.id==='specifications')!.evidence.push({...source,name:'Anexo técnico.pdf',page:5,quote:'Capacidad: ≥ 80 posiciones'});
  const result=compareOfferSpecifications(value,[file('Capacidad: 50 posiciones')])[0]!;
  expect(result.state).toBe('review');expect(result.requirements).toHaveLength(2);
  expect(result.note).toContain('condiciones distintas');
  expect(findings('Ítem 2\nCapacidad: ≥ 40 posiciones','Capacidad: 20 posiciones')[0]!.state).toBe('review');
});

it('flags contradictory declarations, without treating five identical values as contradictory',()=>{
  const value=report('Capacidad: 40 posiciones');
  const conflict=compareOfferSpecifications(value,[file('Capacidad: 20 posiciones','a'),file('Capacidad: 60 posiciones','b')])[0]!;
  expect(conflict.state).toBe('attention');expect(conflict.evidence).toHaveLength(2);
  const repeated=compareOfferSpecifications(value,Array.from({length:5},(_,i)=>file('Capacidad: 40 posiciones','file'+i)))[0]!;
  expect(repeated.state).toBe('review');expect(repeated.note).toContain('más declaraciones');
});

it('treats unreadable or absent files as unknown and missing labels as not located in read text',()=>{
  const value=report('Capacidad: 40 posiciones');
  expect(compareOfferSpecifications(value,[])[0]!.state).toBe('unknown');
  expect(compareOfferSpecifications(value,[file('', 'scan',false)])[0]!.state).toBe('unknown');
  const missing=compareOfferSpecifications(value,[file('Modelo: 200V')])[0]!;
  expect(missing.state).toBe('not_located');expect(missing.note).toContain('otro modo');
  value.fields.find(f=>f.id==='specifications')!.status='not_found';
  expect(compareOfferSpecifications(value,[file('Capacidad: 40 posiciones')])).toEqual([]);
});

it('does not mistake model identifiers for voltages and makes bounded coverage explicit',()=>{
  expect(findings('Modelo: 200 V','Modelo: 100 V')).toEqual([]);
  const source=Array.from({length:15},(_,i)=>`Característica ${i}: 40 posiciones`).join('\n');
  const result=findings(source,'Característica 0: 30 posiciones');
  expect(result).toHaveLength(13);expect(result.at(-1)!.id).toBe('technical:limit');
  const full=auditOffer(report('Capacidad: 40 posiciones'),[file('Capacidad: 40 posiciones')]);
  expect(full.find(f=>f.id==='manual:specifications')!.note).toContain('no representa todas las EETT');
});

it('never silently truncates findings into a supposedly complete review',()=>{
  const text=Array.from({length:110},(_,i)=>'RUC: '+String(20123456000+i)).join('\n');
  const result=auditOffer(report('Capacidad: 40 posiciones'),[file(text)],'20999999999');
  expect(result).toHaveLength(100);expect(result.at(-1)!.id).toBe('manual:results_limit');
  expect(result.at(-1)!.state).toBe('unknown');
});

it('contrasts literal qualitative EETT without interpreting synonyms, alternatives or certifying equivalence',()=>{
  const result=findings('Material: Polímero.\nAcabado: Libre de defectos, según registro sanitario.\nEsterilidad: Estéril (véase Nota 2).',
    'Material: PVC.\nAcabado: Libre de defectos, según registro sanitario.\nEsterilidad: Estéril.');
  expect(result).toHaveLength(3);expect(result.every(f=>f.state==='review')).toBe(true);
  expect(result[0]!.note).toContain('Los textos son distintos');expect(result[0]!.note).toContain('No se interpretan sinónimos');
  expect(result[1]!.note).toContain('coincide literalmente');expect(result[2]!.requirement!.quote).toContain('Nota 2');
  expect(result[0]!.evidence[0]!.quote).toBe('Material: PVC.');
});

it('does not reconstruct OCR table cells or mistake arbitrary headings for qualitative conditions',()=>{
  expect(findings('Material\nPolímero\nAcabado\nLibre de defectos','Material: PVC')).toEqual([]);
  expect(findings('11 Matenal Polimero\np2 Acabado Libre de defectos','Material: PVC')).toEqual([]);
  expect(findings('Responsable: Cualquier texto\nMarca: Equipo X','Responsable: Otro')).toEqual([]);
  const missing=findings('Material: Polímero.','Composición: PVC.')[0]!;
  expect(missing.state).toBe('not_located');expect(missing.note).toContain('otro modo');
  const conflict=compareOfferSpecifications(report('Material: Polímero.'),[file('Material: PVC','a'),file('Material: Vidrio','b')])[0]!;
  expect(conflict.state).toBe('attention');expect(conflict.evidence).toHaveLength(2);
});
