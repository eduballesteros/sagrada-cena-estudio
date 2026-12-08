# Auditoría de calidad y nitidez de descarga (PNG) · Estudio de Redes

- **Fecha:** 8 de diciembre de 2026
- **Alcance:** Auditoría de solo lectura del motor de renderizado, encuadre, filigrana, carga de recursos/fuentes y exportación del navegador en `src/components/social-studio/`, `src/app/layout.tsx` y `src/styles/variables.css`.
- **Exclusiones expresas:** No se han auditado ni tocado los archivos con cambios en paralelo (`proyectos-locales.ts`, `ContextoProyectos.tsx`, `useFichaTrabajo.tsx`, `imagenes-locales.ts`).
- **Restricciones vigentes (`AGENTS.md` y `DESIGN.md`):** Mantener dimensiones exactas de salida (`1080 × 1350` en 4:5 y `1080 × 1920` en 9:16), firma institucional, zonas seguras, paleta exclusiva de `src/styles/variables.css`, fuentes/licencias de `public/fonts/` y procesamiento 100 % en el navegador (sin subidas a servidor).
- **Elementos no verificados (sin ejecución de terminal):** Dimensiones exactas en píxeles y perfil ICC/submuestreo de los archivos binarios en `public/images/` (`escudo.webp`, `emblema-parroquia-san-roman.webp`, `fondos/*.webp`, `titulares/encarnacion/imagen-2026.webp`), así como `npm run build`, `npm run typecheck`, `npm run lint` y `npm run regresion`.

---

## Resumen ejecutivo

El motor actual parte de una base arquitectónica sana: renderiza siempre a resolución de entrega real (`1080 × 1350` o `1080 × 1920`), sin contaminar el bitmap con `devicePixelRatio` ni con las guías HTML, y exporta PNG sin compresión con pérdida mediante `toBlob('image/png')`.

Sin embargo, existen **cuatro cuellos de botella principales** que explican la pérdida de nitidez y la degradación percibida al descargar o publicar en Instagram:

1. **Remuestreo fotográfico de baja calidad en un solo paso:** Nunca se configura `ctx.imageSmoothingQuality = 'high'` (el valor por defecto en Chromium/Firefox es `'low'`) y las reducciones grandes (p. ej., fotos de 4000–6000 px a huecos de 210–1080 px) se hacen con un único `drawImage` sobre toda la imagen escalada.
2. **Recursos heráldicos rasterizados en WebP y ampliados por encima de su resolución:** `escudo.webp` se escala hasta `460 px` (M02/0) y `760 px` (filigrana), amplificando artefactos de compresión y bordes dentados, y en pies pequeños (`72–112 px`) se reduce con filtrado `'low'`.
3. **Coordenadas fraccionarias y filetes de 1 / 1,5 px fuera de la rejilla de píxeles:** Decenas de filetes, bandas, textos e imágenes se pintan en coordenadas con decimales, provocando suavizado borroso en líneas finas y contornos heráldicos.
4. **Ausencia de control de resolución mínima y de opción optimizada para Instagram:** No hay ningún aviso cuando una fotografía (o su recorte con zoom hasta 3×) se amplía por encima de su resolución nativa, y los PNG RGBA de 3–5 MB con burdeos saturado y oro fino sufren una recompresión agresiva en Instagram.

---

## Hallazgos detallados

### 1. Remuestreo fotográfico en un paso con `imageSmoothingQuality` por defecto (`'low'`)

- **Ubicación:**
  - `src/components/social-studio/render.ts:58` (`canvas.getContext('2d')`)
  - `src/components/social-studio/render.ts:81-88` (`cover`)
  - `src/components/social-studio/encuadre.ts:15-20` (`dibujarFoto`)
  - `src/components/social-studio/evento-inscripcion.ts:36-42` (`pintarImagenEvento`)
  - `src/components/social-studio/campana.ts:55-60` (`componerCampana`)
  - `src/components/social-studio/evento-externo.ts:65` (logotipo colaborador)
