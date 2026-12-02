# Modelo «Agenda diaria»

## Pulido de diseño · reglas vigentes del 2 de diciembre de 2026

Este apartado sustituye las medidas y el desbordamiento del historial siguiente.
Se mantienen las secciones tipificadas, los datos y la edición/restauración.

- Cabecera centrada entre bordes interiores de los signos, reservando 36 px a cada
  uno. Título/signos 80/110 px; si no cabe, **72/96 px**, como en «Agenda diaria».
- Fecha **Cinzel 600, 62 px**, títulos **Cinzel 600, 50 px**, ambos oro claro.
  Se carga explícitamente el peso 600 antes de preparar el estudio. Cuerpos Lato
  44–32 px; títulos en proporción 50/44. Interlineados y límites seguros se conservan.
- Área y=570–1210. Primero separación 88–16 px, después reducción de letra. Inicio
  como máximo en **y=648** (tinta de «Templo abierto» antes de 650); aire sobrante
  repartido entre secciones. Una sección sola queda arriba. «Cargo · horario» pasa
  a renglones limpios sin punto, también en secciones añadidas, sin alterar los campos.
- Escudo inferior: **200 px de alto, 150,44 px de ancho**, y=1240–1440. Filete y=1490:
  **50 px de aire, 33,24 % del ancho**. Firma desde y=1510 en **Lato 700, 32 px,
  tracking 3,84 px (0,12 em)**: «SAGRADA CENA | SEVILLA».
- Si no cabe al mínimo, el contenido se dibuja hasta su límite y un marco HTML señala
  la sección excedida por su nombre. No desaparecen todos los bloques. El marco no
  está en el Canvas ni se exporta. Descarga y lote siguen bloqueados; las otras
  diarias que caben se pueden descargar por separado. El pie conserva su posición.

Casos límite: seis secciones completas exceden el área fija y señalan «Priostía»;
seis secciones breves sin títulos sí caben y se descargan. Se conserva el aviso
orientativo desde seis secciones y el mínimo de 32 px. No se amplía la zona segura.

Las siete diarias cambian a propósito. La referencia de `aaf57ef` permanece intacta.
Evidencias fuera del repositorio en `%TEMP%/estudio-redes-audit/evidence/pulido/`:
descargas reales de Chrome, medidas, casos y hojas antes/después a 1080 y 390 px por
pieza. No se certifican Instagram, móvil físico ni lector de pantalla real.

Medición final de la tinta de cabecera: aire izquierdo **78,35 px**, derecho
**77,62 px** (diferencia de 0,74 px por las métricas de los glifos; caja centrada
en el hueco). Primera tinta de apertura en días breves: **y=648,20**.
Comprobaciones finales: `build`, `typecheck` y `lint` con código 0; `regresion`
con código 1 por 18 cambios previstos, siete de ellos las diarias. Las otras 20
piezas conservan sus bytes y los 38 hashes de la referencia permanecen intactos.

**Historial: secciones tipificadas (2/12/2026).** El apartado de secciones sustituye
los tres bloques fijos y sus ocho campos de edición descritos en el historial siguiente.
Se mantienen las dimensiones, fuentes, firma, escudos, ajuste y mínimos.

Historia de 1080 × 1920, accesible desde «Empieza con un modelo». Usa la composición
M07 y el mismo motor Canvas para miniatura, vista previa y descarga. M07 se ofrece
desde el modelo; las plantillas libres anteriores mantienen sus resultados.

## Composición

La referencia local `Downloads/Hermandad/Historia de agenda diaria.png` aporta la
estructura. Prevalecen las zonas seguras de DESIGN.md: x=80–1000, y=250–1580.
Por eso se desplazan cabecera y firma hacia el interior respecto a la publicación.

- Cabecera Cinzel blanca entre escudo y emblema parroquial, ambos proporcionales y
  de 110 px de alto. Se elige esta pareja por continuidad con la agenda semanal,
  que comparte información de la Hermandad y la parroquia.
