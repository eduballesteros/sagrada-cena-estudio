# Modelo Crónica

Resumen de un acto celebrado, con una portada y hasta cinco fotografías. Publicación
4:5 de 1080 × 1350 y historia 9:16 de 1080 × 1920, recomendado 4:5. Zonas seguras:
x=80–1000, y=72–1278 en publicación y y=250–1580 en historia. Tema oscuro inicial por su
continuidad con la ficha burdeos; conmutador Claro/Oscuro compartido por el carrusel.

## Identidad y fotografía

La petición vigente sustituye la banda sólida del encargo original por una transición
continua, sin paneles opacos. La fotografía ocupa todo el lienzo con cover, zoom y
posición vertical ajustables. No se usa hornacina. La portada lleva microcabecera con
rombo, remates, título Cinzel 64–40 px en publicación y 76–44 px en historia, en hasta
dos líneas, divisor con rombo y fecha Cormorant cursiva 46/52 px. Las palabras nunca
se parten. El exceso bloquea la descarga, también al revisar una foto adicional.

El grupo de contenido empieza 450/500 px antes del límite seguro inferior. El velo comienza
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

Cada foto tiene identificador estable, imagen local, encuadres propios por formato y
crédito. Cambiar de formato conserva fotografías y textos; no estira la composición.
La historia tiene título y fecha mayores y una reserva propia para el grupo. Retirar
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
`2026-11-15_Cronica_02-foto.png` hasta `05-foto.png`. En historia individual se usa
`2026-11-15_Cronica_9-16.png` y en carrusel se añade `_9-16` antes de `.png` para
evitar colisiones. La miniatura adapta su formato al filtro de destino y usa Canvas con
fotografía patrimonial de muestra; no documenta el acto del texto orientativo.

## Verificación reproducible

`node scripts/verificar-cronica.mjs --ambos` usa un único Chrome, controles y descargas reales,
comprueba dimensiones, igualdad PNG/lienzo, cajas de tinta, carrusel, eliminación,
fecha manual, teclado, foco, títulos largos y bloqueos. Comprueba encuadres por formato,
descarga conjunta y ausencia de peticiones de subida. Exporta muestras y hoja de
contactos en `%TEMP%/estudio-redes-audit/cronica/`. Usa fotografía patrimonial de prueba,
blanco y penumbra; la ficha no aporta fotografías del acto ni autoría verificable.
`contrastes.json` calcula luminancia WCAG sRGB con alfa cuantizado a byte, en el extremo
adverso de fotografía negra o blanca, para ambos temas y todos los niveles. Se exige
4,5:1 incluso a títulos grandes. Oro ornamental no transmite información esencial.
La regresión de las 38 piezas anteriores se compara con la referencia tomada antes
del cambio; no se regenera tras implementar el modelo.

## Diferencias respecto a la ficha original

La petición posterior exige dos formatos, dos commits y velos sin paneles opacos;
sustituye el formato único, la prohibición de commits y la banda burdeos sólida de
`encargo-cronica.md`. Se conservan el contenido y las decisiones del carrusel.
El título y la fecha del ejemplo encajan en ambos formatos. No se proporcionan
fotografías del acto ni crédito: las muestras usan recursos locales identificados como
prueba, sin atribuirlos a la convivencia. No se verifica publicación real en Instagram,
móvil físico ni lector de pantalla real.

## Resultado observado · 3 de diciembre de 2026

| Caso | Resultado |
|---|---|
| Portada clara y oscura en ambos formatos | Dimensiones exactas, tinta segura, sin paginación individual |
| Carrusel de cinco fotos en ambos temas y formatos | Banda de título solo en portada; paginación 01–05; sin firma adicional |
| Retirada intermedia y reducción de cuatro a tres | Datos y encuadres conservados; tres descargas reales en el lote |
| Fecha manual, cambio de mes/año y restauración | Texto conservado, aviso visible y foco devuelto con teclado |
| Título de 60 caracteres y exceso sin espacios | Ajuste legible; exceso bloqueado también desde foto adicional |
| Fotografía ausente | Descarga individual y conjunta bloqueadas |
| Encuadres y crédito común | Independientes por foto y formato; crédito editable después de aplicarlo |
| Contraste extremo, ambos temas y tres velos | Mínimo 4,72:1, oro claro en oscuro con Marcado; sin combinaciones dudosas |
| Navegador | 34 comprobaciones correctas, 24 muestras, cero errores de página y cero subidas |
| Build, typecheck y lint | Código 0 en los tres |
| Regresión de piezas anteriores | 38/38 idénticas byte a byte; referencia previa conservada |

Evidencias: `%TEMP%/estudio-redes-audit/cronica/contactos.html` y `contactos.png`,
`resultados.json` y `contrastes.json`. Servidor previo de 3103 reutilizado; navegador
cerrado durante build y al terminar. No se arrancó ningún servidor nuevo.

## Portada para YouTube · 16:9

La portada admite 1280 × 720 px, con foto y datos compartidos con la crónica vertical,
velo lateral, antetítulo «Crónica», titular Cinzel de 96 a 58 px (máximo tres líneas),
fecha Cormorant cursiva y firma horizontal común, sin paginación. Claro y oscuro
mantienen la zona segura x=56–1224, y=44–676 y contraste mínimo 4,5:1.

Solo aparece la portada en este formato. Las fotos adicionales siguen guardadas y
vuelven al elegir Publicación o Historia. Los campos opcionales de ficha `youtube`
y `encuadreYoutube` conservan la selección, zoom, posiciones y «Foto completa»;
las fichas anteriores se abren en su formato vertical. Fotos y créditos permanecen
locales. PNG estándar de 1280 × 720; si supera 2 MB, el panel común ofrece JPG 0,92.
No se altera el dibujo de 4:5 ni 9:16.

Verificación: `node scripts/verificar-cronica-youtube.mjs`. Evidencias en
%TEMP%/estudio-redes-audit/youtube-cronica/cronica/.