- **Evidencia:** En ningún punto del motor se establece `ctx.imageSmoothingEnabled = true` ni `ctx.imageSmoothingQuality = 'high'`. En Chromium y Firefox el valor por defecto es `'low'` (filtrado bilineal rápido). Además, al reducir una fotografía de cámara o móvil (3000–6000 px de lado) a huecos como `1080 × 720` (Culto banda), `568 × 1350` (Agenda de culto), `920 × 240` (Evento externo) o `920 × 210` (Campaña) —factores de reducción de 4× a 16×— un único `drawImage` genera aliasing (moiré en bordados de oro, terciopelos y arquitectura barroca) o falta de microcontraste. Por añadidura, `cover` y `dibujarFoto` invocan la forma de 5 argumentos `drawImage(imagen, dx, dy, dw, dh)` sobre el rectángulo completo (hasta 3× el lienzo con zoom) recortando después con `clip()`, en lugar de recortar en coordenadas origen (`sx, sy, sw, sh`).
- **Impacto:** **Alto**
- **Propuesta concreta:**
  1. Fijar siempre `ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';` inmediatamente tras obtener el contexto en `renderComposition` (`render.ts:58`).
  2. Crear un módulo dedicado (p. ej. `remuestreo.ts`) que, para cualquier dibujo con factor de reducción `< 0.5` (reducción > 2×), calcule primero el rectángulo fuente visible `(sx, sy, sw, sh)` y aplique **reducción progresiva por pasos de 0,5×** en lienzo fuera de pantalla (o `createImageBitmap(imagen, sx, sy, sw, sh, { resizeWidth, resizeHeight, resizeQuality: 'high' })` en la ruta asíncrona de exportación, que usa Lanczos/Mitchell-Netravali nativo en Chromium).
  3. Mantener la ruta rápida (con `imageSmoothingQuality = 'high'`) durante el arrastre interactivo de `LienzoFoto` y usar la ruta de máxima calidad en el renderizado de exportación (cacheada por `(src, sx, sy, sw, sh, dw, dh)` si se desea también en vista previa).
- **¿Altera las 38 piezas de regresión?:** **Sí** (altera los píxeles de las 38 piezas, ya que todas dibujan al menos el fondo patrimonial, la foto de prueba o el escudo). Requiere revisión visual y regeneración de referencia según `AGENTS.md`.

---

### 2. Escudo, emblema parroquial y filigrana rasterizados en WebP y ampliados por encima de su resolución

- **Ubicación:**
  - `src/components/social-studio/SocialStudio.tsx:291` (`loadImage('/images/institucional/escudo.webp')` y `emblema-parroquia-san-roman.webp`)
  - `src/components/social-studio/render.ts:201-204` (`crest`), `render.ts:309-310` (M07), `render.ts:361,364` (M07 a `200 px`), `render.ts:388-391` (M02/0 hasta `460 px`), `render.ts:398` (M06 a `205 px`), `render.ts:448-452` (M02/2 a `78 px`), `render.ts:601` (firma a `112 px`)
  - `src/components/social-studio/filigrana.ts:5-13` (`pintarFiligrana`, lado hasta `Math.min(760, alto * 0.56)` = `756–760 px`)
  - `src/components/social-studio/culto-titular.ts:199-203` (`84 / 94 px`), `culto-programa.ts:56,110` (`96 / 108 px`), `agenda-culto.ts:78,82` (`72 / 78 px`), `campana.ts:22,46` (`92–144 px`)
- **Evidencia:** El escudo institucional (`public/images/institucional/escudo.webp`) es un mapa de bits WebP con contornos finos negros/dorados y artefactos visibles de compresión/aliasing (dimensiones exactas en píxeles *no verificadas sin terminal*). Se usa en un rango de tamaños de casi 10:1: desde `72 px` en `agenda-culto.ts` hasta **`460 px`** en M02/0 y **`760 px`** como filigrana en `filigrana.ts:6`. Cuando se amplía por encima de su resolución nativa, los bordes se pixelan y los artefactos WebP se hacen evidentes; cuando se reduce a `72–112 px` en un solo paso con filtrado `'low'`, se empastan la corona, el collar y los óvalos interiores.
- **Impacto:** **Alto**
- **Propuesta concreta:**
  1. Sustituir `escudo.webp` y `emblema-parroquia-san-roman.webp` por un maestro **PNG sin pérdida de alta resolución** (mínimo `1600 px` de alto, ≥2× del máximo de filigrana de `760 px`) o por **SVG vectorial limpio** (con `width`/`height` explícitos en el SVG para que `drawImage` / `createImageBitmap` rasterice a la resolución exacta de destino).
  2. Cachear bitmaps pre-escalados con reducción por pasos para los tamaños frecuentes de pie (`72`, `78`, `84`, `94`, `96`, `108`, `112`, `200`, `205 px`) para que el escudo salga siempre nítido y sin coste repetido por fotograma.
- **¿Altera las 38 piezas de regresión?:** **Sí** (todas las piezas con escudo o emblema parroquial, es decir, las 38 piezas).

