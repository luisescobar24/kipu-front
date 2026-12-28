# Kipu Front

La [entrega de confianza con ECC](docs/MEJORAS_ECC_20261215.md) documenta el contraste de declaraciones, las fechas de seguimiento y la corrección de navegación móvil detectada en el CI integrado.

La revisión local contrasta declaraciones explícitas de plazo de entrega, monto de experiencia y duración de experiencia del personal con una condición no ambigua de las bases; señala diferencias sin acreditar cumplimiento ni sumar facturas o períodos del CV. También compara hasta doce características numéricas de EETT con la misma denominación y unidad, conservando citas de bases y oferta. Distingue mantenimiento preventivo y correctivo y conserva la revisión manual ante unidades o actividades distintas. La ficha distingue último intento y última observación exitosa de SEACE, y explica cuando la actualización está limitada por almacenamiento. Los campos nuevos del contrato son opcionales para mantener compatibilidad durante la publicación coordinada.

El análisis comercial incorpora un perfil dental de ejemplo con datos reales del corpus: compras afines, compradores recurrentes, proveedores, precios e inventario mensual. El perfil se edita a demanda y permanece en el navegador, incluido el presupuesto. Solo se consulta al servidor la familia y la ventana temporal; los filtros locales no certifican equivalencia técnica ni vigencia. La región se conserva como referencia porque falta una ubicación de entrega verificable.

Las probabilidades y la demanda futura permanecen condicionadas a evidencia suficiente. La página muestra los conteos y los motivos de no habilitar un modelo; los meses sin cargar no se interpretan como cero compras. La comparación de precios conserva unidad, moneda, etapa, corte de evidencia y fecha real de cálculo.

Las convocatorias recientes muestran un primer cruce con publicaciones anteriores guardadas, incluso si el expediente de SEACE sigue pendiente. «Revisar antecedentes» abre sus referencias por descripción, con fechas y enlaces. Ese cruce preliminar permanece separado de empresas y precios verificados; una revisión sin coincidencias también queda indicada.

## Tres vistas de trabajo

- `#/oportunidades`: buscador, filtros, histórico y detalle de convocatorias.
- `#/dashboard`: procesos relacionados, proveedores observados y referencias de precio por producto, unidad y moneda.
- `#/estado`: actividad del recolector, cola de enriquecimiento y últimas lecturas por objeto.

Las rutas hash admiten abrir y recargar directamente en GitHub Pages. Los enlaces existentes `?registro=...` siguen funcionando. Al abrir una convocatoria nueva, la ficha consulta sus antecedentes almacenados mientras estén pendientes; al llegar el análisis conserva los costos y el margen que se hayan escrito en el simulador. Estas lecturas no crean trabajos ni envían correos.

