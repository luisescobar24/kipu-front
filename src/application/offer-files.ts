import type { OfferFile } from '../domain/offer-audit';

const MAX_CHARS=600000;
export async function readOfferFile(file:File):Promise<OfferFile> {
  const result:OfferFile={id:crypto.randomUUID(),name:file.name,kind:'text',pages:[],complete:false,note:''};
  try {
    if(file.size>20*1024*1024||!file.size)throw Error('Selecciona un archivo de hasta 20 MB con contenido.');
    const bytes=await file.arrayBuffer();let used=0;
    const add=(text:string,position:number,kind:OfferFile['kind'])=>{
      result.kind=kind;
      if(used+text.length>MAX_CHARS)throw Error('Se alcanzó el límite de texto de este archivo.');
      used+=text.length;result.pages.push({position,text});
    };
    if(/\.pdf$/i.test(file.name)) {
      result.kind='pdf';
      const { getDocument,GlobalWorkerOptions }=await import('pdfjs-dist');
      const {default:workerUrl}=await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
      GlobalWorkerOptions.workerSrc=workerUrl;
      const task=getDocument({data:new Uint8Array(bytes),useSystemFonts:false,disableFontFace:true,
        useWorkerFetch:false,isOffscreenCanvasSupported:false,isImageDecoderSupported:false,stopAtErrors:true});
      const timer=setTimeout(()=>void task.destroy(),45000);
      try {
        const pdf=await task.promise;
        if(pdf.numPages>200)throw Error('El PDF supera las 200 páginas. Divide la oferta en archivos menores.');
        for(let position=1;position<=pdf.numPages;position++) {
          const page=await pdf.getPage(position),content=await page.getTextContent();
          const text=content.items.map(item=>'str' in item?item.str+(item.hasEOL?'\n':' '):'').join('');
          add(text,position,'pdf');page.cleanup();
        }
      }finally{clearTimeout(timer);await task.destroy();}
      if(result.pages.some(page=>page.text.trim().length<30))throw Error('Hay páginas sin texto legible. Aplica OCR y vuelve a seleccionar el PDF.');
    } else if(/\.docx$/i.test(file.name)) {
      result.kind='docx';
      const parts=await readWord(bytes);
      for(const part of parts){
        if(/<!DOCTYPE|<!ENTITY/i.test(part.xml))throw Error('El Word contiene declaraciones XML no admitidas.');
        const xml=new DOMParser().parseFromString(part.xml,'application/xml');
        if(xml.querySelector('parsererror'))throw Error('El contenido del Word no se pudo interpretar.');
        const text=[...xml.getElementsByTagNameNS('*','p')].map(p=>[...p.getElementsByTagNameNS('*','t')].map(n=>n.textContent||'').join('')).join('\n');
        for(let at=0;at<text.length;at+=12000)add(text.slice(at,at+12000),result.pages.length+1,'docx');
      }
    } else if(/\.txt$/i.test(file.name)) {
      const text=new TextDecoder('utf-8',{fatal:true}).decode(bytes);
      if(/[\x00-\x08]/.test(text))throw Error('El archivo no parece contener texto legible.');
      for(let at=0;at<text.length;at+=12000)add(text.slice(at,at+12000),result.pages.length+1,'text');
    } else throw Error('Formato pendiente de lectura. Convierte este archivo a PDF, DOCX o TXT.');
    if(!result.pages.some(p=>p.text.trim().length>=30))throw Error('No se pudo recuperar texto suficiente.');
    result.complete=true;result.note='Texto leído. Las firmas y los elementos gráficos requieren revisión.';
  }catch(error){result.note=error instanceof Error?error.message:'No se pudo leer el archivo. Vuelve a intentarlo como PDF con texto.';}
  return result;
}
function readWord(bytes:ArrayBuffer):Promise<{name:string;xml:string}[]> {
  return new Promise((resolve,reject)=>{
    const worker=new Worker(new URL('./offer-zip.worker.ts',import.meta.url),{type:'module'});
    const timer=setTimeout(()=>{worker.terminate();reject(Error('El Word tardó demasiado en abrirse. Convierte el archivo a PDF.'));},15000);
    worker.onmessage=({data})=>{clearTimeout(timer);worker.terminate();if(data.error)reject(Error(data.error));else resolve(data.parts);};
    worker.onerror=()=>{clearTimeout(timer);worker.terminate();reject(Error('No se pudo abrir el Word. Convierte el archivo a PDF.'));};
    worker.postMessage(bytes,[bytes]);
  });
}
export function offerPageLabel(kind:OfferFile['kind'],position:number) {return `${kind==='pdf'?'Página PDF':kind==='docx'?'Fragmento Word':'Fragmento de texto'} ${position}`;}
