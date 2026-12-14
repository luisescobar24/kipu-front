# Kipu

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Personas que investigan oportunidades de contratación pública de equipos, dispositivos e insumos médicos en Perú. El uso comercial por proveedores se desprende de las solicitudes del usuario sobre postores y montos a ofertar; no hay roles ni cuentas de empresas implementados.

## Product Purpose

El asistente convierte la lectura de bases en una conversación con respuestas y citas comprobables. Retoma el contexto en el mismo navegador al recargar y permite comenzar otra conversación por documento. No certifica la oferta de la empresa ni completa datos no encontrados. Su disponibilidad depende del trabajador local.

El chat utiliza Claude Haiku 5.5 mediante n8n, por elección del usuario. Envía la pregunta, un contexto breve de preguntas anteriores y extractos públicos de la versión seleccionada; el formulario lo informa antes del envío. La clave permanece cifrada en n8n. Kipu rechaza citas no literales y cifras sin respaldo, omite afirmaciones fallidas y conserva una respuesta estructurada si no hay evidencia, disponibilidad o presupuesto. El cambio de modelo conserva el historial y el presupuesto ya consumido. Esta comprobación no certifica la interpretación. Los archivos de Revisar mi oferta permanecen en el navegador y no se envían a Claude.

El resumen ejecutivo ayuda a preparar ofertas: condiciones de TDR/EETT, experiencia de empresa y personal, mantenimiento, entrega, documentos/anexos por etapa, factores puntuables y plazos. Cada hallazgo enlaza a su fuente. La revisión manual se conserva localmente por versión; la sección Revisar mi oferta contrasta localmente PDF, DOCX y TXT con anexos encontrados, campos pendientes y RUC declarado. No sube archivos al servidor ni los conserva para otra visita; no certifica firmas, experiencia ni cumplimiento. Los datos no localizados permanecen por verificar.

Encontrar publicaciones recientes de SEACE y revisar antecedentes verificables de ofertas, adjudicaciones y contratos. El usuario confirmó tres vistas: oportunidades, análisis comercial y estado del sistema.

El análisis comercial incorpora un perfil local de productos y presupuesto, un ejemplo dental expresamente autorizado y resultados de compras afines, compradores recurrentes, proveedores y precios. Los datos son reales y parciales; el ejemplo no se atribuye a una empresa. Los controles del perfil se despliegan a demanda y los resultados aparecen primero. La ubicación de entrega y la vigencia se confirman por expediente. Las probabilidades y la demanda futura requieren superar los criterios de datos y evaluación; una muestra incompleta muestra ese estado.

## Operating Context

El buscador permite filtrar, abrir una página independiente por convocatoria, seguir la fuente oficial y guardar búsquedas en el navegador. La página separa información general, resumen ejecutivo, documentos, asistente, revisión de oferta y análisis comercial. Los avisos existentes con `?registro=...` siguen funcionando y abren la nueva página. La aplicación se consulta en escritorio y móvil. El recolector y el enriquecedor trabajan en Windows; la API publicada usa Render, la interfaz GitHub Pages y los datos Supabase.

## Capabilities and Constraints

- Mantener filtros, histórico, exportación, enlaces de avisos y consultas automáticas.
- La navegación de una convocatoria conserva la búsqueda al volver. Cambiar de sección conserva la página documental, la pregunta escrita y la conversación de esa convocatoria.
- Mostrar antecedentes después de enriquecer las publicaciones nuevas, con estados pendientes explícitos.
- Generar un primer cruce por descripción con publicaciones guardadas, incluso mientras la lectura de SEACE está pendiente. Sus referencias permanecen separadas de empresas, especificaciones y precios verificados.
- El análisis comercial piloto cubre jeringas hipodérmicas, jeringas perfusoras, equipos de infusión y resinas de fotocurado. Las empresas requieren coincidencias del producto, no solo de su familia.
- Los promedios son descriptivos y separan ofertas, adjudicaciones y contratos; requieren especificaciones, unidades y moneda compatibles.
- Las probabilidades solo se muestran con un modelo validado. El simulador de costos funciona en el navegador.
- Una descripción idéntica de jeringa perfusora con otro CUBSO puede mostrarse por separado como antecedente por verificar. No alimenta precios ni probabilidades hasta verificar su equivalencia.
- Las visitas a la página solo leen datos. La descarga general de adjuntos permanece desactivada. Desde el 3 de diciembre de 2026 el usuario autorizó una cola separada para descargar bases y generar resúmenes locales de nuevas convocatorias, con fecha de corte explícita en su política.
- La ficha permite leer bases por página y consultar borradores de resumen con citas. El piloto de OCR y Qwen3 4B conserva sus diez convocatorias históricas; la cola automática tiene su propia selección inicial y alcance por fecha. Las preguntas explícitas al asistente crean trabajos en la cola; abrir una ficha no inicia descargas ni generación.
- Una lectura pendiente distingue cola, procesamiento, reintento, pausa local y fallo. El lector prioriza las oportunidades médicas más recientes dentro de las fechas autorizadas.
- La lista conjunta agrupa por entidad, nomenclatura completa y versión; muestra un proceso, prioriza la publicación de SEACE más reciente y conserva la procedencia. Los reinicios y los enlaces originales permanecen separados. Las consultas por fuente mantienen sus propias unidades.

