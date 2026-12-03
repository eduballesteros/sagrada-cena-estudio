# Modelo Crónica

Resumen de un acto celebrado, con una portada y hasta cinco fotografías. Publicación
4:5 de 1080 × 1350; zona segura x=80–1000, y=72–1278. Tema oscuro inicial por su
continuidad con la ficha burdeos; conmutador Claro/Oscuro compartido por el carrusel.

## Identidad y fotografía

La petición vigente sustituye la banda sólida del encargo original por una transición
continua, sin paneles opacos. La fotografía ocupa todo el lienzo con cover, zoom y
posición vertical ajustables. No se usa hornacina. La portada lleva microcabecera con
rombo, remates, título Cinzel 64–40 px en hasta dos líneas, divisor con rombo y fecha
Cormorant cursiva 46 px. Las palabras nunca se parten. El exceso bloquea la descarga.

El grupo de contenido empieza 450 px antes del límite seguro inferior. El velo comienza
170 px antes del grupo y alcanza su alfa 24 px antes del texto. Todo el resto de la
fotografía queda limpio salvo la protección local suave de la microcabecera.
Los tres niveles proceden de `velos.ts`; claro usa papel y oscuro profundo.
Texto, firma y ornamentos proceden de `identidad.ts` y los tokens del estudio.

La firma, su filete y la paginación reutilizan el motor común y sus posiciones exactas.
En fotos 2–5 se omiten microcabecera, título, fecha, divisor y firma. El velo del pie
empieza 260 px antes del límite inferior y alcanza el alfa 190 px antes del mismo;
protege la paginación Lato 26 px alineada en x=1000 y el crédito opcional de 20–16 px.
Una sola foto no lleva paginación.

## Edición y memoria

Cada foto tiene identificador estable, imagen local, encuadre y crédito propios. Retirar
una intermedia renumera sin perder los datos restantes. La portada permanece; su foto
se puede sustituir. Se admite JPG, PNG y WebP hasta 20 MiB y 48 megapíxeles mediante
el lector local existente. Las URL temporales se revocan tras la descodificación.
Las solicitudes de carga se identifican por foto; retirar una invalida su carga pendiente.
No se suben imágenes ni se persisten borradores. Volver a la galería confirma el descarte;
recargar o cerrar usa el aviso nativo del navegador.

El selector genera fecha castellana sin año y conserva las ediciones manuales con aviso,
también al cambiar de mes o año. Título, fecha y créditos admiten restauración accesible
con retorno del foco. El crédito puede aplicarse a todas y editarse después por lámina.
Toda descarga valida el carrusel entero: ninguna foto ausente permite exportar.
El lote valida y codifica todos los PNG antes de iniciar las descargas.

Nombres: `2026-11-15_Cronica_4-5.png`, o `2026-11-15_Cronica_01-portada.png` y
`2026-11-15_Cronica_02-foto.png` hasta `05-foto.png`. La miniatura usa Canvas con
fotografía patrimonial de muestra; no documenta el acto del texto orientativo.

## Verificación reproducible

`node scripts/verificar-cronica.mjs` usa un único Chrome, controles y descargas reales,
comprueba dimensiones, igualdad PNG/lienzo, cajas de tinta, carrusel, eliminación,
fecha manual, teclado, foco, títulos largos y bloqueos. Exporta muestras y hoja de
contactos en `%TEMP%/estudio-redes-audit/cronica/`. Usa fotografía patrimonial de prueba,
blanco y penumbra; la ficha no aporta fotografías del acto ni autoría verificable.
`contrastes.json` calcula luminancia WCAG sRGB con alfa cuantizado a byte, en el extremo
adverso de fotografía negra o blanca, para ambos temas y todos los niveles. Se exige
4,5:1 incluso a títulos grandes. Oro ornamental no transmite información esencial.
La regresión de las 38 piezas anteriores se compara con la referencia tomada antes
del cambio; no se regenera tras implementar el modelo.