- Fecha en Cinzel, capitales con aspecto de versalitas, oro claro del sistema.
- Tres bloques centrados: apertura, atención y cultos y actos. Títulos Cinzel en
  oro claro y cuerpos Lato blancos; sin cajas. Cada acto ocupa uno o varios renglones.
  Un * inicial conserva el destacado en Lato 700, sin imprimir el asterisco.
- Escudo grande de 240 px a partir de y=1240; filete en y=1490 y firma institucional
  «SAGRADA CENA | SEVILLA» desde y=1510. Ningún texto lleva el artículo «La».
- Fondo de la galería patrimonial y los tres velos existentes. Capilla y Medio
  siguen siendo los valores iniciales; se conserva la selección al cambiar de modelo.

Los bloques sin cuerpo se omiten, incluido su título. Un título de bloque vacío
permite dibujar solo su cuerpo. El titular general sigue siendo necesario para
descargar, como en el resto del estudio.

El titular parte de 80 px en y=276, con 102 px de alto disponible; la fecha, de
62 px en y=402, con 144 px disponibles. Ambos se ajustan hasta 32 px y avisan si
no caben. Los signos de cabecera empiezan en y=250 y conservan su proporción.

Los bloques ocupan y=570–1210, dejando 30 px hasta el escudo inferior. Sus títulos
parten de 50 px y sus cuerpos de 44 px. El conjunto se centra verticalmente en
esos 640 px, también cuando solo hay uno o dos bloques. La separación uniforme
entre bloques parte de 88 px y baja de dos en dos hasta 16 px antes de reducir
la letra. Después el cuerpo baja de uno en uno hasta 32 px y los títulos mantienen
la proporción 50/44 (mínimo aproximado de 36,36 px). Interlineados: 1,2 en títulos
y 1,3 en cuerpos; separación tras título: 12 px. No se reserva una separación
adicional tras el último bloque. Los bloques vacíos no ocupan espacio.

La medición y el dibujo comparten líneas, fuentes y pesos. Si no cabe al mínimo,
el cuerpo completo se omite, aparece un aviso asociado al bloque más largo y se
bloquea la descarga. La firma conserva sus 28 px y sus coordenadas anteriores.

## Datos, sesión y edición

El día inicial es hoy según la fecha local del navegador. La fecha se escribe en
castellano, sin año: «Martes 1 de diciembre». Invierno es la temporada inicial del
estudio; al pasar desde una agenda semanal se conserva la temporada elegida.
No se deduce la temporada del mes.

`horarioDia` interpreta directamente los renglones de `temporadas` en `modelos.ts`:
L, M, X, J, V, S, D y rangos inclusivos como X-V o X-S. Añade « h» al horario y
normaliza «cerrado» a «Cerrado». El selector de temporada vuelve a rellenar el horario,
también si estaba editado, igual que el selector de la agenda semanal.

Al salir del modelo semanal se conserva en memoria el lunes y los siete textos de
actos, independientes de sus cabeceras editadas. La agenda diaria solo incorpora
atención y actos cuando el día pertenece a esa misma semana. Las líneas que empiezan
por «Atención al hermano» o «Secretaría y Mayordomía» se trasladan al cuerpo de
«Atención al hermano», sin repetirse en «Cultos y actos». Se conserva el texto completo,
el orden y el destacado inicial con *. Si hay varias líneas de atención, se conservan
todas en su bloque. Las líneas de «Templo» se excluyen de los cultos; los demás actos
conservan su orden y destacados. Sin semana coincidente, atención y cultos quedan
vacíos. No hay persistencia al recargar ni consultas al servidor.

Decisión conservadora: la apertura procede siempre de la temporada, incluso si una
línea semanal describe una apertura extraordinaria. Debe revisarse y editarse para
ese día. La atención solo se rellena cuando las líneas de ese día en la semanal
contienen una atención reconocida. No se infiere del horario del templo ni del día
de la semana. Sin esa línea, el cuerpo queda vacío y no se dibujan cuerpo ni título.
En la diaria suelta sin semanal en sesión, empieza vacío; «Ej.: Hermano Mayor,
Mayordomía y Secretaría · 19:30-21:30 h» es solo la sugerencia del campo y no se imprime.
Se mantiene el reconocimiento conservador de las dos denominaciones anteriores;
otras líneas permanecen en cultos para evitar reclasificar actos ambiguos.

