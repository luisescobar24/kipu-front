import {expect,it} from 'vitest';
import {auditOffer,type OfferFile} from '../src/domain/offer-audit';
import {bidReport} from '../e2e/fixtures/bid-brief';

const file=(...texts:string[]):OfferFile=>({id:'cv',name:'Personal.txt',kind:'text',complete:true,note:'',pages:texts.map((text,i)=>({position:i+1,text}))});
const role='Ingeniero Responsable del Servicio';
const named='Cargo: '+role+'\nNombre: Persona de Prueba\nFormación académica: Ingeniería electrónica\nExperiencia general del personal propuesto: 60 meses';
const other='Persona: Otra Persona\nCargo: Ingeniero Asistente del Servicio\nExperiencia general del personal propuesto: 36 meses';
function brief(){
 const b=bidReport();const profile=b.fields.find(f=>f.id==='expert_profile')!;
 const base=b.fields.find(f=>f.id==='delivery')!.evidence[0]!;
 profile.status='observed';profile.evidence=[{...base,page:49,quote:'A. Personal Clave\n'+role}];
 b.fields=b.fields.filter(f=>f.id!=='expert_experience');
 b.fields.push({...profile,id:'expert_experience',evidence:[{...base,page:50,quote:'Experiencia general de 60 meses.'}]});
 return b;
}
it('separates personnel and cites only a literal role in the profile',()=>{
 const all=auditOffer(brief(),[file(named+'\n'+other)]);
 const team=all.filter(f=>f.id.startsWith('team:'));
 expect(team).toHaveLength(2);
 expect(team[0]!.evidence[0]!.quote).toBe(named);expect(team[1]!.evidence[0]!.quote).toBe(other);
 expect(team[0]!.requirements?.[0]?.page).toBe(49);expect(team[1]!.requirements).toEqual([]);
 expect(team.every(f=>f.state==='review')).toBe(true);
 const durations=all.find(f=>f.id==='manual:expert_experience')!;
 expect(durations.state).toBe('review');expect(durations.evidence).toEqual([]);
 expect(durations.note).toContain('por separado');
});
it('never joins names to roles across files, pages or an ambiguous boundary',()=>{
 for(const files of [[file('Cargo: '+role,'Persona: Ejemplo')],[file('Cargo: '+role),file('Persona: Ejemplo')],[file('Cargo: '+role+'\n\nPersona: Ejemplo')],[file('Cargo: '+role+'\nPersona: [NOMBRE]')]]){
   const team=auditOffer(brief(),files).filter(f=>f.id.startsWith('team:'));
   expect(team.map(f=>f.state)).toEqual(['unknown']);expect(team[0]!.evidence).toEqual([]);
 }
});
it('does not extend a block past a new section or match a partial title',()=>{
 const b=brief();b.fields.find(f=>f.id==='expert_profile')!.evidence[0]!.quote='Funciones del '+role;
 const finding=auditOffer(b,[file(named+'\nOTRO PERSONAL\nCapacitación: 120 horas')]).find(f=>f.id==='team:0')!;
 expect(finding.evidence[0]!.quote).toBe(named);expect(finding.requirements).toEqual([]);
});
it('limits the number of blocks with a visible pending review',()=>{
 const all=auditOffer(brief(),[file(Array(18).fill(named).join('\n'))]);
 expect(all.find(f=>f.id==='team:limit')?.state).toBe('unknown');
 expect(all.filter(f=>f.id.startsWith('team:'))).toHaveLength(17);
});
