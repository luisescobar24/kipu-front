# Superficies de Kipu

Modo: Operate. Extensión de la aplicación existente, conservando nombre, color de identidad, información y controles. El usuario confirmó las tres vistas.

## Direction contract

**THESIS.** La tarea determina la vista: encontrar oportunidades, investigar antecedentes o comprobar la operación. Cada pantalla da acceso a su trabajo principal desde el primer viewport.

**OWN-WORLD.** Verde petróleo para identidad y selección; superficies claras con neutros fríos para trabajo diurno de escritorio y móvil. Una familia sans de sistema, escala fija en rem, números tabulares y un mismo vocabulario de controles.

**STORY.** La persona busca y abre una publicación; puede examinar proveedores y precios históricos, o verificar cuándo se leyó la fuente. Los estados pendientes conservan la ficha y explican qué información falta.

**FIRST VIEWPORT.** Cabecera compacta con tres destinos. Oportunidades muestra filtros y resultados. Análisis comercial abre con cobertura de sus familias piloto y acceso a expedientes. Estado muestra conexión, cola y lecturas por objeto.

**FORM.** Una cabecera compartida enmarca tres superficies de trabajo. Oportunidades usa lateral de filtros y lista de resultados; el análisis comercial combina expedientes y familias antes de precios y proveedores; el estado agrupa servicios, cola y tabla de cobertura. En móvil, la navegación permanece visible, los paneles se apilan y los filtros avanzados se despliegan a demanda.

**INTERACTION.** El cambio de ruta conserva filtros. Una ficha pendiente se actualiza al terminar el enriquecimiento. El cálculo de costos conserva sus valores dentro del navegador durante esa actualización.

**MOTION.** Estados de botón precisos, transiciones breves de color y opacidad, sin entradas de listas ni animaciones de lectura. La preferencia de movimiento reducido elimina desplazamientos decorativos.

No hubo seed ni ronda de comps: se trata de una extensión delimitada del sistema existente con sus tres destinos confirmados. La guía `new-work.md` de Impeccable indica: «Never run the script for a local extension or a precisely specified narrow request; shape those directly». La revisión aplica el contrato Operate y capturas del producto implementado.

## Fuentes de criterio

- Emil Kowalski: respuesta de controles, foco, duración e interrupción de interacciones.
- Impeccable: modo Operate, jerarquía, escala tipográfica, accesibilidad y revisión visual independiente.
- Taste: contenido real, alineación, consistencia, tipografía y comprobación de tamaños. Sus recetas de páginas promocionales no sustituyen las tres herramientas solicitadas.

## Rutas

| Ruta | Tarea |
| --- | --- |
| `#/oportunidades` | Publicaciones, filtros, histórico y expedientes |
| `#/dashboard` | Antecedentes, familias, proveedores y precios observados |
| `#/estado` | Recolector, enriquecimiento, cola y cobertura |

Las rutas usan hash para funcionar al abrir o recargar en GitHub Pages. Los enlaces existentes `?registro=...` siguen abriendo la ficha.

## Antecedentes del producto

La ficha separa los procesos de la misma familia de las empresas con coincidencias del producto. Cada empresa permite desplegar convocatorias e ítems de respaldo, criterios coincidentes y características pendientes. La falta de compatibilidad con el equipo permanece explícita. Los estados distinguen comparación pendiente, cobertura fuera del alcance, historial de producto insuficiente y productos comparables sin proveedores observables. El despliegue usa los `details` nativos existentes y conserva su navegación con teclado y su foco.

Los catálogos en conflicto tienen una lista aparte y sin numeración, «Antecedentes por verificar». La fuente muestra ambos CUBSO y la advertencia de equivalencia pendiente. Estos casos no se presentan como coincidencias confirmadas ni reciben probabilidades o referencias de precio.
