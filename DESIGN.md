# Hermandad de la Sagrada Cena de Sevilla · Sistema de diseño

## Concierto y acto cultural · 12 de diciembre de 2026

Nuevo modelo guiado `acto-cultural`: A con velo inferior continuo, B con marco
rectangular limpio y C editorial asimétrica con foto de 536 px y colaboradores
arriba a la izquierda. Claro/Oscuro y 1080 × 1350 / 1080 × 1920, firma común
intacta. Fotografía Entera o Cubrir con encuadres propios por formato.

Campos semánticos para ciclo, título, intérpretes, director, cita, donativo,
beneficio, cuatro puntos de venta, Fila cero/Bizum, programa y hasta dos logos.
Contenido editorial mínimo 28 px: el desbordamiento bloquea la descarga y ofrece
pasar al carrusel 01 | 02, con venta completa en la segunda lámina. Los Terceros
se omite por defecto del cuerpo y el crédito vacío no se imprime.

Logos fuera de la firma: multiply opcional en claro; transparente o placa con
14 px de relleno y filete oro en oscuro. Emblema parroquial contextual de 84/92 px
junto al fin benéfico, sin duplicación en la firma. Fotografías y recursos locales,
remuestreo común en 1×/2× y guardado mediante useFichaTrabajo.

Se retira Foto grande de Evento externo y su fundido de cuatro lados. Se admite
fotoCompleta como campo legado de lectura; interlineado se conserva porque el
modelo cultural lo utiliza. Ficha: [acto-cultural.md](docs/modelos/acto-cultural.md).
Verificación focalizada: `scripts/verificar-acto-cultural.mjs`; capturas y hoja
en `.orq/acto-cultural/`. No se ejecuta ni regenera la regresión histórica por
instrucción expresa del encargo.


## Correcciones de identidad aprobadas · 10 de diciembre de 2026

Esta norma sustituye las indicaciones históricas afectadas de este documento.
Los titulares Cinzel del motor común y M09–M16 conservan la caja del contenido,
sin mayúsculas forzadas, con tracking −0,005 em calculado al tamaño final.
M09–M16 usan peso 400; M14 conserva su cita Cormorant cursiva. Antetítulos y
microcabeceras Lato versales y firma mantienen sus mayúsculas y tracking.
Las muestras de `contenido.ts` ya tienen los titulares en caja normal.

Los fondos oscuros M09–M16 usan banda → profundo. M09 lleva ese degradado
en el velo oscuro y conserva banda en claro; M11 usa banda en claro y banda →
profundo en oscuro, con tinta clara.
M07 conserva solo el escudo de cabecera: se eliminan el central y el del pie.
M06 y las cabeceras heráldicas M02/0, M02/2 y M08 conservan la firma inferior
sin repetir el escudo.
No se modifican dimensiones ni reservas de contenido, firma o zonas seguras.

La sede es «Iglesia de Nuestra Señora de Consolación (Los Terceros)».
Solo en el pie compartido con un crédito que no quepa se permite
«Iglesia de Ntra. Sra. de Consolación (Los Terceros)». Se mide la misma sede
para dibujarla y reservar el crédito; si aun así no cabe, se bloquea la descarga.
Se añaden los tokens web lead, message-success, message-error y selection sin
aplicarlos a nuevos elementos. La revisión visual y la referencia quedan a cargo
de Claude; no se ejecutan regresión ni Playwright en este encargo.

## Plantillas visuales genéricas M09–M16 · 10 de diciembre de 2026

La composición libre añade ocho plantillas de una variante, con tema Claro/Oscuro
y formatos 1080 × 1350 y 1080 × 1920. No asignan un uso editorial concreto.
Los bocetos aprobados y sus medidas proceden de `.orq/bocetos-visuales/bocetos2.html`.
El módulo `plantillas-visuales.ts` dibuja el contenido; `render.ts` conserva la firma
institucional común, sede, crédito, paginación y registros de resolución.

| Grupo | Plantilla | Geometría en 4:5 |
|---|---|---|
| Foto protagonista | M09 · Portada a sangre | Foto completa, velo burdeos desde y=520, textos desde y=720, titular Cinzel 88 px y apoyo Cormorant cursiva 34 px. |
| Foto protagonista | M10 · Foto enmarcada | Foto 840 × 760 en (120, 120), filete oro separado 10 px, título centrado desde y=930. |
| Foto protagonista | M11 · Foto y bloque de color | Foto hasta y=700; bloque burdeos, filete oro de 4 px y textos desde y=740. |
| Foto protagonista | M12 · Ventana vertical | Foto en x=600–1000, y=0–1078; textos en x=80–560 desde y=300. |
| Tipográficas | M13 · Titular que cruza | Foto en (80, 132), 920 × 620; titular Cinzel 120 px sobre caja del fondo desde y=690. Antetítulo como subtítulo cursivo debajo. |
| Tipográficas | M14 · Tipográfica | Patrimonio velado del catálogo, comilla, texto Cormorant cursiva 60 px, divisor y referencia Lato en mayúsculas. No requiere foto. |
| Varias fotos | M15 · Díptico | Dos fotos 452 × 660 en (80, 132) y (548, 132), calle 16 px; textos desde y=826. |
| Varias fotos | M16 · Mosaico | Foto 524 × 696 en (80, 132); dos de 380 × 340 en (620, 132) y (620, 488); textos desde y=860. |

Historias: contenido editorial entre y=250 y 1580. M10 usa foto desde y=300,
840 × 920; M13 desde y=310, 920 × 820; M15 y M16 desde y=310, con 250 px
adicionales de altura total. M12 limita su ventana a y=250–1580. M09 conserva
foto a sangre y lleva los textos a y=1100; M11 inicia su banda en y=1040.
Firma de historia sin cambios: filete y=1640, escudo y=1664–1776 y sede/crédito
desde y=1788. Las fotos a sangre pueden extenderse fuera de la zona segura.

M09 y M11 conservan el burdeos inferior en ambos temas y usan siempre tinta clara
en ese bloque y en la firma. M09 usa banda en claro y banda → profundo en
oscuro; M11, banda en claro y banda → profundo en oscuro.
En M09 el velo alcanza el 96 % al empezar los textos para asegurar legibilidad
incluso sobre fotos claras; la zona superior permanece limpia. M14 limita la
opacidad patrimonial a 0,10 en claro y 0,21 en oscuro. Oro ornamental solo en
filetes y rombos; la comilla sobre papel usa `gold-text`.

El ajuste reduce primero los huecos hasta 4 px y después las fuentes, con mínimos
de 26 px en publicación y 28 px en historia. Los créditos nuevos tienen mínimo
18 px. Si falta espacio o una palabra no cabe, se omite el grupo que desborda y se
añade un `Problem` que bloquea la exportación; nunca se entrega texto recortado.
Los titulares de estas plantillas admiten saltos de línea explícitos.

Galería y ambos selectores comparten las familias Oficiales (M01–M06, incluido
M02B), Foto protagonista, Tipográficas y Varias fotos. En móvil cada familia
utiliza un carril horizontal de miniaturas `ModelThumbnail`.

Cada foto de M09–M16 conserva zoom y posiciones por formato. M15/M16 guardan
dos/tres fotos por lámina, incluidos sus originales locales; duplicar comparte
imágenes y separa datos y listas. Detalle del contrato en
[proyectos locales](docs/proyectos-locales.md). La selección de posición en el
formulario dirige el arrastre, la rueda, el teclado y «Mover foto con el dedo»
del componente `LienzoFoto` a esa fotografía.

Comprobación sin navegador: `node scripts/verificar-plantillas-visuales.mjs`.
La igualdad de los 38 PNG históricos y la revisión visual quedan pendientes de
Claude: no se ha arrancado el servidor ni ejecutado la regresión. El script añade
32 casos al final (ocho plantillas × dos formatos × dos temas), conservando el
orden y los nombres anteriores. `npm run regresion -- referencia --solo visuales`
permite crear su referencia aparte, en `regresion-plantillas-visuales`, después
de revisar las nuevas piezas. No regenera la referencia histórica.

## Composición libre con varias láminas · 10 de diciembre de 2026

La composición libre permite entre 1 y 10 láminas con plantillas oficiales M01–M06,
incluida M02B. Cada lámina conserva plantilla, variante, textos, fotografía, crédito,
encuadres, tema, fondo, velo, emblema y detalle ilustrado. Al añadir, se elige plantilla:
empieza sin fotografía ni textos y hereda crédito, fondo y opciones comunes. Duplicar
copia los datos y comparte los recursos originales hasta sustituirlos.

El formato 4:5 o 9:16 es común al proyecto. Con varias láminas, cambiar plantilla,
variante o formato nunca ajusta silenciosamente la proporción: se rechaza una
combinación incompatible con un aviso. Con una sola lámina se conserva el flujo
histórico de cambio de plantilla y variante, incluido su diálogo de descarte.

El selector reutiliza `.slideSelector` con carril horizontal, foco visible, botones
de al menos 44 px y esquinas rectas. «Revisar» identifica incidencias de cada lámina;
el lote queda bloqueado hasta corregirlas todas, mientras la descarga individual
depende solo de la activa. La validación utiliza un auxiliar reutilizado en serie
y liberado con `liberarLienzo`. El motor, las firmas y las zonas seguras no cambian.

PNG, JPG y PNG 2× individuales llevan número de lámina:
`libre-01-m01-00-publicacion-4-5.png`. El lote PNG estándar o 2× utiliza el flujo
existente de compartir, ZIP y descarga por lámina; alta resolución añade `-2x`.
El texto de Instagram considera todas las láminas y sus alternativos editados
acompañan las operaciones de mover, duplicar y eliminar.

Persistencia y compatibilidad: [proyectos locales](docs/proyectos-locales.md).
Comprobación sin navegador: `node scripts/verificar-libre-multilamina.mjs`.
Las 38 piezas deben conservar sus bytes; la comprobación visual queda pendiente
de ejecutar en el entorno con navegador. M09–M16 añaden sus casos al final del script.

## M11 y M12 · Comunicado oficial, Portada de Reel, Itinerario y Necrológica · 9 de diciembre de 2026

Se incorporan cuatro nuevos accesos editoriales en la galería principal sin alterar ninguna de las 38 piezas de regresión ni las plantillas libres existentes:

- **Comunicado oficial (`comunicado`, `comunicado.ts` / `ComunicadoEditor.tsx`):** modelo guiado claro por defecto (con conmutador Claro/Oscuro), 4:5 y 9:16, antetítulo con sugerencias rápidas (*Comunicado oficial*, *Cabildo General*, *Papeletas de sitio*, *Aviso importante*), titular en `Cinzel`, cuerpo editorial en `Lato`, casilla opcional **«Añadir segunda lámina (01 | 02)»** con paginación automática `01 | 02` / `02 | 02`, cierre/firma opcional en `Cormorant Garamond` cursiva, validación de desbordamiento en ambas láminas y descarga individual (PNG/JPG) o conjunta de las 2 láminas.
- **Portada de Reel (`portada-reel`):** acceso directo en inicio con destino `Historia` (9:16) que abre la plantilla `M06` en el estudio libre con `format: '9-16'`, conservando intacto el comportamiento de `M06`.
- **Itinerario y horarios (`itinerario`, `itinerario.ts` / `ItinerarioEditor.tsx`):** modelo guiado oscuro por defecto (con Claro/Oscuro), 4:5 y 9:16, cabecera institucional en `Cinzel` y subtítulo/sede opcional, lista editable de 1 a 16 puntos de paso (`hora`, `lugar`, con subir/bajar/añadir/quitar) dispuestos en tabla limpia de dos columnas o dos bloques paralelos cuando son numerosos, más nota breve opcional antes del pie común.
- **Necrológica sobria (`necrologica`, `necrologica.ts` / `NecrologicaEditor.tsx`):** composición solemne sin fotografía, oscuro por defecto (con Claro/Oscuro), 4:5 y 9:16, cruz lineal oro geométrica en cabecera, antetítulo (*Rogad a Dios por el alma de* / *In memoriam*), nombre completo en `Cinzel`, oración breve, datos opcionales de misa funeral y jaculatoria final (*Descanse en paz · R.I.P.*).

Los tres nuevos editores guiados comparten firma institucional (`Sagrada Cena | Sevilla`, `SEDE_CANONICA`), `safeArea`, `geometriaPie`, `SelectorEmblemaParroquial`, `TextoPublicacion`, exportación PNG/JPG y persistencia local completa en `ficha-trabajo.ts` e IndexedDB. Verificación reproducible: `scripts/verificar-m11-m12.mjs`.

## Detalle ilustrado con IA (Gemini / Nano Banana) o local · 9 de diciembre de 2026

Los editores `EventEditor`, `CampanaEditor` y `SocialStudio` (Convocatoria, Culto con Titular, Agendas y Composición libre) incorporan el bloque **Detalle ilustrado (IA o local)** (`DetalleIlustradoControl.tsx`) para añadir un motivo decorativo opcional sin alterar las fotografías del usuario (que permanecen siempre en el navegador) ni las 38 piezas de regresión.

