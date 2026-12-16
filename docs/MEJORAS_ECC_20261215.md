# Confianza en las fuentes y revisión local · 15 de diciembre

La revisión de ofertas compara declaraciones explícitas de plazo y monto de experiencia con una condición no ambigua de las bases. Muestra la declaración y su requisito de origen, señala diferencias entre archivos y conserva la revisión humana ante monedas, tipos de día, alternativas o fuentes múltiples. No acredita cumplimiento por el monto declarado ni suma facturas. Los archivos permanecen en el navegador.

El historial distingue intento de comprobación y observación exitosa de SEACE. Los campos nuevos son opcionales: con una API anterior se conserva la lectura, sin inventar una fecha de éxito. La falta de capacidad tiene un mensaje específico y no sustituye las versiones guardadas.

## Navegación móvil y CI

El CI integrado detectó un bloqueo al volver de Estado del sistema a Oportunidades. La traza mostraba contenido de la página interceptando el toque del menú fijo inferior. Se reprodujo con texto al 200 %: el desbordamiento ampliaba el viewport móvil y la comparación anterior con `innerWidth` no lo detectaba.

Los títulos y etiquetas de estado ahora pueden envolver. Las columnas de navegación y métricas admiten mínimo cero, y el texto largo no ensancha la página. La regresión compara el ancho desplazable con `documentElement.clientWidth`, comprueba el elemento bajo el punto de toque y navega sin forzar clics ni aumentar tiempos de espera.

Validación local: contrato, 78 pruebas unitarias, compilación y 96 escenarios de Chromium en escritorio y móvil aprobados. El caso ampliado falló antes y pasó después. Capturas de estado normal y texto ampliado inspeccionadas; no se declara certificación de accesibilidad. El detector señaló tres avisos de tipografía heredados de DESIGN.md, sin cambios de tipografía en esta corrección; no se repara esa documentación como efecto secundario.

La compilación conserva su aviso por un chunk mayor de 500 kB. Publicación y CI remotos se registran por separado; estas verificaciones locales no demuestran por sí solas que GitHub Pages o Render estén actualizados.

## Experiencia declarada del personal

La comparación local incorpora experiencia general del personal propuesto y experiencia del personal de mantenimiento preventivo o correctivo. Solo interpreta una duración explícita, expresada en años o meses, dentro de una línea identificada como declaración. Contrasta con una única evidencia del requisito y conserva ambos fragmentos. Los números del uno al diez escritos en palabras también pueden leerse; otros formatos quedan para revisión.

Ejemplo: bases con tres años de experiencia general y declaración de dos años producen una observación para comprobar persona, actividad, fechas y acreditación. La declaración no demuestra experiencia. No se suman períodos de CV, no se convierten meses a años y no se equipara mantenimiento correctivo con preventivo. Rangos, alternativas, duraciones decimales, condiciones múltiples y fuentes ambiguas conservan el contraste humano; tampoco se decide equivalencia técnica de EETT.

Verificación: 87 unitarias aprobadas, tipos y compilación correctos; dos recorridos de archivos locales en escritorio/móvil aprobados y capturas inspeccionadas. El recorrido comprueba que no se envían solicitudes de escritura ni se conserva el RUC de la oferta en almacenamiento local. CI y publicación de este incremento se registran en Kipu Vault.

## Características numéricas de EETT · 16 de diciembre

La revisión local compara líneas con formato «característica: valor y unidad» en los extractos de EETT y la documentación seleccionada. Exige la misma denominación normalizada y una unidad reconocida; respeta límites explícitos como ≥ y ≤. Una diferencia señala qué comprobar, con citas del requisito y del archivo local. Una coincidencia conserva revisión humana y no acredita cumplimiento.

Se muestran hasta doce características y hasta tres citas por detalle. Los límites de cobertura son visibles. Requisitos contradictorios, varios ítems, rangos, configuraciones opcionales, demasiadas declaraciones y unidades distintas requieren revisión. No se convierten unidades ni se deduce el sentido de un límite por palabras en el nombre del parámetro, como «volumen mínimo». Una línea ausente puede estar expresada de otra forma; con archivos ilegibles o pendientes permanece desconocida. Las condiciones cualitativas y las restantes EETT siguen necesitando lectura completa.

