import type { ApiContract,Citation } from '../generated/api-contract';
import { compareOfferDeclaration } from './offer-values';
import { compareOfferSpecifications } from './offer-specifications';
import { compareOfferProfile } from './offer-profiles';
import { reviewTeam } from './offer-team';
type Brief=ApiContract['bid_brief'];
export interface OfferPage {position:number;text:string}
export interface OfferFile {id:string;name:string;kind:'pdf'|'docx'|'text';pages:OfferPage[];complete:boolean;note:string}
export interface OfferEvidence {fileId:string;fileName:string;kind:OfferFile['kind'];position:number;quote:string}
export interface OfferFinding {id:string;label:string;state:'located'|'not_located'|'unknown'|'review'|'attention';note:string;evidence:OfferEvidence[];requirement?:Citation;requirements?:Citation[]}
const plain=(text:string)=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function evidence(file:OfferFile,page:OfferPage,index:number):OfferEvidence {
  return {fileId:file.id,fileName:file.name,kind:file.kind,position:page.position,quote:page.text.slice(Math.max(0,index-60),Math.max(0,index-60)+420)};
}
export function auditOffer(brief:Brief,files:OfferFile[],declaredRuc=''):OfferFinding[] {
  const findings:OfferFinding[]=[];
  const partial=!files.length||files.some(file=>!file.complete);
  const sourceIssues=brief.source_issues||[],disputed=new Set<string>(sourceIssues.flatMap(issue=>issue.field_ids));
  for(const issue of sourceIssues)findings.push({id:'source-issue:'+issue.id,label:'Importe del expediente por verificar',state:'attention',
    note:`En cifras: ${issue.numeric_text}. En letras: ${issue.written_text}. Confirma la discrepancia en los originales y aclaraciones antes de contrastar este importe con tu oferta.`,
    evidence:[],requirements:issue.evidence,requirement:issue.evidence[0]});
  for(const item of brief.requirements.filter(r=>['offer','qualification'].includes(r.stage)&&r.required!==false)) {
    const found:OfferEvidence[]=[];
    // A filename is a hint, never proof. Only literal annex headings in file text.
    if(item.annex){
      const escaped=/^\d+$/.test(item.annex)?`0*${Number(item.annex)}`:item.annex.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
      const heading=new RegExp(`(?:^|\\n)\\s*anexo\\s*(?:n[°ºo.]*\\s*)?(?:numero\\s*)?${escaped}(?![0-9a-z])`,'im');
      for(const file of files)for(const page of file.pages){const match=plain(page.text).match(heading);if(match&&page.text.trim().length>100)found.push(evidence(file,page,match.index!));}
    }
    findings.push({id:item.id,label:item.label,state:found.length?'located':!item.annex?'review':partial?'unknown':'not_located',
      note:found.length?'Se identificó el encabezado del anexo. Comprueba contenido, firma y formato.':!item.annex?'Requiere contraste del sustento con las bases.':partial?'No es posible concluir: hay archivos pendientes o ilegibles.':'No se localizó el encabezado en el texto leído. Comprueba si está incluido con otra denominación.',evidence:found.slice(0,3),requirement:item.evidence[0]});
  }
  for(const file of files)for(const page of file.pages){
    const placeholder=/\[(?:CONSIGNAR|COMPLETAR|INDICAR|INSERTAR|NOMBRE|RAZ[OÓ]N SOCIAL|RUC)[^\]\n]{0,150}\]|\bX{4,}\b/ig;
    for(const match of page.text.matchAll(placeholder)) {
      if(findings.filter(f=>f.id.startsWith('blank:')).length>=20)break;
      findings.push({id:`blank:${file.id}:${page.position}:${match.index}`,label:'Posible campo sin completar',state:'attention',
        note:'El texto conserva una instrucción o marcador. Comprueba si es un campo de la oferta o una instrucción del formato.',evidence:[evidence(file,page,match.index!)]});
    }
    if(/^\d{11}$/.test(declaredRuc)) {
      for(const match of page.text.matchAll(/\bRUC\s*(?:N[°ºo.]*)?\s*[:\-]?\s*(\d{11})\b/ig)) {
        if(match[1]!==declaredRuc)findings.push({id:`ruc:${file.id}:${page.position}:${match.index}`,label:'RUC diferente al declarado',state:'attention',note:`Se leyó ${match[1]}; declaraste ${declaredRuc}. Puede corresponder a otra entidad: verifica a quién identifica.`,evidence:[evidence(file,page,match.index!)]});
      }
    }
  }
  const team=reviewTeam(brief,files);
  findings.push(...team);
  for(const field of brief.fields.filter(f=>['experience_amount','expert_profile','expert_experience','maintenance_profile','maintenance_experience','delivery','specifications'].includes(f.id))) {
    const separate=team.length>0&&/^(expert|maintenance)_/.test(field.id);
    const comparison=separate||disputed.has(field.id)?null:compareOfferDeclaration(field,files)||compareOfferProfile(field,files);
    findings.push({id:`manual:${field.id}`,label:field.label,state:'review',note:field.status==='observed'?'Contrasta cantidades, moneda, acreditación y condiciones con el sustento de tu empresa. La lectura de texto no certifica suficiencia.':'La condición está pendiente de confirmar en el expediente; no se puede validar la oferta.',evidence:[],...(field.evidence[0]?{requirement:field.evidence[0]}:{})});
    if(comparison)Object.assign(findings[findings.length-1]!,comparison);
    if(separate)Object.assign(findings[findings.length-1]!,{requirements:field.evidence,
      note:(field.status==='observed'?'Contrasta cada cargo por separado con las fuentes. ':'El requisito sigue pendiente de confirmar. ')+
        'La oferta contiene etiquetas de personal. Se evita comparar duraciones o combinar credenciales de personas distintas.'});
    if(disputed.has(field.id))findings[findings.length-1]!.note='El importe del expediente tiene una discrepancia entre cifras y letras. Revisa sus fuentes antes de compararlo con el sustento de tu empresa.';
  }
  findings.push({id:'manual:signatures',label:'Firmas, representación y envío completo',state:'review',note:'Verifica firmas válidas, poderes, folios, formatos y todos los archivos que efectivamente presentarás en SEACE. Esta revisión no realiza el envío.',evidence:[]});
  const technical=compareOfferSpecifications(brief,files);
  if(technical.length){
    const scope=findings.find(f=>f.id==='manual:specifications')!;
    scope.note='El contraste usa características numéricas y cualitativas localizadas en los extractos citados; no representa todas las EETT. Revisa también compatibilidad, configuración, documentos y las tablas originales.';
    findings.push(...technical);
  }
  return findings.length<=100?findings:[...findings.slice(0,99),{id:'manual:results_limit',label:'Revisión acotada',state:'unknown',note:'Se alcanzó el límite de hallazgos visibles. Revisa los archivos y las EETT completas; esta selección puede omitir observaciones.',evidence:[]}];
}