- **Generación con IA (`/api/ia/detalle`):** `GET` informa de disponibilidad y modelo (`GEMINI_IMAGE_MODEL`, por defecto `gemini-2.5-flash-image`) sin exponer la clave. `POST` valida únicamente `{ descripcion, tema, estilo }`, rechaza cadenas con `blob:` o `data:image/`, construye un prompt de dirección de arte de la Hermandad sobre fondo liso (`#3A0B18` en oscuro, `#F7F4EE` en claro) sin texto ni escudos inventados, llama a Gemini con `x-goog-api-key` (`GEMINI_API_KEY` en `.env.local`) y devuelve la imagen en base64 para abrirla localmente en el navegador. También se puede cargar una imagen manual desde el ordenador.
- **Renderizado (`detalle-ilustrado.ts`, antes de `dibujarEmblemaParroquial`):** respeta `safeArea` y termina siempre por encima de `geometriaPie(format).footerLineY - 24` (nunca invade la firma institucional ni la paginación). Posiciones: `ninguno`, `inferior-izquierda`, `inferior-derecha`, `superior-derecha` y `centro-inferior`. Tamaños máximos conservando proporción: `pequeno` (180 px), `mediano` (250 px) y `grande` (330 px). Con `fundir` activo aplica `multiply` en tema claro y una máscara radial suave en canvas auxiliar en tema oscuro.
- **Persistencia:** el campo `detalle` es opcional en `ficha-trabajo.ts` (compatibilidad completa con fichas y proyectos previos) y la imagen se guarda como `Blob` local en IndexedDB. Verificación reproducible: `scripts/verificar-detalle-ia.mjs`.

## Emblema parroquial en todos los editores · 9 de diciembre de 2026

El bloque *Composición* de todos los editores (`SocialStudio`, `EventEditor`, `AgendaCultoEditor`, `CronicaEditor`, `CampanaEditor`, `DomingoEditor`, `ExternoEditor` y `CarruselEditorialEditor`) incluye el desplegable **Emblema parroquial** (`SelectorEmblemaParroquial.tsx`) con las posiciones `No mostrar` (`ninguno`, por defecto), `Arriba a la derecha` (`superior-derecha`), `Arriba a la izquierda` (`superior-izquierda`) y `En el pie` (`pie`).

El motor (`emblema-parroquial.ts`, invocado al final de `renderComposition`) dibuja `assets.parish` (`public/images/institucional/emblema-parroquia-san-roman.webp`) conservando su proporción natural dentro de `safeArea` y `geometriaPie`:
- **Arriba a la derecha / izquierda:** `safe.top + 48` (`safe.top + 8` en `agenda-culto`), altura `86 px` en 4:5 y `96 px` en 9:16.
- **En el pie:** banda institucional `footerY` alineada a la derecha, altura `72 px` en 4:5 y `78 px` en 9:16; cuando la pieza lleva paginación `NN | TT`, se desplaza a su izquierda para evitar solapes.
- Con `ninguno` (o valor omitido), no altera ningún píxel; las 38 piezas de regresión permanecen idénticas byte a byte.

El campo `emblemaParroquial` es opcional en el contrato de `ficha-trabajo.ts` y en IndexedDB, manteniendo plena compatibilidad con fichas `.json` y proyectos anteriores (que se abren con valor `'ninguno'`).

## Carrusel editorial · 9 de diciembre de 2026

Modelo guiado independiente `carrusel-editorial` (de 2 a 8 láminas) para carruseles narrativos multi-lámina con tipología y tema (`claro` / `oscuro`) independientes por lámina. Conserva intactos `Crónica`, las plantillas libres y las 38 piezas de regresión.

Soporta Publicación `1080 × 1350` (`4:5`) e Historia `1080 × 1920` (`9:16`) con zonas seguras comunes, remates superior e inferior, microcabecera `SAGRADA CENA · SEVILLA` con rombo oro, divisor oro de 120 px con rombo a la izquierda (`x=140`), firma institucional común con `SEDE_CANONICA`, paginación derecha `NN | TT` y crédito fotográfico opcional.

Cuatro tipologías de lámina:
- **`portada`:** fotografía a sangre con encuadre propio por formato, velos protectores (`sutil` | `medio` | `marcado`) para microcabecera y pie, titular en `Cinzel` mayúsculas (máx. 3 líneas), divisor oro con rombo y subtítulo en `Cormorant Garamond` cursiva acento.
- **`cronologia`:** fondo editorial liso (`paper` / degradado `burgundy-band` → `burgundy-deep`) o fondo del catálogo opcional con velo protector; antetítulo uppercase, titular `Cinzel`, divisor oro y lista editable de hitos en dos columnas (`etiqueta` en `Cormorant` 700, `descripcion` en `Lato` cursiva) sin solapes.
- **`foto-relato`:** banda fotográfica horizontal superior de borde a borde (`388 px` en 4:5, `480 px` en 9:16) con encuadre propio, seguida de antetítulo, titular `Cinzel`, divisor oro y cuerpo editorial en `Lato`.
- **`cierre`:** fondo liso o del catálogo opcional con velo protector (contraste garantizado ≥ 4,5:1), antetítulo, titular o cita destacada en `Cinzel`, divisor oro, párrafo de cierre y franja inferior opcional con URL o llamada (`banda` + texto centrado en `Lato` 700).

Guardado completo en «Trabajos guardados» (IndexedDB) conservando todas las láminas, tipos, temas, hitos, fondos del catálogo, fotos y fondos propios como `Blob`, encuadres, créditos y textos de publicación (`pie` y `alt-0..N`), además de ficha `.json` portátil. Exportación individual PNG y JPG (0,94) y descarga del carrusel completo con `nombreDescarga('carrusel-editorial', ...)`. Verificación reproducible: `scripts/verificar-carrusel-editorial.mjs`.

## Exportación · calidad y nitidez · 8 de diciembre de 2026

### Descarga adicional en alta resolución · 10 de diciembre de 2026

1080 px sigue siendo el estándar y la opción predeterminada: PNG y JPG conservan
1080 × 1350 (4:5) o 1080 × 1920 (9:16). Cada editor ofrece además **«Descargar en
alta resolución (2×)»**, exclusivamente en PNG: 2160 × 2700 o 2160 × 3840. Los
flujos de carrusel, pareja y siete agendas diarias permiten también el lote a 2×.
Los archivos y el ZIP de alta resolución llevan el sufijo `-2x` antes de la extensión.
Ayuda: «Para verla nítida en el móvil o imprimir. Instagram la reduce a 1080 px.»

`renderComposition` recibe una escala opcional, con valor 1 por defecto. A 2× vuelve
a dibujar desde las fuentes y recursos originales sobre un lienzo del doble de
ancho y alto; no amplía el bitmap de la vista previa. La composición, cajas de texto,
firma y zonas seguras permanecen en coordenadas lógicas de 1080 px. La tinta auxiliar
y la máscara del detalle ilustrado se rasterizan a la escala del contexto; la caché
de tinta distingue escalas y mantiene su presupuesto en píxeles reales. El remuestreo
elige el nivel de pirámide según el destino en píxeles reales. El redondeo de dibujo
se alinea a esos píxeles; los ajustes editoriales se conservan en medidas lógicas.

Los filtros de respaldo y su `getImageData` trabajan a resolución nativa del recurso,
por lo que no necesitan ampliar su auxiliar a 2×. Escudo y emblema utilizan también
el remuestreo según el destino real: su detalle sigue limitado por los maestros
disponibles. Las zonas de foto se limpian en cada renderizado y conservan sus
coordenadas lógicas para la interacción de la vista previa. Los registros de
resolución usan la escala real y el aviso junto a la descarga 2× duplica la exigencia
respecto a la vista previa. El aviso informa sin bloquear la descarga.

Cada lote se renderiza y codifica en serie, con `liberarLienzo` en `finally` antes
de crear el siguiente lienzo. Solo se conservan los blobs necesarios para guardar,
compartir o preparar el ZIP. Las fotografías y exportaciones permanecen en el navegador.
`node scripts/verificar-escala.mjs` comprueba el cálculo sin navegador; la igualdad
de píxeles 1× y la inspección visual 2× requieren la regresión y revisión en navegador.

### Comportamiento de la descarga estándar

La pieza estándar conserva sus medidas exactas (1080 × 1350 / 1080 × 1920), composición,
firma, textos, zonas seguras, paleta y fuentes. La mejora afecta al muestreo del
bitmap, sin ampliar el lienzo ni introducir enfoque artificial o colores nuevos.

`remuestreo.ts` centraliza fotos, patrimonio, escudo, emblema, logotipo y filigrana.
Usa suavizado alto y recorte en coordenadas del original; las reducciones grandes
reutilizan una pirámide por imagen, con pasos de mitad de tamaño hasta el nivel
anterior al destino. Arrastrar cambia solo el recorte, sin crear otra pirámide.
Las claves débiles permiten liberar los niveles con la imagen. Los auxiliares
usan rasterización estable (`willReadFrequently`) para que guardar y reabrir
conserve los mismos píxeles. El lienzo de entrega mantiene aceleración normal.
Orígenes y medidas de imágenes y rectángulos se redondean al pintar; se conservan
los filetes editoriales de 1,5 px y el contorno de hornacina de 1 px, este último
alineado a medio píxel. Las métricas editoriales y las posiciones del texto no cambian.

Todos los editores esperan `document.fonts.ready` antes de preparar las descargas.
El editor principal también vuelve a renderizar en un lienzo de salida; no copia
el bitmap de la vista previa. La precarga comprueba la familia principal con una
muestra castellana. Los contextos de composición son opacos y sRGB explícitos.
La carga local conserva el original para «Mis trabajos»: `decode()` respeta EXIF
en imágenes sin reducción y el decodificador de las grandes declara
`imageOrientation: 'from-image'` y `colorSpaceConversion: 'default'`. Se han comprobado
EXIF 6 y 8, también en la ruta reducida. Todo permanece en el navegador.

«Descargar PNG» sigue siendo la acción principal sin pérdida. La acción secundaria
«Descargar JPG para Instagram (alta calidad)» codifica JPEG a 0,94 y usa `.jpg`,
con idénticas dimensiones y validaciones. Se aconseja compartir como Documento o
en HD. El tamaño depende de la imagen: no se promete un peso fijo ni un resultado
determinado en la recompresión de Instagram. Chromium puede codificar el PNG de
`toDataURL` como RGBA y el de `toBlob` como RGB aun con contexto opaco: las
comprobaciones de descarga comparan los píxeles decodificados.

`ResultadoDibujo.resoluciones` registra ampliación y píxeles disponibles/recomendados
de fotos (incluidas las adicionales), logotipo y filigrana. A partir de 1,25× se
muestra un aviso informativo en castellano; por encima de 1,6× se refuerza el texto.
Recomienda reducir zoom o elegir el original sin comprimir y permite descargar.
No forma parte de las incidencias bloqueantes ni del PNG/JPG.

En motores sin `ctx.filter`, `filtros.ts` calcula luminancia y brillo en un auxiliar,
conserva alfa y cachea el resultado; los motores que admiten filtros siguen la ruta
nativa. `textRendering` **no se activa**: la prueba aislada de Cinzel y Cormorant con
tracking de 2 px no mostró cambios de píxeles con `geometricPrecision` en este Chrome.
No se justifica alterar la configuración tipográfica ni asumir una mejora universal.
El contexto opaco de Chrome sí activa suavizado RGB en letras: `texto-lienzo.ts`
conserva tinta con suavizado en escala de grises mediante pequeños bitmaps
transparentes antes de componerla en RGB. Mantiene fuente, tracking, línea base,
coordenadas fraccionarias y recorte; la caché compartida se limita a 128 entradas
y cuatro millones de píxeles para mantener fluido el encuadre sin acumular texto.

Los dos recursos heráldicos disponibles son WebP **sin pérdida** (`VP8L`): escudo
340 × 452 y emblema 480 × 440. Se descarta atribuirles artefactos de compresión con
pérdida por su extensión; sí limita el detalle su resolución, especialmente en la
filigrana grande. No hay un maestro mejor en public, references ni recursos de diseño.
Se mantienen los originales y se remuestrean; solicitar a la Hermandad ambos maestros
oficiales en SVG con dimensiones intrínsecas o PNG transparente sin pérdida de al
menos 1600 px de alto. No se redibuja ni reconstruye heráldica.

Verificación: referencia inicial propia y segunda pasada 38/38 idénticas antes de
editar. Después cambian las 38 piezas por el nuevo muestreo y la alineación de
primitivas, con dimensiones 38/38 conservadas. La referencia inicial no se regenera.
`scripts/verificar-calidad-descarga.mjs` comprueba JPG reales, avisos con foto pequeña,
PNG frente a vista previa, arrastre, caché, filtros, EXIF y geometría tipográfica.
`scripts/comparar-calidad-descarga.mjs` produce métricas por pieza, correlación de
traslación y cinco parejas completas con veinte recortes al 300 %; en piezas sin
foto principal el recorte «foto» muestra el patrimonio de fondo.
Evidencias locales: `.orq/calidad-descarga/indice.html`, `metricas.json` y
`verificacion.json`. Los resultados solo cubren el navegador probado; no sustituyen
una revisión en Safari/iOS, móvil físico ni en Instagram.

## Mis trabajos · proyectos locales · 8 de diciembre de 2026

«Trabajos guardados» abre la pantalla de inicio con tarjetas editoriales, miniatura,
nombre, modelo y fecha/hora de última modificación. Búsqueda por nombre o modelo,
sin distinguir tildes; orden de modificación descendente. Abrir, Duplicar, Renombrar
y Eliminar reutilizan controles y filetes existentes. Renombrar y eliminar usan un
diálogo modal nativo con nombre accesible, cancelación y devolución del foco.
Cinzel/Lato, esquinas rectas y colores de variables.css; no cambia el motor de PNG.