Los archivos siguen en memoria del navegador. El recorrido de prueba abre fuentes múltiples y verifica que una etiqueta HTML dentro de una oferta se representa como texto, sin crear imágenes ni solicitudes externas. Las pruebas nuevas cubren límites numéricos, unidades, referencias contradictorias y truncamiento visible. El extracto real del analizador, página física 22, conserva ruido OCR y configuraciones opcionales: sus cuatro características requieren revisión, sin transformar ese ruido en valores exactos. Evidencia de CI y publicación se registra por separado en Kipu Vault.

## Importes distintos en cifras y letras · 16 de diciembre

El contrato incorpora `source_issues` opcional para incidencias monetarias con expresiones literales, campos afectados y hasta tres citas. Las respuestas anteriores siguen admitidas. Cuando llega una incidencia, el resumen muestra ambas expresiones antes de las condiciones y permite abrir sus fuentes; no elige un monto ni lo considera válido por inferencia.

Revisar mi oferta presenta la discrepancia del expediente y suspende la comparación automática de esos campos, incluso si un consumidor recibe el estado observado junto con la incidencia. Los demás controles locales permanecen disponibles y los archivos no salen del navegador. La detección está acotada a condiciones recuperadas y formatos reconocidos; una lista vacía no acredita consistencia de todo el expediente.

Verificación local: 108 pruebas unitarias, contrato y compilación correctos; ocho recorridos del resumen aprobados, incluido el aviso con apertura de cita en escritorio/móvil. Capturas inspeccionadas y sin desbordamiento. El detector sobre `bid-brief.ts` no produjo hallazgos; no sustituye la inspección ni certifica accesibilidad. CI, publicación y verificación de las fuentes reales se registran separadamente en Kipu Vault.
## Formación y EETT cualitativas · 16 de diciembre

La revisión local ahora localiza declaraciones con etiquetas de formación académica, perfil profesional, título o grado, conservando fragmentos empresariales y las referencias de las bases. No asigna personas o títulos a un cargo ni decide equivalencia. Para mantenimiento exige una declaración que identifique ese alcance. Archivos pendientes son desconocidos; no localizar una etiqueta en el texto leído no prueba falta de formación.

También contrasta líneas con denominaciones cualitativas acotadas, como material, acabado o esterilidad. Muestra ambos textos y distingue coincidencia literal normalizada de texto diferente, siempre para revisión. Conserva notas, alternativas, fuentes distintas y conflictos entre declaraciones. No traduce sinónimos ni reconstruye filas OCR por proximidad. Las tablas mezcladas siguen requiriendo inspección del original.

Validación local: 113 pruebas unitarias, contratos, tipos y compilación aprobados. El recorrido de Word/PDF/TXT comprueba perfiles y EETT cualitativas en escritorio y móvil, ausencia de escritura/subida, texto externo escapado y eliminación de selección. Dos escenarios aprobados y capturas revisadas. No cambian proveedor, cuotas, descargas generales, Watch ni respaldos/alertas. Publicación, CI y verificación pública se registran en Kipu Vault.

## Cancelación y límites de lectura · 16 de diciembre

Eliminar selección, salir de la convocatoria o cambiar de versión cancela la lectura en curso. Word termina su trabajador; PDF conserva una referencia propia al trabajador nativo, incluso cuando el arranque de PDF.js no responde, y acota su limpieza. La recuperación permite seleccionar otro archivo. No cambia el almacenamiento local de ofertas ni se suben documentos.

Word rechaza componentes reconocidos duplicados y comprueba su expansión real, aunque el ZIP declare otro tamaño; mantiene el límite total y la prohibición de declaraciones XML externas. Los archivos rechazados permanecen pendientes/parciales. Ocho recorridos de seguridad y archivos normales aprobados en escritorio/móvil, incluidos lectores demorados, selección nueva, XML externo y ausencia de envíos. Tipos aprobados tras el ajuste PDF. Estado de build/CI, comprobaciones públicas y límites de revisión: Kipu Vault y `Kipu Back/docs/REVISION_SEGURIDAD_ECC_20261216.md`.
