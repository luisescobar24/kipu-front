# Tres vistas y antecedentes en convocatorias nuevas

Fecha: 29 de noviembre de 2026.

## Alcance

El usuario confirmó tres vistas: Oportunidades, Análisis comercial y Estado del sistema. Se conserva el buscador, los enlaces de correo `?registro=...`, el detalle con fuentes y el simulador de costos local. Las rutas hash funcionan al abrir y recargar en GitHub Pages.

La API de Render incorpora consultas de inteligencia por capas y puertos de lectura. El recolector y el enriquecedor continúan en Windows, guardando en Supabase. Las nuevas publicaciones se encolan con prioridad; una ficha abierta vuelve a consultar los antecedentes almacenados mientras estén pendientes. Las visitas no crean trabajos ni correos.

## Verificación

- 16 pruebas unitarias del frontend: importes, presentación, navegación, cobertura y ciclo de lectura pendiente.
- 22 escenarios E2E definidos en escritorio y móvil: filtros, rutas, recarga, fallos, renovación, enlaces de correo y privacidad del simulador.
- Compilación y TypeScript estricto correctos.
- Doce capturas con datos reales: las tres vistas a 1440, 1024, 768 y 390 píxeles, más páginas completas en escritorio y móvil. Sin escrituras HTTP, errores de JavaScript ni desborde del documento.
- Comprobación de controles dentro del panel de filtros; campos de fecha contenidos también a 1440 y 1024 píxeles.
- Detector mecánico de Impeccable ejecutado una vez, sin hallazgos.
- Revisión visual independiente y segunda pasada: resueltas las cuatro observaciones sobre FORM, fechas, explicación de incidencias e iconografía. Disposición `ship` al alcance de esas correcciones, sobre una extensión Operate sin comp objetivo.

La matriz E2E se vuelve a ejecutar en GitHub antes de integrar y publicar el frontend. El backend pasó sus trabajos de CI `test` y `conversion`, incluidas las pruebas con PostgreSQL, antes de integrarse en [su revisión](https://github.com/luisescobar24/kipu-back/pull/1).

## Diseño y persistencia

Se aplicaron las instrucciones de [Emil Kowalski](https://github.com/emilkowalski/skills), [Impeccable](https://github.com/pbakaus/impeccable) y los criterios de contenido, alineación y consistencia de [Taste](https://github.com/Leonxlnx/taste-skill) pertinentes a una herramienta operativa. `PRODUCT.md` conserva el contexto confirmado; `docs/SUPERFICIES.md` el contrato; `DESIGN.md` y `.impeccable/design.json` los tokens y componentes extraídos del código.

## Límites conservados

Las cifras faltantes se muestran como desconocidas. Los precios son referencias históricas compatibles, separadas por producto, moneda y tipo de importe. Las probabilidades siguen condicionadas a validación temporal. La descarga masiva de documentos permanece desactivada. La última fecha de un contrato no demuestra entrega ni pago.
