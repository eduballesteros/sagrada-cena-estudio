# Modelo «Agenda semanal»

## Pulido de diseño · reglas vigentes del 2 de diciembre de 2026

Este apartado sustituye las medidas y el desbordamiento del historial siguiente.
Se mantienen las secciones por día, datos, revisión obligatoria y edición/restauración.

- Portada: intervalo **Cormorant Garamond Italic 46 px**, medido dentro del grupo
  centrado. Firma **Lato 700, 32 px, tracking 3,84 px (0,12 em)**.
- Actos **Lato 400 redonda**, cultos **Lato 700 redonda** y conservación del destacado
  explícito `*`. La hora final se separa con `|` y pasa a oro claro. La transcripción
  editable permanece intacta. Cuerpo 32–24 px, cabeceras en proporción 1,25;
  interlineados 1,12/1,08 y límites de contenido anteriores. También en M02/2 libre.
- Horario de apertura: **Lato 400 redonda, 23 px, interlineado 25 px**, x=520–1000,
  cinco renglones como máximo. Cabecera Cormorant 700 de 24 px en y=1124; horarios
  desde y=1152 hasta y=1252 (4:5). Tinta alineada dentro de x=1000, sin invadir firma.
  La lámina semanal conserva el lockup izquierdo; solo la portada lleva firma centrada.
- Si no cabe al mínimo, los días se dibujan hasta el límite del contenido, protegiendo
  el pie. Un marco HTML identifica los días excedidos y los avisos enlazan al editor.
  El marco no está en el Canvas ni se exporta. La descarga sigue bloqueada.

Se comprueban semana cargada que cabe, exceso al mínimo de 24 px y horario de cinco
líneas. Evidencias fuera del repositorio: `%TEMP%/estudio-redes-audit/evidence/pulido/`,
con descargas reales en Chrome y hojas antes/después a 1080 y 390 px por pieza.
La referencia de 38 PNG de `aaf57ef` no se regenera. Cambian portada y semana, además
de sus variantes libres; M02/1 y las piezas no citadas deben conservar sus bytes.
No se certifican Instagram, móvil físico ni lector de pantalla real.

Verificación final: horario de cinco renglones a 23 px/25 px, dentro del ancho
reservado y con tinta inferior hasta y=1271,52. Semana cargada que cabe descargada;
semana excesiva visible a 24 px, con los días excedidos señalados y descarga bloqueada.
`build`, `typecheck` y `lint`: código 0. `regresion`: código 1 por 18 cambios
intencionados; las otras 20 piezas son idénticas byte a byte. Hojas por pieza a
1080 y 390 px en `evidence/pulido/antes-despues-1080/` y `antes-despues-390/`,
dentro del directorio temporal de auditoría; índice `evidence/pulido/indice.html`.

**Historial: secciones tipificadas (2/12/2026).** Sustituye la edición por
cuadros de actos descrita en las fases históricas de este documento. Consulta el apartado
«Secciones por día» al final; las medidas y la revisión obligatoria siguen vigentes.

Especificación del modelo recurrente de agenda, deducida de dos carruseles publicados en
`@sagradacenadesevilla` (semana del 31 de agosto al 6 de septiembre y semana del 30 de noviembre
al 6 de diciembre de 2026). Fases 1 y 2 implementadas en el Estudio de Redes.

## Estructura: carrusel de 2 láminas, Post 4:5

1. **Portada** (M02 · Portada heráldica)
   - Titular: «Agenda».
   - Subtítulo generado desde la fecha: «Del 30 de noviembre al 6 de diciembre».
   - Escudo central y «Sagrada Cena | Sevilla» (nunca «La Sagrada Cena»).
2. **Agenda semanal** (M02 · variante 2 «día con varios actos»)
   - Titular: «Agenda semanal».
   - Escudo arriba a la izquierda y **emblema parroquial obligatorio arriba a la derecha**:
     `public/images/institucional/emblema-parroquia-san-roman.webp` (versión provisional; ver
     docs/creditos.md). Mismo alto visual que el escudo, sin deformar.
   - Siete bloques, de lunes a domingo, con cabecera generada desde la fecha («Lunes 30», «Martes 1»…)
     y de una a cinco líneas por día.
   - Una línea marcada como destacada se dibuja en negrita (p. ej. «Reposición al Culto del Stmo. Cristo
     de la Humildad y Paciencia 18:00 h»).
   - Bloque fijo «Horario de apertura» abajo a la derecha, junto a la firma, con el horario de la
     temporada elegida.

## Horarios de apertura por temporada

Se elige la temporada en el modelo; cada horario es un texto aprobado que solo se cambia cuando cambie
de verdad. Nombres de temporada provisionales: confirmar con Comunicación.

| Temporada | Horario |
|---|---|
| Verano (publicado 31 ago 2026) | L: cerrado \| M: 11:30-13:30 y 18:00-21:00 \| X-S: 10:30-13:30 y 18:00-21:00 \| D: 11:30-13:30 |
| Invierno (publicado 30 nov 2026) | L: cerrado \| M: 11:30-13:30 y 18:00-21:00 \| X-V: 10:30-13:30 y 18:00-21:00 \| S: 10:30-13:30 y 19:00-21:00 \| D: 11:00-14:00 |
| Cuaresma u otras | Pendiente de recibir |

