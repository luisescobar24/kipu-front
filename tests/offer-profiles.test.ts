import {expect,it} from 'vitest';
import {auditOffer,type OfferFile} from '../src/domain/offer-audit';
import {bidReport} from '../e2e/fixtures/bid-brief';
const file=(text:string,complete=true):OfferFile=>({id:'cv',name:'Personal.txt',kind:'text',complete,note:'',pages:[{position:4,text}]});
function report(){const r=bidReport();const expert=r.fields.find(f=>f.id==='expert_profile')!;
  expert.status='observed';expert.evidence=[{...r.fields.find(f=>f.id==='delivery')!.evidence[0]!,quote:'PERFIL\nFormación académica: Ingeniero electrónico o técnico titulado.'}];
  r.fields.push({...expert,id:'maintenance_profile',label:'Perfil del servicio técnico y mantenimiento',evidence:[...expert.evidence]});return r;}
it('retains literal local education declarations and every requirement without assigning a person or degree equivalence',()=>{
  const r=report();r.fields.find(f=>f.id==='expert_profile')!.evidence.push({...r.fields.find(f=>f.id==='expert_profile')!.evidence[0]!,page:8});
  const found=auditOffer(r,[file('Formación académica: Bachiller en Ingeniería Electrónica.\nPerfil del personal de mantenimiento: Técnico titulado en Electrónica.')]);
  const expert=found.find(f=>f.id==='manual:expert_profile')!;
  expect(expert.state).toBe('review');expect(expert.evidence).toHaveLength(2);expect(expert.requirements).toHaveLength(2);
  expect(expert.evidence[0]!.position).toBe(4);expect(expert.note).toContain('no se asignan automáticamente');
  const maintenance=found.find(f=>f.id==='manual:maintenance_profile')!;
  expect(maintenance.evidence).toHaveLength(1);expect(maintenance.evidence[0]!.quote).toContain('mantenimiento');
});
it('keeps unknown files and unrecognized CV descriptions distinct from missing qualifications',()=>{
  const read=(files:OfferFile[])=>auditOffer(report(),files).find(f=>f.id==='manual:expert_profile')!;
  expect(read([file('',false)]).state).toBe('unknown');
  const absent=read([file('Currículum: profesional con experiencia de diez años.')]);
  expect(absent.state).toBe('not_located');expect(absent.note).toContain('no significa que falten');
  const r=report();r.fields.find(f=>f.id==='expert_profile')!.status='not_found';
  expect(auditOffer(r,[file('Formación académica: Ingeniero.')]).find(f=>f.id==='manual:expert_profile')!.evidence).toEqual([]);
});
it('makes bounded declarations visible without using a generic education label as the maintenance profile',()=>{
  const text=Array.from({length:5},(_,i)=>`Formación académica: Persona ${i}, Ingeniero.`).join('\n');
  const r=auditOffer(report(),[file(text)]);
  expect(r.find(f=>f.id==='manual:expert_profile')!.evidence).toHaveLength(3);
  expect(r.find(f=>f.id==='manual:expert_profile')!.note).toContain('más declaraciones');
  expect(r.find(f=>f.id==='manual:maintenance_profile')!.evidence).toHaveLength(0);
});
