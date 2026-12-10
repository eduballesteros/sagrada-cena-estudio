# Mis trabajos: proyectos guardados en el navegador

Desde cualquier editor, pulsa **Guardar proyecto**. Si dejas el nombre vacío se
propone el nombre del modelo y la fecha actual en castellano. Se conserva
el trabajo completo: campos y láminas, formato y tema, fotos, créditos, encuadres,
fondo propio, logotipo colaborador, filigrana propia y los textos de publicación
editados. **Guardar copia** crea otro proyecto y continúa trabajando en esa copia.
Los cambios posteriores requieren volver a guardar; el indicador lo recuerda.
Un editor nuevo muestra «Trabajo nuevo · Sin cambios» hasta modificar su contenido,
nombre o recursos. Después de guardar, la comparación usa el último estado guardado.

Tras unos 2,5 segundos de pausa con cambios pendientes se autoguarda un borrador
ligero por modelo: nombre, ficha, textos, datos y ediciones de publicación, sin
fotografías ni otros Blob. No crea ni modifica proyectos del listado. Al volver a
un editor nuevo se ofrece **Recuperar borrador** o **Descartar**; nunca se aplica
automáticamente ni sustituye un proyecto que se está abriendo. Mientras el aviso
está pendiente no se sobrescribe ese borrador. Tras recuperarlo hay que volver a
seleccionar las imágenes propias. Guardar el proyecto o reiniciar limpia el
borrador del modelo. El cierre antes de la pausa puede perder las últimas ediciones.

En el inicio, **Trabajos guardados** ordena los proyectos por última modificación.
Busca por nombre o modelo, abre un proyecto, duplícalo o cámbiale el nombre.
Eliminar requiere confirmación y borra también los recursos de esa copia.

El almacenamiento pertenece al origen de la web y al perfil del navegador. Se
conserva entre recargas y sesiones, pero no se sincroniza entre dispositivos. El modo privado, los
permisos, la cuota y la limpieza de datos pueden limitarlo o eliminarlo. Conserva
**Guardar ficha** y los originales de las imágenes como copia fuera del navegador.
**Abrir ficha** restaura el JSON y pide volver a elegir esas imágenes.

En el primer guardado de cada sesión se solicita almacenamiento persistente con
`navigator.storage.persist()` si está disponible. El navegador puede denegarlo;
guardar sigue funcionando y no se garantiza la conservación frente a una limpieza
manual. Cuando `navigator.storage.estimate()` proporciona datos, el listado muestra
el uso aproximado de almacenamiento del origen completo, no solo el de proyectos.

Guardar, duplicar, renombrar y eliminar notifican por
`BroadcastChannel('sagrada-cena-proyectos')`. Las otras pestañas del mismo origen
actualizan el listado automáticamente. No se envían fichas ni imágenes por el canal,
ni se sustituye el trabajo abierto en un editor. Sin soporte para BroadcastChannel,
el guardado continúa y se puede recargar para actualizar el listado. Fotografías,
proyectos y borradores se conservan exclusivamente en el navegador.

## Contrato y recursos

- Base IndexedDB `sagrada-cena-proyectos`, versión **2**, con tres almacenes.
- `proyectos`, clave `id`: solo `id`, `nombre`, `modelo`, `creadoEn`, `actualizadoEn`,
  `miniatura`, `cantidadRecursos` y `bytesRecursos`. Índice `actualizadoEn` para
  listar por modificación descendente, sin leer los originales pesados.
- `contenidos`, clave `id`: `id`, `ficha`, `recursos` (`Blob[]`) y
  `referenciasRecursos` (clave del editor y nombre original por posición). Esta
  correspondencia mantiene el contrato público de recursos de v1 al reconstruir
  un proyecto con `obtenerProyecto(id)`, solo al abrir o duplicar.
- `borradores`, clave `modelo`: `modelo`, `actualizadoEn`, `nombre` y `ficha`.
  Fechas ISO; UUID para cada proyecto nuevo, con alternativa si falta `randomUUID`.
- Migración automática v1 → v2: se comprueba la existencia de cada almacén antes
  de crearlo; un cursor mueve las fichas y recursos antiguos a `contenidos` y
  sustituye cada registro de `proyectos` por sus metadatos. Toda la actualización
  sucede en la misma transacción de cambio de versión: si falla, se revierte sin
  dejar proyectos migrados parcialmente. Las conexiones se cierran ante cambios
  de versión; si una pestaña v1 bloquea la actualización, hay que cerrarla y reintentar.