## Líneas habituales (vienen precargadas y editables)

Observadas en ambas semanas o en una de ellas. Se cargan como punto de partida al crear la semana;
la persona borra o cambia lo que no proceda. No son texto de ejemplo: son actos habituales aprobados,
y la vista previa debe dejar claro que conviene revisarlos.

| Día | Líneas |
|---|---|
| Lunes | Templo cerrado |
| Martes | Templo abierto · Atención al Hermano (Hno. Mayor, Mayordomía y Secretaría) 19:30-21:30 h |
| Miércoles | Templo abierto |
| Jueves | Templo abierto · Secretaría y Mayordomía 19:30-21:30 h · Jueves Eucarístico 19:30 h · Santa Misa 20:30 h |
| Viernes | Templo abierto |
| Sábado | Templo abierto · Santa Misa 20:30 h |
| Domingo | Templo abierto · Misa de Hermandad 12:30 h |

Variaciones observadas: «Priostía 19:00 h» (lunes), «Santa Misa 20:30 h» también en martes,
«Templo cerrado por la mañana · Templo abierto 18:00-21:00 h», veneraciones y cultos extraordinarios.
Las horas del Jueves Eucarístico varían (19:30 h; 19:15-20:00 h): siempre revisables.

## Reglas

- Ningún acto precargado se exporta sin que la persona haya abierto y revisado la semana
  (por ejemplo, una casilla «He revisado los actos de esta semana» que habilita la descarga).
- Si la semana no cabe con el tamaño mínimo de lectura, avisar y proponer dividirla en dos láminas;
  no reducir la letra por debajo del mínimo ni recortar.
- Nombres de descarga ordenados: `AAAA-MM-DD_Agenda_01-portada.png`, `AAAA-MM-DD_Agenda_02-semana.png`,
  con la fecha del lunes de la semana.
- Formato uniforme de horas: «20:30 h», guion para intervalos.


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

## Estado de verificación de las referencias históricas

La semana completa del 30/11/2026 se comprueba con los 21 actos del encargo de fase 2,
incluidos los dos destacados del jueves. Cabe con cuerpo de 25 px y cabeceras de 31,25 px.
La descripción histórica de agosto de este documento contiene horarios y actos habituales,
pero no una transcripción completa por día del carrusel publicado; la comprobación del
31/08/2026 utiliza esos actos habituales y el horario de verano. No certifica una reproducción
literal de aquella publicación.

## Edición y restauración de los textos del modelo

Todos los textos de todas las láminas son editables, incluidos los de origen fijo o generado.
Estos orígenes describen su procedencia y no restringen la edición. Al cambiar un texto fijo,
generado o una cabecera de día respecto al valor del modelo, aparece junto al campo el botón
«Restaurar texto del modelo». Su nombre accesible identifica el campo y se puede activar
con teclado; al restaurar, el foco vuelve al campo. Para fechas y cabeceras, la restauración
utiliza siempre la semana actual, no la fecha de creación de la agenda.

Cada día tiene un campo de cabecera y un cuadro de actos independientes; cambiar su nombre
no mueve ni pierde los actos. La serialización conserva «cabecera | línea», incluidos los
destacados con *. Los días sin actos siguen siendo editables aunque no se dibujen.

Al cambiar de semana, solo se recalculan los campos generados y las cabeceras que aún
coinciden con el valor del modelo de la semana anterior. Los modificados se conservan;
el estado avisa «Has cambiado a mano las fechas de …; revísalas para la nueva semana»,
identificando campos y días afectados en todas las láminas, también las inactivas.
Este aviso no bloquea la descarga. Restaurar o escribir de nuevo el valor del modelo
reactiva el cálculo automático para cambios de semana posteriores.

La casilla «He revisado los actos de esta semana» sigue siendo obligatoria para descargar
la lámina Semana y se desmarca al cambiar de semana. Editar o restaurar textos no la desmarca.
Se mantienen las validaciones de contenido y desbordamiento, los horarios por temporada,
las zonas seguras, los nombres de archivo y la composición de las fases 1 y 2.


## Siete historias diarias desde la semanal

«Sacar agendas diarias» crea siete borradores M07 (lunes a domingo), accesibles mediante
el mismo selector de láminas que la semanal. «Volver a la semanal» y «Revisar las siete
diarias» alternan entre ambas series sin perder ediciones. El fondo patrimonial y el
velo son comunes; los textos de cada diaria son independientes entre sí y de la semanal.

La generación llama a `textosAgendaDiaria` con cada fecha y los siete cuadros de actos
actuales, incluso con cabeceras editadas. Conserva el orden, la escritura y los destacados
con * de los cultos. Aplica las mismas reglas de la diaria suelta: la apertura procede de
la temporada; las líneas de Templo, Atención al hermano y Secretaría y Mayordomía se
separan de los cultos. La atención toma el texto de las líneas de atención de ese día;
si no hay ninguna, el bloque queda vacío y no se dibuja. Sigue siendo editable y
restaurable según la regla de [agenda-diaria.md](agenda-diaria.md).
Las aperturas extraordinarias se revisan en cada historia.
No se cambia el generador ni la composición de la diaria suelta.

