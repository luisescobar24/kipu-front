import { defineConfig,loadEnv } from 'vite';

// Rutas relativas: funciona en usuario.github.io/repositorio/ y Cloudflare Pages.
export default defineConfig(({mode})=>{
  const env=loadEnv(mode,'.','VITE_');
  let origin='';
  try { const value=new URL(env.VITE_API_BASE_URL||'');if(['https:','http:'].includes(value.protocol)&&!value.username&&!value.password)origin=value.origin; } catch { /* Configuration errors are explained by the app. */ }
  const development=mode!=='production';
  const policy=["default-src 'self'","script-src 'self'","style-src 'self' 'unsafe-inline'","img-src 'self' data:","font-src 'self' data:",`connect-src 'self' ${origin}${development ? ' ws://127.0.0.1:* ws://localhost:*' : ''}`,"object-src 'none'","base-uri 'self'","form-action 'self'"].join('; ');
  return {
  base: './',
  build: { target: 'es2022', sourcemap: false },
  server: {
    port: 5173, strictPort: true,
    watch: { ignored: ['**/.taste-skill/**', '**/.impeccable/**', '**/test-results/**', '**/playwright-report/**'] },
  },
  preview: { port: 4173, strictPort: true },
  plugins:[{name:'kipu-content-security-policy',transformIndexHtml(html){return html.replace('<head>',`<head>\n    <meta http-equiv="Content-Security-Policy" content="${policy}">\n    <meta name="referrer" content="strict-origin-when-cross-origin">`);}}],
  };
});
