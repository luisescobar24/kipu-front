import type { OfferFile } from '../domain/offer-audit';

const MAX_CHARS=600000;
const active=(signal?:AbortSignal)=>{if(signal?.aborted)throw Error('Se canceló la lectura del archivo.');};
export async function readOfferFile(file:File,signal?:AbortSignal):Promise<OfferFile> {
  const result:OfferFile={id:crypto.randomUUID(),name:file.name,kind:'text',pages:[],complete:false,note:''};
  try {
    active(signal);
    if(file.size>20*1024*1024||!file.size)throw Error('Selecciona un archivo de hasta 20 MB con contenido.');
    const bytes=await file.arrayBuffer();active(signal);let used=0;
    const add=(text:string,position:number,kind:OfferFile['kind'])=>{
      active(signal);
      result.kind=kind;
      if(used+text.length>MAX_CHARS)throw Error('Se alcanzó el límite de texto de este archivo.');
      used+=text.length;result.pages.push({position,text});
    };
    if(/\.pdf$/i.test(file.name)) {
      result.kind='pdf';
      const { getDocument,PDFWorker }=await import('pdfjs-dist');
      const {default:workerUrl}=await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
      active(signal);
      // Own the native worker from creation, including a stalled PDF.js setup.
      // A loading-task destroy can itself wait for that setup indefinitely.
      const native=new Worker(workerUrl,{type:'module'});
      let worker:ReturnType<typeof PDFWorker.create>|null=null,task:ReturnType<typeof getDocument>|null=null;
      let destruction:Promise<void>|null=null,released=false;
      const destroy=()=>destruction??=(task?.destroy()||Promise.resolve()).catch(()=>undefined);
      const release=()=>{if(released)return;released=true;void destroy();worker?.destroy();native.terminate();};
      try {
        worker=PDFWorker.create({port:native});
        task=getDocument({data:new Uint8Array(bytes),worker,disableWorkerRendering:true,useSystemFonts:false,disableFontFace:true,
          useWorkerFetch:false,isOffscreenCanvasSupported:false,isImageDecoderSupported:false,stopAtErrors:true});
        let rejectCancel:(error:Error)=>void;
        const cancelled=new Promise<never>((_,reject)=>{rejectCancel=reject;});
        const cancel=()=>{rejectCancel(Error(signal?.aborted?'Se canceló la lectura del archivo.':'El PDF tardó demasiado en abrirse. Revisa el archivo y vuelve a seleccionarlo.'));release();};
        const wait=<T>(promise:Promise<T>)=>Promise.race([promise,cancelled]);
        signal?.addEventListener('abort',cancel,{once:true});const timer=setTimeout(cancel,45000);
        if(signal?.aborted)cancel();
        try {
          const pdf=await wait(task.promise);active(signal);
          if(pdf.numPages>200)throw Error('El PDF supera las 200 páginas. Divide la oferta en archivos menores.');
          for(let position=1;position<=pdf.numPages;position++) {
            active(signal);const page=await wait(pdf.getPage(position)),content=await wait(page.getTextContent());active(signal);
            const text=content.items.map(item=>'str' in item?item.str+(item.hasEOL?'\n':' '):'').join('');
            add(text,position,'pdf');page.cleanup();
          }
        }finally{
          clearTimeout(timer);signal?.removeEventListener('abort',cancel);
          if(!released)await new Promise<void>(resolve=>{
            const cleanup=setTimeout(resolve,1500);void destroy().finally(()=>{clearTimeout(cleanup);resolve();});
          });
        }
      }finally{release();}
      if(result.pages.some(page=>page.text.trim().length<30))throw Error('Hay páginas sin texto legible. Aplica OCR y vuelve a seleccionar el PDF.');
    } else if(/\.docx$/i.test(file.name)) {
      result.kind='docx';
      const parts=await readWord(bytes,signal);
      for(const part of parts){
        active(signal);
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
function readWord(bytes:ArrayBuffer,signal?:AbortSignal):Promise<{name:string;xml:string}[]> {
  return new Promise((resolve,reject)=>{
    if(signal?.aborted){reject(Error('Se canceló la lectura del archivo.'));return;}
    const worker=new Worker(new URL('./offer-zip.worker.ts',import.meta.url),{type:'module'});
    let settled=false;
    const finish=(error:Error|null,parts?:{name:string;xml:string}[])=>{
      if(settled)return;settled=true;clearTimeout(timer);signal?.removeEventListener('abort',cancel);
      worker.onmessage=null;worker.onerror=null;worker.terminate();
      if(error)reject(error);else resolve(parts!);
    };
    const cancel=()=>finish(Error('Se canceló la lectura del archivo.'));
    const timer=setTimeout(()=>finish(Error('El Word tardó demasiado en abrirse. Convierte el archivo a PDF.')),15000);
    signal?.addEventListener('abort',cancel,{once:true});
    worker.onmessage=({data})=>finish(data.error?Error(data.error):null,data.parts);
    worker.onerror=()=>finish(Error('No se pudo abrir el Word. Convierte el archivo a PDF.'));
    try{worker.postMessage(bytes,[bytes]);}catch{finish(Error('No se pudo abrir el Word. Convierte el archivo a PDF.'));}
  });
}
export function offerPageLabel(kind:OfferFile['kind'],position:number) {return `${kind==='pdf'?'Página PDF':kind==='docx'?'Fragmento Word':'Fragmento de texto'} ${position}`;}
