import { defineConfig,loadEnv } from 'vite';

// Rutas relativas: funciona en usuario.github.io/repositorio/ y Cloudflare Pages.
export default defineConfig(({mode})=>{
  const env=loadEnv(mode,'.','VITE_');
  if (Object.keys(env).some(key => key !== 'VITE_API_BASE_URL')) throw Error('Solo se admite la dirección pública de la API en Vite.');
  const development=mode!=='production';
  const raw = env.VITE_API_BASE_URL || '';
  let origin='';
  if (raw) {
    try {
      const url=new URL(raw);
      const local=['127.0.0.1','localhost','[::1]'].includes(url.hostname);
      if ((url.protocol !== 'https:' && !(local && url.protocol === 'http:')) ||
          (raw !== url.origin && raw !== url.origin + '/')) throw Error();
      origin=url.origin;
    } catch { throw Error('Configura un origen HTTPS de la API sin rutas, credenciales ni parámetros.'); }
  }
  const policy=["default-src 'self'","script-src 'self'",development ? "style-src 'self' 'unsafe-inline'" : "style-src 'self'","img-src 'self' data:","font-src 'self' data:",`connect-src 'self' ${origin}${development ? ' ws://127.0.0.1:* ws://localhost:*' : ''}`,"object-src 'none'","base-uri 'none'","form-action 'self'"].join('; ');
  return {
  base: './',
  build: { target: 'es2022', sourcemap: false },
  server: {
    port: 5173, strictPort: true,
    watch: { ignored: ['**/.taste-skill/**', '**/.impeccable/**', '**/test-results/**', '**/playwright-report/**'] },
  },
  preview: { port: 4173, strictPort: true },
  plugins:[{name:'kipu-content-security-policy',transformIndexHtml(html){return html.replace('<head>',`<head>\n    <meta http-equiv="Content-Security-Policy" content="${policy}">\n    <meta name="referrer" content="no-referrer">`);}}],
  };
});
