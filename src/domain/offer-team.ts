import type {ApiContract,Citation} from '../generated/api-contract';
import type {OfferFile,OfferFinding} from './offer-audit';

type Brief=ApiContract['bid_brief'];
const normalize=(s:string)=>s.normalize('NFC').toLowerCase().trim().replace(/\s+/g,' ');
const header=/^\s*(cargo(?: propuesto)?|puesto|rol|persona(?: propuesta)?|profesional propuesto|nombre(?: del profesional)?|nombres y apellidos)\s*:\s*(.*?)\s*$/iu;
const declaration=/^\s*(?:formación académica|formacion academica|título profesional|titulo profesional|capacitación|capacitacion|experiencia(?: general| específica| especifica| del personal de mantenimiento (?:preventivo|correctivo)| general del personal propuesto)?)\s*:\s*\S/iu;
const isRole=(label:string)=>/^(?:cargo|puesto|rol)\b/i.test(label);
const MAX_BLOCKS=16;

// Only a verbatim role on a separate line inside a profile citation can be linked.
// A match identifies a title, never the person, experience, or qualifications.
function roleSources(brief:Brief,role:string):Citation[]{
  const key=normalize(role);
  if(key.length<5||!/^\p{L}[\p{L}\p{M} .()'-]+$/u.test(key))return [];
  return brief.fields.filter(f=>['expert_profile','maintenance_profile'].includes(f.id)&&f.status==='observed')
    .flatMap(f=>f.evidence).filter(c=>c.quote.split(/\r?\n/).some(line=>{
      const match=header.exec(line);
      if(match)return isRole(match[1]!)&&normalize(match[2]!)===key;
      return /^(?:ingenier[oa]|técnic[oa]|especialista|responsable|supervisor|coordinador|profesional|médic[oa])\s/iu.test(key)&&normalize(line)===key;
    })).slice(0,3);
}

export function reviewTeam(brief:Brief,files:OfferFile[]):OfferFinding[]{
  const findings:OfferFinding[]=[];
  let scoped=false;
  for(const file of files)for(const page of file.pages){
    const lines=page.text.split('\n');
    for(let i=0;i<lines.length;i++){
      const line=lines[i]!;
      if(line.length>240)continue;
      const first=header.exec(line);
      if(!first)continue;
      const next=lines[i+1]||'';
      const second=next.length<=240?header.exec(next):null;
      if(isRole(first[1]!)||!/^nombre$/i.test(first[1]!)||second)scoped=true;
      if(!second||isRole(first[1]!)===isRole(second[1]!))continue;
      const [role,name]=isRole(first[1]!)?[first[2]!,second[2]!]:[second[2]!,first[2]!];
      if(!role||!name||/[[\]<>_]|X{4}/i.test(role+name)||!/\p{L}/u.test(name))continue;
      if(findings.length===MAX_BLOCKS){
        findings.push({id:'team:limit',label:'Personal por revisar',state:'unknown',evidence:[],note:'Se muestran hasta 16 bloques de personal. Revisa las demás declaraciones en los archivos.'});
        return findings;
      }
      let end=i+2;
      while(end<i+7&&lines[end]&&lines[end]!.length<=360&&declaration.test(lines[end]!))end++;
      const sources=roleSources(brief,role);
      findings.push({id:'team:'+findings.length,label:'Personal propuesto · '+role,state:'review',
        requirements:sources,evidence:[{fileId:file.id,fileName:file.name,kind:file.kind,position:page.position,quote:lines.slice(i,end).join('\n')}],
        note:(sources.length?'El cargo aparece literalmente en el perfil citado. ':'Falta confirmar el cargo en las bases. ')+
          (end===i+2?'Revisa el sustento de esta persona. ':'Contrasta las declaraciones contiguas con los documentos de esta persona. ')+
          'Verifica identidad, formación, actividad, fechas y certificados. No se suman periodos ni se acredita cumplimiento.'});
      i=end-1;
    }
  }
  if(scoped&&!findings.length)findings.push({id:'team:unknown',label:'Asignación del personal',state:'unknown',evidence:[],
    note:'Hay etiquetas de personal sin una pareja inequívoca de cargo y nombre. Comprueba las asignaciones en cada archivo.'});
  return findings;
}
