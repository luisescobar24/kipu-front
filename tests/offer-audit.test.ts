import { expect,it } from 'vitest';
import { auditOffer,type OfferFile } from '../src/domain/offer-audit';
import { bidReport } from '../e2e/fixtures/bid-brief';
import { basesSession,conversationIdentity,questionHistory } from '../src/application/bases-session';
const file=(text:string,complete=true):OfferFile=>({id:'file',name:'Anexo 1.pdf',kind:'pdf',complete,note:'',pages:[{position:3,text}]});
it('exige texto del anexo; un nombre de archivo no acredita contenido y una lectura parcial no concluye ausencia',()=>{
  const report=bidReport();
  expect(auditOffer(report,[file('Certificados de la empresa '.repeat(6))])[0].state).toBe('not_located');
  expect(auditOffer(report,[file('',false)])[0].state).toBe('unknown');
  expect(auditOffer(report,[file('ANEXO N° 01\nDeclaración jurada de datos del postor. '+ 'Datos de la propuesta comercial. '.repeat(4))])[0].state).toBe('located');
  expect(auditOffer(report,[file('ANEXO N° 10\nDeclaración jurada de datos del postor. '+ 'Datos de la propuesta comercial. '.repeat(4))])[0].state).toBe('not_located');
  const found=auditOffer(report,[file('ANEXO N° 1\nDeclaración jurada de datos del postor.\nDatos de nuestra empresa para la propuesta de equipo médico. RUC: 20123456789\n[CONSIGNAR NOMBRE]')],'20999999999');
  expect(found[0].state).toBe('located');expect(found[0].evidence[0].position).toBe(3);
  expect(found.some(f=>f.label==='Posible campo sin completar')).toBe(true);
  expect(found.some(f=>f.label==='RUC diferente al declarado')).toBe(true);
  expect(found.find(f=>f.id==='manual:experience_amount')?.state).toBe('review');
});
it('separa la conversación cuando cambia el expediente aunque el PDF principal sea el mismo',()=>{
  const state=basesSession(crypto.randomUUID()),doc='a'.repeat(64);
  state.versionId='1'.repeat(64);const old=conversationIdentity(state,doc);
  state.exchanges.push({key:'old',jobId:'old',documentId:doc,versionId:state.versionId,question:'Plazo anterior',state:'complete'});
  state.versionId='2'.repeat(64);expect(conversationIdentity(state,doc)).not.toBe(old);expect(questionHistory(state,doc)).toEqual([]);
  state.versionId='1'.repeat(64);expect(conversationIdentity(state,doc)).toBe(old);expect(questionHistory(state,doc)).toEqual(['Plazo anterior']);
});