---

### 3. `SocialStudio.tsx` exporta copiando el lienzo de vista previa y espera `document.fonts.ready` tarde

- **Ubicación:**
  - `src/components/social-studio/SocialStudio.tsx:597-609` (`download()`)
  - Contraste con el resto de exportaciones: `SocialStudio.tsx:533-536` (`downloadSeries`), `SocialStudio.tsx:624-627` (`descargarConjunto`), `AgendaCultoEditor.tsx:63-66`, `ExternoEditor.tsx:93-96`, `EventEditor.tsx:107-110`, `CronicaEditor.tsx:116-120`, `CampanaEditor.tsx:100-103`, `DomingoEditor.tsx:102-106`.
- **Evidencia:**
  ```ts
  // SocialStudio.tsx:601-605
  const snapshot = document.createElement('canvas');
  snapshot.width = 1080; snapshot.height = height;
  snapshot.getContext('2d')!.drawImage(canvas.current!, 0, 0);
  await document.fonts.ready;
  const blob = await prepararPNG(snapshot, 'PNG vacío');
  ```
  - Aunque `canvas.current` ya tiene tamaño real `1080 × height` (no depende de `devicePixelRatio` — comportamiento correcto que debe conservarse), `download()` **copia el bitmap de vista previa** en lugar de invocar `renderComposition(...)` sobre el lienzo de exportación como hacen los demás editores y las descargas por lotes.
  - Esto impide separar un modo rápido de vista previa de un modo de máxima calidad en exportación (p. ej. `createImageBitmap` con `resizeQuality: 'high'`).
  - Además, `await document.fonts.ready` en la línea 604 se ejecuta **después** de haber copiado ya los píxeles del lienzo, por lo que no protege el renderizado.
- **Impacto:** **Medio** (bloquea mejoras exclusivas de exportación en el editor principal y deja una carrera teórica con fuentes).
- **Propuesta concreta:**
  1. Unificar `download()` en `SocialStudio.tsx` para que, igual que `descargarConjunto` y los seis editores guiados, espere `await document.fonts.ready` **antes** de dibujar y renderice directamente sobre el lienzo de salida con `renderComposition(...)` (pasando una opción `calidad: 'exportacion'`).
  2. Mantener intacto el criterio de no multiplicar `canvas.width`/`canvas.height` por `window.devicePixelRatio` (la vista previa CSS `.canvas { width: 100%; height: auto; }` en `SocialStudio.module.css:89` ya muestra el bitmap 1080 px con nitidez en pantallas 2×).
- **¿Altera las 38 piezas de regresión?:** **No** por sí solo (las 38 piezas de `scripts/regresion-png.mjs:78` leen `#lienzo canvas` y producirán los mismos bytes mientras no cambie el algoritmo de render).

---

### 4. Coordenadas fraccionarias en filetes (1 px y 1,5 px), bandas e imágenes

- **Ubicación:**
  - **Filetes de 1,5 px (siempre subpíxel):** `culto-titular.ts:195`, `culto-programa.ts:87` (sobre `y` flotante en líneas 75, 96, 108), `agenda-culto.ts:81` y `agenda-culto.ts:99` (sobre `listaY` flotante).
  - **Filetes de 1 px sobre `y` flotante:** `identidad.ts:42` (`divisorIdentidad`), invocado con `y` decimal en `render.ts:392`, `render.ts:426`, `render.ts:444`, `culto-titular.ts:355`, `evento-inscripcion.ts:151`, `evento-externo.ts:49`, `campana.ts:65`, `domingo-oracion.ts:43`, `cronica.ts:45`.
  - **Contorno de 1 px sin alinear a `.5`:** `render.ts:122-123` (`photograph` hornacina: `strokeRect`/path de 1 px sobre `x = 540 - w / 2` potencialmente decimal). (En contraste, `identidad.ts:121` y `evento-inscripcion.ts:163,241` sí alinean correctamente a `.5`).
  - **Bandas rectangulares con `y` o `alto` fraccionario:** `render.ts:219` (`bandaDatosM04`), `render.ts:437` (`M04` eyebrow), `evento-inscripcion.ts:141,227-228`.
  - **Imágenes y escudos en coordenadas/tamaños decimales:** `render.ts:85` (`cover`), `render.ts:202-203` (`crest`), `render.ts:310,452` (`parish`), `encuadre.ts:19` (`dibujarFoto`), `filigrana.ts:12`, `culto-titular.ts:202`, `culto-programa.ts:110`, `agenda-culto.ts:82`, `campana.ts:46,58`, `evento-inscripcion.ts:39`, `evento-externo.ts:65`.
