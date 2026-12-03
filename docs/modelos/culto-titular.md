# Identidad fase 1 · 3 de diciembre de 2026

Esta norma sustituye la composición clara descrita en los apartados históricos.
El modelo opta por `tema: 'oscuro'` y ofrece Claro/Oscuro sin reiniciar foto,
zoom, posición ni datos; M01 libre y las composiciones sin tema conservan sus píxeles.
Fondo opaco papel/profundo; microcabecera «SAGRADA CENA · SEVILLA», Lato 700
22 px con tracking 0,18 em. Remate de 8 px burdeos y línea oro en claro, 4 px oro
en oscuro. Sin marco perimetral: remate, cabecera y divisor son los tres adornos lineales.

Retrato en hornacina 4:5, fondo chapel, contorno oro de 1 px a 5 px;
sin velo y con zoom desde 0,85. Publicación: 352 × 440 en (364,128).
Historia: 448 × 560 en (316,312). Los radios siguen la hornacina de DESIGN.md.
Texto centrado desde y=598/908 hasta y=1078/1380: acto Cormorant cursiva,
Titular Cinzel, advocación cursiva, divisor oro de 120 px con rombo de 10 × 10,
fecha y hora unidas con | en Lato 700, actos con el día en 700 y templo cursivo
atenuado mediante token opaco. Los vacíos se omiten; exceso al mínimo bloquea
la descarga. Firma y crédito conservan coordenadas y dimensiones.

Prueba real de besamanos en ambos temas y formatos: cuatro descargas reales
idénticas al Canvas y tinta dentro de zonas seguras. Crédito conservado al
sustituir la fotografía y exceso bloqueado. Evidencia en
`%TEMP%/estudio-redes-audit/pruebas-reales/identidad/`, junto con hoja de contactos,
resultados y contraste desde los tokens. Fotos solo en el navegador.

---

# Corrección tras la prueba real · 3 de diciembre de 2026

La composición vigente usa papel y fotografía completa arriba, sin velo: banda de
540 px en publicación y 780 px en historia. El retrato se ajusta entero inicialmente;
zoom y posición permiten encuadrarlo a mano. Los datos empiezan en y=570/810 y
conservan firma, crédito y zonas seguras. M01 libre permanece intacta.

Subtítulo de advocación independiente y lista multilínea «Actos por día», con
una línea por día y sus actos. Campos vacíos omitidos, ajuste de texto medido y
bloqueo ante exceso. Sustituir la foto local conserva el crédito y pide revisarlo.
Esta composición sustituye las reglas de velo y texto blanco históricas siguientes.

Verificación de la corrección: build, typecheck y lint con código 0; regresión
38/38 idénticas a la referencia conservada, sin cambios inesperados. Besamanos
exportado por el botón real en ambos formatos, bytes iguales al lienzo y tinta
segura; crédito conservado al sustituir la foto y exceso bloqueado.
Hoja antes/después: `%TEMP%/estudio-redes-audit/pruebas-reales/despues/contactos-antes-despues.png`.
Fotografías solo en el navegador; ninguna petición POST en la prueba.

# Modelo «Culto con Titular»

Modelo guiado sobre M01 Foto a sangre; su activación no cambia M01 libre.
Datos iniciales orientativos: revisar antes de publicar. Cuatro advocaciones oficiales,
actos y lugares como sugerencias editables. Fecha castellana sin año desde el selector;
una fecha manual se conserva con aviso y se restaura con el día actual.
Restauración por campo con nombre accesible y devolución de foco, incluido el crédito.
Hora corta normalizada al salir del campo (18:00 h); hora y lugar vacíos se omiten.

## Publicación 4:5

1080 × 1350, x=80–1000, y=72–1278. Lectura desde el 42 % de altura hasta
el límite de contenido y=1078, centrada como grupo cuando faltan opcionales.
Acto Cormorant Garamond cursiva real de 52–36 px; advocación Cinzel en capitales
68–40 px; fecha Lato 40–32 px, hora 44–34 px en oro claro y lugar editorial
cursivo 38–32 px. Ajuste por palabras completas y métricas de tinta; exceso al
mínimo avisa y bloquea la descarga. Firma M01 intacta con escudo de 112 px,
filete y Cormorant 35 px; crédito opcional en la zona segura.