«Restaurar texto del modelo» usa los datos actuales de la semanal para la fecha de esa
historia y devuelve el foco al campo. Si se ha cambiado a otra semana, no atribuye sus
cultos a fechas antiguas: debe regenerarse la serie para obtener las nuevas fechas.

Cambiar textos, cabeceras, semana o temporada de origen muestra «La semanal ha cambiado.
Las diarias ya sacadas no se han actualizado». Los borradores no se sobrescriben solos.
«Volver a sacar desde la semanal» pide confirmación dentro del editor y advierte de que
se perderán las ediciones diarias. Cancelar las conserva; confirmar reemplaza las siete.
Cambiar fondo o velo se aplica directamente y no requiere regenerar textos.

La descarga individual mantiene únicamente las validaciones del día activo. «Descargar
las siete» comprueba y codifica todos los PNG antes de iniciar las descargas, sin añadir
dependencias. Si un día no cabe al mínimo de M07 (32 px en cuerpos), se señala por nombre,
se puede abrir desde el aviso y se bloquea el lote. Los demás días siguen descargables.
Se avisa de que el navegador puede pedir permiso para varias descargas; no se puede
certificar desde la aplicación que el usuario haya aceptado ese permiso.

Nombres: `agenda-diaria-AAAA-MM-DD-dia.png`, por ejemplo
`agenda-diaria-2026-12-01-martes.png`; sin tildes en los nombres de archivo. Todos son
1080 × 1920. La semanal conserva sus dos PNG y nombres originales. Todo permanece en
memoria del navegador; recargar o empezar otro modelo descarta las series tras el aviso
habitual de trabajo sin descargar cuando corresponde.

## Secciones por día

Cada día contiene una lista ordenada de secciones con identificador estable, tipo,
título editable y texto multilínea. El catálogo único `src/components/social-studio/secciones.ts`
registra Templo abierto, Atención al hermano, Santa Misa, Culto, Besamanos / Besapiés,
Ensayo, Cabildo, Formación, Priostía, Secretaría y Mayordomía y Otro (título libre).
Una entrada añade un tipo al selector y su regla de negrita. Los campos y botones
identifican sección y día; añadir, subir, bajar, quitar y restaurar conservan un foco útil.

La conversión de líneas antiguas conserva la transcripción original completa y el `*`.
Mientras título y texto no cambien, la serialización devuelve esa transcripción exacta.
Las secciones nuevas o editadas se componen como «título · texto», con negrita en tipos
de culto; el texto multilínea fluye en una sola entrada semanal y conserva sus saltos
en los datos y en la diaria. Restaurar recupera el modelo actual de la sección histórica
o el título inicial y cuerpo vacío de una sección añadida. En Templo abierto, el cuerpo
inicial de una sección añadida corresponde a la temporada y al día; el selector de
temporada vuelve a rellenar esas aperturas nuevas y el horario del pie.

La diaria recibe los tipos, títulos, textos, orden e identificadores del día. La apertura
procede de la temporada. La atención existe únicamente si ese día contiene su sección;
Secretaría y Mayordomía continúa reconocida en la migración histórica. El martes se
limpia a «Hno. Mayor, Mayordomía y Secretaría · 19:30-21:30 h», conservando intacta
la transcripción semanal. Las transcripciones históricas intactas mantienen su agrupación
diaria anterior para conservar los PNG aprobados; las nuevas o editadas forman bloques
propios. Las líneas históricas adicionales de Templo se conservan sin cuerpo diario,
con una sola apertura de temporada, como antes. Revisar las aperturas extraordinarias.

Las secciones nuevas agotan primero los 6 px entre días hasta 0 y después reducen
uniformemente el cuerpo de 32 a 24 px. La composición histórica intacta mantiene su
ajuste previo byte a byte. El contenido termina en y=1090 en Post 4:5, 36 px por encima
del escudo del pie (y=1126), sin mover firma ni filete. Un exceso al mínimo omite
explícitamente el cuerpo, identifica el día y bloquea la descarga.

Verificación en Chrome 158 sobre `127.0.0.1:3103`: instrumental fuera del repositorio,
`C:/Users/balle/AppData/Local/Temp/estudio-redes-audit/secciones-casos.mjs` y
`secciones-historica.mjs`. Evidencias en `evidence/secciones/`, incluyendo hoja de
contactos, cajas de tinta, coordenadas del escudo, resultados y manifiestos SHA-256.
Las 29 combinaciones libres y dos láminas del modelo coinciden 31/31. En la semana del
30/11 coinciden las dos semanales y seis diarias, tanto en la precarga habitual como
en la transcripción histórica de 21 actos. **La diaria del martes cambia por la limpieza
expresamente solicitada: esa corrección es incompatible con exigir sus bytes antiguos.**
