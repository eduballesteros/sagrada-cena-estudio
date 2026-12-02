# Estudio de Redes

**Edición de agendas vigente:** ahora cada día se edita mediante secciones tipificadas;
el apartado final sustituye las instrucciones históricas sobre cuadros de actos y
los bloques diarios fijos.

Herramienta de comunicación para `@sagradacenadesevilla`, accesible en `/estudio-redes`.
Es una aplicación independiente de la web pública, con metadatos
`noindex, nofollow, noarchive`. No aparece en la navegación pública ni en el sitemap.
Esta separación no añade autenticación: quien conozca la dirección puede abrir la herramienta.
No guarda contenidos ni permite consultar datos del panel.

## Uso

1. Elegir «Agenda semanal» en la galería o «Empezar en blanco» para elegir plantilla,
   variante y formato. M06 siempre utiliza 9:16.
2. Escribir contenido aprobado. La agenda y la cronología admiten una línea por acto,
   con `día o año | descripción`. Apertura, agenda semanal y cronología exigen al menos una fila
   completa; una fila incompleta bloquea la descarga e indica su número y cómo corregirla.
   La numeración del carrusel es opcional: vacía o con espacios exporta sin paginación.
   Si se escribe, debe usar dos cifras por parte, `NN | TT`, con `1 ≤ NN ≤ TT` (por ejemplo,
   `02 | 04`). Cualquier otro valor bloquea la descarga. Los ejemplos solo aparecen en los
   placeholders de los campos, nunca se añaden al lienzo ni al PNG.
3. Abrir una fotografía local JPG, PNG o WebP de hasta 20 MiB y 48 megapíxeles,
   o utilizar el retrato de Nuestra Señora de la Encarnación del archivo del proyecto.
   Ajustar zoom y posición vertical. La hornacina solo admite retratos de los Sagrados Titulares.
4. Añadir autoría y comprobar que existe autorización para publicar. El fondo predeterminado
   es la Capilla Sacramental, acreditada a la Hermandad en `docs/creditos.md`. El fondo patrimonial
   no lleva crédito impreso en el PNG; el crédito «Foto: …» de la fotografía principal se mantiene.
5. Revisar la composición con las zonas seguras. Si un texto no cabe, se bloquea la descarga
   hasta acortarlo; un comunicado extenso recomienda dividir el contenido en dos láminas.
6. Descargar el PNG. El nombre utiliza la fecha local del dispositivo:
   `AAAA-MM-DD_Tipo_4-5.png` o `AAAA-MM-DD_Tipo_9-16.png`.

Los textos se mantienen al cambiar de plantilla dentro de la pestaña. Al cerrarla o recargar,
se pierden los borradores. La herramienta genera imágenes estáticas; no publica en Instagram,
no crea vídeo. El modelo de agenda prepara una serie de dos láminas en memoria.

## Modelo de agenda semanal · fases 1 y 2

El modelo prepara una portada y una semana en Post 4:5. Por defecto utiliza el próximo lunes.
El control de fecha ajusta cualquier otro día al lunes de su semana y anuncia el ajuste.
El modelo aporta el titular y genera el intervalo de portada, incluidos cambios de mes y año.
Ambos textos son editables.
Los actos habituales proceden de [la especificación aprobada](modelos/agenda-semanal.md): son
textos precargados revisables, no ejemplos. Las demás casillas comienzan vacías.

El selector sobre la vista previa conserva los textos de cada lámina. La descarga corresponde
solo a la activa: `AAAA-MM-DD_Agenda_01-portada.png` y `AAAA-MM-DD_Agenda_02-semana.png`,
con la fecha del lunes elegido. La numeración de M03 no interviene en esta serie de M02.
La semana exige marcar «He revisado los actos de esta semana». Editar contenido o ajustar
la fecha dentro de la misma semana conserva la revisión; cambiar de semana la desmarca.
Las cabeceras sin cambios manuales se regeneran; las editadas y las descripciones se conservan
para revisarlas de nuevo.
Un desbordamiento sigue bloqueando la descarga aunque la casilla esté marcada.

