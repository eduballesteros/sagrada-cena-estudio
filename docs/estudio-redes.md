# Estudio de Redes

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
centradas de M02/0, M06, M07 y M08. En M07 se mantiene el escudo editorial
grande de 200 px, ahora en y=1390–1590, y los actos disponen de y=570–1360;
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


## Memoria de imágenes · R01 · 3 de diciembre de 2026

Fotos, logotipos y fondos locales se abren en una cola común, sin subidas.
La lectura del ArrayBuffer y las decodificaciones se ejecutan de una en una.
Una petición nueva invalida las anteriores; las pendientes no empiezan. Una
operación nativa ya iniciada termina antes del siguiente turno y se descarta.
JPEG (SOF), PNG (IHDR) y WebP (VP8, VP8L, VP8X) se comprueban antes del decode:
máximo 20 MiB y 48.000.000 píxeles. Una cabecera ilegible se rechaza. El mensaje
pide reducir dimensiones o volver a guardar el archivo; un fallo conserva la
foto anterior. Los errores de tareas sustituidas no se anuncian.

El lado mayor de trabajo se limita a 6336 px: 1920 × zoom máximo 3 × margen
1,10. Se mantiene la proporción, sin ampliar imágenes pequeñas. Las grandes
usan createImageBitmap con reducción de alta calidad; el bitmap se dibuja
directamente, sin PNG intermedio. Se lee también la orientación EXIF en JPEG,
PNG y WebP para conservar la proporción tras el giro. El zoom y positionX/positionY siguen siendo
coordenadas relativas por formato: arrastre, rueda y pellizco no cambian.
Las dimensiones del PNG final se conservan. Una foto excepcionalmente panorámica
debe revisarse con su encuadre final al zoom máximo. No se promete identidad de
píxeles para fotos grandes remuestreadas; las menores y oficiales no se remuestrean.
Si falta createImageBitmap, se reduce con canvas y PNG local y se vacía el canvas;
ese camino puede necesitar más memoria transitoria para la primera decodificación.

Las URL temporales se revocan siempre, también en error o sustitución. Los
ImageBitmap descartados se cierran con close(); los vigentes se cierran al
sustituirlos, retirarlos o desmontar su editor. Se libera el src de las imágenes
locales HTML retiradas; los recursos oficiales compartidos no se destruyen.
El navegador decide cuándo devolver sus reservas al sistema: no se promete
recuperación inmediata de RAM ni borrado forense.

Medición headless con Chrome, servidor previo 3103 reutilizado, un navegador
por prueba y cerrado al terminar. Tres JPEG sintéticos de 8000 × 6000 (48 MP),
con el mismo guion antes y después; métricas de CDP, performance.memory y suma
de WorkingSet64 de los renderizadores identificados por CDP. Bytes exactos:

| Medida | Antes | Después |
|---|---:|---:|
| Residente inicial | 490.684.416 | 286.547.968 |
| Residente tras tres cargas | 731.897.856 | 497.119.232 |
| Incremento residente | 241.213.440 | 210.571.264 |
| JS usado final (performance.memory) | 20.261.469 | 28.350.776 |
| Raster vigente RGBA estimado | 192.000.000 | 120.434.688 |

La residente final baja de 698,0 a 474,1 MiB; el incremento baja un 12,7 %.
Los estados iniciales difieren por compilación/cachés del servidor de desarrollo;
no son una medida aislada de la memoria nativa de la foto ni un ensayo en móvil
con poca RAM. El heap JS no incluye todos los bitmaps y sube en esta ejecución.
Las muestras intermedias no constituyen un pico continuo. Evidencia y método:
`%TEMP%/estudio-redes-audit/p22-r01/memoria-{antes,despues}.json` y
`node scripts/memoria-r01.mjs antes|despues` (cada ejecución cierra el navegador).

Prueba reproducible: `node scripts/pruebas-r01.mjs`, después de generar la foto
con el guion de memoria. Comprueba tres cabeceras gigantes antes del decode,
tres cargas separadas 20 ms, concurrencia máxima uno, solo último bitmap,
cero URL de carga pendientes, encuadre por arrastre, PNG 1080 × 1350 y retirada.
Prueba además JPEG girado por EXIF, los tres formatos pequeños sin reducción
y la alternativa sin createImageBitmap con un panorama de solo 6400 × 64 px.
La URL de descarga se revoca en su plazo propio de 60 s. Evidencias y hoja:
`%TEMP%/estudio-redes-audit/p22-r01/`. Referencia conservada, sin regeneración.

