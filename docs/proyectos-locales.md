# Mis trabajos: proyectos guardados en el navegador

Desde cualquier editor, pulsa **Guardar proyecto**. Si dejas el nombre vacío se
propone el nombre del modelo y la fecha actual en castellano. Se conserva
el trabajo completo: campos y láminas, formato y tema, fotos, créditos, encuadres,
fondo propio, logotipo colaborador, filigrana propia y los textos de publicación
editados. **Guardar copia** crea otro proyecto y continúa trabajando en esa copia.
El primer guardado es manual: un editor nuevo muestra «Trabajo nuevo · sin guardar».
En proyectos existentes, tras 1,5 segundos sin cambios se guarda automáticamente
el proyecto completo con sus imágenes y recursos locales. No se crean proyectos ni
copias automáticamente ni se guarda durante una carga u otra operación en curso.
Si falla, el estado muestra el motivo y permite reintentar con Guardar proyecto o
Ctrl/Cmd+S; una nueva edición vuelve a programar el autoguardado.
El indicador junto al nombre distingue cambios pendientes, escritura, guardado con
hora y error. Los puntos en los selectores identifican las láminas modificadas
respecto de la última instantánea guardada y desaparecen al completar la escritura.
Las ediciones durante una escritura siguen pendientes. El aviso al cerrar solo
aparece si quedan cambios sin guardar. Más opciones reúne copia, ficha y reinicio.

Tras unos 2,5 segundos de pausa con cambios pendientes se autoguarda un borrador
ligero por modelo, solo para trabajos nuevos: nombre, ficha, textos, datos y ediciones de publicación, sin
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

### Composición libre con varias láminas

Las plantillas genéricas M09–M16 se guardan en la misma ficha versión 1 y en los
mismos almacenes IndexedDB v2. No requieren migración de la base ni subida de fotos.
M15 conserva dos fotografías y M16 tres, todas por lámina.

El campo opcional `encuadresFotos` de cada elemento contiene hasta tres posiciones,
en orden: principal, segunda y tercera. Cada posición contiene `4-5` y `9-16`,
con `{ zoom, positionX, positionY }`. La raíz refleja también los encuadres de la
activa. Si no existe el campo, se conserva el encuadre principal histórico y se
inicializan las posiciones nuevas al usarlas. Se validan zoom 1–3 y posiciones
0–100; una ficha incompleta o con claves ajenas se rechaza antes de aplicarla.

Las claves `libre-N-foto` se mantienen. Se añaden `libre-N-foto-2` y
`libre-N-foto-3`; N sigue siendo el índice desde cero de la lámina. Los recursos
conservan nombre original y Blob en `contenidos`, mediante el guardado existente.
Reordenar o borrar reconstruye las claves desde el orden actual; duplicar conserva
los recursos originales y copia de forma independiente los datos y las listas.
La liberación de imágenes contempla todas las posiciones de todas las láminas;
una imagen compartida permanece mientras exista otra referencia en el proyecto.

Los JSON y borradores no contienen fotos: conservan los encuadres y la ficha
portátil enumera las fotografías que habrá que recargar por lámina y posición.
Abrir una ficha no reutiliza imágenes adicionales de la sesión anterior.
La selección de foto activa para arrastrar es un control de sesión y no se guarda.

Verificación sin navegador: `node scripts/verificar-plantillas-visuales.mjs`.
Comprueba contratos, recursos por posición, compatibilidad, límites y cálculos
Canvas. La escritura y reapertura reales de IndexedDB y la igualdad de píxeles
deben comprobarse en el navegador.

La ficha `libre` incorpora `datos.laminasLibres` (1–10 elementos) y
`datos.laminaLibreActiva` (índice desde cero). `datos.format` es común a toda la
colección; se valida cada combinación de plantilla y variante contra ese formato.
Los campos históricos de la raíz reflejan la lámina activa. Las fichas anteriores
sin colección se abren como una única lámina a partir de esos campos, usando las
claves antiguas de recursos (`foto`, `fondo`, `detalle`, `filigrana`).

Cada elemento conserva plantilla, variante, textos, tema, crédito, zoom y posiciones
(incluida la posición especial de M04), fondo del catálogo o propio, velo, fondo liso,
confirmación de Titular, recorte de perfil, emblema y configuración del detalle.
Los recursos nuevos usan claves `libre-0-foto`, `libre-0-fondo`, `libre-0-detalle`,
etcétera, según el orden guardado. Un fondo del catálogo se abre por identificador;
las fotografías, fondos propios y detalles se conservan como Blob con su nombre
original. Duplicar una lámina comparte la imagen en memoria, pero sus campos y
futuras sustituciones son independientes. Las imágenes se liberan solo cuando
ninguna lámina las utiliza.

Se mantienen la versión 1 de ficha y la versión 2 de IndexedDB: el contrato
genérico de `useFichaTrabajo` y `proyectos-locales` ya admite las claves por lámina
y guarda todos los recursos en la misma transacción. No se necesita migrar la base.
Guardar, guardar copia, JSON y autoguardado incluyen toda la colección y la lámina
activa. Los borradores y JSON siguen sin incluir imágenes propias; al abrirlos,
ninguna lámina reutiliza fotografías de la sesión anterior. Las ediciones del pie
y de los diez alternativos se guardan en `publicacion` como hasta ahora.

Comprobación local sin navegador: `node scripts/verificar-libre-multilamina.mjs`.
Cubre fichas antiguas y nuevas, rechazo de formatos y estructuras inválidos,
restauración de recursos por posición, encuadres, nombres estándar/2× y operaciones
del hook entre los límites de una y diez láminas. No comprueba píxeles ni IndexedDB
real; esos casos requieren la revisión en navegador descrita en el resumen del encargo.

### Almacenamiento común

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
Convocatoria, Culto con Titular y Composición libre M01–M06 y M09–M16 (incluido M02B y el acceso directo Portada de Reel a M06).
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