La lámina semanal agrupa los actos de cada día e incluye el horario y el emblema parroquial.
La portada heráldica centra el grupo de escudo, titular y referencia sobre el filete,
con escudo de hasta 460 px de alto, proporción natural y firma en su posición original.

Elegir otra tarjeta con trabajo sin descargar pide confirmación dentro de la página.
Todo permanece únicamente en esta pestaña, sin localStorage ni IndexedDB.

## Plantillas

| Código | Variantes |
|---|---|
| M01 | Cultos: foto a sangre / hornacina de Titular |
| M02 | Portada heráldica / apertura / agenda semanal |
| M02B | Comunicado crema |
| M03 | Portada / foto y texto / cronología / cierre con dirección web |
| M04 | Juventud y Caridad: foto, etiqueta y datos prácticos |
| M05 | Burdeos / crema con rombo / detalle fotográfico |
| M06 | Portada de Reel centrada |

## Implementación

- `src/components/social-studio/model.ts`: catálogo, campos, zonas seguras y nombre de archivo.
- `modelos.ts`: registro extensible, procedencia de textos, fechas locales y nombres de serie.
- `ModelThumbnail.tsx`: miniaturas de la galería dibujadas con el motor de composición.
- `render.ts`: composición en Canvas 2D a 1080 × 1350 o 1080 × 1920 píxeles.
- `SocialStudio.tsx`: editor, apertura local de imágenes y descarga mediante `canvas.toBlob`.
- `src/app/`: layout y páginas de esta aplicación independiente.
- Colores resueltos en el navegador desde los tokens de `src/styles/variables.css`.
- Fuentes locales con `next/font/local`: Cinzel y Lato del proyecto; Cormorant Garamond
  y las cursivas Lato copiadas de los paquetes `@fontsource`, con sus licencias OFL incluidas.
  No se solicitan fuentes a Google durante el uso ni durante la compilación.

La previsualización y el PNG utilizan el mismo bitmap. Las guías son elementos HTML externos
al lienzo, de modo que no se incluyen en el archivo exportado. No se utiliza una captura DOM,
ni se envía la fotografía a una API. Las imágenes locales se decodifican con URL de objeto,
que se revocan tras la carga; no se guardan en localStorage ni en una base de datos.

El pie de todos los PNG conserva la firma institucional y sus filetes, sin el usuario de Instagram.
El fondo patrimonial puede elegirse y restaurarse, sin campo de autoría ni crédito impreso en la pieza.
El usuario permanece en la cabecera del editor. En las cuatro variantes de M03, la paginación
se sitúa bajo el filete horizontal, abajo a la derecha: borde de tinta en x=1000, centrada
verticalmente con el escudo del pie. Se miden ascendentes y descendentes reales con Lato de
26 px y se conserva el color de la numeración. No resta altura al contenido; el ajuste de texto
sigue avisando y bloqueando la descarga cuando no cabe.

Los márgenes proceden de `DESIGN.md`: 80 px a los lados, 72 px arriba/abajo en posts,
250/340 px en Stories. El recorte 3:4 de Reel es de 1080 × 1440, centrado a 240 px
de los bordes superior e inferior. M06 añade 80 px dentro del borde superior de ese recorte.
Las guías ayudan a componer; se debe revisar el recorte real en Instagram antes de publicar.

## Comprobaciones locales

```powershell
npm run typecheck
npm run lint
npm run build
npm run dev
```

Abrir `http://127.0.0.1:3103/estudio-redes`.
No necesita variables de entorno, base de datos ni migraciones.

Validar visualmente al editar plantillas, especialmente textos extensos, créditos y ambas
proporciones. Para la salida, comprobar dimensiones del PNG y ausencia de guías.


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


## Fiabilidad del editor · F04–F07 resueltos

Los recursos de cada variante se declaran una sola vez en `variantResources`, en
`src/components/social-studio/model.ts`. El lienzo y el editor consultan esa declaración:
solo aparecen los controles de fotografía principal, fondo patrimonial y velo que afectan
al PNG. El campo `veil` identifica las fotos a sangre; el selector de tres niveles aparece cuando `texture` o `veil` están activos. Las composiciones
sin foto muestran «Esta composición no usa fotografía» y, si existe una foto cargada,
explican que se conserva para volver a usarla. Cambiar de variante conserva foto y encuadre.

