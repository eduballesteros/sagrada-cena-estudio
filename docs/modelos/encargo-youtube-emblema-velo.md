# Encargo · YouTube: emblema parroquial y velo burdeos

Petición del usuario (11/12/2026): en las piezas 16:9 de YouTube falta poder añadir el escudo de la parroquia
y el efecto rojo de la Hermandad que lleva la portada de la Crónica.

## Alcance: las tres piezas 16:9
Miniatura de YouTube, Culto con Titular 16:9 y Crónica 16:9 (plantillas en src/components/social-studio/
miniatura-youtube.ts, culto-titular.ts, cronica.ts y su módulo común de YouTube; editores correspondientes).

## 1. Emblema parroquial
- Reutilizar SelectorEmblemaParroquial y emblema-parroquial.ts tal como funcionan en los demás editores
  (mismo control, misma opción «sin emblema» por defecto, mismo archivo local en el navegador).
- Colocación en 16:9: dentro de la firma común de YouTube, junto al escudo de la Hermandad y a su misma altura
  óptica, sin invadir la zona del texto ni la esquina inferior derecha. Escala proporcional a la del escudo.
- Si no se elige emblema, la pieza queda idéntica a la actual (regresión sin cambios).

## 2. Velo burdeos («efecto rojo»)
- Es el degradado de la Crónica 4:5: color `burgundy-deep` en tema oscuro (`paper` en claro), con la opacidad
  de `parametrosVelo(pieza.nivelVelo).foto` (cronica.ts, función `velo`).
- En 16:9: control «Velo burdeos» (activado/desactivado) con el mismo deslizador de nivel de velo que ya usan
  los demás modelos. Aplicarlo sobre la foto, fundiéndose con el velo lateral de YouTube, para que el texto
  conserve el contraste mínimo de DESIGN.md.
- El degradado debe empezar un poco antes (petición del usuario): que el fundido arranque más lejos del bloque
  de texto, unos 120–160 px antes que el velo lateral actual, para una transición más larga y suave.
- Desactivado por defecto: las piezas existentes no cambian.

## Restricciones
Colores solo de variables.css; 1280×720 exactos; firma común y zonas seguras intactas; aviso de 2 MB vigente;
castellano. Guardado en Mis trabajos y proyectos locales: los campos nuevos deben persistir y los trabajos
antiguos abrirse sin errores.

## Terminado cuando
build, typecheck y lint en verde; regresión de 70 piezas idéntica con las opciones desactivadas (la pasa Claude);
captura de cada pieza 16:9 con emblema y velo activados para revisión.

## Implementación

- Los tres editores reutilizan `SelectorEmblemaParroquial`: en YouTube ofrece
  «No mostrar» y «En la firma de YouTube». Las posiciones guardadas de los formatos
  verticales se interpretan dentro de la firma al pasar a 16:9.
- `emblema-parroquial.ts` conserva la proporción del recurso local, con 78,4 px de
  altura, junto al escudo. La firma reserva su ancho y desplaza solo el separador
  y «Sagrada / Cena / Sevilla»; sede, crédito y esquina inferior derecha se conservan.
- `veloBurdeosYoutube` es un booleano opcional, inicialmente falso. El nivel usa
  `nivelVelo` y `parametrosVelo(...).foto`. El degradado horizontal sobre la foto
  usa `burgundy-deep` o `paper` según el tema; comienza 140 px más lejos del texto.
  Se compone antes del protector lateral existente en las portadas a sangre;
  en las composiciones de panel queda limitado a la fotografía.
- Ambos valores se guardan mediante `useFichaTrabajo` en fichas y proyectos locales.
  Las fichas anteriores admiten los campos ausentes y recuperan los valores iniciales.
- Con velo desactivado y emblema «No mostrar», no se añaden operaciones de dibujo
  ni se modifica la geometría histórica. La regresión visual queda pendiente de
  Claude según este encargo; no se ha ejecutado ni regenerado su referencia.