Todos los editores ofrecen nombre, Guardar proyecto, Guardar copia y estado de
cambios. Guardar actualiza la identidad abierta; una copia pasa a tener identidad
propia. El estado incluye textos, encuadres, recursos y ediciones de publicación.
IndexedDB conserva la ficha validada, originales locales como Blob y miniatura WebP
reducida. Nunca se envían fotografías ni borradores al servidor. Guardar ficha y
Abrir ficha siguen siendo copias JSON portátiles sin imágenes. También se incorpora
Agenda especial de culto al contrato común de fichas.

El guardado es explícito. Borrar datos del navegador elimina los proyectos; otro
navegador, dispositivo u origen tiene un almacén independiente. Si IndexedDB está
bloqueado o falta cuota, se informa sin cerrar el editor y sigue disponible el JSON.
Detalles y reproducción: [proyectos locales](docs/proyectos-locales.md).

## Carrusel de Culto con Titular · norma vigente · 8 de diciembre de 2026

Sustituye las reglas históricas de banda y programa descritas más abajo. Solo afecta
la portada en banda y la lámina 02 del modelo guiado; dirección A a sangre,
plantillas libres, agenda-culto y las 38 piezas de regresión se conservan.

La banda mantiene foto limpia y pie en tres columnas. Cuando alcanza su inicio
máximo, centra cabecera y títulos de una o dos líneas antes de la fecha. Usa el
enlace «al» ante Señor / Santísimo Cristo, «a» ante Nuestra Señora / Virgen / María
y conserva la preposición final del acto. Pie con filete line-strong / line-on-dark,
un único templo (referencia o SEDE_CANONICA) y crédito «Fotografía: …».

El programa usa fondo plano paper / burgundy-deep antes de la filigrana oficial
seleccionada (Ninguno / Escudo / Propio), sin capas opacas posteriores. No lleva
remates, microcabecera, antetítulo ni rombos. Toda su tipografía es Cormorant 400,
con día en cursiva 400: no se sintetizan pesos. Tinta ink / on-dark, acento burgundy /
gold-light y secundario muted / on-dark-muted. Filetes de 1,5 px line-strong /
line-on-dark. Área x=80–1000; y=84–1304 / 250–1776.

Cabecera izquierda acto / a(l) Titular, hasta tres líneas, 62→42 / 68→46 px,
interlineado 1,14 y filete 30/36 px después. Tabla: día x=80–260, 34→26 / 38→26 px;
hora x=280–490 y descripción x=514–1000, 36→26 / 40→26 px, interlineado 1,24.
Las franjas se mantienen enteras; puntos se normalizan a dos puntos y guiones a
raya corta «–», sin sufijo h forzado. Sin hora, texto desde x=280 hasta 1000.
Día y primer acto comparten línea base; filetes entre días y huecos limitados
(evitan dispersar programas cortos). El exceso al mínimo bloquea la exportación
y omite el cuerpo; no invade el pie previamente reservado.

**Excepción de pie compacto de la lámina 02:** sustituye firma() únicamente aquí.
Tras el filete, a 24 px, escudo proporcionado de 96/108 px en x=80; a su derecha,
24 px de separación y «Hermandad Sacramental / de la Sagrada Cena» en 36/40 px,
centrado vertical. Paginación opcional derecha a 24 px, secundaria. Lema opcional
26 px bajo el escudo, centrado, mayúsculas, tracking 2 px, hasta dos líneas,
24→20 / 26→20 px y tinta secundaria. Sin lema se compacta la reserva del pie.

Verificación: scripts/verificar-culto-carrusel.mjs; evidencias PNG y resultados
en .orq/culto-carrusel/despues/. Las imágenes elegidas siguen en el navegador.


### Verificación del carrusel · 8 de diciembre de 2026

Build, tipos y lint correctos. Regresión antes y después: 38/38 idénticas,
sin regenerar la referencia. Dirección A: 104 casos y 16 descargas sin regresiones.
Carrusel: 22 PNG descargados iguales al lienzo, más las cuatro descargas conjuntas;
ambos temas y formatos, con/sin lema, filigrana Escudo y Propio (escudo oficial local
como recurso de prueba), cuatro días, líneas sin hora y bloqueo por exceso.
Contraste de tinta sobre el fondo compuesto antes de dibujar cada texto: mínimo
5,996:1; no incluye el suavizado de los bordes de letras. Se comprueban cajas
interactivas de acto, Titular, día, actos y lema. Sin errores de navegador ni subidas.
Evidencias y detalle: .orq/culto-carrusel/despues/resultados.json; reproducción
con node scripts/verificar-culto-carrusel.mjs y servidor local 3103 existente.

## Agenda especial de culto · 8 de diciembre de 2026

Modelo guiado independiente `agenda-culto`, claro inicial y conmutador Claro/Oscuro.
Publicación 1080 × 1350 e Historia 1080 × 1920: textos, tema y fotografía local
compartidos; zoom y posiciones propios por formato. Inicio editorial vacío (P01).
No modifica M01, M02, M07 ni las 38 composiciones históricas.

Split vertical: fotografía a sangre en x=0–568, sin velos ni tinta; base `chapel`
si falta foto. Panel liso en x=568–1080, papel / burdeos profundo. Área editorial
x=610–1038, y=52–1298 en publicación; y=250–1776 en historia. La composición
autoriza expresamente estos márgenes laterales de 42 px dentro del panel.
Todo el panel usa Cormorant Garamond: cabecera institucional de dos líneas cursivas,
fecha redonda y mes cursivo, subtítulo opcional equilibrado en hasta tres líneas,
filete, horarios con descripción debajo y nota opcional cursiva. Tinta principal
`ink` / `on-dark`, acentos `burgundy` / `gold-light`, metadatos `muted` /
`on-dark-muted`. Filetes de 1,5 px en `line-strong` / `line-on-dark`.

**Excepción de pie compacto:** como en `componerCultoBanda`, sustituye `firma()`
solo para este modelo. Filete y=1186 / 1664; escudo oficial proporcionado de 64 px
desde y=1202 / 1680. Sede seleccionable (incluida `SEDE_CANONICA`) y crédito
opcional «Fotografía: …» a su derecha en Cormorant 24 / 22 px. Todo termina
antes de y=1298 / 1776. El pie se reserva antes de medir horarios; si no cabe
sede o crédito se avisa y se bloquea la exportación. Los horarios reducen cuerpo
34→26 px (38→26 en historia) y huecos 20→12 (24→12). El exceso nunca invade
el pie: se omite la lista que no cabe y se bloquea la descarga.

Ficha y comprobación reproducible: [agenda-culto.md](docs/modelos/agenda-culto.md).

## Culto con Titular · composición editorial en banda · 4 de diciembre de 2026

Refina exclusivamente la composición «Foto limpia arriba y banda» (`cultoComposicion === 'banda'`,
`culto-titular.ts`) tomando como referencia el cartel clásico de besamanos de la Hermandad.
La composición «Foto a sangre con velo» (`sangre`) y el resto de modelos permanecen intactos.

- **Fotografía protagonista sin velo superior:** ocupa el tramo superior limpio (`0..yBanda`,
  ~60–66 % en 4:5), sin degradado ni microcabecera sobre la corona o el rostro.
- **Banda editorial en serifa unificada (*Cormorant Garamond*):** cabecera centrada
  «Hermandad Sacramental de la Sagrada Cena» en burdeos (claro) u oro claro (oscuro);
  titular devocional en caja alta/baja (acto + Titular + advocación) en 2–3 líneas equilibradas;
  fecha alineada a la derecha justo sobre una línea horizontal fina (`1,5 px`, `x=72..1008`).
- **Excepción de pie compacto (3 columnas):** sustituye el bloque estándar de `firma()` en esta
  composición para ganar presencia fotográfica y equilibrio editorial: actos por día a la izquierda,
  escudo centrado (`84 px` en 4:5, `94 px` en 9:16) y sede canónica (`SEDE_CANONICA`) junto al
  crédito fotográfico en cursiva (y paginación si hay carrusel) a la derecha, respetando
  `y <= 1776` en 9:16.

## Pie con sede canónica y asistente de ilustración · bloque C · 4 de diciembre de 2026

Esta norma añade a todas las firmas institucionales «Iglesia de Nuestra Señora de Consolación
(Los Terceros)», sin mayúsculas forzadas. El nombre se centraliza en SEDE_CANONICA
(model.ts), también para las listas de lugares. No cambia la Capilla Sacramental.

La sede se dibuja en el bloque común de firma de render.ts **debajo del escudo y de
«Sagrada / Cena / Sevilla»**, alineada a la izquierda (`x=80`, Lato 400 de 21 px,
`footerLineY + 148`, es decir, `y=1250` en 4:5 y `y=1788` en 9:16). En las piezas con
firma centrada «SAGRADA CENA | SEVILLA» (Convocatoria 4:5, M02/0 y M06 en 4:5) va
centrada justo debajo del texto. Color secundario del tema: `muted` en claro y
`on-dark-muted` en oscuro. Cuando la pieza lleva firma y crédito fotográfico (`Foto: …`),
el crédito se alinea a la derecha (`x=1000`) en la misma línea inferior (`creditoY`) para
mantener un margen amplio y evitar solapamientos. Las fotos adicionales de Crónica
continúan sin firma y sin sede (con el crédito a la izquierda). En historias se conserva
la excepción del escudo en `y=1664–1776` y la línea inferior en `y=1788–1816`.
Referencia de regresión regenerada tras confirmar el ajuste con el responsable (38/38).

Revisión del 4/12: hoja solicitada `.orq/pies.png` y cuatro hojas ampliadas
`.orq/pies-completos-0.png` a `.orq/pies-completos-3.png`, con las 38 piezas.
El recorte original de la hoja solicitada empieza en y=1090 en 4:5 y deja fuera
la sede; las hojas ampliadas incluyen los últimos 440 px para revisarla completa.
Referencia regenerada tras esta revisión por petición expresa del responsable.
Cambian a propósito las 38 piezas con firma respecto a la referencia anterior:
M01-0-4-5, M01-0-9-16, M01-1-4-5, M01-1-9-16,
M02-0-4-5, M02-0-9-16, M02-1-4-5, M02-1-9-16, M02-2-4-5, M02-2-9-16,
M02B-0-4-5, M02B-0-9-16, M03-0-4-5, M03-0-9-16, M03-1-4-5, M03-1-9-16,
M03-2-4-5, M03-2-9-16, M03-3-4-5, M03-3-9-16, M04-0-4-5, M04-0-9-16,
M05-0-4-5, M05-0-9-16, M05-1-4-5, M05-1-9-16, M05-2-4-5, M05-2-9-16,
M06-0-9-16, agenda-portada, agenda-semana, diaria-1-lunes, diaria-2-martes,
diaria-3-miércoles, diaria-4-jueves, diaria-5-viernes, diaria-6-sábado y diaria-7-domingo.