Propietario del proyecto: **luisescobar24**. Repositorios: [frontend](https://github.com/luisescobar24/kipu-front) y [backend](https://github.com/luisescobar24/kipu-back). Página: <https://luisescobar24.github.io/kipu-front/>. API en Render: <https://kipu-back.onrender.com>. El workflow de Pages debe terminar correctamente para publicar cada actualización de la interfaz y su configuración.

Página de consulta de oportunidades médicas de SEACE. TypeScript estricto + Vite, HTML semántico y CSS adaptable a escritorio y móvil. Consulta el proyecto separado `C:\Users\luise\Desktop\Kipu Back` por API HTTP.

Incluye búsqueda por texto/entidad, año, objeto, categoría y fecha; lista conjunta de publicaciones e histórico, con procedencia y filtro opcional por fuente; indicadores; paginación; detalle con enlace oficial; exportación CSV y cinco búsquedas guardadas en el navegador. El enlace `?registro=IDENTIFICADOR` permite abrir desde un correo el detalle de una publicación. Los avisos por correo se configuran en el backend mediante TI.

Con la pestaña visible, la primera página de la lista conjunta o de publicaciones de SEACE consulta datos nuevos cada **15 segundos**, conservando los filtros y los resultados mientras espera. Las consultas automáticas se pausan al ocultar la pestaña o abrir un detalle, y se retoman al regresar. El histórico y otras páginas se actualizan manualmente. Si falla una consulta automática, se conserva la información anterior y se avisa junto a su hora de consulta. El recolector de Windows tiene un intervalo objetivo de **60 segundos** para leer SEACE; la duración de las consultas y las pausas por rechazos del portal pueden extenderlo. Actualizar la web más rápido reduce la espera después de guardar una convocatoria, pero no acelera la respuesta de SEACE.

La página no contiene la base de datos ni el HTML histórico de 206 MB. Solo descarga resultados y resúmenes de la selección actual. No presenta datos simulados si la API falta: muestra el error de configuración o conexión.

Las actualizaciones de resultados conservan el foco de teclado en la misma convocatoria y acción, aunque entren publicaciones nuevas y cambie el orden. Si esa convocatoria deja de aparecer, el foco pasa al título de los resultados. Una actualización no toma el foco de los filtros. Si falla la carga de años y categorías, se informa junto al buscador y se ofrece «Reintentar años y categorías»; el reintento recupera esas opciones sin borrar el texto de búsqueda ni los resultados visibles.

Las respuestas JSON se validan con el contrato de `contracts/public-api.schema.json`, exportado desde los modelos públicos de Back. Una respuesta incompatible muestra un error; los datos desconocidos conservan su estado. Lecturas, preguntas y CSV usan el mismo transporte HTTP. El asistente conserva el borrador ante errores y nunca reenvía automáticamente una pregunta después de un timeout, 429 o 503.

Durante la visita actual de la pestaña, cambiar de convocatoria conserva el borrador, el trabajo aceptado y la selección de documento/página. El seguimiento se pausa al salir del asistente, ocultar la pestaña o abrir ayuda y retoma la misma consulta al volver. Un envío demorado puede confirmarse fuera de la vista. Cada envío lleva una identidad que evita crear dos trabajos al repetirlo; se consulta su estado mediante GET después de un envío ambiguo. Este contexto permanece en memoria y una recarga completa inicia otra sesión de interfaz.

Al recargar la vista del asistente se recuperan referencias opacas de la entrada actual del historial de la pestaña. Se conservan hasta 40 referencias por entrada, separadas por convocatoria, documento y versión. No se guardan preguntas ni respuestas en el historial de navegación y no se añaden identificadores a la URL de la página. Si el navegador bloquea el historial, la conversación solo se conserva en memoria. Una pestaña independiente no hereda las referencias nuevas. Duplicar una pestaña o restaurar una sesión del navegador puede reproducir su historial.

La recuperación del historial y de una respuesta hace GET a rutas fijas con la referencia anónima en la cabecera `Authorization`. Las lecturas omiten cookies, rechazan redirecciones y no se guardan en caché. Nunca registrar esta cabecera. No enviar claves de proveedor. Ante un fallo no se intenta recuperar el historial mediante una dirección con el identificador ni se repite la pregunta. Requiere Back con las rutas `conversations/current` y `chat/result`.

Las referencias anteriores de Kipu permanecen legibles para no perder conversaciones. «Nueva conversación» retira la referencia antigua coincidente del almacenamiento local sin borrar las respuestas del servidor. Los filtros, el perfil y las marcas de revisión siguen usando almacenamiento local. No introducir información confidencial en estos campos. Los archivos de la oferta siguen fuera de la red y del almacenamiento persistente.

En el alojamiento compartido, cualquier aplicación del mismo origen puede acceder al almacenamiento local. Las rutas del repositorio no son orígenes independientes. El arranque evita cargar la aplicación dentro de marcos. Sigue siendo necesario un origen exclusivo con una cabecera CSP que defina `frame-ancestors 'none'` antes de considerar aisladas las sesiones con cuentas. El control de arranque no reemplaza esa cabecera.

El histórico explica su corte y carácter parcial; «Fuentes y cobertura» detalla familias piloto y períodos sin cobertura demostrada. Las fechas civiles sin hora conservan su día. El panel operativo indica cuándo se midió el tamaño de la base, separado de la última consulta del panel.

Después de actualizar el JSON Schema desde Back, ejecutar `npm.cmd run contracts:generate` y versionar `src/generated/`. `npm.cmd run contracts:check` detecta archivos desactualizados y forma parte de CI. El recorrido con API y PostgreSQL reales se ejecuta desde Back mediante `scripts/check_contract_integration.py --frontend '..\Kipu Front'`; requiere un clúster local exclusivo y no usa los datos privados de producción. La mejora 2 de respaldos y alertas quedó omitida por indicación del usuario.

## Ejecutar en local

Requisito recomendado: Node.js **24 LTS** y el backend funcionando en el puerto 8000.

```powershell
cd 'C:\Users\luise\Desktop\Kipu Front'
npm.cmd ci
Copy-Item .env.example .env.local
npm.cmd run dev
```

Abrir <http://127.0.0.1:5173/>. Editar `VITE_API_BASE_URL` en `.env.local` si el backend usa otra dirección. Es un valor público; jamás guardar contraseñas de PostgreSQL, claves Brevo o `service_role` de Supabase aquí. En esta entrega se dejó `.env.local` apuntando a `http://127.0.0.1:8000`, excluido de Git.

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run preview
# Navegación automática en escritorio y móvil:
npx.cmd playwright install chromium
npm.cmd run test:e2e
# Windows: puede usarse Edge sin descargar otro navegador.
$env:PW_CHANNEL='msedge'
npm.cmd run test:e2e
```

`dist/` es el resultado listo para hosting estático. `.venv` del backend y `node_modules` son herramientas locales; no se publican. `package-lock.json` fija las versiones y sí debe subirse. El archivo de variables se lee **al compilar**: cambiar la URL requiere una nueva compilación.

## Publicar en GitHub Pages

1. Subir **el contenido de esta carpeta** a un repositorio `kipu-front`. Con GitHub Free, usar un repositorio público para Pages. El backend va a otro repositorio y a un servidor con Python/Docker.
2. Desplegar primero la API con HTTPS. En GitHub, ir a **Settings → Secrets and variables → Actions → Variables** y crear `API_BASE_URL` con la URL del servicio. En esta instalación se configuró `https://kipu-back.onrender.com`. Es una variable, no un secreto, porque el navegador necesita conocerla.
3. En **Settings → Pages → Build and deployment → Source**, seleccionar **GitHub Actions**.
4. El workflow `.github/workflows/pages.yml` ejecuta tests y compila al subir a `main` o ejecutarlo manualmente. Con `API_BASE_URL` configurada, también comprueba HTTPS y publica. Mientras falte esa variable, deja un aviso y omite la publicación automática. Para revisar únicamente la interfaz en línea, se puede ejecutar manualmente con `publish_preview=true`: publica un aviso explícito de conexión pendiente y no carga datos simulados ni consulta localhost. Las PR solo validan.
5. En el backend configurar `CORS_ORIGINS=["https://TU_USUARIO.github.io"]` y `FRONTEND_URL=https://TU_USUARIO.github.io/kipu-front/`. El primero no lleva la ruta; el segundo sí.
6. Verificar en la URL final: búsqueda, filtros, detalle, exportación y un enlace con `?registro=...`. Revisar «Fuentes y cobertura» antes de usar los conteos.

Render Free puede tardar más de 50 segundos en atender el primer acceso después de un período de inactividad. El frontend permite hasta 90 segundos por petición y muestra un aviso durante la carga. Esto no mantiene activo al recolector: la lectura periódica de SEACE requiere un proceso separado.

```powershell
# Después del primer push, ambos proyectos tienen su remoto origin en GitHub.
git remote -v
git add .
git commit -m "feat: describir el cambio realizado"
git push
```

Si partes de un ZIP sin historial, ejecutar primero `git init -b main`, crear el commit inicial y añadir el remoto del repositorio vacío con `git remote add origin URL_DEL_REPOSITORIO`. Usar una clonación para trabajar con un repositorio que ya tiene historial. No añadir tokens a la URL. Git ignora `.env*` privados, dependencias, reportes de pruebas y compilados. Antes de cada commit, revisar `git status`.

`base: './'` produce rutas relativas y no hay un router que dependa de reescribir URLs: funciona tanto en `usuario.github.io/kipu-front/` como en un dominio raíz. Los enlaces de detalle usan query strings sobre `index.html`. No se necesita una página 404 que simule rutas del backend.

GitHub Pages ejecuta HTML/CSS/JavaScript estáticos; no ejecuta Python ni consulta SEACE en segundo plano. Esta entrega es adecuada para la demostración del proyecto. Revisar los [límites de Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) antes de evolucionarlo a una oferta comercial. Para Cloudflare Pages, usar `npm run build`, salida `dist` y la misma variable `VITE_API_BASE_URL`.

## Docker opcional para el frontend

GitHub Pages no usa Docker. Esta imagen permite servir el mismo frontend en otro servidor:

```powershell
docker build --build-arg VITE_API_BASE_URL=https://api.tudominio.com -t kipu-front .
docker run --rm -p 8080:8080 kipu-front
```

Nginx sirve solo archivos estáticos como usuario sin privilegios, puerto 8080. Para publicar con un dominio, habilitar HTTPS en el proveedor o proxy.

## Organización y mantenimiento

- `src/main.ts`: vistas, filtros y coordinación de consultas. Todas las inserciones de texto externo se escapan.
- `src/api.ts`: conexión, cancelación, límites de espera y errores de API.
- `src/types.ts`: contrato explícito de respuesta.
- `src/format.ts`: fechas de Perú, importes, seguridad de enlaces y búsquedas locales.
- `src/ui/theme.css`: tokens de color, tipografía, estados y composición adaptable.
- `src/application/`: navegación y ciclo de consultas de cada vista.
- `src/domain/`: cálculos puros de cobertura.
- `src/views/`: shell, paneles y actualización del expediente.
- `PRODUCT.md` y `docs/SUPERFICIES.md`: contexto confirmado y contrato de las tres vistas.
- `tests/`: reglas de presentación; `e2e/`: flujos en navegador con fixtures exclusivas de pruebas.
- `.github/`: CI, despliegue y plantilla de revisión.

Aplicar ramas pequeñas y pull requests con problema, cambio y pruebas. Para una persona a 10 h/semana, mantener el Excel de sprints y evitar introducir un framework nuevo sin una necesidad concreta. Una historia termina con flujo funcional, estados de error y vacío, revisión móvil y documentación de configuración.

Limitaciones: las búsquedas guardadas pertenecen a este navegador, sin cuenta ni sincronización. Los avisos de correo son administrados por TI; no hay un alta pública de destinatarios. Las coincidencias son textuales, no una recomendación de participación. El histórico importado puede ser parcial y no se suma a publicaciones recientes.

Una convocatoria nueva conserva su primera comparación mientras el trabajador busca una muestra de antecedentes del producto en SEACE. La ficha informa si esa búsqueda está en cola, en curso, en reintento o leyendo expedientes. Consulta los datos guardados cada 15 segundos mientras quede trabajo pendiente, aunque ya exista un análisis; al cerrar cancela las consultas y conserva los costos locales durante las actualizaciones. La búsqueda histórica automática se origina en el recolector y el enriquecedor, nunca en una visita a la web.

Las filas de oportunidades muestran su estado de antecedentes y un botón para abrir directamente esa sección. Los resultados confirmados, las empresas por verificar, las lecturas pendientes y los productos sin análisis comercial se identifican por separado. El listado usa el resumen `antecedents` de su respuesta paginada; no realiza una consulta individual de expediente por cada fila.

El estado operativo separa el latido de Python de una lectura correcta de SEACE. Si la API informa una pausa de acceso, muestra «Consultas pausadas», conserva las fechas de la última lectura válida e informa el próximo intento. Un proceso vivo con un ciclo fallido se presenta con incidencias. La pausa puede afectar al recolector y al enriquecedor a la vez; al recuperar la fuente, sus siguientes consultas actualizan el panel.

Documentación técnica de referencia: [Vite / GitHub Pages](https://vite.dev/guide/static-deploy#github-pages), [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/about-github-pages). Auditoría de dependencias: [DEPENDENCIAS.md](docs/DEPENDENCIAS.md). Validación realizada: [VALIDACION.md](docs/VALIDACION.md).

## Lista conjunta — 9 de diciembre de 2026

La búsqueda abre con `dataset=all` y `medical=match`. Retira las dos pestañas de recientes/histórico; «Más filtros → Procedencia» conserva la consulta por fuente. Cada resultado indica el origen. Back agrupa la misma entidad, nomenclatura completa y versión, priorizando la publicación de SEACE más reciente; conserva los reinicios y todos los enlaces originales. Resultados, indicadores y CSV usan esa misma selección y cuentan procesos. Las búsquedas guardadas mantienen sus filtros y el histórico conserva su aviso de cobertura parcial.

El [plan comercial revisado](https://github.com/luisescobar24/kipu-back/blob/main/docs/PLAN_HISTORICO_Y_OFERTAS.md) registra las mediciones, funciones propuestas y condiciones para evaluar modelos. Back y Front deben publicarse juntos con el contrato actualizado; el cambio local no actualiza automáticamente GitHub Pages ni Render.

El listado principal muestra exclusivamente coincidencias médicas. Búsqueda, resumen, CSV y limpieza de filtros envían `medical=match`; las búsquedas guardadas anteriores se recuperan con ese alcance. Se conserva una sola lista de fuentes recientes e históricas. La recopilación de datos y el análisis comercial conservan sus fuentes.