Los ocho textos son editables y tienen «Restaurar texto del modelo» cuando cambian.
La restauración utiliza día, temporada y semana disponibles en ese momento y devuelve
el foco al campo. Al cambiar de día se recalculan fecha, apertura, atención y cultos solo si
conservaban el valor generado anterior. Las ediciones manuales permanecen y el estado
avisa de qué campos revisar; restaurarlos reactiva su actualización automática.
Los títulos se conservan al cambiar de día. La atención editada a mano también se
conserva con aviso; restaurarla recupera la línea semanal de ese día o el cuerpo vacío
y reactiva la actualización automática. La descarga se llama
`AAAA-MM-DD_Agenda-diaria_dia.png`. Todo se procesa en el navegador.

## Verificación del 2 de diciembre de 2026

Prueba en Chrome sobre `127.0.0.1:3103`, mediante Playwright y el botón real
«Descargar PNG». Evidencias y script en
`C:/Users/balle/AppData/Local/Temp/estudio-redes-audit/`:
`agenda-diaria.mjs` y `evidence/agenda-diaria/`.

Se comprueban lunes 30/11, martes 01/12, sábado 05/12 y domingo 06/12 de 2026 en
Invierno y Verano: ocho PNG de 1080 × 1920 con horarios esperados. Se comprueban
ediciones, cambio de fecha, los ocho botones de restauración con teclado y foco,
bloques vacíos y desbordamiento con descarga bloqueada. Las cajas de tinta de todos
los textos exportados quedan dentro de x=80–1000, y=250–1580.

La semana del 30/11 usa los 21 actos documentados en la auditoría de fase 2.
El jueves 03/12 incorpora tres cultos, dos destacados, y cabe con cuerpo de 36 px
en la revisión de escala; los títulos son de aproximadamente 40,91 px.
Las dos líneas de apertura excepcional se revisan aparte conforme a la regla anterior.
La comparación de las 29 combinaciones libres y dos láminas semanales antes y después
da 31/31 PNG idénticos byte a byte (Capilla, Medio y mismos datos).

Comparación visual lado a lado: `evidence/agenda-diaria/comparacion-referencia.png`;
izquierda, referencia publicada; derecha, adaptación al sistema. La tipografía,
el fondo y las posiciones se adaptan a DESIGN.md. No se certifica el recorte real
en Instagram, un móvil físico ni un lector de pantalla.

## Revisión de escala del 2 de diciembre de 2026

Verificación con Chrome 158.0.8127.37 en `127.0.0.1:3103`, mediante el botón real
«Descargar PNG». Script: `agenda-diaria-v2.mjs` en el directorio temporal de auditoría;
PNG, medidas de tinta y resultados en `evidence/agenda-diaria-v2/`.

| Caso | Resultado observado |
|---|---|
| Lunes 30/11, Invierno y Verano | Cerrado; dos PNG correctos de 1080 × 1920 |
| Martes 01/12, Invierno y Verano | 11:30–13:30 y 18:00–21:00 h; dos PNG correctos |
| Sábado 05/12, Invierno / Verano | 10:30–13:30 y 19:00–21:00 / 18:00–21:00 h; dos PNG correctos |
| Domingo 06/12, Invierno / Verano | 11:00–14:00 / 11:30–13:30 h; dos PNG correctos |
| Jueves 03/12 con tres cultos | Cuerpo 36 px, títulos ≈40,91 px, separación 16 px; cabe sin recorte |
| Bloques vacíos | Se omiten cuerpos y títulos |
| Límite de letra | 14 renglones de prueba caben a 32 px; 15 bloquean y omiten todo el cuerpo |
| Edición y restauración | Conservación de ediciones; ocho restauraciones con teclado y foco correctas |
| Fondos, velos y miniatura | Tres velos distintos; miniatura idéntica al lienzo inicial |
| Regresión regenerada | 29 combinaciones libres y dos láminas semanales: 31/31 idénticas byte a byte |