Evento con inscripción y Campaña incluyen el desplegable «¿Necesitas una ilustración
con IA? Copiar texto base». Ofrece plumilla o grabado sobre blanco, acuarela sobria
sobre blanco y motivo u ornamento sobre burdeos (token burgundy-band, #800020).
El motivo es editable. El mismo motor mide el hueco real de la imagen principal,
según formato, textos, tamaño y número de imágenes; antes de cargar una imagen
se mide con un recurso local de muestra que no se incorpora al lienzo visible.
En Evento se mide siempre la portada. Si no cabe la composición, no se permite copiar.
El texto exige fondo limpio, tono solemne, ausencia de texto, letras, escudos
inventados y marcas de agua. En claro se recomienda «Integrar sobre papel» para
plumilla en Evento; Campaña indica dónde está disponible esa casilla.
«Copiar texto» anuncia el resultado con role="status" y conserva un texto
seleccionable e instrucciones cuando falla el portapapeles. No llama a servicios
externos ni sube imágenes; la ilustración se crea fuera y se abre como archivo local.


## Mejoras de convocatorias reales · bloque B · 4 de diciembre de 2026

- **Portada de Culto con Titular, dos composiciones.** «Foto a sangre con velo» (la de siempre, por defecto)
  y «Foto limpia arriba y banda». La banda empieza 48 px (4:5) o 64 px (9:16) por encima del texto, lleva
  filete oro de 2 px y un color liso: papel en claro, burdeos en oscuro. Ningún velo cruza el rostro. Se usa
  en primeros planos, donde el velo tapaba la cara.
- **Lámina 2 · Programa y horarios (opcional).** Es un carrusel 01 | 02 que comparte los datos de la portada.
  - Lleva el antetítulo «PROGRAMA» en Lato 700 y el acto en Cinzel, con el Titular en Cormorant cursiva debajo.
  - El nombre de cada día aparece una sola vez, en Cormorant 700 de 42/48 px, con un filete oro debajo.
  - Cada acto ocupa una fila: la hora en Cormorant 700 en una columna de 156/176 px y la descripción en
    Cormorant redonda de 34/38 px, que puede ocupar varias líneas.
  - El lema es opcional, va en Cormorant cursiva y queda junto al pie.
  - Si el programa no cabe ni al tamaño mínimo (26 px), la lámina avisa y no se puede descargar.
- **Tipografía.** Los datos de la portada siguen en Lato, que se lee rápido de un vistazo. Cormorant
  Garamond se usa solo en la lámina de programa: es redonda, de peso regular o bold, y nunca cursiva fina
  en bloques densos.
- **Símbolo de fondo (filigrana).** Disponible en Evento, Campaña, Domingo, Convocatoria y en la lámina de
  programa. Puede ser el escudo o un símbolo oficial que suba la persona usuaria.
  - Se centra con un lado de min(760 px, 56 % del alto).
  - Va en gris, con opacidad 0,07 en claro y 0,10 en oscuro, y se aclara en el tema oscuro.
- **Campaña.** Admite hasta tres imágenes apiladas, con tamaño «estándar» o «protagonista», y el escudo
  superior se puede ocultar. Hay un fondo nuevo, «Damasco burdeos».
- **Evento.** La imagen puede ir «entera», sin recortar; las ilustraciones pueden ir «sobre papel», con
  multiplicar, solo en el tema claro.

## Firma inferior de historias · norma vigente · 4 de diciembre de 2026

Aplica la decisión del usuario del **3 de diciembre de 2026** y sustituye las
posiciones históricas del pie en 9:16 descritas más abajo. La zona segura de
Instagram continúa en x=80–1000, y=250–1580 (inicio M06: y=320). Se acepta
conscientemente que la barra «Enviar mensaje» de Instagram pueda rozar el escudo
en algunos móviles: la firma ocupa parte de los 340 px inferiores antes vacíos.

Geometría centralizada en geometriaPie de model.ts, aplicada por render.ts:
filete x=80–1000, **y=1640**; lockup inferior izquierdo con escudo de **112 px**
en **y=1664–1776**, separador vertical x=198, y=1672–1768 y texto Cormorant
cursiva de 35 px en x=225, desde y=1664: «Sagrada / Cena / Sevilla». Se conservan
los tamaños y la geometría del lockup existente. Crédito desde **y=1788**, caja
de 28 px hasta **y=1816**; todo queda antes de y=1840 y del remate inferior.
El nombre es siempre «Sagrada Cena». Paginación y colaborador acompañan al pie.

El fin común de contenido pasa de **y=1380 a y=1616**: 24 px antes del filete.
Culto termina su grupo en y=1584 y desplaza con él el velo adaptativo; Evento,
Campaña y Evento externo usan el mismo límite. Domingo conserva su reserva de
240 px sobre el nuevo final; Crónica desplaza título y velo inferior juntos.
Las fotos adicionales de Crónica conservan su composición sin lockup, con
paginación y crédito protegidos en la nueva posición. Las plantillas libres
M01–M08/M02B usan el pie común en historias, incluidas las antiguas firmas
centradas de M02/0, M06, M07 y M08. Tras la corrección del 10/12, M07 conserva
solo el escudo de cabecera y los actos disponen de y=570–1360;
el primer bloque sigue sin bajar de y=648. M08 termina sus datos en y=1584.
No se introduce un hueco superior adicional para trasladar el contenido.

La vista previa mantiene la guía de Instagram y añade «FIRMA · EXCEPCIÓN
ACORDADA» en la franja y=1640–1816, solo como HTML; nunca se exporta al PNG.
Todos los colores proceden de src/styles/variables.css; fuentes y licencias
se conservan. Los velos continúan hasta abajo para proteger firma y crédito;
la auditoría mide los tres niveles sobre foto blanca en oscuro y negra en claro.
Las publicaciones **4:5 conservan exactamente sus píxeles**, firmas y zonas.

Referencia revisada y regenerada por Claude el 4/12 (22 historias cambian; 4:5 idénticas); 38/38.
Evidencia: %TEMP%/estudio-redes-audit/firma-916/contactos.png y su HTML;
medidas, contrastes y capturas de la guía en resultados.json del mismo directorio.
La hoja incluye todas las historias de regresión y los modelos guiados en ambos
temas, con los mismos datos, fuentes y fotos antes y después sobre HEAD original.
Reproducción: node scripts/verificar-firma-916.mjs (servidor 3103).

Verificación del 4/12: regresión inicial 38/38; después 16/38 idénticas, las
16 publicaciones 4:5. Cambian exclusivamente estas 22 historias:
M01-0-9-16, M01-1-9-16, M02-0-9-16, M02-1-9-16, M02-2-9-16,
M02B-0-9-16, M03-0-9-16, M03-1-9-16, M03-2-9-16, M03-3-9-16,
M04-0-9-16, M05-0-9-16, M05-1-9-16, M05-2-9-16, M06-0-9-16,
diaria-1-lunes, diaria-2-martes, diaria-3-miércoles, diaria-4-jueves,
diaria-5-viernes, diaria-6-sábado y diaria-7-domingo.
La auditoría adicional de modelos guiados verifica 62 composiciones, incluidas
30 publicaciones 4:5 idénticas a HEAD; hoja de 54 parejas. Contraste mínimo
del texto del pie: **5,023:1** en los tres niveles adversos, incluido el crédito.
Build, typecheck y lint: código 0. Culto: 104 casos y 16 descargas; encuadre:
35 comprobaciones. Contraste de toda la tinta de Culto en foto adversa:
mínimo 4,573:1 (pie y crédito: mínimo 5,023:1 en la matriz guiada).
Las 11 capturas de public/guia-comunicacion son 1080 × 1350: no requieren
regeneración. El paso 5 y la copia HTML pública de la guía sí se actualizan.


## Culto con Titular · dirección A · 3 de diciembre de 2026

Norma vigente; sustituye todas las composiciones históricas de Culto de este documento.
Fotografía del Titular a sangre, cover, sin hornacina ni panel opaco; base chapel
cuando falta foto. Claro y oscuro comparten datos, foto, crédito y nivel de velo;
zoom (desde 1) y posición inicial 18 % independientes por formato. M01 libre no cambia.

Bloque centrado en x=90, ancho 900, anclado en y=1046/1348 y creciendo hasta
el mínimo y=560/820. Acto Cinzel 600 en mayúsculas de 64–40/74–44 px;
Titular Cormorant cursiva de 46–32/52–34 px. Subtítulo opcional, divisor con rombo,
fecha | hora Lato 700, actos con día en negrita y templo cursivo. Se omiten vacíos;
el divisor solo existe entre dos grupos con contenido. El exceso bloquea descarga.

Velo inferior adaptativo desde max(420/660, primera tinta−240/280), con cinco
paradas de rampa hasta primera tinta−24: posiciones 0/.30/.62/.85/1 y factores
0/.12/.48/.84/1. Alfa de texto Sutil/Medio/Marcado (.96/.88/.80), mínimo .90 en
claro; refuerzo continuo a max(alfa,.96) en claro y max(alfa,.92) en oscuro antes
de los datos (24 px). Pie a max(alfa,.96), oscuro profundo → nocturno y claro
papel → wash. Cabecera continua desde y=0 hasta 220/420, con cinco/seis paradas
según la auditoría; sin banda flotante ni filete. Remates sin perímetro.
Acto con tracking 2/2,5 px; body/rows/reference 30→24 / 34→26 px. Subtítulo y
templo secundarios en on-dark-muted; en claro ink y muted, respectivamente.
Hueco acto→Titular −4 px; fecha/hora→días o templo +4 px. Divisor centrado en
max(26,32/36−round(reducción/2)), sin hueco adicional entre los grupos.
En convocatorias sin subtítulo ni días, el ajuste preserva la primera tinta
al menos en mitad del lienzo+24, aun si el tracking añade un salto al acto.
Firma común, crédito y zonas seguras intactos. Selector de velo visible en ambos
temas; fondos patrimoniales ocultos en Culto. Auditoría vigente: puntos 1–4 de
`.orq/culto-auditoria-agy.md`; documentación de detalle y evidencia en la ficha.

Los datos editoriales siguen vacíos al abrir según P01. Las comprobaciones de
«datos por defecto» cargan expresamente la muestra orientativa del modelo, sin
precargarla en el editor. Edición desde el lienzo y diálogo de cambio conservados.
Especificación: [culto-titular.md](docs/modelos/culto-titular.md). Evidencia: `%TEMP%/estudio-redes-audit/culto-a/`.


## Evento externo

Modelo editorial claro inicial, con conmutador Claro/Oscuro, identidad integrada y
logotipo colaborador local. Publicación 1080 × 1350 e Historia 1080 × 1920, con
textos compartidos y encuadres propios. Firma y zonas seguras comunes
intactas. Fotografía rectangular sin textos; patrimonio con velos continuos.
Especificación en [evento-externo.md](docs/modelos/evento-externo.md).


## Campaña

Modelo editorial 4:5 y 9:16, con encuadres propios y descarga de pareja, con identidad integrada, oscuro inicial y Claro/Oscuro. Imagen opcional rectangular, sin hornacina, y fondos patrimoniales con velos continuos, sin cajas sobre la textura. Firma común intacta. Especificación en [campana.md](docs/modelos/campana.md).

## Domingo y oración

Modelo editorial M05 independiente de la variante libre: oscuro inicial, Claro/Oscuro,
remates, microcabecera y divisor de identidad. Fondos patrimoniales con velos continuos,
sin superficies opacas sobre imagen. Firma y zonas seguras comunes intactas.
Especificación en [domingo-oracion.md](docs/modelos/domingo-oracion.md).

Domingo y oración también ofrece Historia 1080 × 1920, x=80–1000, y=250–1580,
con cuerpos mayores, margen inicial de 130 px y más aire. El exceso con oración
activa dos historias seguidas, conservando textos y encuadres por formato.
Los nombres de las dos historias incluyen «historia» para distinguirlas del carrusel.


## Crónica · 3 de diciembre de 2026

Modelo fotográfico 4:5 y 9:16 con identidad integrada desde su creación: oscuro inicial,
conmutador Claro/Oscuro, remates, microcabecera con rombo y divisor de identidad.
La norma vigente sustituye la banda opaca de la ficha por un velo inferior continuo
de `velos.ts`, con fotografía limpia en el centro y protección suave de cabecera.
Hasta cinco fotos locales; las adicionales llevan solo paginación y crédito protegido.
Firma y zonas seguras del motor común intactas. Especificación en
[cronica.md](docs/modelos/cronica.md); no cambia ninguna pieza existente.
Historia con título/fecha mayores, grupo a 500 px del fin seguro y encuadre propio
por fotografía y formato. La petición actual sustituye el destino único de la ficha.

## Corrección de identidad · 3 de diciembre de 2026

Esta norma sustituye las superficies opacas de las fases 1 y 2 sobre fotografías
y patrimonio. Nombre visible: «Sagrada Cena». Se conservan los niveles de
`velos.ts`, con sus transiciones continuas; ninguna caja tapa el fondo bajo los
textos ni bajo la microcabecera. En fotos a sangre, el velo sigue el tema y una
transición local suave protege la lectura de la microcabecera. Los fondos oscuros
sin imagen usan profundo → nocturno. Culto permite elegir patrimonio en oscuro.

La hornacina comparte un único trazado elíptico: rx = ancho/2, ry = alto×0,42,
fondo chapel y contorno oro de 1 px separado 5 px. Solo retratos de Titulares;
el encuadre inicial de Culto parte del 15 %, revisable con cada fotografía.
La microcabecera lleva rombo de 8×8 y filete oro, también en Evento; las cabeceras
heráldicas de M02/0, M02/2, M06, M07 y M08 conservan su exclusividad.
Remate inferior: 8 px banda + 1 px oro en claro, 4 px oro en oscuro. En Culto
claro la cabeza usa 12 px banda + 2 px oro. Historias sin foto a sangre llevan
perímetro de 1 px en x=40–1040, y=40–alto−40. Firmas y zonas seguras no cambian.
Evento incorpora laterales oro en oscuro, separador muted 400 en claro y cierre
más espaciado; sin sello el grupo ocupa el espacio disponible hasta el límite
anterior a la firma. Culto añade 8 px antes del subtítulo de la advocación.

Evidencias en `%TEMP%/estudio-redes-audit/identidad-correccion/`. La referencia
actual se conserva sin regenerar. Scripts de muestras y descargas reales en
`scripts/*identidad-correccion.mjs`.


## Identidad fase 2 · norma vigente · 3 de diciembre de 2026

La identidad se aplica a todos los modelos y variantes M01–M08. Nombre visible:
«Sagrada Cena»; microcabecera «SAGRADA CENA · SEVILLA». Cada editor ofrece Claro y
Oscuro; las series y sus descargas usan el mismo tema. Convocatoria y agendas
empiezan en oscuro. Las variantes libres conservan su familia: M02B, M04,
M03/1–2 y M05/1 claras; el resto oscuras. Evento empieza en claro y Culto en oscuro.

Remate superior común; la cabecera heráldica de M02/0, M02/2, M06, M07 y M08
sustituye la microcabecera. Divisor de 120 px con rombo de 10 px; en Concierto,
la banda de datos conserva la separación modular de fase 1. Máximo tres adornos
lineales además de la firma: donde hay hornacina se omite el filete de la
microcabecera; Concierto conserva solo el borde inferior de foto y el filete de
banda. Las tablas y cronologías se ordenan con espacio, sin filetes por fila.
El contorno funcional del sello se conserva.

Texto sobre superficies opacas de `resolverTema`, también cuando se elige una
textura patrimonial o foto a sangre. Las texturas permanecen en los márgenes
superior e inferior. Ningún texto nuevo usa oro ornamental sobre claro.
Fotografías, fuentes y licencias permanecen locales; firma y dimensiones intactas.
M04 reserva 380/480 px para foto tras la microcabecera; Convocatoria inicia el
grupo variable a 270 px del comienzo seguro, dejando libre el divisor.
Evento reparte el aire libre entre sus bloques en ambos formatos; `finDatos =
fin - 92` y sello `fin - 72` permanecen fijos.

Verificación reproducible: `scripts/muestras-identidad-fase2.mjs` y
`scripts/hojas-identidad-fase2.mjs`. Evidencia en
`%TEMP%/estudio-redes-audit/identidad-fase2/`: índice `contactos.html`, hojas
individuales `antes-despues/`, muestras de temas, manifiestos y contrastes.
Las 38 piezas de regresión cambian intencionadamente; no se regenera la referencia.
El apartado de fase 1 y las fichas anteriores se conservan como historial.

## Identidad fase 1 · claro y oscuro · 3 de diciembre de 2026

Norma vigente para Culto con Titular y Evento, variante Concierto / entrada.
El nombre de la microcabecera es «SAGRADA CENA · SEVILLA». Los modelos optan
por oscuro y claro respectivamente en `modelos.ts`; selector por pieza con
estado en memoria. Agendas, Convocatoria y plantillas libres quedan en su fase
anterior. `Composition.tema` es opcional: omitirlo conserva el render histórico.

El motor lee los 25 tokens de color, incluidos sus alias, de variables.css.
`identidad.ts` resuelve fondo, tinta, título, acento, banda, borde, separador,
sello y firma. Fondos opacos papel/profundo para texto; fotos sin subida ni velo.
No se añaden colores, fuentes, licencias, marcos perimetrales ni nuevas firmas.
Remate superior 8 px burdeos + línea oro en claro, 4 px oro en oscuro;
microcabecera Lato 700 de 22 px, tracking 0,18 em y filete oro; divisor de 120 px
con rombo 10 × 10 en Culto. En Evento, foto y banda dan la separación de módulos.
Especificaciones vigentes al inicio de las fichas de cada modelo; lo posterior
se conserva como historial. Geometría idéntica entre ambos temas.

Contrastes de texto WCAG por luminancia sRGB: 16 combinaciones opacas, todas
≥4,918:1. Oro ornamental nunca sobre claro como texto; el separador claro de la
banda usa burdeos. Templo/venta/crédito se atenúan con tokens, sin opacidad.
La ornamentación oro no comunica información esencial y no se evalúa como texto.
Evidencias fuera del repositorio en `%TEMP%/estudio-redes-audit/pruebas-reales/identidad/`:
contrastes.json, resultados.json, ocho PNG y contactos.html/png con originales,
antes y nuevas piezas. Verificación: build, typecheck y lint correctos;
regresión antes y después 38/38 idénticas. Referencia conservada, sin regenerar.
Servidor previo de 3103 reutilizado; un solo navegador headless, cerrado durante
build. Sin comprobación en Instagram, móvil físico ni lector de pantalla real.


## Convocatoria · modelo tipográfico

Modelo `convocatoria`, composición M08 y variante única «Convocatoria» burdeos,
para publicación e historia; recomendado 4:5. Especificación en
[convocatoria.md](docs/modelos/convocatoria.md). Fondo liso inicial, con galería
patrimonial y tres velos existentes opcionales. No hay variante de difuntos.

Escudo pequeño centrado, frase institucional en Cormorant cursiva, título Cinzel,
fecha y hora en oro claro, lugar en cursiva y texto breve Lato blanco. Composiciones
propias de 1080 × 1350 y 1080 × 1920 dentro de las zonas seguras vigentes.
Los elementos vacíos se omiten y se centra de nuevo el grupo. El título baja de
76/84 a un mínimo de 40 px, hasta dos líneas y sin partir palabras; el exceso
avisa y bloquea la descarga. Firma de la familia centrada «SAGRADA CENA | SEVILLA»,
Lato 700, 32 px y tracking 3,84 px. No se alteran las piezas anteriores.

El selector genera la fecha en castellano; todos los textos admiten restauración.
Nombres según el convenio común, por ejemplo
`convocatoria-publicacion-2026-12-04-4-5.png` y
`convocatoria-historia-2026-12-04-9-16.png`.

## Destinos y formatos vigentes · 2 de diciembre de 2026

Verificación de este cambio: referencia existente del estado 1816023 conservada,
38/38 PNG idénticos byte a byte; build, typecheck y lint con código 0.
Las notas de referencias anteriores del pulido son historial.

El registro de ejecución está en `src/components/social-studio/model.ts`: cada plantilla
hereda su perfil para todas las variantes, salvo la excepción explícita M02/2.
Los modelos declaran su perfil en `modelos.ts` reutilizando los mismos perfiles.
La recomendación no elimina composiciones existentes que sirven para ambos destinos.

| Plantilla y variantes | Destino | Recomendado | Criterio |
|---|---|---|---|
| M01/0–1 | Publicación e Historia | 4:5 | Convocatoria y culto con Titular: ambos usos constan en el catálogo. |
| M02/0–1 | Publicación e Historia | 4:5 | Portada y horario sueltos mantienen las dos composiciones; prima la lectura de horarios en publicación. |
| M02/2 | Publicación | 4:5 | Siete días y horario: densidad semanal, según el catálogo aprobado. |
| M02B/0 | Publicación e Historia | 4:5 | Comunicado editorial: conserva ambos lienzos; publicación facilita lectura y consulta. |
| M03/0–3 | Publicación e Historia | 4:5 | Carrusel patrimonial recomendado para publicación; se conserva la secuencia vertical ya implementada. |
| M04/0 | Publicación e Historia | 4:5 | Juventud y Caridad cubre actividad y campaña; el catálogo admite ambos para campañas. Evento con inscripción sigue recomendado para publicación. |
| M05/0–2 | Publicación e Historia | 4:5 | Domingo, oración y efeméride admiten ambos usos en el catálogo. |
| M06/0 | Historia | 9:16 | Portada de Reel vertical existente; «Historia» agrupa el destino vertical, sin convertirlo en vídeo. |
| M07/0 | Historia | 9:16 | Agenda diaria aprobada para historia. |
| M08/0 y modelo Convocatoria | Publicación e Historia | 4:5 | Acto tipográfico sin fotografía, con dos composiciones propias. |
| Modelo Agenda semanal (dos láminas) | Publicación | 4:5 | Las dos láminas comparten el destino del modelo, incluida la portada. |
| Modelo Agenda diaria y siete diarias | Historia | 9:16 | Una composición vertical para cada día. |

Medidas separadas en `medidasPublicacion` y `medidasHistoria`, sin cambios numéricos:
publicación 1080 × 1350, x=80–1000, y=72–1278; historia 1080 × 1920,
x=80–1000, y=250–1580. M06 conserva el inicio seguro en y=320 y su recorte
central 1080 × 1440 (y=240–1680). Las firmas y las composiciones permanecen intactas.
Precedencia: tokens CSS para color, norma social vigente para composición y medidas,
implementación verificada para detalle; auditorías y reglas antiguas son evidencia histórica.

La galería y las tarjetas de plantillas muestran etiquetas y comparten el filtro nativo
«Todas / Publicación / Historia», utilizable con teclado y ratón. Solo se guarda esa
preferencia en `sessionStorage` hasta cerrar la pestaña; no se guardan fotos ni borradores.
El filtro limita las tarjetas, sin cambiar el trabajo activo. El selector completo permite
volver a cualquier plantilla; cada variante muestra su etiqueta. Al quedar un formato
fuera del destino, pasa al recomendado y lo anuncia junto al selector de formato.

### Convenio de nombres PNG

- Plantilla libre: `m01-00-publicacion-4-5.png`; código y variante (índice desde 00),
  destino y formato. M03 añade la paginación si existe: `m03-01-publicacion-02-de-04-4-5.png`.
- Modelo semanal: `agenda-semanal-publicacion-2026-11-30-01-portada-4-5.png` y
  `agenda-semanal-publicacion-2026-11-30-02-semana-4-5.png`; fecha del lunes elegido.
- Diaria suelta y «Descargar las siete»: `agenda-diaria-historia-2026-12-01-9-16.png`;
  fecha del día elegido. La descarga individual y el lote usan la misma función.

Minúsculas, sin espacios ni tildes, campos separados por guiones y extensión `.png`.
No se deducen fechas de texto libre ni se usa la fecha del dispositivo como si fuera la
del acto: las plantillas libres no tienen fecha estructurada y la omiten. Los nombres
anteriores del lote omitían destino y formato; se actualizan por eso. El nombre propuesto
se muestra antes de descargar. No cambia ningún byte interno del PNG.

## Pulido del 2 de diciembre de 2026 · reglas vigentes del estudio

Este apartado sustituye las medidas históricas de agendas, M04, M05 sobre papel y
firmas centradas descritas más adelante. Las verificaciones anteriores son historial.

- **Diaria M07:** título centrado entre los bordes interiores de los signos, con
  reserva de 36 px a cada lado. Parte de 80 px y signos de 110 px; si no cabe,
  pasa a 72/96 px (caso «Agenda diaria»). Fecha Cinzel 600 de 62 px y títulos Cinzel
  600 de 50 px, ambos oro claro. Cuerpos Lato 400/700 de 44–32 px, títulos en proporción
  50/44. Se mantienen y=570–1210, separación mínima de 16 px y ajuste previo desde 88 px.
  El inicio se limita a y=648 para dejar la tinta antes de y=650; el aire sobrante se
  distribuye entre bloques. « · » del cuerpo pasa a salto limpio, conservando el peso.
  Escudo inferior de **200 px de alto, 150,44 px de ancho**, y=1240–1440; filete y=1490:
  aire de **50 px (33,24 % del ancho)**. Firma desde y=1510.
- **Semanal M02/2:** actos Lato 400 redonda, cultos Lato 700 redonda; se conserva
  también el destacado explícito `*`. La hora final se separa con `|` y se pinta en
  oro claro. Los campos conservan su transcripción. Cuerpo 32–24 px y proporción de
  cabeceras 1,25. Horario del pie: **Lato 400 redonda, 23 px, interlineado 25 px**,
  ancho 480 px (x=520–1000), hasta cinco líneas. Cabecera Cormorant 700 de 24 px
  en y=1124; horarios desde y=1152 hasta y=1252 en 4:5, tinta alineada dentro de x=1000.
- **Portada M02/0:** intervalo en Cormorant Garamond Italic de **46 px**, incluido
  en la medición del grupo centrado. También en la variante libre.
- **Exceso de agendas:** se dibuja a tamaño mínimo hasta el límite del contenido,
  protegiendo el pie. Un marco HTML superpuesto identifica las secciones o los días
  excedidos, además de los avisos enlazados al editor. No pertenece al Canvas ni al PNG.
  Descarga individual y lote siguen bloqueados cuando corresponda.
- **M04:** el estado anterior cortaba el rostro en 4:5; en 9:16 ya lo mostraba entero.
  En 4:5, banda superior de **440 px**, encuadre inicial propio al **35 %**, zoom 1,
  revisado con la fotografía de Encarnación de la matriz. Conserva el ajuste manual;
  no cambia el encuadre de otras piezas ni el de M04 en 9:16. Bandas de etiqueta/fecha
  y datos prácticos con **26 px sobre y bajo la tinta**, altura por métricas reales.
  Otras fotografías requieren revisar su encuadre; no hay reconocimiento facial.
- **M05/1 sobre papel:** comprobado el bloque pegado arriba en ambos formatos.
  Etiqueta, rombo, título, cita y referencia se miden y centran como un grupo entre
  el inicio seguro y el límite de contenido. Las otras variantes no cambian.

### Las dos firmas del estudio

| Piezas y variantes | Firma |
|---|---|
| M01/0–1, M02/1–2, M02B/0, M03/0–3, M04/0, M05/0–2 y lámina semanal | Escudo de 112 px, filete vertical y «Sagrada / Cena / Sevilla», Cormorant Garamond Italic 35 px/1,05, pie a la izquierda |
| M02/0 (libre y portada semanal), M06/0, M07/0 (suelta y siete diarias), M08/0 (Convocatoria) | «SAGRADA CENA \| SEVILLA», Lato 700, **32 px**, tracking **3,84 px (0,12 em)**, centrada |

Se conservan las posiciones de firma y filete. Sin usuario de Instagram ni crédito
del fondo. Colores, fuentes/licencias, zonas seguras, geometría y velos no cambian.
La referencia de 38 piezas de `aaf57ef` en
`%TEMP%/estudio-redes-audit/regresion/referencia` **no se regenera** para este encargo.
Evidencias fuera del repositorio: `%TEMP%/estudio-redes-audit/evidence/pulido/`.
Cambian 18 piezas citadas; las otras 20 deben conservar sus bytes.

Verificación final del pulido: Chrome 158, 38 descargas mediante «Descargar PNG»
idénticas a sus lienzos; 20/38 PNG idénticos a la referencia y 18 cambios previstos.
Los 38 hashes originales de la referencia siguen intactos. `build`, `typecheck`
y `lint`: código 0. `regresion`: código 1 por los 18 cambios intencionados.
Hojas individuales en `evidence/pulido/antes-despues-1080/` y
`evidence/pulido/antes-despues-390/`, dentro del directorio temporal de auditoría;
índice `evidence/pulido/indice.html`. Medidas y manifiesto SHA-256 junto al índice.
No se han comprobado Instagram, móvil físico ni lector de pantalla real.

Revalidación tras la interrupción del equipo: los doce puntos del encargo ya estaban
implementados y no han requerido cambios adicionales de píxeles. Se repiten los
checks, casos límite, 38 descargas y regresión con un único navegador headless cada
vez, cerrado al acabar; se comprueban de nuevo hojas, medidas y hashes originales.

**Proyecto independiente de comunicación.** Los valores y las observaciones sobre la web describen la auditoría histórica del repositorio original. Las fuentes del estudio se alojan aquí; este proyecto no consulta ni modifica la aplicación principal.

Especificación para web, panel, correo y comunicación de `@sagradacenadesevilla`.
Auditoría del repositorio: 2 de diciembre de 2026. Estructura de nueve secciones del formato
[awesome-design-md](https://github.com/VoltAgent/awesome-design-md).

**Cómo interpretar este documento.** «Implementado» describe el CSS existente; «norma» fija la dirección
solicitada para trabajo nuevo. Una diferencia documentada no autoriza a cambiar producción.
Los valores CSS proceden de [variables.css](src/styles/variables.css) y
[globals.css](references/auditoria/globals.css). La adaptación social parte de
[la guía editorial existente](docs/guia-marca-redes-canva.md) y de las capturas locales
`references/auditoria/03_fijada1_slide2.png` y `05_fijada2_slide2.png`, inspeccionadas para esta auditoría.
Las capturas muestran decisiones de composición, no permiten identificar con certeza una familia tipográfica
ni extraer colores originales. No se han muestreado sus píxeles para inventar tokens.
Instagram no ha sido accesible en la consulta web de esta revisión; no se certifica su estado en directo.

## 1. Visual Theme & Atmosphere

Editorial patrimonial, solemne, sobrio y legible. La arquitectura barroca de Los Terceros aporta contexto;
el espacio libre, los filetes y la tipografía ordenan la información. No convertir la comunicación en una
interfaz comercial ni en una sucesión de cajas. El signo vertical `|` conecta horarios, firma e identidad.

La web combina papel crema, superficies blancas y bandas burdeos. Las publicaciones fijadas documentadas
añaden una fotografía barroca velada, texto blanco sin cajas pesadas y la firma `Escudo | Sagrada / Cena / Sevilla`.
Unificar ambos lenguajes con la paleta real, Cinzel y Lato; Cormorant Garamond es una **extensión editorial
solicitada**, todavía ausente del código de producción.

El nombre institucional se toma de [site.ts](references/auditoria/site.ts.txt), sin abreviaturas inventadas. Los retratos y sus
nombres corresponden a [titulares.ts](references/auditoria/titulares.ts.txt): Señor de la Sagrada Cena, Santísimo Cristo de la
Humildad y Paciencia, Nuestra Señora del Subterráneo y Nuestra Señora de la Encarnación. Mantener sus advocaciones.
Los datos de agenda deben venir del panel o de una fuente aprobada; una maqueta nunca equivale a una convocatoria.

## 2. Color Palette & Roles

Los HEX se muestran en mayúsculas; el CSS usa minúsculas equivalentes. Los alias no son colores nuevos.

| Rol | Token real | HEX | Aplicación |
|---|---|---|---|
| Papel / Crema | `--color-paper` | `#FAF8F5` | Fondo editorial principal |
| Blanco | `--color-white` | `#FFFFFF` | Cabecera y superficies luminosas; texto social sobre burdeos |
| Arena | `--color-wash` | `#F3EEE6` | Alternancia de bandas claras |
| Burdeos banda | `--color-burgundy-band` | `#800020` | Pie, Vida de hermandad, bandas sociales |
| Burdeos profundo | `--color-burgundy-deep` | `#5A0A1F` | Fondos oscuros y profundidad fotográfica |
| Burdeos nocturno | `--color-burgundy-darker` | `#4A0819` | Base oscura del carrusel |
| Penumbra | `--color-chapel` | `#1C1311` | Fondo de capilla y hornacinas |
| Burdeos vino | `--color-burgundy` | `#8B0000` | Acción, enlaces y títulos sobre claro |
| Oro corporativo | `--color-gold` | `#C5A059` | Filetes, rombo y ornamento; no texto sobre claro |
| Oro claro | `--color-gold-light` | `#DCC28C` | Texto acentuado y foco sobre burdeos |
| Oro texto | `--color-gold-text` | `#85652A` | Acento legible sobre papel; verificar cada superficie |
| Tinta | `--color-ink` | `#2B2B2B` | Texto principal sobre claro |
| Piedra | `--color-muted` | `#665E57` | Metadatos, descripciones y créditos |
| Divisor claro | `--color-line` | `#E2DACD` | Bordes y separación de contenido |
| Divisor reforzado | `--color-line-strong` | `#CFC3B0` | Controles y jerarquía de bordes |
| Divisor oscuro | `--color-line-on-dark` | `#7D3045` | Filetes sobre burdeos |
| Oscuro auxiliar | `--color-dark-2` | `#6A1329` | Superficie oscura auxiliar existente |
| Texto sobre oscuro | `--color-on-dark` | `#FBF6EE` | Lectura principal sobre burdeos |
| Texto secundario oscuro | `--color-on-dark-muted` | `#E0CFC4` | Notas sobre oscuro |
| Selección existente | `::selection` en `globals.css` | `#EADCC0` | Selección de texto; valor literal, no token corporativo |

| Alias semántico real | Resuelve a |
|---|---|
| `--color-accent`, `--color-accent-on-dark` | `--color-gold` |
| `--color-accent-strong`, `--color-focus` | `--color-burgundy` |
| `--color-dark` | `--color-burgundy-deep` |
| `--color-focus-on-dark` | `--color-gold-light` |

Contraste calculado por luminancia relativa sRGB, colores opacos (no garantiza una fotografía con velo):

| Texto / fondo | Relación | Decisión |
|---|---|---|
| `#C5A059` / `#FAF8F5` | 2,32:1 | No utilizar para texto |
| `#85652A` / `#FAF8F5` | 5,09:1 | Apto para cuerpo normal a 4,5:1 |
| `#85652A` / `#E2DACD` | 3,89:1 | No apto para texto normal; comentario del CSS corregido el 10/12 |
| `#DCC28C` / `#800020` | 6,26:1 | Acento legible sobre banda |
| `#FFFFFF` / `#800020` | 10,83:1 | Texto social preferente |
| `#8B0000` / `#FAF8F5` | 9,44:1 | Acción y títulos sobre papel |
| `#665E57` / `#FAF8F5` | 6,00:1 | Metadatos sobre papel |

Norma: comprobar 4,5:1 para texto normal, 3:1 para texto grande y controles esenciales. Las opacidades cambian
el resultado: medir el color compuesto. Los catálogos incluyen un comprobador para estas superficies planas.

## 3. Typography Rules

| Familia y procedencia | Regla |
|---|---|
| Cinzel · `--font-display` | Titulares con la caja original del contenido y tracking −0,005 em en el motor común y M09–M16; peso 400 en M09–M16. Producción carga la variable 400–900 mediante `next/font/local`. La auditoría web registra titulares 400 con `text-transform: none`. |
| Lato · `--font-text` | Cuerpo 400, etiquetas y botones 700. Producción carga únicamente 400/700 normales: las cursivas actuales pueden sintetizarse. |
| Cormorant Garamond | Extensión para subtítulos en minúsculas y firma institucional; 400 cursiva y 700 para días/apartados. No existe un token CSS de esta familia en producción. No sustituir Cinzel silenciosamente. |

Los catálogos cargan copias locales de Google Fonts con Cinzel, Lato —incluidas cursivas 300/400/700— y Cormorant Garamond.
Esto demuestra la extensión autorizada; no cambia las fuentes locales de la web. En correos, prever la caída a
Georgia/Arial cuando el cliente no admita fuentes web. No convertir las imágenes de texto en sustituto de texto accesible.

Escala real (`1rem = 16px` con la configuración del navegador por defecto):

| Token / componente | Tamaño CSS exacto | Peso | Interlineado | Tracking |
|---|---|---|---|---|
| `--fs-display` | `clamp(2.6rem, 1.5rem + 4.2vw, 4.75rem)` | Según componente | Sin regla global asociada | Según componente |
| `--fs-section` | `clamp(2.2rem, 1rem + 2.4vw, 3.8rem)` | 400 en portada | 0.95 en Vida de hermandad | -0.01em allí |
| `--fs-h1` | `clamp(2.3rem, 1.6rem + 2.6vw, 3.6rem)` | 400 | 1.12 | -0.005em |
| `--fs-h2` | `clamp(2rem, 1.5rem + 1.7vw, 2.9rem)` | 400 | 1.2 | -0.005em |
| `--fs-h3` | `clamp(1.4rem, 1.25rem + 0.55vw, 1.75rem)` | 400 | 1.2 | -0.005em |
| `--fs-h4` | `1.25rem` | 400 | 1.2 | -0.005em |
| `--fs-lead` | `clamp(1.15rem, 1.05rem + 0.35vw, 1.35rem)` | Según componente | Según componente | Según componente |
| `--fs-body` | `1.0625rem` (17px) | 400 | `--lh-body: 1.7` | normal |
| `--fs-small` | `0.9rem` | Según componente | Según componente | Según componente |
| `--fs-eyebrow` | `0.75rem` (12px) | 700 | Según componente | `--tracking-eyebrow: 0.18em` |
| Navegación | `0.75rem`, móvil `0.8rem` | 700 | Altura de barra | `--tracking-nav: 0.12em` |
| Hero `.titleName` | `min(18.5cqi, 19vh, 10rem)` | 500 heredado | 0.95 | 0.02em |
| Hero móvil `.titleName` | `clamp(3.1rem, 14.5vw, 5.75rem)` | 500 | 0.95 | 0.02em |
| Titular `.name` | `clamp(2.4rem, 1.4rem + 4vw, 5rem)` | 400 | 1.02 | -0.005em heredado |
| Titular `.para` | `1.06rem` | 400 | 1.8 | normal |
| Cita `.quote p` | `clamp(1.15rem, 1rem + 0.7vw, 1.55rem)` | 400 cursiva | 1.6 | normal |

Para redes, conservar jerarquía titular → fecha → datos → firma; las medidas de la guía social son reglas de
composición, no tokens extraídos de la web. La firma de tres líneas usa Cormorant Garamond Italic, interlineado
1.05 según la guía editorial. Las fechas ligeras son una adaptación social, no una fuente 300 instalada en la web.

## 4. Component Stylings

### Componentes y estados implementados

No existe una clase global de botón. Reutilizar la variante adecuada sin mezclar valores de componentes distintos.
El foco global de `globals.css` es `2px solid var(--focus-ring, var(--color-focus))`, desplazado 3px.
Sobre oscuro, fijar `--focus-ring: var(--color-focus-on-dark)`.

| Componente / fuente | Reposo | `hover` | `focus-visible` | Activo / desactivado |
|---|---|---|---|---|
| `.primary` · `forms/RequestForm.module.css` | Burdeos vino, texto blanco; borde 1px; `padding: 1rem 1.8rem`; Lato 700, 0.75rem/1, 0.18em | Fondo profundo | Burdeos 2px, offset 2px | `:disabled`: opacidad 0.6, cursor `progress` |
| `.calendar` · `ui/AgendaList.module.css` | Transparente, texto/borde vino; mínimo `2.75rem`; `0.85rem 1.4rem`; 700 0.75rem/1.2 | Banda y borde `#800020`, texto blanco | Burdeos 2px, offset 3px | Sin `:active` ni `:disabled` específico |
| `.dark.calendar` · misma fuente | Texto `on-dark`, borde oro claro | Fondo/borde `on-dark`, texto vino | Hereda la regla burdeos del calendario: revisar contraste sobre oscuro | Sin estado específico |
| `.link` · `ui/TextLink.module.css` | Tinta, filete oro 1px; 700 0.78rem/1.5; tracking 0.12em | Texto y filete vino | Global | Sin estado presionado propio; zona táctil comentada de 24px |
| `.dark` · TextLink | Texto `on-dark`, filete oro | Texto y filete oro | Global contextual | Sin estado específico |
| `.portal` · `layout/Footer.module.css` | Contorno oro 1px; texto `on-dark`; `0.75rem 1.4rem` | Fondo/borde oro claro; texto banda | Global oro claro | `button.portal:disabled`: 0.6, `progress` |
| Noticias · `news/NewsHighlight.module.css` | Tarjeta sin caja; imagen `contain`; composición editorial | Imagen principal `scale(1.02)`, título vino | El enlace extendido oculta su propio outline; `:has()` lo traslada a toda la tarjeta, 2px vino y offset 6px | Sin estado presionado específico |
| Vida de hermandad · `home/BrotherhoodLife.module.css` | Fila con divisor; título y flecha | Título/flecha `translateX(0.5rem)`, título oro claro; fondo negro translúcido existente | Mismo desplazamiento y filete 2px contextual, offset 4px | No confundir hover con selección |
| Retratos · `interior/TitularFeature.module.css` | Hornacina 4:5 | Imagen `scale(1.04)` en 900ms ease | Foco global | Sin estado específico |
| Navegación · `layout/MainNavigation.module.css` | Vino sobre blanco; 700, tracking 0.12em | Profundo | Global | `data-active=true`: filete vino 2px; `aria-current=page`: vino y 700; `aria-expanded=true`: profundo y giro del chevrón |

**No se ha encontrado ninguna regla `:active` en las hojas CSS auditadas de `src`.** Los estados activos existentes
se expresan mediante atributos. No inventar una pulsación animada y atribuirla al código. Si hace falta un estado
presionado nuevo, definirlo explícitamente como una ampliación y validarlo. Los controles desactivados son nativos;
no simularlos solo bajando la opacidad. Las variantes de newsletter y aviso push usan opacidad 0.7 con `progress`;
las flechas de cronología usan 0.35 y cursor `default`.

### Geometría y signos

- **Norma nueva:** esquinas rectas (`border-radius: 0`) en superficies, botones, tarjetas y composiciones sociales.
- **Hornacina exclusiva para retratos de los Sagrados Titulares:** `aspect-ratio: 4 / 5`;
  `border-radius: 999px 999px 0 0 / 42% 42% 0 0`; `outline: 1px solid var(--color-gold)`;
  `outline-offset: 5px`; fondo penumbra; imagen `object-fit: cover`. No aplicarla al escudo, carteles o retratos de personas.
- **Cita:** rombo sólido `.quote blockquote::before`, `0.7rem × 0.7rem`, oro y `rotate(45deg)`;
  ancho máximo de cita `50rem`, texto cursiva, referencia Lato 700/0.75rem/0.18em en burdeos.
  El ornamento genérico de `ui/Ornament.module.css` usa un rombo hueco diferente: `0.4rem` y borde 1px.
- **Separador `|`:** carácter en horarios y firma; filete de 1–2px en el lockup. Debe acompañar la lectura,
  nunca sustituir una etiqueta accesible; marcar el ornamento como decorativo cuando proceda.
- **Pie:** banda `#800020`, texto `on-dark`, enlaces hacia oro claro, firma institucional y créditos.
  El lockup social de Cormorant es una extensión editorial; el pie actual de la web no lo implementa.
  La firma social no incluye el usuario de Instagram en el PNG. Se mantienen escudo, filete vertical,
  nombre institucional y filete horizontal en su posición. La paginación del carrusel va abajo a la derecha,
  bajo el filete horizontal, con el borde de tinta en x=1000 y centrada verticalmente con el escudo del pie.
  Usa Lato de 26 px y el color del titular, sin reservar altura adicional en la zona de contenido.
  El fondo patrimonial no lleva crédito impreso en la pieza; su procedencia se conserva en
  `docs/creditos.md`. El crédito «Foto: …» de la fotografía principal se mantiene.

## 5. Layout Principles

| Token real | Valor |
|---|---|
| `--space-1 … --space-9` | `0.25rem`, `0.5rem`, `0.75rem`, `1rem`, `1.5rem`, `2rem`, `3rem`, `4.5rem`, `7rem` |
| `--section-space` | `clamp(4rem, 2.5rem + 6vw, 7.5rem)` |
| `--container` / `--container-narrow` | `1240px` / `760px` |
| `--gutter` | `clamp(1rem, 0.5rem + 2.5vw, 2.5rem)` |
| `--article-text` / `--article-wide` | `42rem` / `60rem` |
| `--page-header-height` | `clamp(15rem, 10rem + 25vw, 25rem)` |
| `--titular-header-height` | `clamp(20rem, 14rem + 25vw, 36rem)` |
| `--brand-h` | `clamp(6.5rem, 5.5rem + 2.8vw, 9rem)` |
| `--header-nav-height` | `3.5rem`; `3.25rem` hasta 959.98px |
| `--header-total` | `calc(var(--brand-h) + var(--header-nav-height) + 2px)` |

Alternar papel, arena y burdeos según la narrativa, no en cada párrafo. La retícula general está centrada y
con margen fluido. Vida de hermandad y Footer usan un ancho local de `1720px + 2 × gutter`, distinto del
contenedor general; no homogeneizarlo sin una decisión explícita. Medida de lectura de titulares: `68ch`.

Hero: columnas `minmax(24rem, 45fr) minmax(0, 55fr)`; altura `100svh - header-total`, mínimo 28rem.
NewsHighlight: principal/secundario `1.75fr / 1fr`; dentro de la noticia principal, `0.8fr / 1.2fr`.
AgendaList: fecha de `4.5rem` y cuerpo flexible; no tiene un breakpoint propio.

Formatos sociales de la guía editorial existente, **no media queries ni especificaciones verificadas de Instagram**:

| Lienzo | Margen lateral | Zona de contenido segura | Aplicación |
|---|---|---|---|
| 4:5 · `1080 × 1350px` | 80px | `x: 80–1000`, `y: 72–1278` | Post, comunicado y carrusel |
| 9:16 · `1080 × 1920px` | 80px | `x: 80–1000`, `y: 250–1580` | Story y composición vertical |

La interfaz de la plataforma cambia: comprobar el recorte real antes de publicar. Mantener escudo, titulares,
fechas y créditos dentro de la zona segura; la fotografía puede ir a sangre. Las guías del catálogo son una ayuda
de composición, no se exportan como parte de la pieza. No colocar fechas de ejemplo como si fueran actos reales.

## 6. Depth & Elevation

Jerarquía por tipografía, espacio y filetes de 1–2px. Norma: superficies planas y `border-radius: 0`.
No aplicar sombras de tarjeta a todas las bandas. El código contiene excepciones localizadas que deben conocerse:

- Menú: `0 18px 30px -24px rgb(90 10 31 / 0.3)`.
- Imagen de NewsHighlight: `drop-shadow(0 14px 22px rgb(60 30 20 / 0.2))`.
- Velo legible de TitularFeature: `radial-gradient(ellipse 40% 36% at 50% 54%, rgb(128 0 32 / 0.6) 70%, rgb(128 0 32 / 0) 100%)`;
  hasta 640px pasa a `ellipse 70% 42%`. No es un degradado vertical implementado.

Para la extensión social autorizada, combinar fotografía de Los Terceros, duotono banda/profundo, viñeteado y
velo vertical en `#5A0A1F`. No fijar una opacidad universal: ajustar con la imagen concreta y comprobar contraste
en el punto más claro detrás de cada texto. Mantener detalle en retablos y tejidos; no reconstruir la fotografía.
Los efectos del catálogo son muestras editoriales de esa extensión y están identificados como tales.

Movimiento real: `--transition: 180ms ease`; Hero opacidad 1.1s ease; noticias 600ms
`cubic-bezier(0.22, 1, 0.36, 1)`; Vida de hermandad 320ms `cubic-bezier(0.2, 0.7, 0.2, 1)`;
retratos 900ms ease. Respetar `prefers-reduced-motion`; no incorporar movimiento imprescindible para leer.

## 7. Do's and Don'ts

- **Sí:** usar tokens semánticos del repositorio, advocación exacta, castellano y tono editorial sobrio.
- **Sí:** conservar la autoría de cada fotografía y comprobar autorización antes de publicar; no inventar créditos.
- **Sí:** preservar el escudo sin deformarlo ni recolorearlo arbitrariamente. La guía editorial propone un espacio
  libre del 25% de su ancho alrededor; es una regla gráfica social, no un token web.
- **Nunca:** texto `#C5A059` sobre claro. Usar vino, tinta o `#85652A` después de comprobar el contraste.
- **Nunca:** negro puro `#000000` como color de interfaz en trabajo nuevo; usar tinta o penumbra según el rol.
- **Nunca:** `border-radius` distinto de cero fuera de la hornacina de Titulares en las piezas nuevas.
- **Nunca:** encerrar textos sociales en pastillas, cajas pesadas o contornos decorativos repetidos.
- **Nunca:** borrar el foco de teclado sin trasladarlo de forma visible al componente completo.
- **Nunca:** convertir un desacuerdo entre esta norma y el código en un cambio de producción no solicitado.

**Inconsistencias detectadas, sin corregir en esta entrega:**

| Evidencia | Diferencia respecto de la norma / documentación |
|---|---|
| `src/data/site.ts`, `site.social` | Instagram enlaza a `https://www.instagram.com/lacenadesevilla/`; el usuario oficial indicado para el sistema es `@sagradacenadesevilla`. No modificar automáticamente ni deducir que otras redes cambian de usuario. |
| `src/app/(frontend)/layout.tsx` | No carga Cormorant Garamond, Lato Light ni archivos cursivos. |
| `Hero.module.css`, `.slideFramed` | Fondo literal `#000`; las máscaras también usan negro como canal alfa, que no equivale a un fondo visible. |
| `NewsArchive.module.css`, `ShareLinks.module.css`, `Rules.module.css` | Pastillas con `border-radius: 999px`. Chronology, Tour y Blocks añaden círculos; VelarioStage incluye formas figurativas redondeadas. Son estilos existentes, no excepciones nuevas aprobadas. |
| `ui/Plate.module.css` | Arco `999px 999px 0 0`, sin la elipse 42% de la hornacina auditada. |
| `variables.css`, comentario de `--color-gold-text` | La afirmación «AA 4,6:1 sobre beige» no coincide con 3,89:1 sobre `--color-line`. |
| `AgendaList.module.css`, `.calendar:focus-visible` | Outline burdeos también en variante oscura; no utiliza el anillo contextual claro. |
| `TextLink.module.css` | Zona táctil comentada de 24px; no todos los enlaces alcanzan el objetivo nuevo de 44px. |
| `variables.css`, comentario de breakpoints | Cita 1200px; no aparece una media query de 1200px en las hojas auditadas. Hay umbrales locales adicionales. |

## 8. Responsive Behavior

Inventario de todas las anchuras encontradas en `@media` de `src` (no solo el comentario de tokens).
Las condiciones son inclusivas. No redondear `959.98px` a 960px; el intervalo 900–901 corresponde al código actual.

| Condición exacta | Fuente / comportamiento |
|---|---|
| `max-width: 400px` | PhotoGallery: controles de galería compactos |
| `max-width: 420px` | BrotherhoodHistory: ajuste de historia de portada |
| `max-width: 480px` | SacredImages y Tour: ajustes locales de imágenes y visita |
| `max-width: 520px` | InteriorPage: cabeceras interiores |
| `max-width: 560px` | Home, Galleries, Blocks, Chronology, TitularFeature; en TitularFeature, fichas de datos y cultos a una columna |
| `max-width: 600px` | Hero, Footer, VelarioStage, PhotoGallery, Blocks, ArticleBody y Plate; Hero cambia `--intro-h` de 27rem a 18rem; Footer pasa datos a una columna |
| `max-width: 640px` | RequestForm: botón al 100%; NewsHighlight: principal y lista a una columna; TitularFeature: galería a una columna y velo más amplio; Blocks |
| `max-width: 700px` | TitularFeature: persona a una columna |
| `min-width: 700px` | PushPrompt: adaptación del aviso de instalación/notificaciones |
| `max-width: 760px` | BrotherhoodLife: una columna; Blocks |
| `max-width: 800px` | Home: ajuste local de portada |
| `max-width: 900px` | Hero: foto arriba y nombre debajo; TitularFeature: historia, secciones y cultos apilados, retratos sin sticky; también galerías, historia, velario, agenda de portada, reglas y visita |
| `min-width: 901px` | Hero: tratamientos de fotografía de escritorio; InteriorPage |
| `max-width: 959.98px` | Navegación móvil; barra 3.25rem; lista plegable y scroll con altura máxima `100dvh - 3.5rem` |
| `min-width: 960px` | Navegación de escritorio; lista horizontal y paneles desplegables absolutos |
| `max-width: 960px` | InteriorPage: umbral local distinto del de navegación |
| `max-width: 1000px` | Footer: main y newsletter a una columna; NewsHighlight: columna principal y lista secundaria de tres columnas; SacredImages y Blocks |
| `max-width: 1024px` | Home: ajuste local de portada |
| `max-width: 1280px` | BrotherhoodLife: tres columnas a dos, introducción a todo el ancho; Footer: datos a dos columnas |

Otras consultas reales: `prefers-reduced-motion: reduce`, `prefers-reduced-motion: no-preference`,
`hover: none` en Blocks y `pointer: coarse` en componentes del panel de solicitudes.

El menú usa `aria-expanded`, `aria-controls`, `aria-current` y atributos de estado; Escape cierra y devuelve el
foco al botón correspondiente (`MainNavigation.tsx`). En móvil los submenús son desplegables de la lista vertical.
No implementar navegación que solo pueda abrirse al pasar el ratón.

Norma para controles nuevos: objetivo táctil mínimo 44×44px; evidencia real de 44px en calendario y barras
de navegación de 52/56px. Los enlaces en texto se evalúan por contexto y separación; no afirmar que toda la web
ya cumple ese tamaño. Mantener títulos fluidos, `overflow-wrap`, `hyphens` y lectura sin desplazamiento horizontal.

## 9. Agent Prompt Guide

Referencia inmediata: papel `#FAF8F5`, blanco `#FFFFFF`, arena `#F3EEE6`; vino `#8B0000`, banda `#800020`,
profundo `#5A0A1F`, nocturno `#4A0819`, penumbra `#1C1311`; oro ornamental `#C5A059`, oro texto `#85652A`,
oro claro `#DCC28C`; tinta `#2B2B2B`, piedra `#665E57`. Cinzel / Lato; Cormorant solo en la extensión editorial.
Espaciado `4, 8, 12, 16, 24, 32, 48, 72, 112px`; filetes 1–2px; esquinas rectas; hornacina solo para Titulares.

**Nueva página o sección web**

> Lee DESIGN.md y los módulos del componente vecino. Crea [sección] para la Hermandad usando los tokens
> existentes, Cinzel/Lato, jerarquía editorial y contenedor fluido. Reutiliza sus estados de teclado y hover;
> documenta cualquier estado nuevo. Adapta la retícula a los breakpoints del componente, respeta movimiento
> reducido y acredita las imágenes autorizadas. No añadas Cormorant a producción ni cambies enlaces sociales
> sin autorización explícita. Comprueba tipos, lint y la interfaz.

**Pieza de comunicación HTML/SVG para redes**

> Lee DESIGN.md. Prepara [pieza] en 1080×1350 o 1080×1920, con contenido aprobado y créditos. Usa el fondo
> barroco autorizado de Los Terceros velado en burdeos, tipografía blanca sin cajas pesadas, Cinzel para el
> titular, Lato para datos y Cormorant para subtítulo/firma. Aplica la zona segura de la sección 5 y el lockup
> Escudo | Sagrada / Cena / Sevilla. Usa exclusivamente la paleta, mantén esquinas rectas y diferencia las guías
> de composición de la pieza final. No publiques ni inventes actos, horarios, fotografías o autores.

**Revisión de coherencia visual**

> Compara [archivo o interfaz] con DESIGN.md y el CSS fuente. Revisa contraste compuesto, foco y estados,
> geometría, fuentes realmente cargadas, jerarquía, retícula, breakpoints, tono y créditos. Para redes añade
> zonas seguras. Devuelve cada diferencia con archivo/selector, evidencia, impacto y corrección concreta;
> distingue comportamiento actual de norma propuesta. No modifiques producción si solo se solicita revisión.

Usar la skill local [sagrada-cena-design](.agents/skills/sagrada-cena-design/SKILL.md).
Catálogos: [claro](design-system/preview.html) y [oscuro](design-system/preview-dark.html).


### Agenda semanal · composición definitiva (fase 2 implementada)

M02, variante 2, usa una columna de bloques de día; M02, variante 1, mantiene las filas
«día | horario» y rechaza grupos consecutivos y el prefijo de destacado. M03 no cambia.
En la cabecera de la agenda, escudo y emblema parroquial obligatorio conservan su proporción
natural y tienen 78 px de alto. El titular Cinzel está centrado entre ambos signos.
El emblema procede de `public/images/institucional/emblema-parroquia-san-roman.webp`.

Las filas consecutivas con el mismo día se agrupan bajo una sola cabecera. Cada fila conserva
el formato «día | línea»; un asterisco inicial en la descripción activa Lato 700 cursiva,
sin dibujar el asterisco. Las demás líneas usan Lato 400 cursiva y las cabeceras Cormorant
Garamond 700. Las siete cabeceras del modelo se generan desde el lunes y son editables; cada día tiene
un cuadro multilínea con etiqueta accesible y ayuda asociada. Un día vacío se omite del PNG.

El cuerpo parte de 32 px y baja de uno en uno, uniformemente para todos los días y actos,
hasta 24 px; las cabeceras mantienen una proporción de 1,25 (40–30 px). Interlineados:
1,12 en actos, 1,08 en cabeceras; separación de bloques 6 px. Las líneas usan 900 px dentro
del ancho seguro de 920 px, con sangría de 20 px, también en las continuaciones. Los saltos
se equilibran entre renglones y evitan una palabra final aislada cuando hay alternativa.
Si la semana no cabe al mínimo, el cuerpo no se dibuja parcialmente: un aviso identifica
el día de mayor extensión y los renglones excedentes, recomienda acortar o dividir y bloquea
la descarga. Se miden y dibujan las mismas líneas y fuentes.

La firma y el filete conservan exactamente sus coordenadas. El horario opcional ocupa
el espacio derecho bajo el filete, alineado en x=1000: cabecera editorial 700 de 24 px,
horario Lato 400 cursiva de 18 px, hasta cinco renglones (interlineado 19 px). Si se excede
la zona de 460 × 124 px, se avisa y se bloquea la descarga; vacío no se dibuja.
El modelo registra horarios Invierno y Verano con una línea por renglón. El selector rellena
el horario, que sigue siendo editable. Empieza con Invierno y no cambia solo con la fecha:
el horario cambia en Semana Santa y en junio, y se ajusta a mano o con el selector. Cambiar de semana
conserva los actos y el horario, recalcula las cabeceras sin edición manual
y desmarca la revisión. Las cabeceras editadas se conservan con un aviso para revisarlas.
Cambiar de lámina conserva el horario editado. No se añade persistencia ni subida de imágenes.

El modelo continúa en 1080 × 1350; la variante libre admite también 1080 × 1920 respetando
x=80–1000, y=250–1580 en Stories. El horario no ocupa la zona de créditos.

## Fondos y velos del estudio

Catálogo central: `src/components/social-studio/fondos.ts`. Capilla Sacramental de Los
Terceros (predeterminado), Nuestra Señora del Subterráneo en luto, Cristo de la Humildad y
Paciencia de espaldas, paso de la Sagrada Cena entre nazarenos y Señor de la Sagrada Cena
a contraluz. Procedencia en `docs/creditos.md`, sin créditos de fondo impresos.
Encuadre cover centrado, sin deformar. Selección compartida entre láminas y conservada al
cambiar de plantilla. Se admite un fondo propio local y restaurar el predeterminado.

La galería solicita sus cinco miniaturas de `public/images/fondos/miniaturas/` solo al
abrirse (240 × 300 WebP). Cada original se carga solo al elegirlo; la selección inicial
es la Capilla Sacramental. Para añadir un fondo, copiar original y miniatura con el mismo
identificador y registrar una entrada. No hay transformaciones ni subidas de fotos del usuario.

En esta herramienta, los niveles cerrados sustituyen el ajuste libre del velo. Sus parámetros
se centralizan en `src/components/social-studio/velos.ts`; Medio mantiene exactamente el
renderizado anterior. Estas reglas concretan la extensión social de la sección 6.

| Nivel | Alfa de imagen patrimonial en gris | Alfa de velo patrimonial | Alfa de foto a sangre en parada 30% (byte sRGB) |
|---|---|---|---|
| Sutil | 0,12 | 0,88 | 0,96 (245/255) |
| Medio, predeterminado | 0,24 | 0,78 | 0,88 (224/255) |
| Marcado | 0,40 | 0,65 | 0,80 (204/255) |

El fondo patrimonial se dibuja sobre banda `--color-burgundy-band`; después recibe el
degradado banda → profundo con el alfa indicado. La foto a sangre conserva su degradado
profundo: alfa 34/255 arriba, valor de tabla al 30%, opaco desde el 62% hasta abajo.
Todos sus textos empiezan a partir del 42% de altura. El límite de tabla usa conservadoramente
la parada del 30%, aunque el velo real bajo esos textos es más opaco. La claridad en la zona
superior sin texto no queda sujeta a ese límite.

Método de la auditoría de 2 de diciembre de 2026: composición de canales sRGB sobre blanco
puro de la fotografía, conversión a luminancia relativa WCAG y relación
`(Ltexto + 0,05) / (Lfondo + 0,05)`. Blanco y oro claro se resuelven desde los tokens
`--color-white` y `--color-gold-light`. Se incluye la cuantización de la parada de foto a
un byte. Para patrimonio se componen las dos capas sobre la banda; el extremo superior
del degradado da el peor contraste (también se comprueba el inferior).

| Nivel | Patrimonio: blanco / oro claro | Foto a sangre: blanco / oro claro |
|---|---|---|
| Sutil | 10,57:1 / 6,11:1 | 12,88:1 / 7,45:1 |
| Medio | 9,90:1 / 5,72:1 | 10,37:1 / 5,99:1 |
| Marcado | 8,27:1 / 4,78:1 | 8,17:1 / 4,72:1 |

Todos los límites superan 4,5:1 para ambos colores de texto. Marcado es el máximo permitido;
no se expone un deslizador que pueda reducir este contraste. Sutil muestra menos la imagen,
con más presencia de burdeos. Las fotografías con encuadre parcial y la hornacina conservan
su tratamiento; el control se oculta en variantes sin patrimonio ni foto a sangre.

## Agenda diaria · historia del estudio

Modelo de una historia 1080 × 1920, composición M07. Especificación y decisiones en
[agenda-diaria.md](docs/modelos/agenda-diaria.md). La referencia publicada aporta la
estructura; cabecera, fecha, bloques, escudo grande y firma quedan dentro de
x=80–1000, y=250–1580, aunque la referencia sitúe sus extremos fuera de esta zona.

Cabecera Cinzel blanca de 80 px entre escudo y emblema parroquial proporcionales de 110 px,
por continuidad institucional con la agenda semanal. Fecha en capitales Cinzel y
oro claro de 62 px; bloques centrados con títulos Cinzel de 50 px en oro claro y cuerpos Lato blancos de 44 px.
Sin cuerpo no se dibuja el bloque. Escudo de 240 px desde y=1240, filete en y=1490
y firma «SAGRADA CENA | SEVILLA» desde y=1510. Fondo y velos del catálogo existente.

Los bloques se centran verticalmente en y=570–1210. Primero se reduce la separación
uniforme entre bloques de 88 a 16 px; después, el cuerpo de 44 a 32 px de uno en uno,
manteniendo los títulos en proporción 50/44. No se recorta una agenda que exceda el mínimo:
se omite el cuerpo, se avisa y se bloquea la exportación. La miniatura usa el mismo
motor a resolución completa. La composición nueva no altera las anteriores.

El día y la temporada generan la fecha y apertura; los cultos proceden únicamente
de la semana coincidente disponible en la sesión. La atención es precargada y
revisable. Todos los textos admiten edición y restauración con los datos actuales.
Las aperturas extraordinarias de la semana requieren revisión manual del horario.


## Serie diaria derivada de la semanal

La acción «Sacar agendas diarias» reutiliza M07 sin cambios de dibujo, fuentes,
colores, firma, ajuste ni zonas seguras. Siete historias de 1080 × 1920, con selector
de lunes a domingo y textos independientes. Fondo y velo se comparten con la semanal.
Se reutilizan los botones, avisos y controles existentes, sin colores o estilos nuevos.

Un aviso identifica la desactualización respecto a los textos, fecha o temporada de
origen; regenerar requiere confirmación por la pérdida de ediciones diarias. Los
problemas de ajuste señalan el día y bloquean la descarga conjunta. La apertura y la
atención siguen las reglas revisables de la diaria suelta. Especificación y pruebas en
[agenda-semanal.md](docs/modelos/agenda-semanal.md) y
[verificación de la serie](evidence/diarias-semana/resultados.json).

## Secciones tipificadas de agenda · actualización vigente

La diaria y cada día semanal admiten una lista ordenada de tipo, título editable y
texto multilínea. Tipos y regla de culto centralizados en `secciones.ts`; editor común
con controles nativos, nombres de sección y día, foco tras añadir/mover/quitar/restaurar,
y los mismos tokens y fuentes. Las secciones nuevas o editadas de la diaria forman
bloques de título Cinzel oro claro y cuerpo Lato blanco; sin cuerpo se omiten, como antes.
Las transcripciones históricas intactas conservan los grupos anteriores para preservar
las imágenes aprobadas. La semanal conserva sus líneas históricas y `*`; las nuevas
usan «título · texto», con cultos en negrita.

Diaria: y=570–1210, margen fijo de 30 px sobre el escudo de y=1240, separación 88–16 px
antes de reducir cuerpo 44–32 px. Semanal 4:5: límite y=1090, 36 px sobre escudo y=1126;
las secciones nuevas reducen primero separación 6–0 px, después cuerpo 32–24 px.
Las piezas históricas mantienen el ajuste previo. El exceso al mínimo se comunica
con el día y bloquea la exportación; nunca se desplaza firma, escudo o filete ni se
exporta una lista recortada. Desde seis secciones diarias con texto hay consejo de
dividir, sin bloqueo si caben. La atención solo procede de una sección del día de origen.

La limpieza del cuerpo de atención del martes es un cambio editorial solicitado y
constituye la única excepción diaria a la comparación byte a byte. No modifica su
lámina semanal. Especificación y evidencias en los dos documentos de modelos.

## Culto con Titular · modelo guiado

Publicación 4:5 e Historia 9:16 con retrato completo arriba sin velo y textos sobre papel,
acto Cormorant cursiva, advocación Cinzel, subtítulo devocional, programa por día,
fecha generada y firma de tres líneas. Sustituir la foto conserva el crédito y pide revisarlo. Especificación en
[culto-titular.md](docs/modelos/culto-titular.md). M01 libre conserva su composición.


## Evento con inscripción · modelo guiado

Modelo claro con fotografía opcional, precios por grupo, horarios, pago y límite.
La variante Concierto / entrada amplía la foto y añade lema, hora del evento, precio
único y punto de venta, sin columnas de autobús. Inscripción por grupos sigue igual.
Una lámina o carrusel de dos; sello opcional en ambas páginas sin desplazar datos.
Publicación 4:5 e Historia 9:16, recomendado 4:5 por encargo directo. Composiciones
propias; firma y paginación del motor común, sin cambios de M04 libre.
Campos editables y restaurables; exceso al mínimo bloquea la descarga y propone
carrusel. Especificación en [evento-inscripcion.md](docs/modelos/evento-inscripcion.md).


## Selección desde el lienzo · P04 · 3 de diciembre de 2026

La edición parte del formulario. Cada bloque con campo propio dispone de un botón
HTML sobre la tinta medida por el motor; no se duplican coordenadas en la interfaz.
Ratón, tacto y teclado llevan al control con foco, desplazamiento y señal temporal;
el campo enfocado marca su bloque. Firma, microcabecera y adornos no se seleccionan.
La geometría, las zonas seguras, los recursos y los píxeles exportados no cambian.

El contorno funcional usa los tokens `focus` y `focus-on-dark` en una doble línea,
legible en los temas claro y oscuro; no es una decoración exportable. No se usa oro
como texto sobre claro. El salto respeta `prefers-reduced-motion` y los botones
conservan nombre accesible y foco visible. Hasta 900 px, Editar/Revisar sustituye
las dos columnas por vistas alternas que mantienen los nodos, el cursor y el
scroll de cada vista. La vista previa nunca queda fija sobre el teclado.
El encuadre manual amplía esta selección: un gesto inferior a 6 px conserva el salto
P04; un arrastre real desplaza la foto dentro de su cover. Rueda/pellizco, teclado
y controles sincronizados se documentan en [estudio-redes.md](docs/estudio-redes.md).
No hay edición de texto sobre el lienzo.
