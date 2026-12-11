# Encargo · Culto con Titular en 16:9 (portada de directo de YouTube)

Origen: docs/auditorias/2026-12-auditoria-miniaturas-youtube.md (prioridad 1 tras revisar el canal).

## Objetivo
Descargar desde Culto con Titular la miniatura del directo de YouTube del culto, en PNG de 1280×720 exactos,
a partir de los mismos datos de la convocatoria de Instagram (Titular, acto, día, hora, iglesia y foto).

## Alcance
- Solo la portada de Culto con Titular (src/components/social-studio/culto-titular.ts y su editor). Nada más.
- Añadir el formato '16-9' de forma aislada: las demás plantillas no lo ofrecen y su geometría no se toca.
  Si `Format` se amplía, ningún otro renderizador debe aceptar '16-9' por error (tipos o comprobación).
- La lámina del programa no existe en 16:9.
- Las piezas 4:5 y 9:16 quedan idénticas píxel a píxel (regresión 38/38 sin regenerar la referencia).

## Composición 16:9
- Partida: panel de texto a la izquierda (aprox. x 0–640) y foto del Titular limpia a la derecha, sin velo
  sobre el rostro. Reutilizar el encuadre manual, con un encuadre propio guardado para '16-9'.
- Jerarquía legible en el móvil (~168×94 px): antetítulo con el día del culto (Lato 700, mayúsculas, 24–30 px),
  «en honor a» breve, nombre del Titular en Cinzel de 64–88 px (3 líneas como máximo, que encoja si no cabe),
  fecha y hora en una línea de 34–42 px, e iglesia en una línea.
- Firma compacta horizontal: escudo de 56–64 px y «Sagrada Cena · Sevilla», arriba a la izquierda.
  Sin crédito ni sede larga en el lienzo.
- Zona segura: left 56, right 1224, top 44, bottom 676. Zona de la duración de YouTube sin tinta:
  x 1020–1280, y 610–720. Mostrar las dos como guía HTML que no se exporta.
- Claro/oscuro con los colores de src/styles/variables.css. Contraste del texto ≥ 4,5:1.
- Distintivo opcional «EN DIRECTO» (desactivado por defecto) en el panel de texto, nunca en la zona de la duración.

## Descarga
- Nombre con el patrón de nombreDescarga y el sufijo de formato 16-9.
- Si el PNG pesa más de 2 MB (2 097 152 bytes), avisar y ofrecer JPG de calidad 0,92. Solo en 16:9.
- Las fotos siguen en el navegador; no se sube nada.

## Terminado
- PNG de 1280×720 exactos en claro y oscuro, con títulos cortos y largos (p. ej. «Nuestra Señora del Subterráneo,
  Reina de Cielos y Tierra») sin desbordes ni texto en la zona de la duración.
- npm run build, npm run typecheck, npm run lint y `npm run regresion` (38/38) en verde.
- Un commit por área (renderizado, editor y descarga), en castellano.
- Capturas de prueba (claro, oscuro y título largo) fuera del repositorio, en %TEMP%/estudio-redes-audit/youtube-culto/.
