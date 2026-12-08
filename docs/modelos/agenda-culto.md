# Agenda especial de culto

Modelo `agenda-culto` independiente, para el programa de una jornada solemne
junto al retrato del Sagrado Titular. Publicación 4:5 recomendada e Historia 9:16;
tema claro inicial con alternativa oscura. No sustituye las agendas diaria o
semanal ni Culto con Titular. Encargo: [encargo-agenda-culto.md](encargo-agenda-culto.md).

## Datos y edición

El editor empieza sin fecha, subtítulo, tramos, lugar, foto o crédito. La muestra
de la galería está separada del estado del formulario y carece de validez editorial.
El calendario genera «Martes 8» y «de diciembre» en castellano. Ambas líneas
admiten edición manual; elegir otra fecha vuelve a generarlas. La descarga solo
incluye fecha en su nombre si se eligió en el calendario; nunca la deduce del texto.

Subtítulo opcional con sugerencias de `actosCulto` y `titularesCulto`. Sede libre
con sugerencias de `lugaresCulto`, incluida `SEDE_CANONICA`. Cada tramo tiene hora
y descripción obligatorias, nota opcional cursiva y controles para añadir, subir,
bajar y quitar. El foco acompaña los cambios de orden y retirada. Los bloques
del lienzo llevan al campo mediante las cajas que mide el propio motor.

La fotografía se abre como archivo local; permanece en la memoria del navegador.
No existe subida ni servicio de exportación. `dibujarFoto` registra el recorte real
para `LienzoFoto`: arrastre, teclado, rueda y controles de zoom y posición. La
fotografía y el crédito se comparten entre formatos; cada formato conserva zoom,
posición horizontal y vertical. Sustituir la fotografía conserva el crédito y
el encuadre para revisarlos. Sin fotografía se permite exportar la base `chapel`.

## Composición

El motor está en `agenda-culto.ts`. Foto limpia en x=0–568, y=0–alto. Panel liso
en x=568–1080 y contenido en x=610–1038 (42 px de margen). No lleva remates,
velos, contornos redondeados o texto sobre la fotografía.

Todo el panel usa Cormorant Garamond 400, con cursiva real para cabecera, mes,
nota y crédito. Cabecera de 30 px en dos líneas; fecha de 62 px, mes de 44 px,
subtítulo de 38→30 px en hasta tres líneas equilibradas. Se respetan los saltos
manuales. Los párrafos de dos o tres líneas se equilibran por anchura medida.

El cuerpo de horarios parte de 34 px en 4:5 y 38 px en 9:16, reduce de uno en uno
hasta 26 px, con hora cuatro píxeles mayor y nota un píxel menor. Interlineado
1,12 y huecos base entre tramos 20→12 / 24→12 px. Tras la hora se avanza por
su altura real de tinta (ascenso + descenso; con interlineado entre filas) más
6 / 8 px. El sobrante hasta 24 px antes del pie se reparte entre tramos con tope
de 36 / 48 px por hueco. Si aún sobra, la lista baja min(40, round(sobrante × 0,35))
px. La medición y el dibujo usan las mismas filas y fuentes. Una palabra indivisible
que exceda el ancho también bloquea; el autoajuste y el bloqueo conservan sus límites.

El pie compacto es una excepción explícita en `DESIGN.md`: escudo proporcionado
de 72 / 78 px a la izquierda, centrado verticalmente respecto al bloque de sede
de 26 px y crédito de 24 px. Los textos empiezan en x=692, con 346 px de ancho,
ambos multilínea dentro del espacio reservado. No se fuerza la sede cuando está vacía.
Filete inferior y=1180 / 1652 (fin − 118 / 124); fin editorial y=1298 / 1776. Historia empieza
en y=250. El pie nunca se desplaza para hacer sitio a la lista. Su exceso avisa
y bloquea; el exceso de horarios omite la lista completa, conserva el pie y
bloquea el botón y la función de descarga mediante `Problem`.

Claro: papel, tinta, burdeos, metadatos piedra y filete reforzado. Oscuro: burdeos
profundo, texto sobre oscuro, oro claro, metadatos sobre oscuro y filete oscuro.
Todos proceden de `variables.css`, sin oro corporativo como texto en claro.

## Exportación y comprobación

PNG real, sin guías, 1080 × 1350 o 1080 × 1920. Nombres de `descargas.ts`:

- `agenda-culto-publicacion-2026-12-08-4-5.png`
- `agenda-culto-historia-2026-12-08-9-16.png`
- Sin fecha estructurada: `agenda-culto-publicacion-4-5.png`.

El texto sugerido de publicación transcribe fecha, subtítulo, horarios, notas,
sede y crédito sin inventar datos. Se puede editar en el componente común.

Con servidor en 127.0.0.1:3103, ejecutar `node scripts/verificar-agenda-culto.mjs`.
Usa Playwright instalado en el instrumental temporal, sin dependencias nuevas.
Comprueba inicio vacío, fecha castellana editable, temas, tramos, encuadres propios,
exportaciones descargadas idénticas al lienzo, tamaños PNG, tinta y zonas seguras,
casos breve/denso/desbordado, ausencia de foto, crédito excesivo y contraste WCAG
de cada rol textual (mínimo 4,5:1). No realiza peticiones POST.

Evidencias en `%TEMP%/estudio-redes-audit/agenda-culto/`, con `resultados.json` y
cuatro referencias copiadas a `.orq/agenda-culto/`. El recurso fotográfico local
disponible representa Nuestra Señora de la Encarnación y se identifica así en
las cuatro referencias; no se atribuye al Subterráneo. Los horarios de auditoría
son muestra del encargo, nunca valores precargados del editor. No se ha recibido
la imagen original de Instagram para una comparación directa de píxeles.

Checks requeridos: `npm run typecheck`, `npm run lint`, `npm run build` y
`npm run regresion` (las 38 piezas previas deben permanecer idénticas).

Verificación del 8/12/2026: once casos de auditoría correctos, nueve descargas reales
idénticas a su lienzo y dos desbordamientos bloqueados. Contrastes de tinta / acento /
metadatos: 13,36 / 9,44 / 6,00 en claro; 13,03 / 8,10 / 9,27 en oscuro.
Regresión histórica 38/38 idénticas byte a byte; referencia capturada antes de
integrar el nuevo motor. `build`, `typecheck` y `lint` terminan con código 0.
