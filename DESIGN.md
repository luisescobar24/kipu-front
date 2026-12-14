---
name: Kipu
description: Spanish-language workspace for researching public medical procurement in Peru.
colors:
  forest-950: "#123c34"
  forest-800: "#155b4d"
  forest-700: "#26715d"
  mineral-50: "#f5f7f6"
  mineral-100: "#e7eee8"
  mineral-200: "#dfe6e1"
  mineral-600: "#566b62"
  mineral-950: "#18342f"
  canvas: "#f5f7f6"
  paper: "#ffffff"
  ink: "#18342f"
  muted: "#566b62"
  line: "#dfe6e1"
  accent: "#26715d"
  accent-strong: "#155b4d"
  selected: "#e7eee8"
  rail: "#123c34"
  rail-text: "#e4eee8"
  rail-muted: "#b6ccbf"
  rail-selected: "#2b5348"
  control-line: "#b4c5bb"
  focus: "#26715d"
  field: "#ffffff"
  primary-hover: "#10493e"
  warning: "#82581a"
  warning-bg: "#fff4df"
  danger: "#9f352b"
  focus-fallback: "#277d76"
  selection-bg: "#c8e7dd"
  selection-ink: "#123c34"
  field-line-legacy: "#bacccc"
  outline-line-legacy: "#b9cccc"
typography:
  headline:
    fontFamily: '"Segoe UI Variable", "Segoe UI", system-ui, sans-serif'
    fontSize: "2rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.025em"
  headline-compact:
    fontFamily: '"Segoe UI Variable", "Segoe UI", system-ui, sans-serif'
    fontSize: "1.75rem"
    fontWeight: 700
    lineHeight: 1.25
  title:
    fontFamily: '"Segoe UI Variable", "Segoe UI", system-ui, sans-serif'
    fontSize: "1.375rem"
    fontWeight: 650
    lineHeight: 1.35
  item-title:
    fontFamily: '"Segoe UI Variable", "Segoe UI", system-ui, sans-serif'
    fontSize: "1.125rem"
    fontWeight: 650
    lineHeight: 1.4
  record-headline-compact:
    fontFamily: '"Segoe UI Variable", "Segoe UI", system-ui, sans-serif'
    fontSize: "1.5rem"
    fontWeight: 650
    lineHeight: 1.3
  record-panel-title:
    fontFamily: '"Segoe UI Variable", "Segoe UI", system-ui, sans-serif'
    fontSize: "1.5rem"
    fontWeight: 650
    lineHeight: 1.35
  body:
    fontFamily: '"Segoe UI Variable", "Segoe UI", system-ui, sans-serif'
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  reading:
    fontFamily: '"Segoe UI Variable", "Segoe UI", system-ui, sans-serif'
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.85
  label:
    fontFamily: '"Segoe UI Variable", "Segoe UI", system-ui, sans-serif'
    fontSize: "1rem"
    fontWeight: 550
    lineHeight: 1.55
  input:
    fontFamily: '"Segoe UI Variable", "Segoe UI", system-ui, sans-serif'
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.55
  button:
    fontFamily: '"Segoe UI Variable", "Segoe UI", system-ui, sans-serif'
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.35
  metadata:
    fontFamily: '"Segoe UI Variable", "Segoe UI", system-ui, sans-serif'
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.55
  caption:
    fontFamily: '"Segoe UI Variable", "Segoe UI", system-ui, sans-serif'
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.55
  dashboard-number:
    fontFamily: '"Segoe UI Variable", "Segoe UI", system-ui, sans-serif'
    fontSize: "1.75rem"
    fontWeight: 650
    lineHeight: 1.55
rounded:
  badge: "5px"
  field: "7px"
  control: "8px"
  radius: "14px"
  dialog: "16px"
spacing:
  "8": "8px"
  "12": "12px"
  "16": "16px"
  "20": "20px"
  "24": "24px"
  "32": "32px"
  "48": "48px"
