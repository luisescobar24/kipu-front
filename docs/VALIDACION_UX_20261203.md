GATE: FAIL 39 (round 1 of 3)

# Validación de la navegación y lectura de convocatorias

Fecha: 3 de diciembre de 2026. Alcance: interfaz de Kipu; no modifica el recolector, el motor OCR ni las colas de generación.

El usuario eligió una página independiente por convocatoria. La entrega reemplaza el detalle modal por cinco secciones y conserva los enlaces de alertas anteriores. El contrato de la superficie está en [SUPERFICIES.md](SUPERFICIES.md); DESIGN.md sigue siendo la autoridad visual.

| Antes | Después | Motivo |
| --- | --- | --- |
| Ficha, resumen, lector, chat y análisis concatenados en un diálogo | Página propia con cinco destinos | Elegir la tarea y acceder a ella sin recorrer todo el expediente |
| Lectura dentro de otro contenedor con desplazamiento | Texto por página integrado al desplazamiento de la web | Leer y verificar referencias con más espacio |
| Una cita podía alterar el documento de conversación | Selección documental independiente para resumen, lector y chat | Abrir un anexo sin cambiar el contexto de una pregunta |
| Todos los filtros visibles al mismo tiempo | Producto y coincidencia visibles; resto bajo Más filtros | Reducir carga visual y mantener visibles las condiciones de búsquedas guardadas |
| Cerrar una ayuda podía cancelar la lectura documental | Ciclo de vida independiente del diálogo de ayuda | Conservar la consulta y su borrador |

## Comprobaciones funcionales

- Compilación TypeScript/Vite aprobada.
- 32 pruebas unitarias aprobadas.
- Verificación incremental: 36 escenarios existentes de escritorio/móvil aprobados y 12 escenarios específicos de la página de convocatoria aprobados tras la tanda final. La suite completa contiene ahora 48 escenarios.
- Los escenarios cubren apertura y recarga, enlaces `?registro=`, retorno con filtros/orden, antecedentes y costos conservados durante actualización, citas entre documentos, texto no disponible, nombres largos, citas completas desplegables, borrador y conversación persistentes, ayuda, disponibilidad del asistente y ausencia de POST al navegar. Los casos finales verifican un POST demorado sin pérdida de la siguiente pregunta, avance desde el pie de páginas largas y foco conservado al terminar la carga. Las consultas del modelo en estas pruebas son interceptadas con fixtures identificadas como pruebas; no consumen generación real.
- El detector final de Impeccable no encuentra incidencias en las nuevas hojas `record.css` y `bases.css`. Enumera 26 avisos de colores, tamaños y radios ya existentes en `theme.css`, fuera de las líneas modificadas de filtros. Se conserva el sistema heredado sin ampliar esta intervención a un rediseño de identidad.

## Evidencia visual

Las capturas locales y los informes de herramientas están en `.impeccable/reorganization/`, fuera del sitio compilado y del repositorio. Las capturas finales usan una convocatoria real y el texto ya procesado; no descargan nuevos originales ni envían preguntas al modelo.

La primera medición amplia quedó invalidada por recargas del servidor de desarrollo al observar archivos temporales de los navegadores. Se detuvieron esos procesos de medición, se excluyeron sus directorios del watcher de Vite y se reinició el servidor. Las 12 pruebas finales pasaron después de corregir el entorno. La última revisión visual usa el compilado de producción, servido localmente contra la API local de lectura; la publicación recompila con la URL HTTPS pública de Render.

Se inspeccionaron capturas completas de 1440, 1024, 820, 768, 720, 390 y 320 px. La navegación permanece lateral a 768 px y cambia a selector a 720 px. Nomenclatura, entidad, acciones, hechos y desplegables refluían sin desbordamiento horizontal visible. Las secciones de resumen, lector, chat y análisis tienen capturas propias. La comprobación a 720 px revisa también la geometría de un viewport de escritorio reducido a la mitad; no se afirma una prueba adicional de zoom nativo.

La revisión independiente de Impeccable devolvió inicialmente `disposition: fix` con tres hallazgos: borrador durante POST, comienzo de página desde el pie y foco después de carga. Tras corregirlos, recapturar las mismas vistas y verificar los 12 escenarios específicos, el verdict fue **`disposition: ship`**, con los tres puntos resueltos y `remaining: clear`. No encontró regresiones materiales en esas recapturas.

## Herramientas y alcance de sus resultados