La apertura local clasifica los errores de lectura, formato no admitido, imagen dañada y
tamaño excesivo. Los mensajes propios están en castellano e indican elegir otra imagen,
volver a guardarla como JPG o PNG o reducir su tamaño. Se rechazan archivos mayores de
20 MiB, imágenes mayores de 48 megapíxeles y SVG, también cuando se declara como PNG.
Si la apertura falla, se conserva la imagen anterior y el aviso lo explica; esto se aplica
también al fondo. La comprobación de megapíxeles sigue realizándose después de descodificar:
esta corrección no resuelve el riesgo de memoria previo a ese límite señalado en R01.

La validación de contenido y las mediciones del lienzo devuelven problemas con su campo
asociado, sin deducirlo a partir de la redacción del aviso. Cada control afectado lleva
`aria-invalid` y `aria-describedby`, con el mensaje junto al campo. En la agenda se distingue
la cabecera de los actos y se conserva la asociación por fila incluso con cabeceras vacías
o repetidas. La falta de revisión semanal se asocia a su casilla.

El resumen sobre la descarga enlaza al control que permite corregir cada problema y mueve
el foco al activarlo. El botón referencia ese resumen incluso estando desactivado. La región
`aria-live="polite"` anuncia el conjunto de problemas tras 400 ms de pausa; los recuentos
variables de renglones quedan en la lista visual para evitar anuncios por cada pulsación.
No se vacían los avisos de medición mientras se prepara el siguiente fotograma de la misma
variante. El resumen contiene la lista visual y una región viva independiente: solo el texto de
anuncio se comunica automáticamente, sin anunciar las mutaciones de la lista al escribir.

Las cargas de foto local, foto oficial y fondo comprueban su petición vigente antes de
aplicar éxitos, errores o cambios de estado de carga. Retirar una foto, restaurar el fondo
o empezar otro modelo invalida las peticiones pendientes. Retirar/restaurar también está
disponible durante una carga aunque todavía no exista una imagen personalizada.

Verificación del 2 de diciembre de 2026: Chrome en `127.0.0.1:3103`, con Playwright del
directorio temporal de auditoría. Se guardó la referencia inmediatamente antes de la
corrección: las 29 combinaciones libres y las dos láminas de agenda, descargadas de nuevo,
coinciden byte a byte. Se reutilizaron la inyección de `deep.mjs` y el generador de imágenes de
`stress.mjs`. Las pruebas, PNG y registros están en
`C:/Users/balle/AppData/Local/Temp/estudio-redes-audit/`: scripts `f04-f07-matriz.mjs` y
`f04-f07-casos.mjs`, y carpetas `evidence/f04-f07-antes`, `f04-f07-despues` y
`f04-f07-casos`. La accesibilidad se verifica por DOM, mutaciones del anuncio y foco real;
no se certifica una sesión con lector de pantalla ni dispositivos móviles físicos.

## Galería de fondos y velo de tres niveles

En las variantes con fondo patrimonial, abrir «Fondos patrimoniales» y elegir uno de los
cinco botones con miniatura y nombre. La selección se indica con `aria-pressed`; Tab
recorre los botones y Espacio o Intro seleccionan. El foco usa el anillo burdeos del estudio.
Las miniaturas ligeras de 240 × 300 WebP se solicitan al abrir la galería. Los originales
se abren solo al elegirlos; la Capilla Sacramental es la selección inicial, también usada
por la tarjeta del modelo de agenda. Los fondos abiertos se reutilizan en memoria durante
esta pestaña. No se usa un servidor de exportación, almacenamiento persistente ni subida.

