# Experiencia de Kipu: legibilidad, foco y expediente

La interfaz mantiene la identidad y las rutas de Kipu. La mejora concentra la información en la tarea activa: encontrar la convocatoria, entender las condiciones, comprobar documentos y consultar las bases.

| Before | After | Why |
| --- | --- | --- |
| Texto secundario de 12–13 px y controles compactos | Lectura de 16–17 px; metadatos de 14–15 px; campos de 16 px | Facilitar la lectura y el uso desde el móvil |
| Acciones repetidas junto a cada convocatoria | El título abre la ficha; «Opciones» agrupa accesos secundarios | Reducir controles visibles sin retirar las tareas |
| Menú superpuesto susceptible de quedar cortado | Desplegable nativo dentro de la fila, con foco conservado y Escape | Mantener accesibilidad y evitar recortes del contenedor |
| Personal, puntajes y anexos compitiendo en una página extensa | Tres condiciones iniciales; personal, factores, documentos y plazos desplegables | Permitir revisar una decisión a la vez |
| Títulos e instrucciones repetidos antes de las condiciones | Una cabecera y cobertura de lectura breve | Mostrar antes la información útil |
| Opciones de SEACE fuera del flujo de Kipu | Grupos de actividad dentro de la ficha y fuentes del expediente en el chat | Mantener contexto y trazabilidad |
| Un fallo de lectura podía confundirse con ausencia de datos | Estados de cobertura, fecha observada y último intento diferenciados | Evitar decisiones apoyadas en una falsa certeza |

Las interacciones siguen el criterio de Emil Kowalski: respuesta breve al pulsar con puntero, foco inmediato con teclado, desplegables nativos y respeto de movimiento reducido. No se animan filas ni citas durante la lectura. La nueva política CSP permite la conexión configurada y bloquea scripts ajenos, objetos e inserción de formularios en otros destinos. No contiene credenciales; una dirección de API usada por el navegador sigue siendo observable.

## Comprobaciones

Se revisan capturas reales en 1440 × 1000, 820 × 1180 y 390 × 844 para oportunidades, resumen y ficha. En esas nueve vistas no se observó desbordamiento horizontal ni textos menores de 14 px entre párrafos, etiquetas, celdas, botones y sumarios visibles. Las mediciones excluyen contenido plegado. Se comprueban también foco al actualizar resultados, navegación de apartados, apertura por teclado, versiones de bases y conservación de la conversación.

Pasaron 63 pruebas unitarias y las 68 pruebas de navegador seleccionadas. Tres de estas últimas necesitaron una repetición con más tiempo en Windows; no se cambiaron sus comprobaciones. La compilación y el contrato público pasaron. El detector estático produjo 39 recomendaciones de escala tipográfica, paleta y radios, sin errores de legibilidad ni de disposición; se documentó el paso de 18 px de los nuevos títulos y se conservó el sistema visual existente. Las capturas y las pruebas de interacción son la evidencia de la revisión visual.

El lector incorpora lo guardado por Back mediante una consulta GET, sin crear tareas al navegar. «Acceso no visible», «Lectura parcial» y «Sin registros en la lectura» son estados distintos. Los adjuntos listados pueden seguir pendientes de lectura y la vigilancia completa de versiones continúa pendiente.

Hyperframes se utiliza para un recorrido editable de la interfaz real, separado del código publicado de Kipu. No añade bibliotecas de vídeo a la web. Proyecto local: `Nueva carpeta/output/kipu-visual-20261212`; exportación de doce segundos, sin servicios de generación de pago.
