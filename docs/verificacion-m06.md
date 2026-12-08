# Verificación M06 · fichas locales y actos frecuentes

8 de diciembre de 2026. Cambios en el árbol, sin commit ni despliegue. Base: `7f2fbed`.

## Alcance y formato

Los nueve modelos guiados y las siete familias de plantillas libres comparten las acciones de ficha mediante `MarcoEditor` y `useFichaTrabajo`. Se conservan `useExportarPNG`, los motores de dibujo, las fuentes, los tokens, las firmas y las medidas.

La ficha JSON tiene seis propiedades: `aplicacion: "Sagrada Cena"`, `version: 1`, `modelo`, `datos`, `publicacion` y `recargar`. `datos` contiene únicamente los campos declarados por el adaptador del editor. Incluye láminas ocultas, programa de Culto, secciones y serie de siete agendas cuando existen. `publicacion` conserva pie y textos alternativos, con el origen que permite avisar de cambios posteriores. `recargar` identifica las imágenes excluidas. Los fondos del catálogo se representan por identificador, nunca por una dirección proporcionada por el archivo.

Se comprueban tamaño (512 KiB), JSON, firma de aplicación y versión, modelo actual, propiedades conocidas, campos obligatorios de la estructura, tipos, límites de textos, opciones, fechas, formato/variante, encuadres, listas, identificadores y páginas. Los errores aparecen antes de aplicar cambios. Los fondos se preparan antes de pedir el descarte; cancelar conserva el trabajo y devuelve el foco. La primera recarga de las fotos conserva los encuadres de la ficha.

Las plantillas voluntarias de Culto y Evento son Triduo, Quinario, Besamanos, Función principal, Misa de Hermandad y Cabildo General. Solo aportan nombres genéricos y estructura existente. En Culto, Triduo y Quinario preparan tres y cinco días vacíos. No aportan fechas, horas, predicadores, lugares ni precios. El diálogo común confirma la sustitución de textos.

Se excluyen imágenes propias, persistencia automática, subidas, datos inventados y cambios de composición. La guía para Comunicación está en [guia-de-uso.md](guia-de-uso.md).

## Comprobaciones

- `npm run build`, `npm run typecheck` y `npm run lint`: correctos.
- `scripts/verificar-m06.mjs`: 16 casos de modelos y familias libres, comparación de los PNG antes/después, composición ampliada con otros temas y formatos, fondos del catálogo, filigrana, encuadres, carruseles, programa y siete diarias. Comprueba rechazo de archivos inválidos sin pérdida, cancelación, doce aplicaciones de actos, exclusión y recarga local de fotos, ausencia de envíos y apertura con selector de archivos en móvil.
- `npm run regresion`: 38/38 idénticos byte a byte. Se capturó la referencia antes de modificar código; no se regeneró después.

## Scripts anteriores

Se ejecutaron los quince scripts existentes. Cuatro pasan; once fallan también sobre el código original de HEAD. Para comprobarlo se preparó una copia temporal de los archivos originales, sin escribir en Git, servida en 3104. Los scripts de comparación solo cambiaron el puerto. Esa copia y su servidor se retiraron al acabar. Los fallos previos no se consideran comprobaciones superadas.

| Script `scripts/verificar-…` | Resultado M06 | Contraste con HEAD / motivo |
|---|---|---|
| `agy-07.mjs` | Correcto | Se precisa el selector de imágenes para excluir el nuevo selector JSON. |
| `agy-08.mjs` | Correcto | Semana voluntaria, accesos Hoy y foco móvil. |
| `cuarta-tanda.mjs` | Correcto | Borradores, reinicio y lotes. |
| `m05.mjs` | Correcto | Matriz patrimonial y contraste; mínimo de los fondos medidos: 5,4425:1. |
| `cambio-plantilla.mjs` | Correcto (8/12) | Salida mediante `Volver a la galería` / `← Cambiar modelo` sin buscar tarjetas desde un editor abierto; eliminada referencia residual a `especial`. |
| `correccion-culto-evento.mjs` | Falla (8/12) | Etiquetas con `nombreCampo` y generación automática de fotos PNG de prueba en `os.tmpdir()` si faltan `zambomba-foto.png` o `besamanos-foto.png`. Pendiente: no aparece el botón «Descartar y cambiar a…». |
| `cronica.mjs` | Falla (8/12) | Etiquetas de fecha y campos adaptadas con `nombreCampo`. Pendiente: la descarga no llega en 30 s (línea 136). |
| `culto-a.mjs` | Correcto (8/12) | Comprobación de destino insensible a mayúsculas y datos explícitos de prueba tras M01. |
| `diarias-semana.mjs` | Falla (8/12) | Tarjetas `Agenda semanal` / `Agenda diaria`, carga habitual, editor por secciones, temporada y salida de editor actualizados. Pendiente: no encuentra el campo «Semana que empieza el lunes…». |
| `domingo-oracion.mjs` | Falla (8/12) | Etiquetas con `nombreCampo` y comprobación de destino insensible a mayúsculas. Pendiente: no encuentra el desplegable «Formato». |
| `encuadre.mjs` | Correcto (8/12) | Apertura de composición libre desde inicio y selector de imágenes excluido del JSON. |
| `evento-externo.mjs` | Falla (8/12) | Comprobación de destino insensible a mayúsculas y datos explícitos de prueba tras M01. Pendiente: posición del pie distinta de la esperada (¿anterior a la firma 9:16?). |
| `evento.mjs` | Falla (8/12) | Etiquetas con `nombreCampo` y comprobación de destino insensible a mayúsculas. Pendiente: descarga no habilitada en sello-aplazado-4-5; revisar si es fallo de la aplicación. |
| `firma-916.mjs` | Falla (8/12), probable fallo real sin confirmar | Sin modificar ni rebajar umbrales: sede de Crónica clara 9:16 con contraste medido de 3,72135:1 (< 4,5:1). Reproducir con `node scripts/verificar-firma-916.mjs` contra `http://127.0.0.1:3103`. |
| `m07.mjs` | Falla (8/12), probable fallo real sin confirmar | Sin modificar ni sobrescribir referencia: el DOM/geometría actual diverge respecto a la referencia previa (también en HEAD, más los controles de M06). Reproducir con `node scripts/verificar-m07.mjs`. |

Las evidencias y registros permanecen fuera del repositorio, en `%TEMP%/estudio-redes-audit/m06/`: `resultados.json`, fichas, capturas, `verificaciones/` y `comparacion-original/`. Las imágenes de regresión están en `%TEMP%/estudio-redes-audit/regresion/`.