## Culto con Titular · dirección A · 3 de diciembre de 2026

Norma vigente; sustituye todas las composiciones históricas de Culto de este documento.
Fotografía del Titular a sangre, cover, sin hornacina ni panel opaco; base chapel
cuando falta foto. Claro y oscuro comparten datos, foto, crédito y nivel de velo;
zoom (desde 1) y posición inicial 18 % independientes por formato. M01 libre no cambia.

Bloque centrado en x=90, ancho 900, anclado en y=1054/1356 y creciendo hasta
el mínimo y=560/820. Acto Cinzel 600 en mayúsculas de 64–40/74–44 px;
Titular Cormorant cursiva de 46–32/52–34 px. Subtítulo opcional, divisor con rombo,
fecha | hora Lato 700, actos con día en negrita y templo cursivo. Se omiten vacíos;
el divisor solo existe entre dos grupos con contenido. El exceso bloquea descarga.

Velo continuo adaptativo desde max(420/660, primera tinta−180), transparente al
inicio y con el alfa Sutil/Medio/Marcado antes de la primera tinta. Oscuro profundo
hacia nocturno; claro papel, con tinta en el templo. Para proteger también el
separador oro como texto, alcanza al menos 0,96 antes de los datos y en el pie;
es un refuerzo de contraste sobre el trazado aprobado. Cabecera con velo local,
sin filete, remates sin perímetro. Firma común, crédito y zonas seguras intactos.
Selector de velo visible en ambos temas; fondos patrimoniales ocultos en Culto.

Los datos editoriales siguen vacíos al abrir según P01. Las comprobaciones de
«datos por defecto» cargan expresamente la muestra orientativa del modelo, sin
precargarla en el editor. Edición desde el lienzo y diálogo de cambio conservados.
Especificación: [culto-titular.md](modelos/culto-titular.md). Evidencia: `%TEMP%/estudio-redes-audit/culto-a/`.


## Elección y contenido contextual · P01 · 3 de diciembre de 2026

La galería indica «Úsala para…» en cada tarjeta y conserva los códigos M01–M08
y M02B. Sus miniaturas se dibujan con el motor local y muestras separadas del
estado editable. Abrir una tarjeta no copia las muestras al formulario.

Las etiquetas explican el papel editorial de cada campo y variante: fecha y hora
y lugar y predicador en M01; texto del comunicado y firma o referencia en M02B;
frase o cita y fuente en M05. Los modelos guiados mantienen sus nombres específicos.
Cada campo de contenido indica «obligatorio» u «opcional» mediante texto; los
controles obligatorios también lo comunican programáticamente. Las ayudas de fecha
y extensión se asocian mediante `aria-describedby` y nunca se incluyen en el valor.
La longitud recomendada orienta la redacción; el ajuste real del motor sigue
decidiendo si cabe la pieza. La selección desde el lienzo utiliza las etiquetas
nuevas y conserva los identificadores y el retorno del foco de P04.

M02 permite añadir actos con campos de día y descripción, quitarlos y ordenarlos
con Subir/Bajar. El desplegable «Pegar sintaxis con |» conserva el formato anterior.
La semanal guiada conserva siete días con secciones editables, «Añadir acto»,
Subir/Bajar y Quitar; también admite pegar la semana completa. La diaria utiliza
las mismas secciones. La serialización, el dibujo, las firmas, las zonas seguras
y los tamaños de salida se conservan.

Los datos editoriales empiezan vacíos: fechas, horarios, nombres, autores y datos
del acto se introducen expresamente. Los títulos estructurales «Agenda» y «Agenda
semanal» identifican el tipo de pieza. La fecha solo se genera después de elegirla;
el horario estacional exige elegir o aplicar expresamente la temporada revisada.
Las restauraciones vacían el dato editorial o recuperan la fecha elegida, sin
introducir ejemplos. Las fotografías permanecen en el navegador. El diálogo común
sigue ofreciendo conservar o descartar el trabajo al cambiar de plantilla.

