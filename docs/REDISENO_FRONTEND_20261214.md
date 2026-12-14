# Rediseño del frontend de Kipu

Fecha: 14 de diciembre de 2026, Bogotá. Estado de este registro: **publicado y verificado; objetivo completado**.

## Objetivo persistente

Remodelar y publicar el frontend de Kipu con una arquitectura clara, mejor lectura, componentes coherentes y experiencia móvil. El objetivo está registrado en la conversación para continuar después de restauraciones de presupuesto o contexto. Se completa cuando el resultado implementado pase las verificaciones pertinentes y se compruebe su publicación. Esta nota no sustituye el estado del objetivo ni demuestra que el despliegue haya finalizado.

El usuario delegó las decisiones de diseño y pidió aplicar frontend-design, ui-ux-pro-max, design system, theme-factory y site_architecture. Se normalizan los dos últimos nombres técnicos a `design-system` y `site-architecture`. Las fuentes oficiales se consultaron directamente; no se instalaron esos paquetes ni se ejecutó la búsqueda o el dataset de UI/UX Pro Max.

## Contrato de dirección

**THESIS.** Una oportunidad médica se encuentra y evalúa en un espacio de trabajo con tareas claras.

**OWN-WORLD.** Modo Operate: continuidad del verde petróleo de Kipu, mineral claro, papel y tinta. Segoe UI sostiene texto principal de16px y lectura documental de17px; los metadatos conservan su escala secundaria. El rail oscuro y los controles conocidos dan identidad al espacio de trabajo sin competir con las fuentes.

**STORY.** Buscar una oportunidad, abrir el proceso, revisar el resumen y sus fuentes, consultar las bases o revisar la oferta, y volver conservando los filtros y el contexto.

**FIRST VIEWPORT.** En escritorio: rail, encabezado, búsqueda amplia y acceso a los resultados. En móvil: marca, búsqueda y navegación inferior. El expediente presenta identidad, navegación y versión antes de la tarea; el contenido se alcanza mediante desplazamiento nativo.

**FORM.** Rediseño dirigido por el código a partir de la delegación explícita del usuario. La composición es manual, sin seed ni comp generados. Este contrato registra decisiones de implementación; no supone una aprobación de un comp inexistente.

**QUALITY BAR.** Legibilidad y precisión de una aplicación operacional. Las capturas `before-list-1440.png` y `before-list-390.png` documentan el estado incumbente y sirven de antirreferencia de la composición que se reemplaza. No se utilizó un tablero externo como referencia visual.

## Dirección y cambios de experiencia

El tema propio **Mineral de Kipu** utiliza un fondo mineral claro `#f5f7f6`, un rail `#123c34`, acciones `#155b4d` y tinta `#18342f`. La identidad sigue siendo Kipu en español. El gesto visual principal es la navegación global profunda sobre una superficie de trabajo clara; la información no depende de imágenes decorativas, grandes cifras ni tarjetas repetidas.

La cabecera integra la fuente SEACE y el estado del recolector en `page-status`; se elimina la franja redundante de sección. La búsqueda ocupa una fila visible y se apila en teléfono. Filtros adicionales y distribución estadística se abren a demanda; la nota de procedencia `dataset-note` queda dentro del desglose con sus métricas. Los resultados y los archivos conservan nombres reales, procedencia y estados. El expediente reúne una navegación horizontal y un área de lectura amplia; la etiqueta de versión comparte caption con Actualizar estado, su nota inicial es corta y la fecha de comprobación queda en el historial; compartir y acciones auxiliares permanecen secundarias.

Segoe UI Variable/Segoe UI y las fuentes de sistema cubren toda la aplicación. La identidad del expediente baja a 24px en teléfono y el toast deja libre la barra inferior. El texto principal y los controles usan 16px; el lector documental y las respuestas largas usan 17px. Los metadatos secundarios mantienen 15px y algunas etiquetas 14px: se deben revisar en el render y no describir como un mínimo universal de 16px.

## Sistema implementado

Fuentes de implementación: `src/ui/theme.css`, `src/ui/workspace.css`, `src/record.css`, `src/views/shell.ts` y `src/application/navigation.ts`. `workspace.css` se carga después de los estilos funcionales.

| Capa | Ejemplos | Responsabilidad |
| --- | --- | --- |
| Primitivos | `--forest-950/800/700`, `--mineral-50/100/200/600/950` | Valores base de la paleta |
| Semánticos | `--canvas`, `--paper`, `--ink`, `--muted`, `--selected`, `--rail`, `--focus` | Fondo, lectura, acción, selección, navegación y foco |
| Componentes | Clases de botón/campo/panel/nav, `--control-height`, `--rail-width` | Uso, dimensiones y estados concretos |