components:
  button-primary:
    backgroundColor: "{colors.accent-strong}"
    textColor: "{colors.paper}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "10px 20px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-outline:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "10px 20px"
  button-outline-hover:
    backgroundColor: "{colors.selected}"
  button-subtle:
    backgroundColor: "transparent"
    textColor: "{colors.muted}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "10px 20px"
  field:
    backgroundColor: "{colors.field}"
    textColor: "{colors.ink}"
    typography: "{typography.input}"
    rounded: "{rounded.field}"
    padding: "9px 11px"
  navigation:
    backgroundColor: "{colors.rail}"
    textColor: "{colors.rail-muted}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "14px 12px"
  navigation-current:
    backgroundColor: "{colors.rail-selected}"
    textColor: "{colors.rail-text}"
  badge-match:
    backgroundColor: "{colors.selected}"
    textColor: "{colors.accent-strong}"
    typography: "{typography.caption}"
    rounded: "{rounded.badge}"
    padding: "4px 8px"
  data-panel:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.radius}"
    padding: "24px"
  record-link:
    backgroundColor: "transparent"
    textColor: "{colors.accent-strong}"
    typography: "{typography.label}"
    padding: "8px 0"
---

# Design System: Kipu

## Overview

**Creative North Star: Kipu · Operate · Mineral**

Rediseño autorizado el 14 de diciembre de 2026. Kipu es un espacio de trabajo para investigar contratación médica peruana: buscar, contrastar fuentes y preparar una oferta. El tema propio «Mineral de Kipu» concentra la identidad en un rail verde profundo y mantiene la lectura sobre superficies claras. Reemplaza la composición anterior de cabecera y filtros laterales por búsqueda horizontal y un área de trabajo amplia.

Esta documentación describe la implementación en curso de `src/ui/theme.css`, `src/ui/workspace.css`, `src/record.css` y `src/views/shell.ts`. `workspace.css` se importa después de los estilos de cada función. Los resultados de validación y publicación se registran en [REDISENO_FRONTEND_20261214.md](docs/REDISENO_FRONTEND_20261214.md); no se deducen de esta especificación.

**Key Characteristics:**

- Rail global verde y destinos estables; el expediente usa su propia navegación horizontal.
- Búsqueda principal visible, filtros adicionales y estadísticas desplegables.
- Texto principal y controles de 16px; lectura documental de 17px con interlineado amplio.
- Paneles planos, límites finos y acciones secundarias agrupadas.
- Fuentes, fechas, versiones y estados de lectura junto al contenido que explican.

## Colors

La paleta base usa verde bosque y neutrales minerales. Los estados ámbar y rojo conservan sus funciones. Un estado siempre incluye texto: el color no acredita cobertura ni cumplimiento.

### Token Architecture

| Capa | Implementación observada | Propósito |
| --- | --- | --- |
| Primitivos | `--forest-950/800/700`, `--mineral-50/100/200/600/950` | Valores base de verde y neutrales |
| Semánticos | `--canvas`, `--paper`, `--ink`, `--muted`, `--line`, `--accent-strong`, `--selected`, `--rail`, `--focus`, `--warning`, `--danger` | Fondo, lectura, acción, selección, navegación y estados |
| Componentes | `.button.primary`, `.route-link`, `.filter-panel`, `.record-panel` consumen los alias; `--control-height` y `--rail-width` fijan dimensiones compartidas | Contratos de uso y estados por componente |

La tercera capa se expresa actualmente mediante clases y tokens de dimensión; no hay una variable CSS independiente para cada propiedad de cada componente. El frontmatter describe esos contratos sin inventar variables de ejecución. Las rampas auxiliares del sidecar, cuando existen, son vistas previas y no amplían los colores implementados.

`canvas` es mineral claro, `paper` blanco y `ink` verde oscuro. `accent-strong` identifica la acción principal y los enlaces. El rail usa `rail`, `rail-text`, `rail-muted` y `rail-selected`; el resto de las superficies usa `selected` con texto oscuro. `focus` delimita los controles al navegar con teclado. `control-line` se aplica a campos; algunos contornos y hover heredados siguen definidos localmente en `theme.css` y no son nuevos colores de marca.

## Typography