- **Evidencia:** Cuando un `fillRect(x, y, w, 1)` cae en `y = 542.36`, Canvas 2D reparte la tinta entre dos filas de píxeles (64 % y 36 % de alfa), deslavando el oro `#C5A059` y duplicando su grosor aparente. Con `1.5 px` sobre `y` fraccionaria, el filete mancha hasta 3 filas de píxeles. Asimismo, dibujar un escudo o logotipo en `x = 502.34` fuerza interpolación subpíxel en toda su superficie, difuminando los trazos finos.
- **Impacto:** **Medio**
- **Propuesta concreta:**
  1. Redondear a entero (`Math.round`) las coordenadas `(x, y)` y dimensiones `(w, h)` de todos los `fillRect` de filetes/bandas y de todos los `drawImage` de escudos, emblemas, logotipos y fotografías (manteniendo la proporción al redondear `w = Math.round(h * natW / natH)`).
  2. Alinear los trazos de 1 px (`stroke`) a centro de píxel (`Math.floor(v) + 0.5`), incluida la hornacina de `render.ts:122-123`.
  3. En los filetes de `1.5 px` (`culto-titular.ts`, `culto-programa.ts`, `agenda-culto.ts`), como mínimo redondear `y` con `Math.round(y)` para limitar el suavizado a 2 filas; valorar con el responsable de diseño pasar a `1 px` o `2 px` enteros si se autoriza actualizar `DESIGN.md`.
- **¿Altera las 38 piezas de regresión?:** **Sí** (los filetes, divisores y escudos con coordenadas decimales se desplazarán ≤0,5 px y ganarán nitidez, cambiando hashes de regresión en las piezas afectadas).

---

### 5. Ausencia de aviso cuando la fotografía o logotipo tiene menos resolución que su hueco

- **Ubicación:**
  - `src/components/social-studio/encuadre.ts:15-20` (`dibujarFoto`) y `render.ts:81-88` (`cover`)
  - `src/components/social-studio/evento-inscripcion.ts:36-42` y `campana.ts:55-60` (modo `'entera'`)
  - `src/components/social-studio/evento-externo.ts:15-20` (`geometriaLogotipo`)
  - `src/components/social-studio/filigrana.ts:5-8` (`pintarFiligrana`)
  - Editores: `SocialStudio.tsx:805-822`, `AgendaCultoEditor.tsx:90-96`, `ExternoEditor.tsx:116-128`, `EventEditor.tsx:160-170`, `CronicaEditor.tsx:142-153`, `CampanaEditor.tsx:125-136`.
- **Evidencia:** Ningún editor ni el motor de renderizado comprueba si `escala > 1` (ampliación por encima de los píxeles nativos). Con el deslizador de zoom hasta `3×`, una foto recibida por WhatsApp (p. ej. `800 × 1000 px`) en un lienzo `1080 × 1920` con zoom `1,5×` se amplía casi **2,9×**, descargándose visiblemente pixelada sin advertencia alguna al usuario.
- **Impacto:** **Alto** (causa más frecuente de descargas borrosas en uso real de hermandades cuando las fotos llegan reenviadas por mensajería).
- **Propuesta concreta:**
  1. Devolver desde `renderComposition` (en `ResultadoDibujo`, sin añadirlo a `warnings` bloqueantes) una métrica de resolución efectiva de la foto/logotipo/filigrana: `factorAmpliacion = escala` (y dimensiones nativas vs. requeridas en píxeles efectivos del recorte).
  2. Mostrar un aviso **informativo no bloqueante** (`className={styles.notice}` con `role="status"`, igual que `longStatement` en `SocialStudio.tsx:792`) cuando `factorAmpliacion > 1.25` (aviso suave: *«Esta fotografía tiene menos resolución de la recomendada para este encuadre (necesita al menos W × H px con el zoom actual). Se verá menos nítida al descargar; reduce el zoom o usa el archivo original sin comprimir por WhatsApp.»*) y más enfático si `factorAmpliacion > 1.6`.
  3. Aplicar el mismo criterio al logotipo colaborador (`evento-externo.ts:17`) y a la filigrana propia (`filigrana.ts:7`).
- **¿Altera las 38 piezas de regresión?:** **No** (es únicamente interfaz HTML fuera del `<canvas>`).

---