En todos los PNG diarios se comprobaron las cajas de tinta dentro de la zona segura
y tamaños de texto de al menos 32 px, salvo la firma, conservada en 28 px.
Con poco contenido se centra el conjunto en el espacio de bloques, sin ampliar
artificialmente la separación por encima de 88 px.

La matriz se volvió a descargar con `fondos-matriz.mjs diaria-v2` y se comparó con
`evidence/fondos-diaria-antes/`. En una ejecución inicial aparecieron diferencias
limitadas al emblema parroquial en tres PNG; las dos ejecuciones posteriores con
el renderizado definitivo coincidieron 31/31. No se ha identificado la causa de
esa diferencia transitoria ni se ha cambiado el renderizado semanal.

Comparación completa a igual escala (50 % en ambas imágenes):
`C:/Users/balle/AppData/Local/Temp/estudio-redes-audit/evidence/agenda-diaria/comparacion-referencia-v2.png`.
No se han verificado Instagram, un móvil físico ni un lector de pantalla.

Controles finales: `npm run build`, `npm run typecheck` y `npm run lint`, todos con
código de salida 0. Manifiesto SHA-256 de los 31 pares en
`evidence/agenda-diaria-v2/regresion-sha256.json`. Sin dependencias nuevas,
commit, push ni despliegue.


## Serie derivada de una agenda semanal

La acción «Sacar agendas diarias» de la semanal reutiliza este modelo siete veces,
con los mismos datos, composición, ajuste y mínimo de 32 px. La diaria suelta sigue
estando disponible y conserva su comportamiento y nombre de descarga.

Cada historia tiene ocho campos editables independientes. Restaurar usa la fecha de
la historia, la temporada y los actos actuales de la semanal; no modifica la semanal
ni las demás historias. Un cambio de semana no cambia por sí solo las fechas de la
serie existente. La regeneración confirmada crea las siete fechas nuevas.

La apertura por temporada, la atención tomada exclusivamente de las líneas del día
y el filtrado de líneas de apertura y atención siguen las reglas anteriores. Las cabeceras semanales editadas no alteran
la asignación de los actos a cada día. Fondo y velo se comparten con la semanal.

