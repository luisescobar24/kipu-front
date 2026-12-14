# Versiones del expediente y revisión de oferta

13 de diciembre de 2026. Extensión del espacio de convocatoria existente; se conservan `DESIGN.md` y `.impeccable/design.json`.

| Antes | Después | Motivo |
| --- | --- | --- |
| Lectura sin selector de contexto | Versión compartida por resumen, lector, chat y revisión de archivos | Conservar evidencia y conversaciones cuando cambia el expediente |
| Checklist personal | Lectura local de PDF, DOCX y TXT, anexos identificados, campos pendientes y RUC diferente | Señalar posibles omisiones con archivo y página o fragmento |
| Cobertura de secciones separada de los documentos | Historial, última comprobación y accesos pendientes | No presentar lecturas parciales como expediente completo |
| Control recortado en móvil y variables de borde/foco inexistentes | Selector limitado al ancho disponible, estado explícito, borde visible, foco y desplazamiento bajo la navegación fija | Mantener el contexto y la operación con teclado |

El cotejo es textual: no valida firmas, poderes, suficiencia de experiencia, equivalencia técnica ni puntajes. Una lectura incompleta impide concluir ausencia. La oferta permanece en memoria del navegador y se elimina al salir de la convocatoria o con el control de eliminación; no se envía al servidor ni se persiste en almacenamiento local.

Verificado: 65 pruebas unitarias, carga real de PDF.js y Word en navegador, navegación y conservación de conversación en escritorio/móvil, cambio de versión con el mismo PDF y solicitudes de resumen ligadas a esa versión. La carga de archivos de prueba no genera escrituras de red ni contenido empresarial en almacenamiento local. Las capturas de escritorio, tableta y móvil no muestran desbordamiento horizontal ni textos principales por debajo de 14 px.

Revisión independiente: dos correcciones materiales resueltas, selector móvil y borde/foco de campos; disposición final `ship` en el alcance de esas correcciones. La herramienta de captura de Impeccable no pudo abrir su navegador y se usó Edge. El detector inicial solo señaló radio y tamaño tipográfico fuera de escala; ajustados a 14 y 20 px. Se mantuvieron los archivos del sistema visual sin reescribirlos.

Backend asociado: versiones iniciales de 52 expedientes médicos con lectura, vigilancia dentro de las fechas existentes, documentos por hash y chat ligado al contexto aceptado. Piloto público real: dos versiones, seis documentos/textos legibles, cobertura parcial; consultas y comité no visibles. La comprobación pública del chat produjo dos citas mediante n8n y mantuvo la versión aceptada.

Actualización del inventario: Bases y documentos presenta únicamente archivos reales del expediente, incluidas incorporaciones posteriores sin lectura disponible. Las capturas de texto del portal quedan en actividad; una cita abre Información general sin sustituir el PDF elegido. El catálogo se obtiene mediante un GET ligado a la versión y se degrada a lecturas de archivos si la API anterior aún no lo ofrece. No se borra evidencia ni se amplía la vigilancia de SEACE. Un reemplazo sin lectura no muestra texto de su predecesor.

Verificado en pruebas de navegador: PDF de bases, Word incorporado tres días después y Excel pendiente; cambio al inventario inicial, regreso a la última versión y cita de actividad sin contaminar el lector. Escritorio y móvil, sin solicitudes de escritura ni desbordamiento horizontal.