### 6. Espacio de color explícito del lienzo (`colorSpace`), canal alfa innecesario y orientación EXIF

- **Ubicación:**
  - `src/components/social-studio/render.ts:58` (`canvas.getContext('2d')`)
  - `src/components/social-studio/SocialStudio.tsx:603` (`snapshot.getContext('2d')`)
  - `src/components/social-studio/SocialStudio.tsx:63-67` (`loadImage`), `useCargaImagen.ts:15`, `ficha-trabajo.ts:112`, `ModelThumbnail.tsx:17,36`
- **Evidencia:**
  1. `canvas.getContext('2d')` se llama sin opciones: usa implícitamente `alpha: true` y `colorSpace: 'srgb'`. Todas las composiciones del estudio son **100 % opacas** (`render.ts:79` y `agenda-culto.ts:58,60` rellenan el 100 % del lienzo). Al mantener `alpha: true`, el PNG exportado incluye canal alfa de 32 bits (RGBA) innecesario, aumentando el peso ~20–25 % y permitiendo pequeños errores de redondeo de alfa premultiplicado al componer velos/degradados.
  2. Con fotografías modernas de iPhone/Android en espacio **Display P3**, un lienzo `srgb` explícito (`{ alpha: false, colorSpace: 'srgb' }`) garantiza conversión consistente a sRGB (evitando que aplicaciones sin gestión de color o pipelines antiguos de redes desaturen un PNG con perfil P3), siempre que la decodificación de la imagen local aplique gestión de color (`colorSpaceConversion: 'default'`).
  3. En la carga de imágenes locales (`imagenes-locales.ts`, **no auditado por exclusión**), conviene confirmar con Codex que se usa `createImageBitmap(file, { imageOrientation: 'from-image', colorSpaceConversion: 'default' })` o que `HTMLImageElement` + `decode()` respeta EXIF en todos los navegadores destino (Safari/iOS y Chrome/Android), ya que fotos verticales con tag EXIF 6/8 pueden invertir `naturalWidth`/`naturalHeight` si no se normalizan al cargar.
- **Impacto:** **Medio**
- **Propuesta concreta:**
  1. Solicitar el contexto con `canvas.getContext('2d', { alpha: false, colorSpace: 'srgb' })` en `renderComposition` (nota: en un `<canvas>` ya montado cuyo contexto se obtuvo una vez, los atributos quedan fijados en la primera llamada, por lo que basta con aplicarlo siempre en `render.ts:58` y en el lienzo nuevo de exportación).
  2. Coordinar con el responsable de `imagenes-locales.ts` la verificación de orientación EXIF (`imageOrientation: 'from-image'`) y conversión de espacio de color (`colorSpaceConversion: 'default'`), sin tocar ese archivo aquí.
- **¿Altera las 38 piezas de regresión?:** **Sí** (cambiar `alpha: true` a `alpha: false` hace que `toBlob`/`toDataURL` genere PNG RGB de 24 bits en lugar de RGBA de 32 bits, cambiando los bytes del archivo aunque los píxeles RGB sean visualmente equivalentes o 1 LSB más precisos).

---

### 7. Formato final de exportación y recompresión de Instagram (PNG vs. opción JPG alta calidad)

- **Ubicación:**
  - `src/components/social-studio/useExportarPNG.ts:8-10` (`prepararPNG` usa únicamente `'image/png'`)
  - `src/components/social-studio/descargas.ts:6-15` (`descargarPNG`)
  - `src/components/social-studio/SocialStudio.tsx:847-855` (y botones de descarga en los 6 editores guiados)
- **Evidencia:** Todas las piezas se exportan exclusivamente como PNG. En composiciones fotográficas a sangre (`1080 × 1920` como Culto con Titular o Crónica), un PNG RGBA pesa habitualmente entre **2,5 y 5,5 MB**. Instagram siempre recodifica cualquier PNG subido a JPEG con submuestreo de croma `4:2:0`, y cuando el archivo supera el umbral de tamaño de subida (~1–1,6 MB) aplica una compresión más agresiva que genera **sangrado de croma en los burdeos saturados (`#800020`, `#5A0A1F`, `#8B0000`)** y halos alrededor de la tipografía fina oro claro (`#DCC28C`) y filetes de 1 px. Además, si las piezas se pasan al móvil por WhatsApp sin «Documento», WhatsApp convierte los PNG pesados en JPEG de baja calidad.
- **Impacto:** **Medio-Alto** (especialmente en publicaciones fotográficas y burdeos oscuro subidas a Instagram).
- **Propuesta concreta:**
  1. **Conservar PNG como formato principal por defecto** (cumple `AGENTS.md`, mantiene archivo maestro sin pérdida y no afecta a las 38 piezas de regresión).
  2. **Añadir una opción secundaria de descarga en JPEG de alta calidad** (p. ej. selector o botón secundario «JPG para Instagram · alta calidad» con `canvas.toBlob(cb, 'image/jpeg', 0.94)` y extensión `.jpg`): mantiene `1080 × 1350` / `1080 × 1920`, pesa ~300–750 KB (por debajo del umbral de compresión agresiva de Instagram) y reduce el riesgo de doble degradación en móvil.
  3. Añadir una nota breve en la interfaz (junto a la descarga) recordando enviar por «Documento» o «HD» si se comparte por mensajería antes de subir a Instagram.
