# Modelo «Convocatoria»

Pieza tipográfica burdeos para un acto concreto sin fotografía: ensayos, cabildos,
charlas, rosarios, misas y cultos. Una sola variante, sin variante de difuntos.
Registro `convocatoria` en `modelos.ts`, composición M08 en el motor común
`renderComposition`. Destino `perfilesDestino.ambos`, recomendado 4:5.

## Composición

Publicación de 1080 × 1350 e historia de 1080 × 1920, con composición propia.
Todo el contenido respeta x=80–1000; publicación y=72–1278 e historia y=250–1580.
Escudo proporcional centrado arriba (96/112 px de alto), seguido de la frase
institucional en Cormorant Garamond Italic, 36–30 px.

El grupo del acto se centra verticalmente en y=302–1140 en publicación y
y=520–1442 en historia. Los elementos vacíos no reservan líneas ni separaciones.
Título Cinzel de 76/84 px, hasta dos líneas, mínimo 40 px; fecha Cinzel 600 de
60/68 px (mínimo 44), hora Lato 700 de 112/128 px (mínimo 64), ambas en oro claro.
Lugar Cormorant cursiva de 42/46 px (mínimo 34), hasta dos líneas; texto breve
Lato de 34/38 px (mínimo 32), hasta tres líneas. Los demás textos son blancos.
Se mide un ancho de 900 px dentro de los 920 seguros, incluyendo las salidas de tinta.

La separación entre elementos parte de 36/44 px y baja hasta 24 si hace falta.
Una palabra nunca se parte: si no cabe al mínimo, se omite ese bloque en la vista,
se identifica su campo y se bloquea la exportación. Si el grupo completo no cabe,
también se avisa y bloquea; no se invade la firma ni la zona segura.

Filete a 82 px del límite inferior seguro. Firma centrada «SAGRADA CENA | SEVILLA»,
Lato 700 de 32 px y tracking 3,84 px, a 24 px del filete. Sin crédito de fondo impreso.
Colores de `variables.css`, fuentes locales y escudo existentes.

## Datos y edición

- Frase fija inicial: «Hermandad de la Sagrada Cena»; editable y vaciable.
- Título inicial genérico: «Convocatoria». No se precarga un acto supuesto.
- Selector de fecha local, inicializado al día actual: genera «Viernes 4 de diciembre».
  No convierte fechas ISO a UTC; conserva correctamente mes, año y día de semana.
- Hora, lugar y texto breve empiezan vacíos: deben introducirse con datos confirmados.
- Lugar con sugerencias nativas editables: Casa Hermandad · Plaza Ponce de León;
  Iglesia de Nuestra Señora de Consolación; Capilla Sacramental de Los Terceros.
  Se puede escribir cualquier otro lugar.

Todos los textos admiten «Restaurar texto del modelo», con el nombre del campo
y retorno del foco. La fecha restaurada usa el día seleccionado actualmente.
Al cambiar de día se recalcula solo si conserva el valor generado; una fecha
editada a mano se conserva y se anuncia que debe revisarse. Dejar un campo vacío
es una edición manual; restaurarlo reactiva el cálculo automático.

El formato se cambia sin perder los textos. La galería muestra ambas miniaturas
con el mismo motor; el filtro por destino muestra la correspondiente.
Se usa el convenio común: `convocatoria-publicacion-2026-12-04-4-5.png` y
`convocatoria-historia-2026-12-04-9-16.png`. La fecha del nombre es la del selector,
incluso si el texto visible se ha cambiado a mano.

## Fondo

Burdeos liso por defecto cada vez que se inicia este modelo. La galería existente
permite activar un fondo patrimonial y los velos Sutil, Medio y Marcado, o abrir
uno propio local. Elegir un fondo activa su imagen; «Fondo burdeos liso» permite
volver al plano conservando la selección. Los otros modelos conservan su fondo habitual.
Todo queda en memoria del navegador; no se añade subida, persistencia ni dependencia.

## Verificación

Instrumental fuera del repositorio:
`C:/Users/balle/AppData/Local/Temp/estudio-redes-audit/convocatoria-casos.mjs`.
Evidencias en `evidence/convocatoria/` del mismo directorio: PNG descargados con el
botón real, medidas de tinta, nombres, SHA-256, resultados y hoja de contactos.
Los casos bloqueados se guardan como lienzos de evidencia, sin descarga habilitada.

Contraste por el método documentado en DESIGN.md: composición sRGB sobre blanco
puro de la imagen patrimonial, ambos extremos del degradado y luminancia WCAG;
se comprueban blanco y oro claro para liso y los tres velos. El mínimo conservador
es 4,78:1 (oro claro sobre patrimonio Marcado), superior a 4,5:1.

No se modifica ni regenera la referencia de 38 piezas existente. Las nuevas
convocatorias se comprueban aparte. No se certifican Instagram, móvil físico ni
lector de pantalla real.

Verificación del 2 de diciembre de 2026, Chrome 158.0.8127.37 en
`127.0.0.1:3103`: 38 casos de convocatoria, con 36 descargas reales y dos excesos
deliberados bloqueados. Se comprueban ambos formatos con el coro y Cabildo,
título de 60 caracteres, texto/lugar/frase vacíos por separado y juntos,
30/11–1/12, 31/12–1/1 y 29/2 bisiesto, fecha manual conservada y restauración
de todos los campos con retorno de foco. Cinco fondos por tres velos y vuelta
al liso. Sin errores de página; todas las cajas de tinta en zona segura.

`npm run build`, `npm run typecheck` y `npm run lint`: código 0.
`npm run regresion`: código 0, **38/38 idénticos byte a byte**. Además,
`convocatoria-regresion-descargas.mjs` comprueba las mismas 38 piezas mediante
el botón real: **38/38 idénticas a la referencia y a sus lienzos**, incluidas
las 29 combinaciones libres, dos semanales y siete diarias. Esos PNG están en
`evidence/convocatoria/regresion-descargas/` del directorio temporal de auditoría.
Hoja revisada: `evidence/convocatoria/hoja-contactos.png` (también HTML).

## Revalidación tras reanudar el trabajo

Se revisó el árbol sin commit frente al encargo. Se corrigieron la proporción
visual de las dos miniaturas y los textos de ayuda de los campos, y se mantuvo
el fondo liso cuando falla la carga de un fondo patrimonial o de un archivo
local dañado. El día del selector también identifica el trabajo pendiente de
descargar cuando la fecha visible se ha editado a mano.

Build, typecheck y lint repetidos con código 0, sin navegador durante la
compilación. Los 38 casos de Convocatoria conservan sus bytes anteriores:
36 descargas y dos excesos bloqueados, sin errores de página y contraste mínimo
4,7805:1. Galería revisada en ambos filtros, miniaturas sin deformación,
sugerencias de lugar editables y sin desbordamiento horizontal a 390 px.
Los dos fallos de carga simulados conservan el fondo liso.

Regresión repetida: 38/38 idénticos a la referencia de `0b8eb22`, sin regenerarla,
tanto con `npm run regresion` como mediante las 38 descargas reales. El cotejo
SHA-256 antes/después confirma los 38 archivos de referencia intactos; resumen
en `evidence/convocatoria/revalidacion.json`. Se comprueba también que cambiar
el día conservando una fecha visible manual activa el aviso de trabajo sin descargar.
Cada prueba de navegador cierra su instancia antes de iniciar la siguiente.