Los componentes consumen los alias disponibles. La tercera capa no supone que ya exista una variable por cada propiedad: permanecen valores locales de bordes, hover y componentes funcionales. DESIGN.md y el sidecar documentan lo observado; no convierten esas excepciones en tokens de ejecución inexistentes.

| Ancho | Navegación global | Expediente y composición |
| --- | --- | --- |
| Desde 1200px | Rail de 224px | Panel amplio y seis destinos horizontales |
| 1000–1199px | Rail de 208px | Márgenes compactos; destinos pueden envolver |
| 761–999px | Cabecera con fila de tres destinos | Navegación horizontal del expediente |
| 601–760px | Cabecera con fila de tres destinos | Selector nativo de sección |
| Hasta 600px | Barra inferior fija, tres destinos y reserva de área segura | Selector nativo, búsqueda apilada y filas adaptadas |

Los botones principales usan 48px de alto mínimo; la consulta principal usa 52px en escritorio. Las acciones pequeñas conservan áreas de interacción mínimas propias. Focus visible, `aria-current`, etiquetas de campos y nombres accesibles sostienen la navegación. Los estados vacíos, de carga, error, cobertura parcial y lectura pendiente usan texto. La preferencia de movimiento reducido elimina animaciones, reduce transiciones y evita escala/desplazamiento suave. Contraste, zoom y ausencia de foco tapado deben comprobarse, no inferirse del CSS.

## Arquitectura de información

Las tres vistas globales conservan sus rutas. El expediente agrupa seis tareas sin añadir destinos ficticios. Mis búsquedas, ayuda y cobertura son utilidades; no se convierten en nuevas páginas. La página inicial muestra oportunidades y conserva la lista médica unificada.

```text
Kipu
├── Oportunidades (#/oportunidades)
│   └── Convocatoria (#/convocatoria/<id>)
│       ├── Información general (ruta del expediente)
│       ├── Resumen ejecutivo (/resumen)
│       ├── Bases y documentos (/documentos)
│       ├── Consultar las bases (/asistente)
│       ├── Revisar mi oferta (/oferta)
│       └── Análisis comercial (/analisis)
├── Análisis comercial (#/dashboard)
└── Estado del sistema (#/estado)
```

```mermaid
graph TD
  subgraph Global["Navegación global"]
    O["Oportunidades"]
    C["Análisis comercial"]
    S["Estado del sistema"]
  end
  O --> D["Convocatoria"]
  C --> D
  subgraph Expediente["Tareas del expediente"]
    G["Información general y actividad"]
    R["Resumen ejecutivo"]
    F["Bases y documentos publicados"]
    A["Consultar las bases"]
    V["Revisar mi oferta"]
    I["Análisis comercial de la convocatoria"]
  end
  D --> G
  D --> R
  D --> F
  D --> A
  D --> V
  D --> I
  R -->|"Cita de archivo"| F
  A -->|"Cita de archivo"| F
  R -->|"Cita de actividad"| G
  A -->|"Cita de actividad"| G
  D -->|"Volver a resultados"| O
  D -->|"Volver al análisis de origen"| C
```

| Página o acceso | Ruta existente | Nivel y ubicación |
| --- | --- | --- |
| Oportunidades | `#/oportunidades` | Global; acceso principal |
| Análisis comercial | `#/dashboard` | Global; `#/inteligencia` conserva su alias |
| Estado del sistema | `#/estado` | Global |
| Información general | `#/convocatoria/<id>` | Expediente |
| Resumen ejecutivo | `#/convocatoria/<id>/resumen` | Expediente |
| Bases y documentos | `#/convocatoria/<id>/documentos` | Expediente |
| Consultar las bases | `#/convocatoria/<id>/asistente` | Expediente |
| Revisar mi oferta | `#/convocatoria/<id>/oferta` | Expediente |
| Análisis de la convocatoria | `#/convocatoria/<id>/analisis` | Expediente |
| Enlace heredado de aviso | `?registro=<id>` | Abre el expediente existente |

La navegación conserva el regreso a resultados, filtros y el contexto de la sesión. Las citas unen resumen/chat con su evidencia. Los enlaces a SEACE mantienen su nombre y procedencia. No se migran URLs a slugs ni se sustituye GitHub Pages: los identificadores y el enrutado hash forman parte del contrato operativo.

## Verdad del producto que se conserva

- Una lista por proceso con coincidencia médica; las procedencias y los límites del histórico permanecen explícitos.
- Archivos publicados: PDF de bases y adjuntos posteriores, visibles incluso con lectura pendiente. Las capturas del portal siguen como actividad y evidencia, fuera del catálogo de archivos.
- Inventarios, páginas, resumen, checklist y conversación conservan su versión. Una nueva observación no cambia el contexto de un trabajo aceptado.
- Los archivos de Revisar mi oferta se procesan localmente; no se incorporan a un envío de chat ni se suben mediante el rediseño.
- Las consultas explícitas a Claude conservan el aviso de privacidad y sus referencias. Abrir una página no inicia inferencia ni descargas pesadas.
- No se añaden roles de empresa, predicciones validadas, certificación de cumplimiento o garantías de adjudicación.

