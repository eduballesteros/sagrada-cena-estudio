# Encargo · Retoques de miniaturas y portada de la Crónica en 16:9

Origen: docs/auditorias/2026-12-auditoria-miniaturas-youtube.md (P3) y revisión de Claude de las capturas de
docs/modelos/encargo-youtube-firma-foto.md. Reutilizar la infraestructura 16:9 existente (youtube.tsx: firma
común escalada, zona segura, «Foto completa», aviso de 2 MB y JPG, encuadre propio por formato).

## A. Retoques
1. «Foto con banda izquierda» (miniatura-youtube.ts): el distintivo («4K», «Estreno», «Resumen») queda pegado al
   subtítulo. Dar separación constante (≥ 16 px entre cajas de texto) en las tres composiciones.
2. Culto con Titular 16:9 (culto-titular.ts): si la línea «Lugar» es la sede (SEDE_CANONICA, su abreviatura
   autorizada o «Los Terceros»), no dibujarla, porque la firma común ya lleva la sede. Cualquier otro lugar
   (otro templo, calle, Palacio Arzobispal) se sigue dibujando. Ganar ese espacio para el título.

## B. Crónica en 16:9 (portada para el vídeo del acto en YouTube)
- En Crónica (cronica.ts, CronicaEditor.tsx), añadir el formato 16:9 solo para la portada; las demás fotos
  del carrusel no existen en 16:9. Las piezas 4:5 y 9:16 no cambian.
- Composición: foto a sangre con velo lateral desde la izquierda (como «Foto a sangre» de la miniatura),
  antetítulo, título de la crónica en Cinzel (72–96 px, mínimo 58, 3 líneas como máximo), fecha en Cormorant
  cursiva y la firma común abajo a la izquierda, con el crédito si existe. Sin paginación.
- Reutilizar la foto de portada, el título, la fecha y el crédito ya escritos en la crónica: cambiar de
  formato no obliga a reescribir nada. Encuadre propio para 16:9 guardado en la ficha.
- Claro/oscuro, contraste ≥ 4,5:1, zona segura left 56, right 1224, top 44, bottom 676. Descarga PNG
  1280×720 con el aviso de 2 MB y la alternativa JPG.

## Terminado
- Capturas de los retoques (banda con distintivo; Culto con lugar = sede y con otro lugar) y de la Crónica
  16:9 en claro y oscuro, con título corto y largo y con foto vertical y horizontal, en
  %TEMP%/estudio-redes-audit/youtube-cronica/.
- Script de verificación de la Crónica 16:9 como los de scripts/verificar-*youtube*.mjs; los existentes
  siguen en verde.
- npm run build, npm run typecheck, npm run lint y `npm run regresion` 70/70 (ninguna 4:5 ni 9:16 cambia).
