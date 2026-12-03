# Identidad fase 1 · 3 de diciembre de 2026

Concierto / entrada opta por tema claro y ofrece Claro/Oscuro. La inscripción
por grupos conserva su dibujo y datos, sin conmutador de tema en esta fase.
Las composiciones sin tema mantienen el motor anterior, incluidas las libres.
Microcabecera «SAGRADA CENA · SEVILLA», Lato 700 de 22 px y tracking 0,18 em;
remate burdeos de 8 px más oro en claro y oro de 4 px en oscuro.

Foto recta dentro de x=80–1000: y=124, alto 380 en 4:5; y=300, alto 460 en 9:16.
Filete oro inferior de 2 px; el superior comparte el filete de la microcabecera.
Sin marco perimetral ni divisor adicional: remate, cabecera/foto y banda forman
los tres grupos de líneas, además de la firma conservada.

Tres módulos medidos: etiqueta Lato 700 con tracking, título Cinzel 600 y lema
Cormorant cursiva; banda wash/dark-2 con filete izquierdo oro de 3 px, fecha | hora
Lato 700 y lugar; entrada destacada y venta atenuada con token opaco.
Datos desde y=530/792 hasta y=986/1288. Reserva del sello fija, y=1006/1308,
64 px de alto. Los campos vacíos desaparecen; una palabra o grupo que no cabe
al mínimo bloquea la exportación. Carrusel y controles de foto siguen disponibles.

Prueba real de zambomba: cuatro descargas reales en ambos temas y formatos,
bytes iguales al lienzo, dimensiones exactas y tinta segura. Conservación de
campos al alternar variante y bloqueo de palabras imposibles comprobados.
Hoja de originales, antes y nuevas piezas en
`%TEMP%/estudio-redes-audit/pruebas-reales/identidad/contactos.png`.

---

# Variante Concierto / entrada · corrección del 3 de diciembre de 2026

El selector de variante conserva la inscripción por grupos como opción inicial,
sin cambios de dibujo. Concierto / entrada dispone de lema editorial, hora del evento,
precio único y punto de venta. No dibuja ni muestra grupos, autobús, salida, vuelta o
pago; conserva sus datos al alternar variantes. Foto de 430 px en 4:5 y 520 px en
9:16, sin velo, con el encuadre manual existente. Los campos vacíos se omiten.
Se conservan carrusel, sello, crédito, firma, ajuste y bloqueo ante exceso.

Verificación de la corrección: build, typecheck y lint con código 0; las 30
comprobaciones de la variante anterior pasan sin errores. Regresión 38/38 idénticas,
ninguna pieza cambiada, referencia sin regenerar. Zambomba exportada en ambos
formatos por el botón real: dimensiones exactas, bytes iguales al lienzo y tinta
segura. Alternar variantes conserva grupos y campos de entrada; exceso bloqueado.
Prueba reproducible: node scripts/verificar-correccion-culto-evento.mjs.
Hoja antes/después en %TEMP%/estudio-redes-audit/pruebas-reales/despues/.
Servidor previo de 3103 reutilizado; un solo Chrome headless, cerrado antes del build.
Dos commits entregados en %TEMP%/estudio-redes-audit/correccion-culto-evento.bundle
sobre HEAD ab370b410ce02c7c9c63597f96d46528aca539c6 por .git de solo lectura.

# Evento con inscripción

Modelo guiado del registro de modelos, con miniatura del mismo motor Canvas.
Publicación 4:5 de 1080 × 1350; zona segura x=80–1000, y=72–1278.
Reutiliza la paleta clara y la firma de M04; M04 libre no cambia.

La ficha se implementa con datos iniciales orientativos y sin inventar precios u horarios.
La fecha del evento y el límite generan castellano desde sus selectores. Las ediciones
manuales se conservan; restaurar usa la fecha actual del selector y devuelve el foco.
Todos los textos, incluidos los precios por grupo y el crédito, admiten restauración.
Los grupos se añaden o quitan; las columnas sin precios se omiten automáticamente.

Tabla con filetes oro y alternancia arena, texto tinta y cabecera en negrita.
Título Cinzel vino, datos Lato y firma Cormorant cursiva del motor común.
Foto opcional local, zoom y posición vertical; sin foto se recupera toda la altura.
Los campos vacíos desaparecen y el grupo se centra en el espacio disponible.

Una lámina reúne toda la información. Carrusel disponible siempre: portada con evento,
fecha, lugar y precios; segunda con título recordatorio, salida, vuelta, pago, límite
y nota. Cambiar modo conserva el objeto completo, foto, encuadre, crédito y estado.
Paginación 01 | 02 y 02 | 02: Lato 26 px, tinta alineada en x=1000 y centrada con el escudo.
El sello recto burdeos, filete oro y texto blanco ocupa una reserva permanente sobre
el pie, en ambas láminas. Activarlo o retirarlo no desplaza ni tapa los datos.