- Guardar y eliminar usan una sola transacción atómica sobre `proyectos` y
  `contenidos`. Renombrar solo actualiza los metadatos y nunca reescribe los Blob.
- `ficha` conserva el contrato versión 1 de `ficha-trabajo.ts`. `leerFicha` valida
  tanto al guardar como al abrir, antes de modificar el editor.
- Cada recurso tiene una clave del editor, nombre original y Blob. Un WeakMap
  asocia la imagen decodificada a su File original, incluso cuando el motor reduce
  una imagen grande. Al abrir se usa el mismo decodificador local y se mantienen
  las mismas reglas de tamaño, dimensiones y liberación de recursos.
- Los fondos del catálogo siguen por identificador. Los originales locales,
  fotografías adicionales, logos y símbolos se guardan en la misma transacción
  que la ficha. Las imágenes oficiales que se incorporan como foto se leen por
  GET del mismo origen y también se conservan como Blob.
- Miniatura a 216 px de ancho, con la proporción del lienzo actual, WebP de calidad
  0,7; nunca se modifica el lienzo exportable para crearla. URLs temporales de
  miniaturas liberadas al retirar las tarjetas.
- La escritura solo se anuncia cuando la transacción completa. Un fallo de cuota
  o acceso no sustituye el proyecto guardado ni elimina el borrador abierto.

Modelos: Comunicado oficial, Itinerario y horarios, Necrológica sobria, Carrusel editorial, Crónica, Agenda especial de culto, Evento externo, Campaña, Domingo y
oración, Evento con inscripción, Agenda semanal con su serie diaria, Agenda diaria,
Convocatoria, Culto con Titular y Composición libre M01–M06 (incluido M02B y el acceso directo Portada de Reel a M06).
Las plantillas libres comparten el mismo contrato y conservan sus láminas/variantes.

## Verificación reproducible

El comprobador histórico `scripts/verificar-proyectos.mjs` está escrito para el
esquema v1 (abre explícitamente versión 1 y lee ficha/recursos desde `proyectos`):
requiere adaptar sus lecturas a los dos almacenes antes de ejecutarlo contra v2.
El script permanece fuera del alcance de este cambio. Usa Playwright de
`%TEMP%/estudio-redes-audit/node_modules` o `ESTUDIO_AUDITORIA`, Chrome sin interfaz
y un contexto aislado: no accede a proyectos reales. Sus casos históricos comprueban
persistencia tras recarga, Blob y miniatura, encuadres, crédito, pie y alternativo,
igualdad del lienzo, actualización por identidad, copia, duplicado, nombre, búsqueda,
cancelación y confirmación de borrado, y restauración en los demás editores.
Vigila errores del navegador y rechaza peticiones POST/PUT/PATCH.

Para verificar v2 en un perfil aislado: crear previamente una base v1 con proyectos
y originales conocidos; abrir la aplicación; comprobar que `proyectos` carece de
`ficha` y `recursos`, que `contenidos` conserva los bytes de los originales y que
se puede abrir, duplicar, renombrar y eliminar. Simular un fallo de escritura debe
conservar ambas mitades anteriores. Revisar también el estado inicial sin cambios,
el nombre automático, la recuperación tras recarga (esperando más de 2,5 segundos),
la limpieza al guardar/reiniciar y el refresco del listado en una segunda pestaña.

La regresión habitual sigue comprobando los 38 PNG byte a byte; los recursos de
prueba y las capturas de fallo permanecen en la carpeta temporal de auditoría.

Verificación del 8 de diciembre: 43/43 comprobaciones funcionales, incluidos los
once editores, los errores simulados de cuota/acceso y la adaptación a 390 px.
Crónica conserva el lienzo exacto con foto original, crédito y encuadre. En Campaña
con tres imágenes, fondo y símbolo propios, se verifican datos y las cinco huellas
SHA-256 de los originales: se observaron diferencias de remuestreo del raster
apilado en Chrome tras reabrir, con los mismos datos y bytes de imagen. Por ello
ese caso no afirma igualdad del lienzo; el motor de dibujo permanece intacto.
La regresión histórica da 38/38 PNG idénticos. Tipos, lint y build correctos.