## Aplicación de las cinco guías

| Guía oficial consultada | Aplicación a Kipu |
| --- | --- |
| [frontend-design](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md) | Dirección visual propia, plan de paleta/tipo/composición, contenido real y revisión con capturas. La ambición se concentra en el rail y la estructura; el área de datos permanece tranquila. |
| [ui-ux-pro-max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/.claude/skills/ui-ux-pro-max/SKILL.md) | Prioridades de accesibilidad, interacción, responsive, feedback y navegación; se consultó también su [referencia estática](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/.claude/skills/ui-ux-pro-max/references/quick-reference.md). Las decisiones son del contexto de Kipu, no resultados atribuidos a un buscador que no se ejecutó. |
| [design-system](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/cli/assets/skills/design-system/SKILL.md) | Primitivos, semántica y contratos por componente, escalas de espacio/tipo y estados. Los apartados específicos de diapositivas no se trasladan a esta aplicación. |
| [theme-factory](https://github.com/anthropics/skills/blob/main/skills/theme-factory/SKILL.md) | Tema propio con colores y roles tipográficos coherentes en las pantallas. La decisión de tema se toma dentro de la delegación del usuario, sin abrir otra aprobación. |
| [site-architecture](https://github.com/coreyhaines31/marketingskills/blob/main/skills/site-architecture/SKILL.md) | Inventario, árbol, mapa, tabla de rutas y navegación contextual. Se preservan los enlaces existentes y se evita crear páginas huérfanas. |

## Cierre de validación y publicación

Este checklist registra lo pendiente para la entrega; no presenta verificaciones futuras como realizadas.

- [x] Objetivo persistente registrado en la conversación.
- [x] Guías oficiales consultadas y límites de aplicación identificados.
- [x] Sistema visual, arquitectura y rutas documentados desde la implementación en curso.
- [x] Detector ejecutado una vez: avisos de desalineación de tokens y tamaños con valores heredados; no se declara resultado sin hallazgos. La documentación distingue roles actuales y fallbacks; no se vuelve a ejecutar el detector.
- [x] Compilación, contrato y pruebas de frontend pertinentes aprobados.
- [x] Recorridos de oportunidades, expediente, versiones, documentos, chat y oferta comprobados.
- [x] Capturas reales a1440,1024,768 y390px inspeccionadas con contenido cargado; errores y vacíos cubiertos por regresiones.
- [x] Teclado y foco cubiertos por regresiones; nombres largos y movimiento reducido revisados en el alcance visual y de CSS. Seis contrastes de texto comprobados:5.71:1 a13.37:1. Zoom manual separado fuera de alcance.
- [x] Cambios preparados para publicación sin secretos ni archivos privados de ejecución.
- [x] CI y publicación completadas; versión pública comprobada contra API real.
- [x] Resultado final y limitaciones materiales registrados; objetivo marcado completo solo entonces.

## Evidencia local antes de publicar

69 pruebas unitarias y94 escenarios de navegador aprobados. Tras compactar el control de versión, seis regresiones documentales adicionales aprobadas. Compilación y contrato aprobados. Capturas con API real a1440,1024,768 y390px; sin desbordamiento ni errores JavaScript observados y sin escrituras de red. Una respuesta real conservada se recuperó mediante GET:17px y nueve referencias en escritorio y móvil, sin reenviar la pregunta ni llamar a Claude.

Revisión independiente: disposición inicial `fix`; corregidos el ancho de Opciones en tableta y la especificidad de la tipografía del chat. El pase de veredicto resolvió ambos y devolvió `ship` para esos dos ajustes. El resto del alcance revisado consta de capturas y código; no es una certificación WCAG. El zoom nativo del navegador no tuvo una comprobación manual separada. Las capturas y resultados de ejecución se conservan localmente, fuera de Git. La publicación se verifica después de CI.

## Publicación comprobada

Versión funcional `6dbcb0958ee2e62c641360b8c8bc3ace60d745f8`: [CI y despliegue aprobados](https://github.com/luisescobar24/kipu-front/actions/runs/49284434316). Sitio: [Kipu](https://luisescobar24.github.io/kipu-front/). Verificado el14 de diciembre de2026 en escritorio, tableta y móvil:12 recorridos públicos sin desbordamiento, errores JavaScript ni escrituras; respuesta conservada a17px con nueve referencias en ambos tamaños. La revisión independiente resolvió los dos ajustes solicitados y dio `ship` a ese pase de veredicto.

El commit de cierre modifica solo documentación y metadatos de diseño; no cambia los archivos de la aplicación publicada ni requiere otro despliegue. El objetivo persistente queda completado tras registrar este resultado.