El catálogo único es `src/components/social-studio/fondos.ts`. Contiene identificador,
nombre y ruta; las miniaturas se resuelven como
`/images/fondos/miniaturas/<id>.webp`. Para ampliar el catálogo, copiar el original y su
miniatura ligera y añadir una entrada. Se conserva la excepción de ruta de la Capilla
Sacramental en `/images/terceros/`. No hay listas adicionales de fondos en el editor.
La procedencia de los cinco recursos se conserva en [creditos.md](creditos.md).

«Subir uno propio» abre JPG, PNG o WebP local; «Restaurar» vuelve a la Capilla Sacramental
e invalida cualquier carga de fondo pendiente. Un fallo conserva la selección anterior.
El encuadre es cover centrado, con proporción natural. El fondo y el nivel de velo se
comparten entre las dos láminas de agenda, se conservan al cambiar de plantilla y también
al empezar otro modelo o una composición en blanco. La fotografía principal conserva su
comportamiento anterior al empezar de nuevo. Ningún fondo lleva crédito impreso en el PNG.

«Velo burdeos» ofrece Sutil, Medio y Marcado mediante radios nativos: Tab entra en el
grupo y las flechas cambian de nivel. Sutil reduce la presencia de la imagen; Marcado la
aumenta. Medio es el valor inicial y conserva los parámetros y operaciones anteriores.
Se aplica al fondo patrimonial o a las fotos a sangre de M01 y M05 según los recursos de
la variante activa. Se oculta en composiciones sin ninguno de esos recursos.
Los valores y límites de contraste están en la sección «Fondos y velos del estudio» de
[DESIGN.md](../DESIGN.md); los parámetros se centralizan en `velos.ts`.

Verificación de esta entrega (2 de diciembre de 2026): Chrome 158.0.8127.37 en
`127.0.0.1:3103`, mediante Playwright y el botón real «Descargar PNG».
Las 29 combinaciones libres y las dos láminas de agenda con Capilla y Medio coinciden
byte a byte con una referencia guardada antes de editar. Se exportaron y revisaron las
45 combinaciones de cinco fondos × tres niveles × M02 Portada heráldica / M02 Agenda
semanal / M05 Burdeos patrimonial, en 1080 × 1350. M01 y M05 con foto propia produjeron
tres PNG diferentes. Se verificaron peticiones de miniaturas y originales, persistencia,
restauración, errores y cargas tardías, ocultación de controles y teclado con foco real.

Pruebas, hashes, peticiones, PNG e informe en
`C:/Users/balle/AppData/Local/Temp/estudio-redes-audit/evidence/fondos-velo/`.
La hoja de contactos es `hoja-contactos.png`; también hay una versión HTML.
Scripts en el directorio de auditoría: `fondos-matriz.mjs`, `fondos-velo-casos.mjs`
y `fondos-velo-cargas.mjs`. No se certifica uso con lector de pantalla ni móvil físico.
La matriz de nuevos fondos cubre 4:5; la regresión de referencia incluye 9:16 con
Capilla y Medio.

## Modelo «Agenda diaria»

En «Empieza con un modelo», elige «Agenda diaria» para preparar una historia de
1080 × 1920. Empieza en hoy, con fecha castellana, horario del día según temporada
y atención al hermano precargada para revisar. La temporada no cambia automáticamente
por el mes; puedes elegir Invierno o Verano y editar el horario resultante.

Para reutilizar los cultos, prepara primero la agenda semanal en esta pestaña y
después elige el modelo diario. Se guarda en memoria la última semana al salir de
ella. Solo se trasladan los actos del día cuya fecha pertenece a esa semana, sin
duplicar apertura ni atención. Sin una semana coincidente, el bloque de cultos
empieza vacío. Las aperturas excepcionales y la vigencia de la atención se revisan
a mano; no se deducen del horario semanal. Recargar la pestaña borra esta memoria.

Puedes modificar los ocho textos y restaurar cada uno con «Restaurar texto del
modelo». Al cambiar de día se actualizan fecha, apertura y cultos que seguían sin
edición; los cambios manuales se conservan con un aviso. Restaurar usa el día y la
temporada actuales. Elegir otra temporada vuelve a rellenar el horario. Borra un
cuerpo para ocultar su bloque completo. Escribe un culto por renglón y usa * al
principio para destacarlo. Si el contenido no cabe a 32 px, se avisa y se bloquea
la descarga. Se conservan la galería patrimonial y los tres niveles de velo.