- **¿Altera las 38 piezas de regresión?:** **No** (si PNG sigue siendo la salida principal y la opción JPG es adicional).

---

### 8. Filtros `ctx.filter` en filigrana y patrimonio (compatibilidad y suavizado)

- **Ubicación:**
  - `src/components/social-studio/filigrana.ts:11`: `ctx.filter = oscuro ? 'grayscale(1) brightness(1.8)' : 'grayscale(1)';`
  - `src/components/social-studio/render.ts:96`: `ctx.filter = tipoPatrimonio === 'textura' ? 'none' : 'grayscale(1)';`
- **Evidencia:** `ctx.filter` depende de un paso intermedio de filtrado en el motor gráfico del navegador y presenta diferencias de implementación (y falta de soporte en versiones antiguas de Safari/iOS, donde se ignora silenciosamente y la filigrana o foto patrimonial sale en color). Además, al combinar `ctx.filter` con `drawImage` escalado, algunos motores aplican el filtro tras una rasterización intermedia que suaviza el detalle.
- **Impacto:** **Bajo-Medio**
- **Propuesta concreta:**
  - Para filigrana y fotos patrimoniales, preprocesar la desaturación/brillo una sola vez en un lienzo auxiliar mediante luminancia por píxel (`getImageData`/`putImageData`) o `globalCompositeOperation` si `ctx.filter` no está soportado (`typeof ctx.filter !== 'string'`), y dibujar el resultado ya reescalado al tamaño exacto de destino.
- **¿Altera las 38 piezas de regresión?:** **Depende:** si solo se usa como *fallback* cuando `ctx.filter` no existe, **No** (0/38 en Chrome); si sustituye a `ctx.filter` también en Chrome, **Sí** (en las piezas con fondo patrimonial o filigrana).

---

### 9. Carga de fuentes (`document.fonts`), pesos sintetizados y `textRendering`

- **Ubicación:**
  - `src/app/layout.tsx:6-18` (definición de `next/font/local`)
  - `src/components/social-studio/SocialStudio.tsx:289-293` (precarga con `document.fonts.load` y `document.fonts.check`)
  - `src/components/social-studio/render.ts:158-160` (`font()`) y `identidad.ts:56,74`
- **Evidencia:**
  1. **Pesos reales verificados:** Todos los pesos actualmente utilizados en los modelos están realmente instalados en `public/fonts/` (`Cinzel` variable `400–900`; `Lato` `400`, `700`, `300i`, `400i`, `700i`; `Cormorant Garamond` `400`, `700`, `400i`). **No hay síntesis de pesos activa hoy**, salvo un riesgo latente en `identidad.ts:74`: si un bloque usara `cursiva: true` junto con `dia: true` sobre `fonts.editorial` (Cormorant), solicitaría `italic 700`, que no está cargado y sería sintetizado (*faux bold*).
  2. **Precarga de glifos castellanos:** `SocialStudio.tsx:290-291` llama a `document.fonts.load(spec)` sin cadena de prueba en castellano. Aunque los archivos actuales son `latin` completos, pasar una muestra con tildes y signos (`'ÁÉÍÓÚÑáéíóúñü€·–|'`) y comprobar el estado `loaded` de cada `FontFace` evita falsos positivos de `document.fonts.check(spec)` cuando `--font-*` incluye una familia *fallback* de `next/font/local`.
  3. **Renderizado tipográfico en Canvas:** Nunca se configura `ctx.textRendering`. Fijar `ctx.textRendering = 'geometricPrecision'` (o `'optimizeLegibility'`) mejora el kerning y la uniformidad de espaciado en titulares grandes de Cinzel y Cormorant (`40–92 px`).
