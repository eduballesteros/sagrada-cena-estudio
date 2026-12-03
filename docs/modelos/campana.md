# Campaña

Modelo institucional de Sagrada Cena para lotería, caridad y recogidas. Registro campana, motor Canvas común, oscuro inicial y conmutador Claro/Oscuro. Microcabecera, remates, divisor con rombo y firma de tres líneas reutilizan la identidad vigente.

## Publicación

1080 × 1350; zona x=80–1000, y=72–1278. Escudo proporcional con aire mínimo del 25 % de su ancho, antetítulo Lato, lema Cinzel y datos prácticos centrados. La imagen opcional es rectangular: Sin recortar conserva su proporción completa; Encuadre aplica zoom y posición. Nunca se usa hornacina. Al vaciar campos o retirar la imagen se redistribuye el aire.

Textos y crédito editables y restaurables con teclado y devolución de foco. El lema y la fecha de la pieza se introducen expresamente: la ficha no contiene un lema aprobado ni una fecha estructurada. Los demás valores iniciales proceden de sus ejemplos y requieren revisión. Nombre: AAAA-MM-DD_Campana_01-publicacion.png.

Los textos se miden y pintan con las mismas métricas, sin partir palabras; reducen ordenadamente hasta mínimos de 42 px en lema y 28 px en datos. Si no caben se avisa y bloquea la descarga. La firma permanece fija. Los fondos patrimoniales usan los tres velos de velos.ts, sin paneles opacos; Claro usa papel. Fotos JPG, PNG y WebP locales hasta 20 MiB y 48 megapíxeles mediante el cargador existente; sin subida ni persistencia.

## Historia y pareja

1080 × 1920; zona x=80–1000, y=250–1580. Inicio del grupo a 80 px de la microcabecera, escudo 110/144 px con/sin foto y ventana de imagen de 270 px, frente a 92/120 y 210 px en publicación. Lema 78–48 px, datos 38–32 px, con más aire; el contenido termina antes de la firma común. Perímetro de identidad en historias sin foto a sangre.

Las dos láminas se ofrecen al abrir: datos, fotografía, crédito, modo y tema compartidos; zoom y posición vertical independientes en memoria por formato. Sin recortar ignora ambos ajustes para garantizar la imagen entera. La descarga de pareja comprueba y codifica ambas antes de iniciar cualquier descarga; si una excede el mínimo no descarga ninguna. Nombre de historia: AAAA-MM-DD_Campana_02-historia.png.

## Verificación observada

Instrumental reproducible: node scripts/muestras-campana.mjs (un único Chrome headless, sin dependencias nuevas) y node scripts/contrastes-campana.mjs. Evidencias en %TEMP%/estudio-redes-audit/campana/: contactos.html/png, resultados.json y contrastes.json.

| Caso | Resultado observado |
|---|---|
| Lotería, datos de la ficha, Claro/Oscuro y ambos formatos | Cuatro descargas reales, dimensiones exactas |
| Sin recortar, Encuadre y alternancia de formato | Proporción conservada y ajustes independientes |
| Descarga de pareja | Dos archivos con nombres distintos |
| Caridad sin imagen ni número, claro y oscuro liso | Cuatro descargas correctas |
| Patrimonio y tres velos, ambos formatos | Seis descargas correctas, galería también comprobada |
| Lema de 60 caracteres y campos opcionales vacíos | Encajan en ambos formatos |
| Texto excesivo | Aviso, PNG individual y pareja bloqueados |
| Restaurar con teclado | Valor original y foco en el campo |
| Red y consola | Sin envíos de imágenes ni errores de página |

27 comprobaciones correctas; contrastes de texto de al menos 4,78:1 (peor caso: oro claro sobre patrimonio Marcado). Se calculan desde tokens y parámetros reales de velos.ts, sobre blanco puro bajo la textura y en ambos extremos del velo. No hay texto sobre la imagen principal. Build, typecheck y lint: código 0. Regresión posterior contra referencia recién regenerada antes del cambio: 38/38 idénticas byte a byte, sin alterar ninguna pieza existente ni regenerar la referencia posterior.

La ficha no proporciona lema, fecha de pieza ni archivo del décimo: las muestras usan lema y fecha de prueba expresos y un rectángulo técnico identificado; no se certifica una fotografía real de lotería. Los ejemplos de número, importe y horario caben. No se han comprobado Instagram ni móvil físico. Servidor previo de 3103 reutilizado; navegador cerrado durante build.
