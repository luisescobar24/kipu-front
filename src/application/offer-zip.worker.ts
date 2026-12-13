import { Unzip,UnzipInflate } from 'fflate';

/** Only bounded Word XML is inflated. No macros, external links or embedded files. */
self.onmessage=({data}:{data:ArrayBuffer})=>{
  try {
    const parts:{name:string;xml:string}[]=[];let total=0,count=0;
    const unzip=new Unzip(file=>{
      if(++count>300)throw Error('El archivo Word contiene demasiados componentes.');
      if(!/^word\/(document|header\d+|footer\d+|footnotes|endnotes)\.xml$/.test(file.name))return;
      if(file.originalSize&&file.originalSize>4*1024*1024)throw Error('El texto de Word excede el límite de lectura.');
      const chunks:Uint8Array[]=[];
      file.ondata=(error,chunk,final)=>{
        if(error)throw error;
        total+=chunk.length;if(total>6*1024*1024)throw Error('El Word expandido excede el límite de lectura.');
        chunks.push(chunk);
        if(final){const bytes=new Uint8Array(chunks.reduce((n,c)=>n+c.length,0));let at=0;for(const c of chunks){bytes.set(c,at);at+=c.length;}parts.push({name:file.name,xml:new TextDecoder('utf-8',{fatal:true}).decode(bytes)});}
      };
      file.start();
    });
    unzip.register(UnzipInflate);unzip.push(new Uint8Array(data),true);
    if(!parts.some(part=>part.name==='word/document.xml'))throw Error('No se encontró el contenido de un documento Word.');
    self.postMessage({parts});
  }catch(error){self.postMessage({error:error instanceof Error?error.message:'No se pudo leer el archivo Word.'});}
};