La serie ofrece descarga por día y conjunta con nombres
`agenda-diaria-AAAA-MM-DD-dia.png`. Los avisos de ajuste identifican el día; un fallo
bloquea el lote completo, pero permite exportar los otros días por separado.
La confirmación de regeneración y el aviso de origen cambiado se describen en
[agenda-semanal.md](agenda-semanal.md#siete-historias-diarias-desde-la-semanal).

## Corrección de contenido de atención del 2 de diciembre de 2026

Esta regla sustituye la precarga universal de atención descrita en las verificaciones
históricas anteriores. Los PNG diarios anteriores con aquella precarga no son una
referencia de igualdad para el contenido corregido. La composición Canvas, firma,
fuentes y zonas seguras no cambian.

Las pruebas adaptadas se guardan fuera del repositorio en
`C:/Users/balle/AppData/Local/Temp/estudio-redes-audit/verificar-diarias-semana.mjs`;
evidencias en `evidence/diarias-semana-atencion/`. Se ejecuta una copia adaptada de
`scripts/verificar-diarias-semana.mjs`, conservando el instrumental histórico del repositorio.

| Caso verificado | Resultado |
|---|---|
| Lunes cerrado y miércoles, viernes, sábado y domingo sin atención | Cuerpo vacío; título y cuerpo ausentes del PNG |
| Martes | Texto completo de «Atención al Hermano…» de la semanal |
| Jueves | «Secretaría y Mayordomía 19:30-21:30 h» de la semanal |
| Cultos y actos | Sin duplicar ninguna línea de atención |
| Diaria suelta sin semanal | Vacía en ocho combinaciones de fecha y temporada; ejemplo solo en el campo |
| Diaria suelta con semanal | Siete días correctos; otra semana sin atención ni cultos heredados |
| Edición y restauración | Conserva cambios manuales; restaura texto semanal o vacío con foco en el campo |
| Descarga individual y conjunta | Siete PNG de 1080 × 1920; bytes coincidentes entre ambas descargas |
| Tinta y zonas seguras | Dentro de x=80–1000, y=250–1580; cuerpos de al menos 32 px y firma conservada |
| Regresión regenerada antes y después | 29 combinaciones libres y dos láminas semanales: 31/31 idénticas byte a byte |

Hoja nueva: `evidence/diarias-semana-atencion/hoja-contactos.png`; resultados y
medidas de tinta por día en esa misma carpeta; hashes en `regresion-sha256.json`.
Matrices descargadas mediante `fondos-matriz.mjs atencion-antes` y
`fondos-matriz.mjs atencion-despues`, en las carpetas temporales
`evidence/fondos-atencion-antes/` y `evidence/fondos-atencion-despues/`.
`npm run build`, `npm run typecheck` y `npm run lint` terminan con código 0.
No se han hecho commit, push ni despliegue.

## Secciones tipificadas y compatibilidad

La diaria usa una lista ordenada de secciones (`tipo`, `titulo`, `texto`, identificador
estable) en lugar de limitarse a tres campos de cuerpo. Catálogo único en `secciones.ts`;
editor compartido con la semanal en `SectionEditor.tsx`. Cada sección admite elegir
tipo, editar título y texto multilínea, subir, bajar, quitar y restaurar. Los tipos
precargan un título editable; Otro deja el título libre. Templo abierto empieza con el
horario de temporada del día; los demás cuerpos empiezan vacíos. La diaria suelta sin
semana coincidente solo tiene inicialmente la apertura, sin atención inferida.

«Sacar agendas diarias» copia las secciones de cada día y mantiene la independencia
de los borradores. La atención solo aparece si existe en el origen. En la migración,
el martes elimina el nombre ya presente en el título y los paréntesis exteriores:
«Hno. Mayor, Mayordomía y Secretaría · 19:30-21:30 h». La semanal conserva la línea exacta.
La restauración usa el día y temporada actuales y la semanal coincidente disponible;
las secciones añadidas restauran su título de tipo y cuerpo vacío (horario en Templo).
Cambiar de fecha conserva las secciones editadas con aviso y actualiza las generadas
intactas; cambiar temporada rellena las aperturas.

Para conservar los PNG aprobados, las líneas históricas intactas de atención y de
cultos mantienen sus agrupaciones editoriales anteriores. En la migración histórica,
Secretaría y Mayordomía conserva el bloque de atención y las líneas adicionales de
Templo quedan sin cuerpo diario; una apertura muestra el horario de temporada. Los
tipos y transcripciones completos permanecen en la lista. Las secciones nuevas o
editadas usan un bloque propio de título oro claro y cuerpo blanco. Cuerpo vacío
omite el bloque, como antes; se puede dejar el título vacío y mostrar solo el texto.

El límite de contenido sigue en y=1210, dejando **30 px fijos** hasta el escudo en
y=1240. Separación de 88 a 16 px y después cuerpo de 44 a 32 px; nunca se mueven escudo,
firma ni filete. Si no cabe, se señala el día y la sección más larga, se omite el cuerpo
con aviso y se bloquean descarga individual y lote. Desde seis secciones con texto se
anuncia «una historia con más de seis bloques se lee mal; considera dividirla».
Este aviso orientativo permite descargar si el contenido cabe.

Pruebas fuera del repositorio: `C:/Users/balle/AppData/Local/Temp/estudio-redes-audit/`,
scripts `secciones-casos.mjs` y `secciones-historica.mjs`, evidencias en `evidence/secciones/`.
Se comprueban 1, 3, 6 y 8 secciones de tipos distintos, seis secciones que caben con
aviso, bloqueo por exceso, teclado y foco, transferencia semanal y siete descargas.
La comparación de la semana del 30/11 preserva seis diarias y las dos semanales; el
martes cambia por la corrección de contenido pedida. Se comprueba también la semana
histórica de 21 actos, incluidos los dos destacados y apertura extraordinaria del jueves.
La igualdad completa de las siete diarias sería incompatible con limpiar el martes.
No se certifican Instagram, móvil físico ni lector de pantalla real.
