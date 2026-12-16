/** Locate literal education declarations without assigning a person, role or equivalence. */
import type {ApiContract} from '../generated/api-contract';
import type {OfferFile,OfferEvidence,OfferFinding} from './offer-audit';

type Field=ApiContract['bid_brief']['fields'][number];
const plain=(text:string)=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export function compareOfferProfile(field:Field,files:OfferFile[]):Pick<OfferFinding,'state'|'note'|'evidence'|'requirements'>|null {
  if(!['expert_profile','maintenance_profile'].includes(field.id)||field.status!=='observed'||!field.evidence.length)return null;
  const found:OfferEvidence[]=[];let limited=false;
  for(const file of files)for(const page of file.pages)for(const line of page.text.split('\n')){
    if(line.length>600)continue;
    const text=plain(line);
    if(!/^\s*(?:formacion academica(?: del personal(?: propuesto)?)?|perfil (?:profesional|del personal(?: propuesto| de mantenimiento)?)|titulo (?:profesional|tecnico)(?: del personal(?: propuesto)?)?|grado academico)\s*:\s*\S.{2,}/.test(text))continue;
    if(field.id==='maintenance_profile'&&!/\bmantenimiento\b/.test(text))continue;
    if(found.length<3)found.push({fileId:file.id,fileName:file.name,kind:file.kind,position:page.position,quote:line.trim()});
    else limited=true;
  }
  const partial=!files.length||files.some(f=>!f.complete);
  return {state:found.length?'review':partial?'unknown':'not_located',evidence:found,requirements:field.evidence,
    note:found.length
      ? 'Se localizaron declaraciones de formación para contrastar con las bases. Confirma cargo, persona, profesión, grado, colegiatura, habilitación y acreditación; no se asignan automáticamente ni se decide equivalencia.'+(limited?' Hay más declaraciones: revisa todos los archivos.':'')
      : partial?'No se puede concluir: hay archivos pendientes o ilegibles. Revisa formación, persona y sustento.'
      : 'No se localizó una declaración de formación con una etiqueta reconocida'+(field.id==='maintenance_profile'?' que identifique mantenimiento':'')+'. Puede estar redactada de otro modo o dentro de un CV. Revisa títulos, cargo, persona y sustento; no significa que falten.'};
}