Una familia: `Segoe UI Variable`, `Segoe UI`, `system-ui`, `sans-serif`. Se utiliza la familia instalada; el rediseño no añade una descarga de fuente. Texto principal y controles: 16px. Lectura del documento: 17px y `1.85`; respuestas del chat: 17px y `1.8`. Los metadatos usan 15px y algunas etiquetas compactas 14px. No se promete un mínimo de 16px para todos los textos secundarios.

El h1 global usa 32px y baja a 28px en teléfono. La identidad del expediente usa 32px en escritorio y 24px en teléfono, con peso 650; sus paneles usan títulos de 24px/22px. El h2 global es 22px y el h3 global 18px. El cuerpo general hereda interlineado `1.6`. Párrafos normales se limitan a 75ch; el lector admite 76ch. Los avisos de cobertura pueden usar un ancho distinto para conservar su contexto.

Las cifras comparables usan `font-variant-numeric: tabular-nums`. Nombres de archivos, entidades y nomenclaturas deben envolver dentro de su contenedor. Las notas de cobertura no se convierten en títulos decorativos.

## Layout

### Global workspace

- Desde **1000px**: rail fijo de **224px** a la izquierda, marca, tres destinos globales y utilidades. Entre 1000 y 1199px su ancho es **208px**. El contenido descuenta ese espacio.
- El shell usa `min(1480px, calc(100% - 64px))`; a partir de los anchos compactos reduce sus márgenes. El contenido inicial tiene 48px de separación superior en escritorio, 32px en tableta y 24px en teléfono.
- Entre **601 y 999px**: marca y utilidades arriba; los tres destinos globales se muestran en una segunda fila.
- Hasta **600px**: navegación global fija inferior con tres destinos, icono y texto. Se reserva espacio inferior con `safe-area-inset-bottom` para no tapar contenido.
- Ancho mínimo del documento: **320px**. Las tablas operativas conservan scroll horizontal cuando mantener relaciones entre columnas es necesario.

### Opportunities

El título integra `page-status` con fuente SEACE y estado del recolector en escritorio, sin una barra de sección redundante. Ese bloque auxiliar se oculta en teléfono. La consulta principal y Buscar oportunidades comparten una fila; en teléfono se apilan. Más filtros abre procedencia, entidad, año, objeto, categoría y fechas. El bloque de resultados ocupa el ancho útil. Distribución de esta búsqueda conserva la nota `dataset-note`, estadísticas y gráficos dentro de un `details` inicialmente cerrado. Se mantiene una lista por proceso y el alcance de coincidencia médica.

### Procurement dossier

El expediente mantiene seis destinos en una navegación horizontal con ajuste de línea. Hasta **760px**, se sustituye por un `select` nativo con etiqueta visible. La versión es un control de contexto compartido, fuera del panel de lectura. El caption reúne la etiqueta y Actualizar estado; la nota inicial conserva el estado corto y la fecha de última comprobación se consulta en el historial desplegable. El panel usa 40px de padding amplio, 32px a 1050px, 24px a 760px y 20px a 480px. Los hechos generales pasan de dos columnas a una hasta 480px.

Las citas abren el PDF/Word correspondiente o la lectura de actividad en Información general. Documentos solo contiene archivos publicados, incluidas incorporaciones posteriores pendientes de lectura. Navegar conserva documentos, página, borrador y conversación según las reglas existentes de sesión y versión.

## Components

| Componente | Uso y dimensiones | Estados |
| --- | --- | --- |
| Acción principal | Fondo `accent-strong`, texto blanco, 16px, mínimo 48px; la búsqueda usa 52px en escritorio | Hover `primary-hover` con puntero fino; foco visible; deshabilitado nativo |
| Acción secundaria | Superficie blanca, texto `ink`, contorno, mismo tamaño de control | Hover `selected`; la acción conserva su etiqueta |
| Campo | Etiqueta visible, tipografía 16px, borde legible, ancho reducible | Foco 3px; error próximo; texto y valor conservados ante fallo |
| Navegación global | Rail en escritorio, fila en tableta, barra inferior en teléfono | `aria-current=page` y etiqueta; no depender solo del color |
| Navegación de expediente | Seis enlaces horizontales o selector nativo a 760px | Destino actual visible, cambio con teclado |
| Archivo | Nombre, formato, fecha disponible y estado de lectura | Pendiente/ilegible visible; lectura solo cuando existe; versión conservada |
| Desplegable | `details/summary` nativos para filtros de contexto, actividad y evidencias | Interacción explícita; foco y nombre del control |
| Panel de trabajo | Superficie `paper`, borde `line`, radio 14px; sin sombra de tarjeta | Vacío, carga, error y contenido real distinguibles por texto |

