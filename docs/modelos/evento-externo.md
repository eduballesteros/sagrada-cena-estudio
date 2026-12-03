# Evento externo

Publicación 4:5, 1080 × 1350, x=80–1000, y=72–1278. Historia 9:16,
1080 × 1920, x=80–1000, y=250–1580. Crema editorial inicial
por la integración de logotipos externos; selector Claro/Oscuro. Microcabecera,
remates y divisor con rombo de identidad; fondo patrimonial y velos comunes.
No se dibujan superficies opacas sobre fotos ni texturas bajo los textos.

Entidad en Lato 700, mayúsculas y tracking de 3 px; título Cinzel 600;
fecha castellana sin año, hora, lugar y nota opcionales. Se reduce ordenadamente
hasta mínimos de 24/42/32/30/28/28 px. Si no cabe, se bloquea la descarga.
Los bloques medidos devuelven sus cajas para la selección desde el lienzo P04.

La firma común permanece intacta. El logotipo usa contain, alineado a x=1000,
centrado en y=pie+56; máximo 280 × 84 px, incluido el relleno blanco de 12 px
opcional en oscuro. Con etiqueta se limita a 60 px para dejar al menos 24 px
entre la tinta de etiqueta y el logotipo. El hueco comienza como mínimo en x=720;
la firma usa su reserva hasta x=525, dejando al menos 195 px (superior a 160).
Sin logotipo no se dibujan etiqueta ni recuadro. La etiqueta puede quedar vacía.
El contraste del contenido de un logotipo externo requiere revisión por imagen.

Fotos y logos PNG, WebP o JPG: validación local compartida, 20 MiB y 48 MP;
sin envío, almacenamiento remoto ni dependencias nuevas. La foto usa un recorte
rectangular de 920 × 240 px en publicación y 920 × 300 px en historia y no lleva texto superpuesto.

Los textos se restauran por campo con retorno del foco. El cambio de fecha solo
recalcula el texto si coincide con el generado anterior; una edición manual se
conserva con aviso. El selector parte del ejemplo orientativo 12/12/2026.
Nombres: AAAA-MM-DD_Evento-externo_01-publicacion.png y
AAAA-MM-DD_Evento-externo_02-historia.png. Las dos láminas se ofrecen al abrir;
comparten datos y logo, y conservan zoom y posición vertical por formato. La
historia inicia el contenido en y=360, con titular de 80 px y datos de 46/44/38/36 px,
mínimos de 48/36/34/32/32 px. La publicación empieza en y=156.
La descarga conjunta valida ambas antes de generar ningún archivo.

## Verificación

Scripts reproducibles: scripts/verificar-evento-externo.mjs y
scripts/contrastes-evento-externo.mjs. Un solo Chrome headless, cerrado al terminar;
build ejecutado sin navegador. Evidencias fuera del repositorio en
%TEMP%/estudio-redes-audit/evento-externo/: resultados.json, contrastes.json,
contactos.html y contactos.png. Descargas reales en ambos temas y formatos,
logos técnicos apaisado/vertical con y sin base blanca, sin logo, patrimonio
con tres velos, nota de tres líneas, encuadres independientes y título largo.
Edición manual de fecha, cambios de mes/año, restauración con teclado y foco,
selección P04 y bloqueo por exceso comprobados. No hay peticiones de subida.
Contraste mínimo conservador de textos: 4,781:1 (AA, incluso velo Marcado).
Los logotipos externos requieren comprobar su contraste individual; la base
blanca opcional resuelve versiones oscuras sin alterar la firma institucional.
No se han comprobado Instagram, móvil físico ni lector de pantalla real.

La ficha no entrega logos, fotos ni autorías reales, ni información completa de
la donación de sangre; las pruebas deben identificar esos recursos como técnicos.

Verificación final: build, typecheck y lint con código 0; regresión 38/38 idénticas
byte a byte frente a la referencia regenerada antes del cambio. Las 37 comprobaciones
están registradas en resultados.json. Se reutilizó el servidor existente del puerto
3103; no se inició ni se detuvo un servidor ajeno. Dos commits, uno por formato,
en evento-externo.bundle sobre el HEAD inicial, por ser .git de solo lectura.
