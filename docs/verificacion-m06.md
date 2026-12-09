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
| `correccion-culto-evento.mjs` | Correcto (9/12) | Adaptado: `obligatoria` en `nombreCampo`, spy de tintas con `texto-lienzo.ts`, comparación de píxeles y cambio directo sin diálogo cuando no hay ediciones. |
| `cronica.mjs` | Correcto (9/12) | Adaptado: repoblación del título tras restaurarlo a vacío (M01), spy de tintas con `texto-lienzo.ts` y comparación de píxeles. |
| `culto-a.mjs` | Correcto (8/12) | Comprobación de destino insensible a mayúsculas y datos explícitos de prueba tras M01. |
| `diarias-semana.mjs` | Correcto (9/12) | Adaptado: `#fecha-semana`, nombres de archivo P10, sección `templo`, radios de velo actuales, selector de temporada y contraste 7/7 contra sesión semanal activa. |
| `domingo-oracion.mjs` | Correcto (9/12) | Adaptado: `nombreCampo` en desplegables, texto largo acorde a la altura útil 9:16 tras la firma inferior, spy de tintas y comparación de píxeles. |
| `encuadre.mjs` | Correcto (8/12) | Apertura de composición libre desde inicio y selector de imágenes excluido del JSON. |
| `evento-externo.mjs` | Correcto (9/12) | Adaptado: geometría del pie 9:16 (`1816`), `nombreCampo('Velo')` y spy de `drawImage` compatible con remuestreo. |
| `evento.mjs` | Correcto (9/12) | Confirmado que con foto + 3 grupos + sello en 4:5 el motor bloquea correctamente por falta de espacio; sellos probados sin foto y comparación de píxeles (30/30). |
| `firma-916.mjs` | Correcto (9/12) | **Fallo real corregido** en `render.ts` (`sedeCanonica` usa `roles.texto` en Crónica, igual que el crédito): contraste mínimo del pie `5,02:1` (≥ 4,5:1) en 62 casos. |
| `m07.mjs` | Correcto (9/12) | Confirmado sin fallo real: referencia regenerada sobre el DOM actual tras M06, Proyectos guardados y Calidad de descarga (12/12 vistas). |

Las evidencias y registros permanecen fuera del repositorio, en `%TEMP%/estudio-redes-audit/m06/`: `resultados.json`, fichas, capturas, `verificaciones/` y `comparacion-original/`. Las imágenes de regresión están en `%TEMP%/estudio-redes-audit/regresion/`.