Verificación reproducible: `node scripts/pruebas-p01.mjs`, con un solo navegador
headless y después de compilar. Comprueba escritura de varios días sin `|`, orden,
borrado, accesibilidad, datos iniciales, P04, diálogo y anchura de 390 px. Compara
el PNG antes/después de cambiar exclusivamente ayudas HTML y registra la tinta del
Canvas para comprobar que no recibe ayudas ni muestras. Evidencias y hoja en
`%TEMP%/estudio-redes-audit/p01/hoja.html`. No sustituye una prueba con lector de
pantalla o móvil físicos. La regresión usa ahora identificadores de campo estables
y carga explícitamente los mismos datos históricos; 38/38 PNG idénticos, sin
regenerar la referencia posterior al cambio.

Este apartado sustituye las instrucciones históricas de precarga y restauración
de muestras que aparecen más adelante.

## Evento externo

Modelo editorial claro inicial, con conmutador Claro/Oscuro, identidad integrada y
logotipo colaborador local. Publicación 1080 × 1350 e Historia 1080 × 1920, con
textos compartidos y encuadres propios. Firma y zonas seguras comunes
intactas. Fotografía rectangular sin textos; patrimonio con velos continuos.
Especificación en [evento-externo.md](modelos/evento-externo.md).


## Modelo Domingo y oración

En la galería, elige Domingo y oración, introduce fecha y cita aprobada, revisa el
domingo y la referencia y añade opcionalmente oración y cierre. Claro/Crema editorial
y Oscuro/Burdeos patrimonial comparten los textos. Una lámina o dos (cita y oración),
con descarga individual o conjunta. Exceso bloqueado con sugerencia de dividir.
Fondos del catálogo o propios en el navegador; nunca se suben. Restauración por campo
con retorno del foco. [Especificación](modelos/domingo-oracion.md).


Domingo y oración también ofrece Historia 1080 × 1920, x=80–1000, y=250–1580,
con cuerpos mayores, margen inicial de 130 px y más aire. El exceso con oración
activa dos historias seguidas, conservando textos y encuadres por formato.
Los nombres de las dos historias incluyen «historia» para distinguirlas del carrusel.


## Modelo Crónica

En «Empieza con un modelo», Crónica resume un acto celebrado con una portada y hasta
cinco fotografías locales en 4:5 y 9:16. Selecciona fecha y revisa título y fecha visible;
añade fotos, ajusta cada encuadre y crédito. Se pueden retirar fotos adicionales y
aplicar un crédito común. Claro/Oscuro y los tres velos se comparten por carrusel.
El selector de formato conserva el trabajo y cada foto guarda un encuadre independiente
para publicación e historia. La composición vertical respeta y=250–1580 y usa letra mayor.
Sin paneles opacos: la foto conserva detalle bajo transiciones suaves de identidad.
Las fotos adicionales solo muestran paginación y crédito. Los textos se restauran
con su botón, y una foto ausente o un texto excesivo bloquean la descarga. El botón
«Descargar carrusel completo» prepara todos los PNG antes de descargarlos.
Nada se sube ni se guarda al cerrar la pestaña. [Detalles y pruebas](modelos/cronica.md).

## Modelo Convocatoria

Disponible en «Empieza con un modelo», con miniaturas de publicación e historia
generadas por el motor común. Destino ambos, recomendado 4:5, variante única burdeos.
El selector de formato conserva el contenido y ofrece 1080 × 1350 y 1080 × 1920.

Elegir el día del acto y editar título, fecha visible, hora, lugar y texto breve.
La frase institucional también es editable. Hora, lugar y texto breve empiezan
vacíos para introducir datos confirmados. Los lugares frecuentes son sugerencias;
se admite cualquier otro. Todo campo vacío se omite de la composición.

«Restaurar texto del modelo» recupera el valor inicial o la fecha del selector
actual y devuelve el foco. Cambiar el día conserva una fecha editada manualmente
y muestra un aviso. El título se ajusta hasta 40 px sin partir palabras; si no cabe,
se avisa y se bloquea la descarga. Fondo liso por defecto, con fondos patrimoniales
y velos existentes opcionales. Firma centrada «SAGRADA CENA | SEVILLA».