Foto local o Encarnación del archivo, sin envío a servidor. El motor y los tres
velos existentes se reutilizan: límites conservadores blanco/oro claro de
12,88/7,45 (Sutil), 10,37/5,99 (Medio), 8,17/4,72 (Marcado), calculados sobre
blanco con composición sRGB y cuantización a byte descrita en DESIGN.md.
Todos los textos de lectura empiezan después de la parada del 30 %.

Descarga con el convenio común: culto-titular-publicacion-AAAA-MM-DD-01-publicacion-4-5.png.
Miniatura Canvas con el mismo motor y fotografía del archivo, etiqueta de destino
nativa y controles ya existentes. Sin dependencias ni persistencia nuevas.

## Historia 9:16 y pareja

Al abrir se ofrecen «1 · Publicación 4:5» y «2 · Historia 9:16». Los datos,
la foto, el crédito y el velo son comunes; zoom y posición se guardan por lámina.
Cambiar de lámina conserva todo. Cargar otra foto reinicia ambos encuadres.
Cada botón Descargar PNG guarda la lámina activa; se descargan las dos alternando
el selector. Historia: culto-titular-historia-AAAA-MM-DD-02-historia-9-16.png.

1080 × 1920, x=80–1000, y=250–1580. Lectura desde y=820 hasta y=1380,
con firma en y=1428 y crédito dentro del pie seguro. Acto 58, advocación 74,
fecha 46, hora 50 y lugar 44 px, con los mismos mínimos. El degradado alcanza
el nivel seleccionado en el 34 % y es opaco desde el 66 %: deja más espacio
para la talla arriba y protege todo el texto, que empieza después del 42 %.
Los límites de contraste conservadores se mantienen (se usa la parada del 34 %).

## Verificación observada · 3 de diciembre de 2026

Chrome headless, botón real «Descargar PNG»: 32 casos correctos y 27 descargas
idénticas a sus lienzos. Se midieron las cajas de tinta en ambos formatos,
incluidos firma y crédito: dentro de las zonas seguras. Las imágenes de prueba
usan Encarnación del archivo para verificar composición y encuadre; no se dispone
de un retrato del Cristo en el archivo fotográfico del estudio.

| Casos | Resultado observado |
|---|---|
| Referencia de texto del 3/12/2026, 4:5 y 9:16 | Tamaños exactos, composiciones propias y descarga correcta |
| Cuatro advocaciones y una forma libre, ambos formatos | Ajuste completo sin palabras partidas |
| Acto de 60 caracteres, ambos formatos | Cabe y se descarga |
| Una palabra de 60 letras que excede el ancho | Aviso y descarga bloqueada en ambos formatos |
| Tres velos en ambos formatos | Contraste blanco/oro mínimo 8,17/4,72; todos ≥4,5 |
| Sin hora, sin lugar y sin ambos | Se omiten y se centra de nuevo el grupo |
| Fecha manual, cambio de mes/año, restauración | Conservación con aviso; restaura el día actual y reactiva el cálculo |
| Restauración de cada texto y crédito con Enter/Espacio | Foco devuelto al campo correspondiente |
| Cambio de lámina | Textos compartidos y zoom/posición independientes conservados |
| Carga local y miniatura con etiqueta de ambos destinos | Correctas, sin subida |
| Regresión de piezas anteriores | 38/38 idénticas byte a byte; cambiadas: ninguna |

Evidencias fuera del repositorio en `%TEMP%/estudio-redes-audit/evidence/culto-titular/`:
`resultados.json` (casos y cajas de tinta), `contraste.json` (cálculo desde tokens),
`contactos.html` y `contactos.png` (hoja de contactos), `editor.png` y descargas PNG.
No se han comprobado Instagram, un móvil físico ni un lector de pantalla real.
La referencia guardada se conserva. Sin push ni despliegue.

Comprobaciones finales: `npm run build`, `npm run typecheck` y `npm run lint`,
código 0 en las tres. Servidor `npm run dev` de 3103 iniciado en segundo plano
y detenido después de las pruebas, sin navegador abierto durante la compilación.