- **Impacto:** **Bajo** (calidad tipográfica fina y robustez ante recargas).
- **Propuesta concreta:**
  1. En `SocialStudio.tsx:291`, llamar a `document.fonts.load(spec, 'ÁÉÍÓÚÑáéíóúñü€·–|0123456789')` y extraer solo la primera familia (antes de la coma) al comprobar `document.fonts.check(...)` para no dar por válida la fuente de respaldo.
  2. Asegurar `await document.fonts.ready` dentro de `useExportarPNG.ts` antes de ejecutar `preparar()` para cubrir todos los editores guiados y el principal de forma centralizada.
  3. Evaluar activar `ctx.textRendering = 'geometricPrecision'` en `render.ts:58` (tras comprobar visualmente el kerning con `letterSpacing` en Cinzel y Lato).
- **¿Altera las 38 piezas de regresión?:**
  - Mejoras 1 y 2 (`fonts.load` y `fonts.ready`): **No** (0/38).
  - Mejora 3 (`ctx.textRendering`): **Sí** (cambios sutiles de kerning en todas las piezas con texto).

---

### 10. Banding potencial en degradados oscuros burdeos

- **Ubicación:**
  - `src/components/social-studio/render.ts:74-78` (fondo oscuro `#800020` → `#5A0A1F`)
  - `src/components/social-studio/render.ts:97-101,133-144`, `culto-titular.ts:332-349`, `cronica.ts:22-28`
- **Evidencia:** El degradado vertical oscuro `#800020` (`R=128`) → `#5A0A1F` (`R=90`) solo dispone de 38 niveles de rojo repartidos a lo largo de `1350` o `1920 px` (~50 px por escalón en 8 bits). Tras la compresión JPEG de Instagram pueden aparecer bandas horizontales visibles en las zonas sin textura.
- **Impacto:** **Bajo**
- **Propuesta concreta:** Opcional y solo si se observa banding en móvil real: aplicar un tramado (dithering) determinista de ±1 LSB sobre el fondo degradado en modo exportación (sin ruido visible a simple vista, pero suficiente para romper las bandas en compresión 8 bits).
- **¿Altera las 38 piezas de regresión?:** **Sí** (altera el fondo de todas las piezas oscuras; dejar para una fase posterior solo si se confirma en pruebas reales en Instagram).

---

## Lista priorizada de cambios (encargo listo para Codex)

> **Nota para la ejecución:** Los cambios que modifican píxeles de renderizado deben validarse ejecutando `npm run regresion -- referencia` antes y `npm run regresion` después (con revisión visual de las diferencias en `antes/despues` antes de regenerar la referencia), más `npm run build`, `npm run typecheck` y `npm run lint`. No modificar `proyectos-locales.ts`, `ContextoProyectos.tsx`, `useFichaTrabajo.tsx` ni `imagenes-locales.ts` sin coordinarlo con el trabajo en curso.

### Prioridad 1 · Máximo impacto inmediato en nitidez (sin cambiar interfaz editorial)

1. **Activar suavizado de alta calidad y remuestreo en varios pasos (`src/components/social-studio/remuestreo.ts`, `render.ts`, `encuadre.ts`, `evento-inscripcion.ts`, `campana.ts`, `evento-externo.ts`, `filigrana.ts`):**
   - Configurar `ctx.imageSmoothingEnabled = true` y `ctx.imageSmoothingQuality = 'high'` en `renderComposition`.
   - Implementar un ayudante `dibujarImagenNitida(ctx, imagen, sx, sy, sw, sh, dx, dy, dw, dh)` que:
     - Recorte en coordenadas origen `(sx, sy, sw, sh)` en lugar de escalar toda la foto y recortar con `clip()`.
     - Cuando `dw < sw * 0.5` o `dh < sh * 0.5`, reduzca progresivamente a la mitad en lienzo auxiliar (`0.5×` por paso) con `imageSmoothingQuality = 'high'` hasta quedar entre `1×` y `2×` del tamaño final antes del `drawImage` definitivo.
     - Redondee `(dx, dy, dw, dh)` a enteros (`Math.round`).
   - *Regresión:* Alterará las 38 piezas a propósito; revisar visualmente y regenerar referencia.