Descargar cada formato con «Descargar PNG». Ejemplos:
`convocatoria-publicacion-2026-12-04-4-5.png` y
`convocatoria-historia-2026-12-04-9-16.png`. La fecha procede del selector.
No se añade ninguna subida de fotografías ni dependencia.
Especificación y pruebas en [convocatoria.md](modelos/convocatoria.md).

**Edición de agendas vigente:** ahora cada día se edita mediante secciones tipificadas;
el apartado final sustituye las instrucciones históricas sobre cuadros de actos y
los bloques diarios fijos.

Herramienta de comunicación para `@sagradacenadesevilla`, accesible en `/estudio-redes`.
Es una aplicación independiente de la web pública, con metadatos
`noindex, nofollow, noarchive`. No aparece en la navegación pública ni en el sitemap.
Esta separación no añade autenticación: quien conozca la dirección puede abrir la herramienta.
No guarda contenidos ni permite consultar datos del panel.

## Destinos y formatos vigentes · 2 de diciembre de 2026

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
6. Descargar el PNG con el nombre mostrado junto al botón; véase el convenio de nombres vigente.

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
solo a la activa: `agenda-semanal-publicacion-AAAA-MM-DD-01-portada-4-5.png` y `agenda-semanal-publicacion-AAAA-MM-DD-02-semana-4-5.png`,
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
son `agenda-diaria-historia-2026-11-30-9-16.png` … `agenda-diaria-historia-2026-12-06-9-16.png`.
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

## Verificación de destinos · 2 de diciembre de 2026

`npm run build`, `npm run typecheck` y `npm run lint`: código 0.
Chrome headless sobre 127.0.0.1:3103: 137 comprobaciones del recorrido y tres
transiciones adicionales entre semanal y diarias, correctas. Un solo navegador
headless cada vez, cerrado en `finally` al terminar.

| Casos | Resultado |
|---|---|
| Etiquetas de modelos, plantillas y variantes | Correctas |
| Filtro con ratón, teclado y recarga | Correcto; conserva preferencia |
| M06 y diaria sin 4:5; semanal sin 9:16 | Correcto |
| Ajuste de formato por plantilla, variante y paso semanal/diarias | Aviso y recomendado correctos |
| 28 combinaciones disponibles de plantillas, dos láminas semanales y diaria suelta | Nombres previstos; descarga idéntica a su lienzo |
| Lote de siete diarias | Siete nombres correctos y bytes idénticos a referencia |
| Regresión de 29 combinaciones históricas, dos semanales y siete diarias | 38/38 idénticas byte a byte; código 0 |
| Capturas a 1440 y 390 px | Revisadas; sin desbordamiento horizontal en móvil |

La referencia existente del estado 1816023 se conserva sin regenerar. El caso histórico
M02/2 en 9:16 sigue comprobándose: el guion de regresión añade esa opción únicamente
al DOM de la prueba, sin habilitarla en el producto ni introducir vías de prueba en él.
Se adapta también el localizador de la tarjeta al nuevo texto accesible con etiqueta.

Pruebas fuera del repositorio: `%TEMP%/estudio-redes-audit/destinos-casos.mjs`
y `destinos-transiciones.mjs`. Evidencias: `evidence/destinos/casos.json`,
`transiciones.json`, PNG descargados y capturas en ese mismo directorio temporal.
La comparación de regresión permanece en `regresion/actual` frente a `regresion/referencia`.
No se han verificado Instagram en directo, móvil físico ni lector de pantalla real.
Sin nuevas dependencias, commit, push ni despliegue.

## Culto con Titular

En «Empieza con un modelo», elige Culto con Titular. Revisa los datos orientativos,
selecciona la fecha y una fotografía local o del archivo. Todos los textos admiten
edición y restauración por campo; una fecha manual se conserva con aviso. Ajusta
foto y velo. Alterna «1 · Publicación 4:5» y «2 · Historia 9:16» para descargar
ambas; cada lámina conserva su encuadre y comparte los textos del culto. Véase [la ficha](modelos/culto-titular.md).