Ajuste uniforme ordenado: separación 18–10 px, cuerpo 34–28 px, título 58–40 px;
las palabras permanecen completas. Si al mínimo no cabe, se omite el grupo completo,
se avisa y se bloquea la descarga. Una lámina desbordada propone activar el carrusel.
Cada página se valida de nuevo con el motor al descargar por el botón real.

Nombres: AAAA-MM-DD_Evento-inscripcion_4-5.png y, en carrusel,
AAAA-MM-DD_Evento-inscripcion_01-evento.png / 02-inscripcion.png.
Sin fecha seleccionada se indica sin-fecha. Fotos y borrador solo en memoria del navegador;
volver a la galería advierte que se descartan. Sin dependencias ni subida a servidor.

La petición directa autoriza commits separados por formato y prevalece sobre la
restricción de commits de la ficha. Las verificaciones se documentan al terminar.

## Historia 9:16

La petición directa amplía el formato único de la ficha a Publicación e Historia.
1080 × 1920; zona x=80–1000, y=250–1580. Composición propia: foto de 288 px
(frente a 230 px en publicación), cuerpo 40–32 px, título 72–44 px y separación
24–14 px. No se estira la publicación. Misma reserva para sello, misma firma segura
y ambas modalidades de una o dos láminas; el selector conserva todos los datos.
Nombre único: AAAA-MM-DD_Evento-inscripcion_9-16.png; el carrusel añade _9-16
a los sufijos 01-evento y 02-inscripcion para evitar colisiones de descarga.

La ficha histórica exige ocultar 9:16; esa comprobación queda sustituida expresamente
por la instrucción del usuario de ofrecer ambos formatos.

## Verificación del 3 de diciembre de 2026

Build, typecheck y lint: código 0. Instrumental reproducible: `node scripts/verificar-evento.mjs`,
sin dependencias nuevas, usando el Playwright ya disponible en la carpeta temporal de auditoría.
30 comprobaciones cumplidas, sin errores de página. Un único Chrome headless cada vez,
cerrado antes del siguiente y sin ejecutar build a la vez. Descargas reales iguales
al Canvas, comprobadas mediante comparación de bytes y dimensiones del PNG.

| Casos | Resultado observado |
|---|---|
| Miniatura y destino | Canvas visible; publicación e historia en el registro |
| Completo con y sin foto | PNG 1080 × 1350 y 1080 × 1920 descargados |
| Tres grupos, ambas columnas | Cabeceras diferenciadas, filetes y alternancia arena revisados |
| Sin autobús y opcionales vacíos | Columna y campos omitidos; grupo reequilibrado |
| Aplazado, Cancelada y Completo | Datos conservados; retirar cada sello recupera los mismos píxeles |
| Concordancia por estado | CANCELADA se conserva para Cancelado; Completo recupera COMPLETO |
| Fechas entre meses y años | Generación correcta; fecha manual conservada |
| Restaurar con teclado | Enter restaura y devuelve el foco al campo |
| Exceso en una lámina | Aviso, recomendación de carrusel y descarga bloqueada |
| Carrusel en ambos formatos | Descargas 01 y 02, paginación segura y sello en ambas |
| Cambio de modo y formato | Conserva nota extensa, fechas, precios, foto y crédito |
| Palabra imposible | No se parte; descarga bloqueada |
| Contraste sRGB WCAG | Tinta/papel 13,36; tinta/arena 12,26; vino/papel 9,44; blanco/sello 10,83; crédito/papel 6,00 |

Evidencias fuera del repositorio: `%TEMP%/estudio-redes-audit/evidence/evento-inscripcion/`.
`contactos.html` y `contactos.png`: hoja de contactos; `resultados.json`: detalle de las
30 comprobaciones y contrastes, además de los PNG de cada caso. Revisadas las imágenes
a resolución de entrega y en la hoja. Sin comprobación en móvil físico ni en Instagram.

Limitación del entorno: el directorio .git del proyecto es de solo lectura y no
permite crear index.lock. Los dos commits se preparan en una copia temporal y se
entregan en un bundle local, sin push y sin actualizar la rama de este directorio.
El puerto 3103 estaba ocupado por el servidor previo PID 24292; se intentó arrancar
npm run dev y detener el previo, pero Windows denegó su detención. Las pruebas
utilizaron esa instancia, que recoge los cambios. No se arrancó otro servidor.

Regresión final: `npm run regresion`, código 0, 38/38 PNG idénticos byte a byte.
Lista de piezas cambiadas: ninguna. Referencia no regenerada; manifiesto SHA-256
antes y después: `02db8dc3a210bd78c1209cb4b8fd213ad33ed663c95f5f0154db950a8c846709`.
