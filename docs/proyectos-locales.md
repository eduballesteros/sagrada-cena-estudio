# Mis trabajos: proyectos guardados en el navegador

Desde cualquier editor, escribe un nombre y pulsa **Guardar proyecto**. Se conserva
el trabajo completo: campos y láminas, formato y tema, fotos, créditos, encuadres,
fondo propio, logotipo colaborador, filigrana propia y los textos de publicación
editados. **Guardar copia** crea otro proyecto y continúa trabajando en esa copia.
Los cambios posteriores requieren volver a guardar; el indicador lo recuerda.

En el inicio, **Trabajos guardados** ordena los proyectos por última modificación.
Busca por nombre o modelo, abre un proyecto, duplícalo o cámbiale el nombre.
Eliminar requiere confirmación y borra también los recursos de esa copia.

El almacenamiento pertenece al origen de la web y al perfil del navegador. Se
conserva entre recargas y sesiones, pero no se sincroniza. El modo privado, los
permisos, la cuota y la limpieza de datos pueden limitarlo o eliminarlo. Conserva
**Guardar ficha** y los originales de las imágenes como copia fuera del navegador.
**Abrir ficha** restaura el JSON y pide volver a elegir esas imágenes.

## Contrato y recursos

- Base IndexedDB `sagrada-cena-proyectos`, versión 1, almacén `proyectos`, clave `id`.
- Registro: `id`, `nombre`, `modelo`, `creadoEn`, `actualizadoEn`, `ficha`, `recursos`
  y `miniatura`. Fechas ISO; UUID para cada identidad nueva.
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

Con el servidor en el puerto 3103, ejecuta `node scripts/verificar-proyectos.mjs`.
Usa Playwright de `%TEMP%/estudio-redes-audit/node_modules` o `ESTUDIO_AUDITORIA`,
Chrome headless y un contexto aislado: no accede a proyectos reales. Comprueba
persistencia tras recarga, Blob y miniatura, encuadres, crédito, pie y alternativo,
igualdad del lienzo, actualización por identidad, copia, duplicado, nombre, búsqueda,
cancelación y confirmación de borrado, y restauración en los demás editores.
Vigila errores del navegador y rechaza peticiones POST/PUT/PATCH.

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