## Modelo Evento con inscripción

Modelo claro con fotografía opcional, precios por grupo, horarios, pago y límite.
Una lámina o carrusel de dos; sello opcional en ambas páginas sin desplazar datos.
Publicación 4:5 e Historia 9:16, recomendado 4:5 por encargo directo. Composiciones
propias; firma y paginación del motor común, sin cambios de M04 libre.
Campos editables y restaurables; exceso al mínimo bloquea la descarga y propone
carrusel. Especificación en [evento-inscripcion.md](modelos/evento-inscripcion.md).


## Campaña

La galería incorpora [Campaña](modelos/campana.md): lotería, caridad y recogidas, con datos editables y restaurables, imagen opcional local, Claro/Oscuro y fondos patrimoniales con tres velos. Introducir lema y fecha aprobados antes de descargar.


## Edición desde el lienzo · P04

Haz clic o toca un bloque de texto de la vista previa para ir al campo que lo
controla, con el cursor dentro y un resaltado temporal. También puedes recorrer
los botones «Editar …» con Tab y activarlos con Enter o Espacio. El campo con
foco resalta su bloque; pasar el ratón o enfocar un bloque muestra su contorno.
Los bloques vacíos y los elementos sin campo propio, como firma y microcabecera,
no ofrecen selección. Las filas semanales llevan a la sección del día de origen.

Hasta 900 px, alterna **Editar / Revisar**. Cada vista conserva su desplazamiento;
volver a Editar recupera el último campo y su cursor. Tocar un bloque en Revisar
abre Editar y centra ese campo. No hay miniatura fija sobre el teclado.
La revisión conserva los selectores de lámina y las guías; la descarga sigue en
Editar con sus validaciones habituales.

La selección es HTML, fuera del canvas y del PNG. No permite escribir encima,
arrastrar, mover ni ampliar la composición. El motor conserva las dimensiones,
zonas seguras y firma. Las fotos y los textos permanecen en el navegador.
El desplazamiento respeta la preferencia de movimiento reducido.

### Contrato del motor y comprobación

`renderComposition` y los dibujantes de los modelos devuelven `ResultadoDibujo`:
la lista habitual de incidencias, con la propiedad `cajas`. Cada caja contiene
`{ campo, x, y, ancho, alto }` en píxeles de salida. `textoConCaja` obtiene la tinta
con `measureText` junto a `fillText`, usando la misma fuente, tracking, alineación
y línea base. Agrupa los renglones de cada campo sin redibujar el bitmap.
Los identificadores de sección viajan con la transcripción histórica; las cajas
se invalidan mientras el dibujo actual no está listo. No hay tabla de posiciones
en el editor. `EspacioEdicion` y `SeleccionLienzo` se comparten por los cinco editores.

Recorrido local: `node scripts/prueba-lienzo.mjs`, con el servidor en 3103 y
Playwright en `%TEMP%/estudio-redes-audit/node_modules`. Abre un solo navegador,
usa datos de prueba y guarda resultados, capturas y `contactos.html/png` en
`%TEMP%/estudio-redes-audit/lienzo/`. No ejecutar junto con build. El recorrido
headless complementa la revisión con teléfono, teclado virtual y lector de pantalla
reales, que sigue pendiente. La regresión PNG usa `npm run regresion` y conserva
la referencia previa cuando hay diferencias.


Verificación de P04 (3 de diciembre de 2026): build, typecheck y lint correctos;
regresión final 38/38 idénticas byte a byte, sin regenerar la referencia. Recorrido
principal: 58 casos y 328 bloques; comprobación adicional de sello y carrusel de
Evento y retorno en tableta: cuatro casos y 20 bloques. Clic, foco inverso, teclado,
tacto, cursor y scroll comprobados en headless; vistas de 390 y 820 px. Ninguna
petición de subida. Contraste del contorno sobre las superficies de ambos temas:
mínimo 6,26:1. Capturas y hoja en `%TEMP%/estudio-redes-audit/lienzo/`.

## Cambio de plantilla con trabajo en curso · 3 de diciembre de 2026