Las insignias de coincidencia y cobertura son etiquetas, no filtros interactivos. Los controles principales no se reemplazan por iconos sin nombre. Las utilidades de Mis búsquedas y Cómo funciona conservan su nombre accesible cuando el texto se oculta en anchos compactos.

## Spacing and shape

Escala compartida: 8, 12, 16, 24, 32 y 48px (`--space-1` a `--space-6`). Hay insets locales de 20 y 40px donde los paneles lo requieren. Radios: 5px en insignias, 7px en campos, 8px en controles, 14px en paneles y 16px en diálogo. El rail hace reconocible la aplicación; no necesita sombras, degradados ni escenas decorativas.

Los datos se agrupan mediante alineación, espacio y límites. Dialog y toast conservan la profundidad existente (`0 18px 90px #102f3440` y `0 8px 28px #173d3726`); no se trasladan esas sombras a los paneles ordinarios.

## Feedback and motion

Cargar, vacío, error, pendiente, lectura parcial y desconexión se comunican por texto. Un fallo conserva la evidencia disponible y ofrece la recuperación correspondiente. Desconocido no se muestra como cero. El chat conserva su aviso de envío de preguntas y fragmentos públicos a Claude; los archivos privados de oferta siguen en el navegador.

Las transiciones de color duran 160ms. La presión de botones habilitados usa escala `.97` con transición de 120ms; los iconos conservan la regla local `.98`. No se añade una secuencia de entrada repetida a las filas. `prefers-reduced-motion` elimina animaciones, reduce transiciones y desactiva la escala de botones y el desplazamiento suave. El expediente reduce sus propias transiciones a 0ms. En teléfono el toast se coloca sobre la navegación inferior, con la reserva de área segura correspondiente. Las capturas de tarea revisadas muestran las acciones principales sobre la barra inferior. Al añadir controles debe comprobarse de nuevo que el foco y las acciones permanezcan visibles.

## Do's and Don'ts

### Do

- Mantener nombre Kipu, idioma español, fuentes públicas y alcance médico.
- Mostrar primero la tarea: buscar, leer una condición o verificar una fuente.
- Separar navegación global, navegación del expediente y controles de versión.
- Conservar fechas, cobertura, valores desconocidos y referencias junto a los hallazgos.
- Probar nombres largos, errores, vacíos, teclado, zoom y los anchos de cambio.

### Don't

- No presentar capturas de texto del portal como archivos del expediente.
- No convertir un lector pendiente en ausencia confirmada de documentos.
- No añadir cuentas empresariales, garantías de adjudicación, porcentajes o funciones inexistentes.
- No usar el color como único estado ni llevar las utilidades por delante de la tarea principal.
- No considerar el rediseño publicado solo porque el CSS compile.

## Scope and evidence

La paleta y la estructura anteriores quedan sustituidas por esta dirección para el shell y el expediente. Persisten componentes de funciones existentes y excepciones locales; se deben evaluar en el render, no asumir una migración total por la presencia de tokens. Las cinco guías solicitadas, el mapa de rutas, el objetivo y el cierre de verificación se documentan en [el registro del rediseño](docs/REDISENO_FRONTEND_20261214.md). El detector se ejecutó una vez y produjo avisos de colores y tamaños desalineados con la documentación, incluidos fallbacks y estilos heredados. Se distinguen esos valores de los roles actuales: aparecen tamaños locales como 1.25rem, 1.5rem, 1.625rem y 1.6rem, el foco de respaldo #277d76, la selección #c8e7dd y contornos heredados. No se registra un detector sin hallazgos ni se vuelve a ejecutar como sustituto de la revisión visual. La documentación no certifica por sí sola cumplimiento integral de accesibilidad ni éxito de publicación.