## Brand Commitments

Nombre Kipu, interfaz en español y continuidad de su identidad verde petróleo. El usuario solicitó aplicar las skills Emil Kowalski, Impeccable y Taste para mejorar la interfaz existente.

## Evidence on Hand

API y expedientes públicos reales, pruebas automatizadas y comprobaciones de escritorio/móvil en el proyecto backend. No hay testimonios, cifras de desempeño predictivo ni garantías de adjudicación que publicar.

## Product Principles

1. Una observación conserva su fuente y su cobertura.
2. Las cifras faltantes son desconocidas, no ceros inventados.
3. La consulta de una oportunidad no inicia búsquedas pesadas.
4. La información comercial ayuda a investigar y conserva su incertidumbre.

## Versiones y revisión local de ofertas · 13 de diciembre de 2026

El selector de versión comparte contexto entre resumen, lector, asistente y revisión de oferta. Cada trabajo de chat se vincula a la versión aceptada; cambiar de versión abre otra conversación y conserva la anterior. Las preguntas anteriores al seguimiento se vinculan a su lectura inicial. Los cambios de contenido o cronograma renuevan la huella de revisión personal.

El trabajador de vigilancia observa expedientes médicos que ya tienen lectura, respeta las fechas de la política original y el enfriamiento común de SEACE, comprueba como máximo cuatro expedientes por hora y programa la siguiente observación a tres horas. Los originales se vuelven a comprobar cuando cambia la fila o pasan 24 horas; se conservan por hash. La navegación solo consulta datos guardados. Los accesos no visibles, formatos sin lectura y límites permanecen explícitos. La primera prueba real conservó dos versiones y seis lecturas; consultas y comité no visibles, cobertura parcial.

La revisión de la empresa admite diez archivos y 80 MB por selección, 20 MB por archivo, PDF con texto de hasta 200 páginas, DOCX y TXT. Lee texto, nunca ejecuta macros ni presenta archivos. Identificar un encabezado de anexo no acredita contenido ni firma; si hay archivos ilegibles, la ausencia queda sin conclusión. Las evidencias distinguen página PDF de fragmento Word. La selección se elimina al salir de la convocatoria o con Eliminar selección.

En Bases y documentos se muestran archivos publicados: el PDF de bases y los adjuntos incorporados después, también si su formato está pendiente de lectura. Los textos capturados de la interfaz de SEACE son actividad, no documentos; sus citas abren Información general. El inventario y los selectores corresponden a la versión elegida. El resumen distingue fuentes con lectura de archivos publicados.

## Rediseño del espacio de trabajo · 14 de diciembre de 2026

El usuario autorizó remodelar el frontend y delegó las decisiones de diseño. El trabajo se registra como objetivo persistente para continuar después de restauraciones de contexto o presupuesto hasta implementar, verificar y publicar el resultado. El estado y las comprobaciones de esta entrega se mantienen en [REDISENO_FRONTEND_20261214.md](docs/REDISENO_FRONTEND_20261214.md).

La dirección «Mineral de Kipu» mantiene el nombre, el español y la familia verde, con un rail profundo de navegación global, superficies minerales claras y búsqueda horizontal. Se priorizan oportunidades y lectura; los filtros adicionales, estadísticas y acciones auxiliares se despliegan a demanda. El estado de fuente/recolector se integra en la cabecera y el desglose estadístico conserva sus notas dentro de un desplegable. En móvil la navegación global ocupa una barra inferior, el toast queda sobre ella y el expediente conserva un selector de sección nativo. Su identidad usa un encabezado compacto de 24px y el estado corto de versión deja la fecha de comprobación en el historial. Texto principal y controles se leen a 16px; la lectura documental usa 17px. Los metadatos secundarios conservan su escala propia.

La remodelación preserva las tres vistas globales y los seis destinos del expediente, los enlaces existentes, la lista médica unificada, las versiones, los archivos publicados y los estados de cobertura. Las capturas del portal continúan como actividad y evidencia, fuera del catálogo de archivos. La revisión de oferta sigue siendo local al navegador; las consultas explícitas al chat siguen vinculadas a su versión y al aviso de datos que se envían. Este rediseño no añade cuentas, probabilidades validadas ni garantías de contratación.

Se consultan directamente frontend-design, UI/UX Pro Max, design-system, theme-factory y site-architecture como guías de diseño. No se afirma instalación de esas cinco skills ni ejecución del buscador o del dataset de UI/UX Pro Max. El sistema implementado se describe en DESIGN.md; los cambios de apariencia no alteran la verdad, procedencia ni límites de los datos.