2. **Sustituir los activos heráldicos rasterizados por versiones de alta resolución o SVG (`public/images/institucional/escudo.*`, `emblema-parroquia-san-roman.*`, `SocialStudio.tsx`):**
   - Reemplazar `escudo.webp` y `emblema-parroquia-san-roman.webp` por PNG sin pérdida ≥1600 px de alto (o SVG limpio con dimensiones intrínsecas) y cachear su reducción por pasos para los tamaños de pie (`72–205 px`) y portada/filigrana (`460–760 px`).
   - *Regresión:* Alterará las 38 piezas; regenerar referencia tras inspección.

3. **Unificar la exportación de `SocialStudio.tsx` y centralizar `document.fonts.ready` (`SocialStudio.tsx:597-609`, `useExportarPNG.ts`):**
   - Hacer que `download()` en `SocialStudio.tsx` renderice en un lienzo de salida con `renderComposition(...)` en lugar de copiar `canvas.current`.
   - Mover `await document.fonts.ready` al inicio de `exportar()` en `useExportarPNG.ts` (antes de `preparar()`).
   - Endurecer `SocialStudio.tsx:290-293` pasando texto de muestra en castellano a `document.fonts.load` y comprobando solo la familia principal en `document.fonts.check`.
   - *Regresión:* 0/38 piezas alteradas.

### Prioridad 2 · Prevención de fotos borrosas y precisión subpíxel

4. **Aviso no bloqueante de baja resolución efectiva (`encuadre.ts`, `render.ts`, `cajas.ts` y editores):**
   - Registrar en `ResultadoDibujo` el mayor `factorAmpliacion` (cuando `escala > 1.0`) de la foto principal, fotos extra, logotipo colaborador y filigrana propia, junto a los píxeles nativos disponibles frente a los requeridos por el hueco y el zoom actual.
   - Mostrar en los editores un aviso no bloqueante (`role="status"`, `styles.notice`) a partir de `1.25×` recomendando bajar el zoom o usar la foto original sin comprimir por WhatsApp.
   - *Regresión:* 0/38 piezas alteradas.

5. **Alineación a rejilla de píxeles de filetes, bandas y contornos (`render.ts`, `identidad.ts`, `culto-titular.ts`, `culto-programa.ts`, `agenda-culto.ts`, `evento-inscripcion.ts`, `evento-externo.ts`, `campana.ts`, `domingo-oracion.ts`, `cronica.ts`):**
   - Aplicar `Math.round` a `y` (y `x`/`w`/`h`) en todos los `fillRect` de filetes y bandas de color.
   - Alinear el trazo de `1 px` de la hornacina (`render.ts:122-123`) a `Math.floor(v) + 0.5`.
   - *Regresión:* Alterará las piezas con divisores/filetes en `y` decimal; agrupar con Prioridad 1 en una única regeneración de referencia.

### Prioridad 3 · Optimización de salida y entrega a Instagram

6. **Contexto opaco sRGB explícito (`render.ts:58`):**
   - Cambiar `canvas.getContext('2d')` a `canvas.getContext('2d', { alpha: false, colorSpace: 'srgb' })` para evitar canal alfa de 32 bits innecesario (PNG ~20–25 % más ligero) y fijar gestión de color sRGB determinista.
   - Coordinar con `imagenes-locales.ts` que la carga local normalice EXIF (`imageOrientation: 'from-image'`) y color (`colorSpaceConversion: 'default'`).
   - *Regresión:* Cambia el formato interno del PNG de RGBA a RGB (38/38 hashes distintos); agrupar en la misma regeneración de referencia.

7. **Opción secundaria de descarga JPG de alta calidad para Instagram (`useExportarPNG.ts`, `descargas.ts` y editores):**
   - Mantener «Descargar PNG» como acción principal intacta.
   - Añadir opción secundaria «Descargar JPG para Instagram (alta calidad)» usando `toBlob(cb, 'image/jpeg', 0.94)` con extensión `.jpg` (mismas dimensiones `1080 × 1350` / `1080 × 1920`, ~300–750 KB) para minimizar la recompresión agresiva de Instagram en piezas fotográficas y burdeos oscuro.
   - *Regresión:* 0/38 piezas alteradas.

8. **Fallback sin `ctx.filter` para Safari antiguo y evaluación de `textRendering` (`filigrana.ts`, `render.ts`):**
   - Añadir respaldo por luminancia en lienzo auxiliar solo si `typeof ctx.filter !== 'string'`.
   - Evaluar aparte (con prueba visual en Cinzel/Cormorant) si `ctx.textRendering = 'geometricPrecision'` aporta mejora neta sin desajustar el `letterSpacing` medido.
   - *Regresión:* El *fallback* no altera 0/38 en Chrome; `textRendering` sí alteraría las 38 piezas.