Resuelto el punto 10 de Comunicación. El aviso anterior se insertaba después de toda la
galería: en la reproducción móvil su borde superior quedó a 1.787 px de la ventana
de 844 px. El modelo no cambiaba hasta confirmar allí, por lo que parecía bloqueado.
Además, se confundían los datos orientativos de un modelo recién abierto con trabajo
editado. Los cinco editores independientes usaban confirmaciones del navegador.

`CambioTrabajo.tsx` comparte la comparación con el estado inicial y un diálogo nativo
modal entre galería, tarjetas, selectores de plantilla y variante y los cinco editores.
El diálogo se sitúa junto al disparador, limitado al área visible. Indica la pérdida
de textos, fotografías y láminas y recuerda descargar antes. Ofrece «Conservar mi
trabajo» y «Descartar y cambiar a <nombre>». Escape conserva; Tab y Mayús+Tab permanecen
dentro; el foco vuelve al control que pidió el cambio. El nombre y la descripción
están asociados para lectores de pantalla. No hay `window.confirm` en estos recorridos.

Sin diferencias respecto al estado inicial se cambia directamente, también si se
restaura exactamente un campo. Descargar no convierte una pieza editada en su estado
inicial. Se comparan todas las láminas y encuadres, incluso los ocultos; cambiar de
lámina o alternar Editar/Revisar no modifica el contenido. El descarte vacía el trabajo
anterior y no recupera antiguos borradores al volver a otra plantilla. La semana en
sesión sigue disponible como fuente para generar agendas diarias.

«Empezar de nuevo» está en una barra persistente común, también en Revisar en móvil.
Usa el mismo diálogo y restablece el editor actual. La modalidad del Evento emplea la misma confirmación. Desde la incorporación del
encuadre manual, Claro/Oscuro y los selectores de variante visual de Campaña,
Domingo y Evento externo conservan el contenido y el encuadre en memoria. Las fotografías se mantienen locales; no se añade subida,
persistencia ni cambios al motor de PNG, fuentes, firma o zonas seguras.

Verificación reproducible: `node scripts/verificar-cambio-plantilla.mjs`, servidor en
3103 y un solo Chrome headless, con movimiento reducido; capturas, resultados y hoja
en `%TEMP%/estudio-redes-audit/cambio-plantilla/hoja.html`. Incluye los nueve modelos a
1440 y 390 px, cambio directo, conservar, descartar, Escape, retorno del foco, reinicio,
selectores, variantes y compatibilidad P04 con Editar/Revisar. La regresión repuebla
los mismos datos fijos después de confirmar cada descarte; no regenera la referencia.
La prueba headless no sustituye al lector de pantalla ni al dispositivo físico.

Verificación final: build, typecheck y lint correctos; regresión 38/38 idénticas byte
a byte, sin regenerar la referencia. Se completaron 26 recorridos principales,
además de las modalidades del Evento, fotografías locales, ediciones en láminas
ocultas y las siete diarias. Ninguna petición de subida ni error de ejecución.
Contraste del diálogo: texto 13,36:1, título 9,44:1 y acción 10,01:1, iguales en
los dos temas de la pieza; la superficie modal permanece sobre papel. Se comprobó
el árbol accesible y la navegación con teclado en headless. La hoja HTML/PNG se
genera con `node scripts/hoja-cambio-plantilla.mjs`, después de los recorridos y
de `node scripts/casos-cambio-plantilla.mjs`. Servidor previo reutilizado; navegadores
cerrados durante build y al terminar. Durante la sesión, HEAD avanzó e incorporó
los commits 6c114ed (implementación), 9db9ba8 (pruebas), c4c35d6 (estado) y
189a3a0 (comparación del lienzo del Evento). El cierre documental adicional se entrega
en `%TEMP%/estudio-redes-audit/cambio-plantilla.bundle`, sobre HEAD 189a3a0, porque
esta sesión no puede escribir en `.git`.

La modalidad del Evento invalida también las fotografías que aún se están abriendo,
limpia el fichero seleccionado y las memorias de grupos y sellos; una carga anterior
no puede reaparecer tras confirmar el descarte. Caso reproducido con decodificación
retardada y comparación del lienzo antes y después de terminar la carga.

## Encuadre manual de fotografías · 3 de diciembre de 2026

