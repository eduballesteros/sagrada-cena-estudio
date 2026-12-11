# Encargo · Plantilla «Miniatura de YouTube» (1280×720)

Origen: docs/auditorias/2026-12-auditoria-miniaturas-youtube.md (P1). La portada de directo de culto ya existe
(Culto con Titular en 16:9, commits baa7a78..2c9e887): reutilizar su infraestructura 16:9 (formato, guías,
encuadre propio, aviso de 2 MB y JPG), no duplicarla.

## Para qué
Vídeos subidos que hoy usan el fotograma automático: clips de procesiones (Domingo de Ramos, Corpus, Glorias),
patrimonio (retablo, Los Terceros, restauraciones) y actos (Exaltación, Noche en Blanco, campañas).

## Alcance
- Plantilla guiada nueva, aislada (p. ej. `miniatura-youtube.ts` y su editor), elegible en el selector por
  necesidad como «Miniatura de YouTube». Solo formato 16:9; no ofrece 4:5 ni 9:16.
- No tocar otras plantillas. Regresión 70/70 sin regenerar la referencia (añadir casos nuevos solo si el script
  lo permite sin sobrescribir la referencia; si no, dejarlo indicado).

## Campos
- Antetítulo breve opcional (p. ej. «DOMINGO DE RAMOS 2026», «PATRIMONIO», «CORPUS CHRISTI»).
- Título corto (3–6 palabras recomendadas; aviso suave si pasa de 8 palabras o 3 líneas).
- Subtítulo opcional de una línea (lugar o momento: «Cuesta del Rosario»).
- Distintivo opcional: Ninguno (por defecto), «4K», «Estreno», «Resumen».
- Foto con encuadre manual. Claro/oscuro.

## Composiciones (selector)
1. **Foto a sangre con velo lateral** (por defecto): foto en todo el lienzo; velo de color de variables.css desde
   la izquierda (opaco hasta ~x 420, transparente hacia ~x 820); texto en x 56–680.
2. **Foto con banda izquierda**: banda lisa de ~520 px con filete oro vertical de 3–4 px; foto limpia a la derecha.
3. **Heráldica sin foto**: escudo grande a la izquierda y título a la derecha sobre fondo liso o textura del sistema.

## Reglas comunes
- Título en Cinzel de 72–96 px que encoja hasta 58 px como mínimo; antetítulo Lato 700 mayúsculas 24–30 px;
  subtítulo Cormorant cursiva 34–40 px. Contraste ≥ 4,5:1 sobre el velo en la zona del texto.
- Firma compacta (escudo 56–64 px + «Sagrada Cena · Sevilla») arriba a la izquierda, como en Culto 16:9.
- Zona segura left 56, right 1224, top 44, bottom 676; zona de la duración x 1020–1280, y 610–720 sin tinta.
  Guías HTML no exportables. Distintivo nunca en la zona de la duración.
- Vista previa a 168×94 px junto al lienzo para comprobar la legibilidad en móvil.
- Colores solo de src/styles/variables.css; fuentes de public/fonts; fotos solo en el navegador.

## Terminado
- PNG de 1280×720 exactos en las 3 composiciones, claro y oscuro, con título corto y largo, sin desbordes.
- Aviso de 2 MB con alternativa JPG (reutilizado). Guardado local del trabajo como el resto de plantillas.
- npm run build, typecheck, lint y `npm run regresion` (70/70) en verde.
- Capturas en %TEMP%/estudio-redes-audit/miniatura-youtube/ (3 composiciones × claro/oscuro + título largo
  + vista 168×94).
