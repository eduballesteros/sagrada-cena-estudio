# Concierto y acto cultural

Modelo guiado `acto-cultural`, disponible en la galería del Estudio de Redes. Parte
sin datos editoriales ni crédito fotográfico, en tema oscuro. Publicación de
1080 × 1350 e Historia de 1080 × 1920; PNG 2× de 2160 × 2700 y 2160 × 3840.

## Composiciones

- **A · Velo continuo:** fotografía superior a sangre y transición inferior de
  cinco paradas, opaca 24 px antes del texto. Protección independiente de la
  microcabecera, sin fundidos laterales. El color sigue el tema claro u oscuro.
- **B · Marco limpio:** fotografía rectangular con filete oro de 1,5 px y bloque
  artístico centrado. Entera conserva todos los músicos de los extremos.
- **C · Editorial asimétrica:** foto derecha de 536 px de ancho; ciclo, intérpretes
  y hasta dos colaboradores a la izquierda. Adecuada para la fotografía de 760 px.

La portada del carrusel gana espacio para la foto al retirar la venta detallada.
La banda de cita y el estante de colaboración se redistribuyen para conservar
la lectura mínima y la reserva del pie. La firma común no se modifica.

## Datos y reparto editorial

`ActoCulturalDatos` contiene composición, carrusel, ciclo, título, intérpretes,
director/presentador, programa, fecha estructurada y fecha editable, hora libre
(admite varios pases), lugar, omisión de sede duplicada, etiqueta e importe de
donativo, fin benéfico, puntos de venta, etiqueta y contenido de Fila cero,
modo de foto, vínculo del emblema y opciones de colaboradores.

Hasta cuatro puntos de venta `{ id, titulo, detalle }`, con añadir, quitar, subir
y bajar. La etiqueta se dibuja en Lato 700 y el detalle en Lato 400. La venta nunca
se abrevia automáticamente. El programa solo se dibuja en la segunda lámina.
`TextoPublicacion` conserva todos los detalles de venta, horario, acceso, Bizum,
programa y entidades, aunque la portada no los contenga.

Los Terceros se omite del cuerpo por defecto y permanece en la firma. El crédito
es opcional: vacío no dibuja «Foto: …». Ningún dato de ejemplo se precarga.

## Carrusel y legibilidad

«Carrusel de dos láminas (01 | 02)» separa portada y entradas/programa. La segunda
lámina repite título y cita, desarrolla cada punto sin abreviar y agrupa donativo,
Fila cero y fin benéfico. Ambas reciben paginación del motor común.

El texto editorial nunca baja de 28 px; el titular conserva un mínimo de 46 px.
El exceso genera una incidencia, omite el bloque que desborda y bloquea la
descarga. En una sola lámina se ofrece **Pasar a carrusel (01 | 02)** con un clic.
Si tampoco cabe en dos, hay que reducir el contenido. La firma y microcabecera
institucionales conservan sus tamaños compartidos.

Los límites son x=80–1000 y `contentEnd`=1054/1592. El motor conserva las zonas
seguras, el pie, las fuentes locales y los colores de `variables.css`.

## Fotografías, logos y emblema

Entera conserva la proporción sin recorte. Cubrir permite arrastre, zoom y posición
horizontal/vertical por formato, inicialmente al 30 % vertical para proteger
cabezas. Menos de 900 px muestra consejo no bloqueante para C o Entera.
Fotos y logos se dibujan mediante el remuestreo común, también en 2×.

Se admiten cero, uno o dos colaboradores. Solicitar PNG transparente; sobre claro,
`multiply` integra los fondos blancos (desactivable). Sobre oscuro se elige sin
placa, placa blanca para archivos opacos o papel para logos transparentes oscuros.
Las placas tienen 14 px de relleno y filete oro de 1 px, sin esquinas redondeadas.
Los logos quedan fuera del pie institucional; C utiliza el cuadrante superior.

El selector estándar de emblema sigue disponible. «Mostrar emblema junto al fin
benéfico» integra el recurso oficial junto a la leyenda, con 84/92 px de alto,
y suprime su duplicación en las posiciones estándar mientras haya beneficio.

## Persistencia y exportación

`useFichaTrabajo('acto-cultural', …)` conserva datos, formato, tema, página,
encuadres, crédito, fondo, emblema y textos de publicación. IndexedDB conserva
foto, dos logos y fondo propio como recursos locales. La ficha JSON portátil
solo contiene datos y la lista de imágenes pendientes de recargar.
El esquema es cerrado: cuatro ventas, dos logos, enumeraciones y límites de texto.

Descarga PNG individual, lote de dos láminas y ambas opciones en 2×. JPG individual
disponible. Todos usan el mecanismo compartido de exportación local. Ninguna
fotografía se sube a un servidor.

Evento externo recupera su foto rectangular sencilla. Se retiran `fotoGrande`,
el fundido de cuatro lados, `separacionNota` y la casilla de foto grande.
Las fichas antiguas siguen aceptando `fotoCompleta` como booleano legado ignorado.
`identidad.ts.interlineado` se conserva porque este modelo lo utiliza a 1,34.

## Verificación

Con el servidor del estudio en 3103:

```powershell
node scripts/verificar-acto-cultural.mjs
npm run typecheck
npm run lint
npm run build
```

El script utiliza Playwright de `%TEMP%/estudio-redes-audit`, Chrome headless y
el caso `.orq/plantilla-concierto/` (cartel original, orquesta y logo OCS). Genera
36 capturas en `.orq/acto-cultural/`: doce vistas de lámina única y veinticuatro
de carrusel. Las vistas únicas que no caben quedan identificadas como **REVISAR**
en `hoja.png`; no representan descargas autorizadas. `resultados.json` registra
contraste compuesto antes de la tinta, tamaños, límites, solapes y avisos.
También verifica publicación completa, contratos, JPG, PNG 2× con foto, lote ZIP
y reapertura local con recursos. Cierra el navegador en `finally`.

La regresión visual histórica no se ejecuta ni se regenera en este encargo.
Los cambios del motor común están condicionados al nuevo modelo; la firma no se
edita. No se afirma igualdad de las 70 piezas sin ejecutar su comparación.