Con fotografía local cargada se puede arrastrar en horizontal y vertical sobre su
área real en el lienzo. El motor comunica el rectángulo de recorte y el tamaño de
la imagen dibujada; el gesto convierte píxeles de pantalla a porcentajes del sobrante
del cover. Cada posición se limita a 0–100 %, de modo que nunca aparece un hueco.
La hornacina conserva su contorno como área de interacción. Rueda y pellizco ajustan
el zoom entre 1 y 3. Pointer Events y captura desde el comienzo admiten ratón,
tacto y lápiz; solo el lienzo con foto usa `touch-action: none`.

Un movimiento inferior a 6 px conserva el clic/toque P04 que lleva al campo del
bloque. El arrastre real cancela ese salto. Las cajas conservan el cursor de texto
y la foto muestra agarrar/agarrando. Con foco en el lienzo, las flechas ajustan 1 %,
Mayús ajusta 5 % y +/− cambia el zoom en pasos de 0,05. Se conservan los deslizadores
de zoom y posición vertical; el horizontal y «Centrar encuadre» completan el respaldo.
Centrar fija 50 % en ambos ejes y zoom 1. Un anuncio breve `aria-live` comunica el
encuadre. «Arrastra la foto para encuadrarla» aparece solo con foto, fuera del bitmap,
igual que los controles y las guías.

Culto guarda X/Y/zoom por formato (Y inicial 18 %, X 50 %). Crónica guarda los tres
valores por foto y formato; Campaña, Evento externo y Domingo conservan sus estados
por formato. M04 libre mantiene su posición Y inicial 35 % y su X independiente en
4:5. Los demás encuadres conservan el alcance que tenía su posición vertical.
Cambiar de tema conserva todos los valores; sustituir una foto restablece los
encuadres de esa foto. El diálogo de cambio de plantilla incluye el encuadre,
también en formatos ocultos. Campaña mantiene «Sin recortar» inicialmente y pasa
a «Encuadre» cuando se manipula la foto; sin interacción conserva su PNG anterior.
Las fotos se decodifican con URL local del navegador: no hay subida ni persistencia.
Firma, zonas seguras, dimensiones y fuentes permanecen intactas.

Antes del encuadre se corrigió el acto de Culto: se reduce el cuerpo hasta el mínimo
para priorizar una línea, con el tracking vigente y el acto mayor que el Titular.
Si requiere dos líneas, se elige un corte equilibrado, sin palabra corta viuda ni
preposición o artículo al final de la primera; si no cabe así se bloquea la descarga.
Los seis actos del selector se comprueban en 4:5 y 9:16, claro y oscuro (24 casos).

Auditoría reproducible: `node scripts/verificar-encuadre.mjs`, con servidor en 3103.
Usa una fotografía local, un solo Chrome headless y cierra el navegador al terminar,
incluso si falla una aserción. Capturas, PNG descargados, resultados y hoja:
`%TEMP%/estudio-redes-audit/encuadre/hoja.html`. La prueba cubre arrastre X/Y en
Culto 4:5 y 9:16, Crónica, Evento con inscripción, Evento externo, Campaña y M01/M04;
extremos sin huecos, captura, rueda, teclado, centrado, independencia por formato,
cambio de tema y foto, compatibilidad P04 y tacto/pellizco a 390 px sin scroll.
Las descargas reales de Culto se comparan byte a byte con la vista previa encuadrada.
No sustituye una comprobación con dispositivo, lápiz o lector de pantalla físicos.
La referencia de 38 piezas se conserva sin regenerar. Build se ejecuta con el
navegador cerrado; el servidor previo de 3103 se reutiliza.

Verificación de cierre: 35 comprobaciones headless correctas (24 de los actos del
selector y un acto largo equilibrado, además de los recorridos de interacción).
Build, typecheck y lint correctos; regresión 38/38 PNG idénticos byte a byte, sin
regenerar la referencia. Commits por partes lógicas en el bundle
`%TEMP%/estudio-redes-audit/encuadre.bundle`, sobre HEAD
`f33a3b6be53dadd4755c4910d01ce312c0ef6cf9`, por ser `.git` de solo lectura.
