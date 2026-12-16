import { Unzip,UnzipInflate } from 'fflate';

/** Only bounded Word XML is inflated. No macros, external links or embedded files. */
self.onmessage=({data}:{data:ArrayBuffer})=>{
  try {
    const parts:{name:string;xml:string}[]=[];let total=0,count=0;const names=new Set<string>();
    const unzip=new Unzip(file=>{
      if(++count>300)throw Error('El archivo Word contiene demasiados componentes.');
      if(!/^word\/(document|header\d+|footer\d+|footnotes|endnotes)\.xml$/.test(file.name))return;
      if(names.has(file.name))throw Error('El Word contiene componentes duplicados. Guarda una copia nueva del documento.');
      names.add(file.name);
      if(file.originalSize&&file.originalSize>4*1024*1024)throw Error('El texto de Word excede el límite de lectura.');
      const chunks:Uint8Array[]=[];let expanded=0;
      file.ondata=(error,chunk,final)=>{
        if(error)throw error;
        expanded+=chunk.length;if(expanded>4*1024*1024)throw Error('El texto expandido de un componente Word excede el límite de lectura.');
        total+=chunk.length;if(total>6*1024*1024)throw Error('El Word expandido excede el límite de lectura.');
        chunks.push(chunk);
        if(final){const bytes=new Uint8Array(chunks.reduce((n,c)=>n+c.length,0));let at=0;for(const c of chunks){bytes.set(c,at);at+=c.length;}parts.push({name:file.name,xml:new TextDecoder('utf-8',{fatal:true}).decode(bytes)});}
      };
      file.start();
    });
    unzip.register(UnzipInflate);
    const input=new Uint8Array(data),step=16384;
    for(let at=0;at<input.length;at+=step)unzip.push(input.subarray(at,at+step),at+step>=input.length);
    if(!parts.some(part=>part.name==='word/document.xml'))throw Error('No se encontró el contenido de un documento Word.');
    self.postMessage({parts});
  }catch(error){self.postMessage({error:error instanceof Error?error.message:'No se pudo leer el archivo Word.'});}
};