Especificación: [agenda-diaria.md](modelos/agenda-diaria.md). La cabecera usa escudo
y emblema parroquial, igual que la semanal; la referencia publicada se adapta a las
zonas seguras de DESIGN.md. El escudo grande y la firma permanecen dentro de ellas.

Verificación en Chrome mediante el botón real «Descargar PNG»: ocho casos de horarios
(lunes, martes, sábado y domingo, Invierno y Verano), todos de 1080 × 1920; jueves
03/12/2026 con los cultos de la semana del 30/11, dentro de zona segura; edición,
restauración con teclado, bloques vacíos y desbordamiento. Regresión de 29 combinaciones
y dos láminas semanales: 31/31 idénticas byte a byte a la captura previa a esta tarea.
Evidencias en `C:/Users/balle/AppData/Local/Temp/estudio-redes-audit/evidence/agenda-diaria/`;
comparación visual en `comparacion-referencia.png`. No se certifica el recorte real
de Instagram ni el uso con móvil físico o lector de pantalla.


## Sacar las siete agendas diarias

En «Agenda semanal», prepara la semana y sus actos y pulsa «Sacar agendas diarias».
El selector de láminas pasa a lunes–domingo. Revisa y edita cada historia; los cambios
solo afectan a ese día. «Restaurar texto del modelo» recupera lo que corresponde desde
la semanal actual. «Volver a la semanal» permite seguir editando la fuente;
«Revisar las siete diarias» vuelve a los borradores conservados.

La apertura se toma de la temporada y la atención es la precarga revisable de la diaria
suelta. Los cultos conservan las ediciones y destacados de los cuadros semanales.
Las aperturas excepcionales y la vigencia de la atención deben revisarse. La plantilla
«Agenda diaria» independiente sigue disponible para días sueltos.

Si modificas la semanal, aparece un aviso: las diarias ya creadas no se actualizan solas.
«Volver a sacar desde la semanal» pide confirmar la pérdida de sus ediciones. El fondo
y el velo sí se comparten directamente, también con un fondo local.

Descarga el día activo o pulsa «Descargar las siete». El navegador puede solicitar
permiso para varias descargas: comprueba que se han guardado los siete PNG. Los nombres
son `agenda-diaria-2026-11-30-lunes.png` … `agenda-diaria-2026-12-06-domingo.png`.
Un día que no cabe a 32 px se señala en el resumen y bloquea el lote; los días válidos
pueden descargarse por separado. Sin subidas, almacenamiento persistente ni dependencias
nuevas. No hay commit, push ni despliegue.

Verificación de esta entrega: `scripts/verificar-diarias-semana.mjs` utiliza Chrome
sobre `127.0.0.1:3103` y el Playwright ya disponible en el instrumental temporal de
auditoría. Puede localizarse con `ESTUDIO_AUDITORIA`; no se instala en el proyecto.
La matriz previa y posterior se genera con `fondos-matriz.mjs serie-antes` y
`fondos-matriz.mjs serie-despues` del mismo instrumental. Las evidencias nuevas están
en `evidence/diarias-semana/`: siete PNG, hoja de contactos, resultados y hashes.
La diaria suelta se compara además con ocho PNG históricos de `agenda-diaria-v2`.
No se verifica Instagram, móvil físico, lector de pantalla ni el diálogo de permisos
de descargas múltiples de un perfil personal de Chrome.

## Secciones tipificadas por día

En la semanal, abre «2 · Semana» y, dentro del día, elige el tipo y pulsa «Añadir sección».
En la diaria están los mismos controles para el día activo. Edita título y texto,
ordena con Subir/Bajar y elimina con Quitar. Los títulos se precargan desde el catálogo
único `src/components/social-studio/secciones.ts`; Otro es libre. Los cuerpos empiezan
vacíos excepto Templo abierto, rellenado por temporada. «Restaurar texto del modelo»
recupera la sección de origen o el valor inicial del tipo, con foco en su texto.