Taste devolvió la línea indicada al comienzo, no un pase. El [registro completo](evidence/ux-20261203/taste-gate.txt) conserva cada uno de sus 39 hallazgos y sus objetivos. No se crearon waivers. Este verificador aplica una estructura de portada promocional a una aplicación Operate existente; su resultado se conserva como tal y se interpreta con el contrato del producto y la revisión independiente.

| Hallazgo | Cantidad | Interpretación en esta aplicación |
| --- | ---: | --- |
| `links` | 11 | Trata las rutas hash como anclas de elementos. La apertura, cambio de sección, retorno y recarga están cubiertos por Playwright. |
| `container-edges`, `container`, `row-lines`, `off-grid` | 10 | Exige una sola `.wrap` y alineación al margen externo; Kipu usa el lateral de navegación y el panel de trabajo con padding del sistema existente. |
| `hero-screen`, `section-height`, `one-section`, `one-heading` | 5 | Exige portada a pantalla completa y una sección por pantalla; la página es un expediente de trabajo con encabezado, navegación y contenido. |
| `no-visual`, `moment-none` | 2 | Reclama imagen o mock y un momento animado. Esta extensión de lectura conserva el modo Operate, sin añadir contenido promocional. |
| `copy-headline`, `copy-actions` | 2 | Espera un titular de venta y un máximo de dos acciones de portada. La nomenclatura identifica el procedimiento; SEACE, copiar enlace y abrir resumen son tareas reales. |
| `button-styles` | 3 | Cuenta la selección de navegación como otro botón y el wrapping móvil como otra altura. Los controles conservan los estilos y objetivos de toque del sistema. |
| `nav` | 3 | La marca tiene descriptor y dos destinos móviles ocupan dos líneas; permanecen visibles y utilizables. |
| `text-contrast` | 2 | Exige 7:1 para texto secundario. Midió 5.62:1 y 6.05:1, por encima del umbral AA de 4.5:1 aplicado por el craft floor. |
| `focus-ring` | 1 | Señala la regla heredada que suprime el anillo en destinos h1/main. Los controles tienen anillo visible y el foco del h2 de lectura se comprobó después de cargar. |

El comprobador independiente `layout/check.mjs` terminó con `r.sections is not iterable`; su resultado no se presenta como aprobado. Las capturas manuales cubren las siete anchuras indicadas. Los archivos del kit no se modificaron ni se ocultó contenido al verificador.

El [rendimiento móvil medido](evidence/ux-20261203/perf-mobile.txt) sobre el compilado da **0 FAIL y 1 WARN**, correspondiente a CPU ocupada del equipo. El primer pase detectó CLS 0.263; reservar altura para la carga redujo la mediana de tres cargas a 0.000, con rango 0.000–0.221. El rango y la carga del host impiden interpretar esa mediana como garantía de todas las visitas. No hubo peticiones rotas. La transferencia total medida fue aproximadamente 37 KiB; el sitio no añade bibliotecas, fuentes, fotos ni contextos WebGL para esta interfaz.

## Publicación

El workflow existente compila con la API HTTPS pública y ejecuta la suite completa antes de desplegar GitHub Pages. Ruta de entrada: `#/convocatoria/<id>`; las cuatro secciones específicas añaden `/resumen`, `/documentos`, `/asistente` o `/analisis`. La verificación del despliegue debe comprobar el último [workflow de Pages](https://github.com/luisescobar24/kipu-front/actions/workflows/pages.yml) y un enlace real de convocatoria.

Verificación pública del 4 de diciembre de 2026: el [workflow del commit ed94bce](https://github.com/luisescobar24/kipu-front/actions/runs/47183733766) terminó con build y deploy aprobados, incluidas las pruebas unitarias y los 48 escenarios completos. El HTML público sirvió `index-JLr77EE9.js` y `index-CA1Qih1V.css`; se verificaron las rutas independientes y la URL HTTPS de Render dentro del bundle. La API respondió con la convocatoria y sus bases disponibles. Una captura real en GitHub Pages confirmó el resumen, sus extractos desplegables y sus referencias por página.

## Límites del contenido

La nueva estructura no convierte un resumen pendiente en disponible. Los resúmenes siguen rotulados como borradores con citas, los montos ausentes permanecen como No informado y los originales se ofrecen únicamente cuando la API los declara disponibles. El chat requiere que el asistente local esté conectado; su desconexión conserva el texto que se está redactando y permite seguir leyendo las bases.
