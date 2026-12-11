# Validación de la entrega

## Actualización del 10/12/2026: conversación persistente

61 pruebas unitarias, contrato generado, TypeScript y compilación aprobados. Dos recorridos nuevos de navegador con fixtures verificaron respuesta legible, recarga sin reenvío, seguimiento con la misma identidad y conversación nueva. Dos recorridos adicionales desde Back, escritorio y móvil, comprobaron pregunta pendiente y contexto recuperado contra FastAPI/PostgreSQL reales. La primera corrida móvil tuvo una desconexión del servidor local de Windows; la repetición completa pasó sin reintentos añadidos ni cambios de aserciones. Detector de interfaz sin incidencias.

El chat guarda únicamente el UUID de acceso por convocatoria/documento en el navegador y recupera hasta 40 turnos del servidor. Los borradores siguen perteneciendo a la pestaña. Las fuentes usan un desplegable nativo y abren el lector existente. No hay cuentas ni sincronización entre equipos. El trabajador local incorpora n8n y un modelo ligero para orientar preguntas abiertas; su validación real y los límites están en `Kipu Back/docs/CHATBOT.md` y `docs/VALIDACION.md`.

Back se publicó primero y su recuperación respondió 200. [La publicación de Front](https://github.com/luisescobar24/kipu-front/actions/runs/48697936033) aprobó 61 unitarias y los 82 recorridos completos de navegador. En Pages se verificaron después tres preguntas reales sin interceptar la API: entrega del equipo, seguimiento de reactivos y preparación de oferta. Tiempos visibles de ese piloto: 27,3; 17,7 y 43,2 segundos. Se recuperó la conversación al recargar sin reenvíos, se abrió una fuente en el lector y se retomó el historial en móvil; comenzar otra conversación y recargar dejó el nuevo contexto vacío. Capturas de 1440×1000 y 390×844 revisadas, sin errores JavaScript ni desbordamiento horizontal móvil. El trabajador confirmó tres ejecuciones reales de n8n, incluida una selección del modelo con llamada a herramienta, y contrastó cada cita con su página. La disponibilidad del chat requiere mantener encendida la PC y activos sus procesos.

## Actualización del 10/12/2026: resumen para preparar ofertas

57 pruebas unitarias, generación/verificación de contrato y compilación aprobadas. Seis escenarios nuevos de navegador en escritorio/móvil verifican carga a demanda, mínimos frente a puntajes, referencias y formato de anexo, conservación del borrador del asistente, revisión personal tras recarga y cambio de versión, datos pendientes y rechazo de una respuesta de otra convocatoria. Dos recorridos adicionales usan FastAPI y PostgreSQL reales, sin POST desde el resumen. El detector de diseño no encuentra patrones pendientes en los cambios; capturas de escritorio/móvil revisadas.

El contraste médico usa 95 páginas almacenadas de LP-SM-5-2026-HSR--1. El cuadro original asigna 40 puntos al precio y 60 a otros factores; el plazo de entrega se distingue de la duración de ejecución. Los años mínimos del mantenedor no se inventan cuando no se localizan. Las pruebas con fixtures no se muestran como resultados comerciales de una empresa y las marcas no validan archivos empresariales.

## Actualización del 09/12/2026: piloto comercial y evaluación de modelos

El panel comercial añade resultados de un perfil dental de ejemplo autorizado, editor desplegable, afinidad por palabras y presupuesto, compradores, proveedores, precios e inventario mensual. El perfil conserva borradores, se guarda localmente y no transmite presupuesto ni nombre de empresa. La ubicación se indica por verificar. Compradores y precios se refieren a la familia; los filtros privados actúan sobre las compras afines.

- 54 pruebas unitarias aprobadas y compilación/contratos correctos. Cuatro escenarios nuevos de escritorio/móvil comprueban filtros locales, valores desconocidos, borradores, pausa de consultas y recuperación tras 503.
- Catorce escenarios con API/PostgreSQL reales pasaron en la corrida general; dos escenarios de ambas fuentes se verifican con el corpus específico de lista conjunta. El escenario comercial real se repite en los dos tamaños después de simplificar el editor.
- El informe real de resinas observó 32 procesos enriquecidos, 11 compradores, 26 ítems especificados, 18 listas completas, 33 compras candidatas y seis referencias de precio. Las observaciones pertenecen al corpus parcial y no son datos simulados de producto.
- La evaluación temporal quedó sin entrenar por insuficiencia: 9/4/7 procesos objetivo frente a 100/30/30 mínimos y ningún objetivo con diez historias completas observables. El inventario tiene 19 meses con observaciones y cero meses de cobertura completa verificada.
- La vista conserva unidades, moneda, tipo de importe, fecha real del cálculo y corte de evidencia. `as_of` no se presenta como fecha de ejecución. Los cálculos pendientes de actualizar se identifican.


## Actualización del 09/12/2026: una sola lista

La lista conjunta abre todas las fuentes con coincidencia médica, conserva la procedencia por fila y retira las dos pestañas. «Más filtros → Procedencia» permite acotar la misma lista; limpiar vuelve al conjunto médico completo. El CSV y los indicadores usan la selección agrupada de Back; las búsquedas guardadas anteriores conservan los demás filtros y se recuperan con coincidencia médica.

Se verificaron 51 pruebas unitarias y 66 escenarios completos de navegador en escritorio/móvil emulado, más dos recorridos con API y PostgreSQL reales desde Back. La compilación y los contratos pasan. Las capturas reales de ambas fuentes se revisaron en los dos tamaños, sin desbordamiento horizontal. La comprobación incluye un proceso repetido que no se duplica en la lista ni en el CSV. Los datos sintéticos permanecen en bases locales de prueba, retiradas al terminar.

El [plan comercial revisado](https://github.com/luisescobar24/kipu-back/blob/main/docs/PLAN_HISTORICO_Y_OFERTAS.md) contiene la evaluación de datos y las condiciones para los modelos. El cambio sigue local: publicar primero Back y después Front, con el contrato actualizado, evita que Front envíe `dataset=all` a una API anterior.


## Actualización del 09/12/2026: contexto, cobertura y capacidad

- **50 pruebas unitarias verificadas** en nueve archivos. Se incluyen aceptación demorada fuera de la vista, pausa/cancelación de lecturas, recuperación por la misma identidad después de un timeout, conservación ante errores y borradores protegidos al revisar muchas convocatorias. Las fechas civiles mantienen su día y rechazan fechas inexistentes.
- **64 escenarios de navegador aprobados** en una corrida completa con Edge sin interfaz gráfica y móvil emulado. Los cuatro escenarios nuevos verifican salir a otra convocatoria mientras llega una aceptación, conservar la siguiente pregunta, no consultar un asistente oculto y reanudar el mismo trabajo. Una aserción inicial que suponía que la navegación tardaría menos que el intervalo de consulta se corrigió para contar desde el momento en que la sección ya está oculta; ese par pasó antes de la corrida completa.
- **Doce escenarios adicionales reales verificados desde Back:** diez sobre API/PostgreSQL con búsqueda, paneles, CSV, citas, estados y reanudación; dos de cobertura parcial y lectura del diálogo con corte correcto y sin desbordamiento. No generan respuestas de IA ni consultan SEACE. Los datos sintéticos y las respuestas del asistente pertenecen a bases desechables.
- Contrato generado, TypeScript, compilación Vite y diferencias: aprobados. JavaScript comprimido: **53,75 kB**; CSS comprimido: **8,19 kB**. `impeccable detect --json --changed`: sin incidencias. Se revisaron capturas del contexto restaurado y del diálogo de cobertura en escritorio/móvil.

Los borradores y trabajos aceptados permanecen durante la navegación de la pestaña, incluso si se confirma un envío después de salir. Las lecturas se cancelan o pausan según visibilidad y retoman mediante GET; no se repite el POST. El UUID opcional permite a Back reconocer un reenvío de los mismos datos y rechazar conflictos con 409. Publicar Back antes de Front. Una recarga completa inicia otra sesión de interfaz; no se guardan estos borradores en almacenamiento persistente.

La información de cobertura distingue datos ausentes de períodos no cargados y explica las cuatro familias piloto. El panel operativo conserva la fecha de medición del tamaño de base, que puede reutilizarse durante 60 s. Las pruebas locales no certifican otros navegadores, un dispositivo físico ni la ejecución remota de CI. Estos cambios siguen pendientes de publicación.

## Actualización del 09/12/2026: contrato compartido con Back

Mejora 3 del plan de estabilidad aplicada en código local. La mejora 2 de respaldos y alertas se omitió por indicación del usuario.

- 44 pruebas unitarias verificadas en ocho archivos. Los 12 casos del cliente cubren estructura incompatible, HTML/JSON inválidos, datos desconocidos, 429, 503, `Retry-After`, cancelación, timeout durante envío y lectura de cuerpos y rechazo de una descarga que no es CSV. No hay reenvío automático de preguntas.
- Los 60 escenarios de navegador de escritorio y móvil fueron verificados con Edge sin interfaz gráfica: 56 pasaron en la corrida completa y cuatro fallaron por fixtures incompletas que omitían fechas del resumen o el identificador de la pregunta. Corregidas esas respuestas de prueba para que coincidan con la API real, los cuatro pasaron con `--last-failed`. Se mantuvo la validación del contrato.
- `npm run contracts:check`, TypeScript, compilación Vite y `git diff --check`: aprobados. Los tipos y validadores se generan desde el mismo JSON Schema exportado por Back; ambas copias tienen el mismo SHA-256. Los saltos de línea no alteran la generación entre Windows y Linux.
- Ocho recorridos adicionales contra FastAPI y PostgreSQL locales reales pasaron desde `Kipu Back/tests/contract/`, usando esta carpeta como consumidor. Cubren paneles, filtros, descarga CSV, ficha, análisis, citas, pregunta/respuesta guardada, errores 429/503 sin reenvío, conservación del borrador, lectura pendiente e importe desconocido. Estos recorridos no interceptan la API pública; los datos y el resultado del asistente pertenecen a una base desechable, sin consultar SEACE ni generar respuestas de IA.
- `impeccable detect --json --changed`: sin incidencias. Se revisaron capturas del asistente con respuestas HTTP reales en escritorio y móvil, con la pregunta conservada y sin desbordamiento horizontal.

El cliente distingue errores de configuración, HTTP, red, contrato y timeout. También reconoce cancelaciones y conserva el código HTTP conocido aunque venza el tiempo al recibir un cuerpo de error. Los valores desconocidos de duración o probabilidad no se muestran como cero. La CI de Front comprueba los archivos generados; la integración entre repositorios se ejecuta desde la CI privada de Back. Esta evidencia es local: la publicación y la ejecución remota de CI permanecen pendientes.

## Actualización del 09/12/2026: foco y recuperación de filtros

- `npm test -- --maxWorkers=1`: 32 pruebas aprobadas en 7 archivos.
- `npm run build`: TypeScript y Vite aprobados. JavaScript comprimido: 26,83 kB; CSS comprimido: 8,19 kB.
- Se verificaron los 60 escenarios de navegador en Edge sin interfaz gráfica, con escritorio y móvil emulado. La corrida completa aprobó 58; los otros dos fallaron por un selector de prueba que suponía un atributo `value` explícito en las opciones de año. Corregido el selector para comprobar las opciones visibles, `--last-failed` aprobó ambos. No se modificó el comportamiento del selector para satisfacer esa aserción.
- Los 12 escenarios nuevos comprueban las tres acciones de cada fila durante actualización y reordenamiento, la desaparición del registro enfocado, el foco fuera de los resultados y la recuperación de metadatos sin perder el texto de búsqueda.
- `impeccable detect --json --changed`: sin incidencias en los cambios. Se revisaron las capturas del aviso de filtros en escritorio y móvil; no se cambiaron los tokens visuales.

Las capturas están en `test-results/**/metadata-unavailable.png`, fuera del repositorio. Los escenarios usan exclusivamente fixtures de pruebas e interceptan la API; no prueban la conexión con el backend publicado. En esa entrega, el contrato con la API real quedaba pendiente como bloque separado del plan; su comprobación local se documenta en la actualización superior. La conservación del foco ya no depende de la posición de la fila, sino de su convocatoria y acción; si el registro desaparece, el título de resultados recibe el foco sin forzar desplazamiento.

## Validación inicial

Fecha: 17 de noviembre de 2026.

| Comprobación | Resultado |
|---|---|
| TypeScript estricto y compilación Vite | Aprobado |
| Pruebas unitarias de presentación/seguridad | **5 aprobadas** |
| Flujos automáticos con Playwright, escritorio y móvil | **10 aprobados** |
| Navegación contra FastAPI y PostgreSQL locales reales | Aprobada: filtros, detalle, CSV y cobertura |
| Compilación con la API HTTPS de Render y datos de Supabase | Aprobada: 1.829 publicaciones y 3 resultados para `tomografo` |
| Origen de Pages contra la API pública | CORS, detalle, CSV, enlace histórico y móvil aprobados |
| Archivos compilados servidos bajo `/kipu-front/` | Aprobado, equivalente a una ruta de repositorio de Pages |
| Enlace `?registro=...` de publicación e histórico | Aprobado |
| Vista de 390 px y revisión visual de escritorio | Sin desbordamiento horizontal |
| Errores JavaScript/HTTP del recorrido real | Ninguno |
| Tamaño total de `dist`, sin compresión | Aproximadamente 51 KB |
| Auditoría npm sin dependencias de desarrollo | Sin avisos |
| Auditoría npm completa | 5 avisos altos relacionados con picomatch en herramientas de desarrollo; ver [DEPENDENCIAS.md](DEPENDENCIAS.md) |

Las fixtures de Playwright solo existen en `e2e/` y no entran al sitio compilado. La comprobación adicional real usó primero PostgreSQL local y después Supabase mediante <https://kipu-back.onrender.com>. Para esta última revisión se sirvieron los archivos de `dist` bajo el origen previsto de Pages en un navegador de prueba; las respuestas de la API fueron reales, sin sustituir datos. Se comprobaron filtros, detalle, CSV, histórico parcial, enlace de detalle y móvil, sin errores JavaScript ni HTTP.

Los repositorios ya pertenecen a `luisescobar24`. La API está desplegada en Render con Docker y plan Free; se verificaron `/health/ready`, los datos y CORS para `https://luisescobar24.github.io`. Se guardó `API_BASE_URL=https://kipu-back.onrender.com` en el repositorio del frontend. El workflow de Pages debe terminar correctamente para actualizar la página pública: esta revisión del compilado no sustituye la comprobación de la versión publicada. Consultar el último [workflow de Pages](https://github.com/luisescobar24/kipu-front/actions/workflows/pages.yml).

Las 5 pruebas unitarias y los 10 flujos de Playwright se repitieron después de añadir la renovación de resultados cada minuto. Las pruebas comprueban que se mantienen los filtros, se pausan las consultas en una pestaña oculta, se retoman al volver y se conservan los datos si falla la actualización automática. El recolector periódico y el envío real de correos se validan por separado; no se activan con el despliegue de la API.

La restricción médica se verificó con 54 pruebas unitarias, compilación TypeScript/Vite y cuatro escenarios de navegador en escritorio/móvil. Incluye ambas fuentes, limpieza de filtros y conservación de la lista ante una respuesta de actualización fuera del alcance médico.
