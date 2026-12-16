import {expect,it} from 'vitest';
import {auditOffer,type OfferFile} from '../src/domain/offer-audit';
import {bidReport} from '../e2e/fixtures/bid-brief';

const file=(text:string,id='one'):OfferFile=>({id,name:id+'.txt',kind:'text',complete:true,note:'',pages:[{position:1,text}]});
const finding=(text:string,id:string)=>auditOffer(bidReport(),[file(text)]).find(f=>f.id==='manual:'+id)!;

it('flags a longer explicit delivery and a lower declared experience with source and offer evidence',()=>{
  const delivery=finding('Plazo de entrega ofertado: 45 días calendario.','delivery');
  expect(delivery.state).toBe('attention');
  expect(delivery.note).toContain('30 días calendario');
  expect(delivery.evidence[0]!.quote).toContain('45 días');
  expect(delivery.requirement?.quote).toContain('30 días');
  const experience=finding('Experiencia del postor: monto facturado acumulado S/ 90,000.00.','experience_amount');
  expect(experience.state).toBe('attention');
  expect(experience.note).toContain('120,000.00');
});

it.each(['S/ 120,000.00','PEN 120.000,00','S/ 120000,00','S/ 120000.00'])(
  'accepts unambiguous money notation without certifying the declared experience: %s',amount=>{
    const result=finding('Experiencia del postor: '+amount,'experience_amount');
    expect(result.state).toBe('review');
    expect(result.evidence).toHaveLength(1);
    expect(result.note).toContain('no acredita cumplimiento');
  });

it('does not compare currencies, business days or infer experience by summing invoices',()=>{
  expect(finding('Experiencia del postor: USD 90,000.00','experience_amount').note).toContain('monedas');
  expect(finding('Plazo de entrega: 45 días hábiles','delivery').note).toContain('tipos de día');
  expect(finding('Factura: S/ 90,000.00\nFactura: S/ 60,000.00','experience_amount').evidence).toHaveLength(0);
});

it('preserves human review when requirements include alternatives, ranges or conflicting sources',()=>{
  const report=bidReport(),field=report.fields.find(f=>f.id==='experience_amount')!;
  field.evidence[0]!.quote+=' Para MYPE S/ 30,000.00.';
  expect(auditOffer(report,[file('Experiencia del postor: S/ 90,000.00')]).find(f=>f.id==='manual:experience_amount')!.evidence).toHaveLength(0);
  const delivery=report.fields.find(f=>f.id==='delivery')!;
  delivery.evidence.push({...delivery.evidence[0]!,quote:'Entrega en 45 días calendario.'});
  expect(auditOffer(report,[file('Plazo de entrega: 60 días calendario')]).find(f=>f.id==='manual:delivery')!.evidence).toHaveLength(0);
});

it('flags different declarations across files without assuming they describe the same item',()=>{
  const result=auditOffer(bidReport(),[file('Plazo de entrega: 20 días calendario','a'),file('Plazo de entrega: 40 días calendario','b')]).find(f=>f.id==='manual:delivery')!;
  expect(result.state).toBe('attention');expect(result.evidence).toHaveLength(2);
  expect(result.note).toContain('a qué ítem');
});

it('ignores unrelated numbers and never upgrades an unreadable requirement',()=>{
  expect(finding('Garantía: 45 días calendario','delivery').evidence).toHaveLength(0);
  const report=bidReport();report.fields.find(f=>f.id==='delivery')!.status='not_found';
  expect(auditOffer(report,[file('Plazo de entrega: 45 días calendario')]).find(f=>f.id==='manual:delivery')!.evidence).toHaveLength(0);
});

it('compares explicit personnel durations with the same activity and preserves both sources',()=>{
  const expert=finding('Experiencia general del personal propuesto: 2 años.','expert_experience');
  expect(expert.state).toBe('attention');
  expect(expert.note).toContain('tres años');
  expect(expert.note).toContain('persona, actividad, fechas y acreditación');
  expect(expert.evidence[0]!.quote).toContain('2 años');
  expect(expert.requirement?.quote).toContain('tres años');
  const maintenance=finding('Experiencia del personal de mantenimiento preventivo: un año.','maintenance_experience');
  expect(maintenance.state).toBe('attention');
  expect(maintenance.note).toContain('dos años');
  expect(finding('Experiencia general del personal propuesto: 4 años.','expert_experience').note).toContain('no acredita cumplimiento');
});

it('leaves different duration units and maintenance activities to human review',()=>{
  const months=finding('Experiencia general del personal propuesto: 36 meses.','expert_experience');
  expect(months.state).toBe('review');expect(months.note).toContain('unidades de duración');
  const corrective=finding('Experiencia del personal de mantenimiento correctivo: 1 año.','maintenance_experience');
  expect(corrective.state).toBe('review');expect(corrective.note).toContain('actividades distintas');
});

it.each([
  'CV: del 2020 al 2026 como ingeniero.',
  'Experiencia de la empresa: 1 año en mantenimiento preventivo.',
  'Experiencia general del personal propuesto: entre 1 y 3 años.',
  'Experiencia general del personal propuesto: 1.5 años.',
  'Experiencia general del personal propuesto: -3 años.',
  'Experiencia general del personal propuesto: 1 año general y 2 años específica.',
])('does not infer personnel experience from dates, company activity or ambiguous values: %s',text=>{
  expect(finding(text,'expert_experience').evidence).toHaveLength(0);
});

it('does not choose among conflicting personnel declarations or multiple requirements',()=>{
  const report=bidReport();
  const result=auditOffer(report,[file('Experiencia general del personal propuesto: 2 años.','a'),file('Experiencia general del personal propuesto: 5 años.','b')]).find(f=>f.id==='manual:expert_experience')!;
  expect(result.state).toBe('attention');expect(result.evidence).toHaveLength(2);
  const field=report.fields.find(f=>f.id==='expert_experience')!;
  field.evidence.push({...field.evidence[0]!,quote:'Experiencia general de cinco años.'});
  expect(auditOffer(report,[file('Experiencia general del personal propuesto: 2 años.')]).find(f=>f.id==='manual:expert_experience')!.evidence).toHaveLength(0);
});