La semanal conserva la transcripción de las líneas históricas y sus destacados sin
pérdida; las nuevas muestran título y texto unidos, con tipos de culto en negrita.
Las diarias copiadas conservan las secciones y sus ediciones independientes. La
atención solo se incorpora si figura ese día en la semanal; no se infiere por ser
martes o jueves. Se elimina el nombre repetido del cuerpo de atención del martes.
Las agrupaciones diarias históricas intactas conservan sus PNG; nuevas y editadas
forman bloques propios. La apertura sigue usando la temporada y requiere revisión
cuando la semanal incluye una apertura extraordinaria.

Desde seis secciones con texto hay un aviso de legibilidad. Si no caben tras reducir
espacios y letra (mínimos de 32 px diarios y 24 px semanales), un aviso identifica el
día y bloquea el PNG o lote; se mantiene intacta la zona del escudo y la firma. Los
márgenes de reserva son 30 px en diaria y 36 px en semanal 4:5, medidos desde el límite
de contenido hasta la caja de dibujo del escudo.

Pruebas en Chrome 158, `127.0.0.1:3103`, fuera del repositorio:
`C:/Users/balle/AppData/Local/Temp/estudio-redes-audit/secciones-casos.mjs` y
`secciones-historica.mjs`. En `evidence/secciones/` quedan resultados, medidas de tinta,
coordenadas y hoja de contactos. La matriz libre y semanal coincide 31/31. La semana
30/11 coincide en dos semanales y seis diarias, también con los 21 actos históricos;
la diaria del martes cambia por la limpieza de contenido solicitada, incompatible con
exigir a la vez sus bytes antiguos. Sin dependencias nuevas ni transferencias de fotos.

### Resultados observados de secciones · 2/12/2026

| Caso | Resultado | Margen de tinta sobre el escudo |
|---|---|---|
| Diaria, una sección | PNG 1080 × 1920, cuerpo 44 px | 299,18 px |
| Diaria, tres tipos | PNG correcto, cuerpo 44 px | 88,98 px |
| Diaria, seis bloques completos | Aviso orientativo y desbordamiento con día; descarga bloqueada | No se dibuja el cuerpo |
| Diaria, ocho tipos | Desbordamiento con día; descarga bloqueada | No se dibuja el cuerpo |
| Diaria, seis tipos sin títulos | Cabe, consejo visible y descarga permitida | 54,18 px |
| Semanal con contenido ajustado | Cuerpo 25 px, títulos 31,25 px; descarga permitida | 47,63 px |
| Semanal saturada | Señala Lunes 30 y bloquea la descarga | No se dibuja el cuerpo |
| Teclado, ambas agendas | Añadir, subir/bajar, editar, quitar y restaurar; foco correcto | Sin cambios de composición |
| Serie con sección nueva | Ensayo copiado y siete descargas recibidas | Medido por historia |
| Temporada, fechas y regeneración | Apertura recalculada; ediciones conservadas; cancelar/confirmar correctos | Sin cambios de reserva |

En todos los casos se comprueban las cajas de tinta y la caja de dibujo del escudo.
Además, los píxeles desde y=1240 en la diaria y desde y=1102 en la semanal coinciden
con sus referencias: escudo, firma, filete y fondo inferior intactos. La comparación
analiza copias decodificadas del PNG; no lee repetidamente el lienzo activo, porque
esa lectura puede cambiar el modo de renderizado de Chrome y alterar la evidencia.
El horario del pie conserva su saliente histórico de tinta de menos de 1 px en x=1000;
no se modifica para preservar los bytes de las piezas aprobadas.

`npm run build`, `npm run typecheck` y `npm run lint`: código 0. Hoja de contactos:
`C:/Users/balle/AppData/Local/Temp/estudio-redes-audit/evidence/secciones/hoja-contactos.png`.
No se han verificado lector de pantalla real, móvil físico, Instagram ni el diálogo
de permisos de descargas múltiples de un perfil personal. Sin commit, push ni despliegue.
