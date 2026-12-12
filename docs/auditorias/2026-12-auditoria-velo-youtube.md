# Auditoría · Velo y degradado burdeos en piezas 16:9 de YouTube (1280 × 720)

- **Fecha:** 12 de diciembre de 2026
- **Rol:** Dirección de arte (miniaturas de YouTube y composición editorial de imaginería sacra)
- **Alcance:** Solo lectura. Piezas horizontales `1280 × 720` del Estudio de Redes (`Miniatura de YouTube`, `Crónica 16:9` y `Culto con Titular 16:9`).
- **Queja de origen (literal):** *«el degradado empieza mucho más tarde de lo que debería, corta la imagen de la Humildad y se ve mal»*.
- **Evidencia revisada:** `.orq/miniatura-velo/{miniatura-youtube,cronica}-{humildad,espalda}-{velo,sinvelo}.png`, `.orq/youtube-emblema-velo/{miniatura-youtube,cronica}.png` y originales `public/proyectos-iniciales/cronica-humildad/01-portada-cristo.jpg` y `public/images/fondos/cristo-humildad-paciencia-espalda.webp`.

---

## 1. Diagnóstico medido

### 1.1 Geometría real en el lienzo de 1280 × 720 px

En las portadas fotográficas a sangre (`Miniatura de YouTube · sangre` y `Crónica 16:9`), el lienzo se compone hoy de dos capas de degradado superpuestas sobre una fotografía recortada a la derecha:

| Capa / Elemento | Rango horizontal (`x`) | Curva de alfa (`#5a0a1f` en oscuro / `#faf8f5` en claro) | Efecto real en pantalla |
|---|---|---|---|
| **Área de texto y firma** | `50/56 .. 680` (`624 px`) | — | Titular Cinzel (`58–96 px`), antetítulo, fecha/subtítulo y firma institucional hasta `x = 680`. |
| **Fotografía** | `360 .. 1280` (`920 px`) | — | Recortada en un rectángulo de `920 × 720`. Centro geométrico en `x = 820`. |
| **Velo burdeos opcional** (`veloBurdeosYoutube`) | `360 .. 960` (`600 px`) | Lineal, 2 paradas: `0 %` en `x = 960` → `88 %` en `x = 360` (nivel `medio`). | Solo activo si se marca la casilla. A `x = 820` vale `20,5 %`; a `x = 680` vale `41,1 %`. |
| **Velo lateral fijo** (`veloLateralYoutube`) | `0 .. 820` (`820 px`) | `100 %` en `0..420` → **`96,9 %` (`0xf7`) en `x = 680`** → **`0 %` en `x = 820`**. | **Siempre activo.** Muro prácticamente opaco hasta `x = 680` y caída lineal brusca en **solo 140 px** (`680..820`). |

### 1.2 Curva combinada real (por qué «empieza tarde» y apenas cambia con el checkbox)

Al pintarse `veloLateralYoutube` **encima** de `veloBurdeosYoutube`, la opacidad resultante `α_total = α_lat + α_burd · (1 − α_lat)` es:

| Coordenada `x` | Sin velo opcional (`sinvelo`) | Con velo opcional `medio` (`velo`) | Diferencia real | Qué hay en esa `x` |
|---|---|---|---|---|
| `0 .. 420` | `100,0 %` | `100,0 %` | `0,0 pp` | Burdeos completamente plano (oculta los primeros 60 px de foto `360..420`). |
| `550` | `98,4 %` | `99,4 %` | `+1,0 pp` | Muro casi sólido (oculta `420..550` de foto). |
| **`680`** | **`96,9 %`** | **`98,2 %`** | **`+1,3 pp`** | **Fin del texto y la firma. Sigue siendo una pared opaca.** |
| `750` | `48,4 %` | `64,3 %` | `+15,9 pp` | Mitad del escalón: brazo/rodilla derecha del Cristo (Humildad) u hombro izquierdo (espalda). |
| **`820`** | **`0,0 %`** | **`20,5 %`** | **`+20,5 pp`** | **Eje central de la fotografía (rostro/torso del Cristo). Quiebro seco de pendiente.** |
| `960` | `0,0 %` | `0,0 %` | `0,0 pp` | Fin del velo opcional. |

**Conclusión del diagnóstico:**
1. **El degradado real no dura 820 px ni 600 px: dura 140 px (`x = 680 → 820`)**, con una pendiente lineal durísima de **−0,69 % de opacidad por píxel** (`−69 %` cada 100 px). El 53,1 % izquierdo del lienzo (`0..680`) es un muro sólido (`97–100 %`) que entierra `320 px` de fotografía (`360..680`).
2. **Por qué no bastó el ajuste previo de `docs/modelos/encargo-youtube-emblema-velo.md`:** allí se pidió «que el fundido arranque más lejos del bloque de texto, unos 120–160 px antes» y se implementó adelantando `140 px` únicamente el `veloBurdeosYoutube` (`finLateral + 140 = 960`), **sin tocar `veloLateralYoutube`**. Como `veloLateralYoutube` se dibuja después y mantiene `96,9 %` hasta `x = 680`, el escalón vertical de `680..820` permanece intacto; activar «Velo burdeos» solo añade un velo del `0–20,5 %` entre `x = 820` y `960` y un quiebro de derivada (banda de Mach) en `x = 680` y `x = 820`. Por eso las capturas `*-velo.png` y `*-sinvelo.png` resultan visualmente casi idénticas.

### 1.3 Pérdida de figura medida en cada captura

- **`miniatura-youtube-humildad-{velo,sinvelo}.png` y `cronica-humildad-{velo,sinvelo}.png`** (`01-portada-cristo.jpg`, retrato vertical de estudio sobre fondo negro):
  - La figura queda centrada en `x ≈ 820`. Su **brazo derecho (el que sostiene el rostro), el codo y la rodilla/pierna derecha** (lado izquierdo del espectador, `x ≈ 620..760`) quedan **seccionados por el muro de `x = 680..760`**: la rodilla y el costado derecho desaparecen de golpe en burdeos al `97 %` en vez de fundirse con gradualidad.
  - En `miniatura-youtube-humildad`, la «A» final de «DE LA» alcanza `x ≈ 670`, tocando la frontera abrupta donde irrumpe el antebrazo.
- **`miniatura-youtube-espalda-{velo,sinvelo}.png` y `cronica-espalda-{velo,sinvelo}.png`** (`cristo-humildad-paciencia-espalda.webp`, foto vertical en exteriores con fachada blanca y cielo azul):
  - El **hombro izquierdo, el brazo izquierdo y el costado izquierdo del monte/respiradero** (`x ≈ 600..740`) son amputados por una franja vertical muy acusada.
  - El contraste entre la fachada blanca luminosa (`y = 0..250`) y el cambio brusco de pendiente en `x = 680` genera una **costura vertical evidente** que recorre todo el flanco izquierdo del Cristo.
  - *(Nota: en `miniatura-youtube-espalda-*.png` el titular aparece vacío en la captura de prueba, lo que deja aún más expuesta la pared vertical en `x = 680..820`.)*
- **Comparativa con la Virgen (`.orq/youtube-emblema-velo/{miniatura-youtube,cronica}.png`):**
  - Padece **exactamente la misma geometría** (`96,9 %` en `x = 680` → `0 %` en `x = 820`). Se disimula algo más porque el manto y la ráfaga ocupan mucha anchura a la derecha (`800..1280`) y el cabello oscuro y la saya roja de su flanco izquierdo son tonalmente próximos a `#5a0a1f`; aun así, la manga y los dedos derechos que sostienen el libro (`x ≈ 680..750`) muestran el mismo corte brusco.

---

## 2. Causa en el código (`archivo:línea`)

1. **Muro opaco hasta `x = 680` y rampa de 140 px sin suavizado:**
   - `src/components/social-studio/youtube.tsx:74–79` (`veloLateralYoutube`):
     - `createLinearGradient(0, 0, 820, 0)` con paradas `0` (`100 %`), `420/820` (`100 %`), `680/820` (`fondo + 'f7'` = `96,9 %`) y `1` (`0 %`).
     - No usa curva *ease* ni lee `pieza.nivelVelo`.
2. **Recorte rectangular de la foto y orden de composición invertido:**
   - `src/components/social-studio/miniatura-youtube.ts:46–48` (`dibujarMiniaturaYoutube`, composición `sangre`): dibuja la foto en `(360, 0, ancho - 360, alto)` (`920 × 720`), llama a `veloBurdeosYoutube(ctx, pieza, p)` y **después** pinta `veloLateralYoutube(ctx, fondo)` encima.
   - `src/components/social-studio/cronica.ts:71–73` (`dibujarCronicaYoutube`): idéntico —`fotoPanelYoutube(..., 360, 920)` → `veloBurdeosYoutube` → `veloLateralYoutube`.
3. **Velo burdeos opcional lineal, de 2 paradas y desactivado por defecto:**
   - `src/components/social-studio/youtube.tsx:82–93` (`veloBurdeosYoutube`): `createLinearGradient(finLateral + 140, 0, inicioFoto, 0)` con solo 2 paradas (`00` → `alfa`). No resuelve la caída brusca de `veloLateralYoutube` y añade un quiebro de pendiente en `x = 820`.
   - `src/components/social-studio/MiniaturaYoutubeEditor.tsx:28` y `src/components/social-studio/CronicaEditor.tsx:37`: `useState(false)`. El deslizador «Nivel de velo» solo se muestra si se marca la casilla (`youtube.tsx:100`).
4. **Relación con «Nivel de velo» (`velos.ts`):**
   - `src/components/social-studio/velos.ts:2–10` (`parametrosVelo`): `sutil` («Foto discreta») → `foto: 0.96`; `medio` («Equilibrado») → `foto: 0.88`; `marcado` («Foto más visible») → `foto: 0.80`.
   - Hoy `veloLateralYoutube` ignora completamente `nivelVelo`, de modo que el usuario no tiene control sobre la invasión del velo base.
5. **Relación con el encuadre horizontal (`positionX`) en fotos verticales:**
   - `src/components/social-studio/encuadre.ts:16–21` (`dibujarFoto`) y `src/components/social-studio/remuestreo.ts:67–71` (`dibujarRecorte`): con `zoom = 1` en una fotografía vertical (2:3) dentro de un rectángulo horizontal (`920 × 720` o `1280 × 720`), manda el ancho (`escala = w / naturalWidth`), por lo que `sw = naturalWidth` y `(naturalWidth - sw) * horizontal === 0`. Es decir, **`positionX` no desplaza horizontalmente una foto vertical a `zoom = 1`**.
   - Por eso, si se extendiera la foto a `x = 0..1280`, cualquier retrato vertical centrado caería en `x = 640` (justo debajo del texto) y además se ampliaría un `39 %` más, recortando aún más corona y pies.
6. **Paneles partidos (`Miniatura · banda` y `Culto 16:9`):**
   - `src/components/social-studio/miniatura-youtube.ts:49–54`: foto en `x = 640..1280`, filete oro en `x = 636`, `veloBurdeosYoutube(ctx, pieza, p, 640)`.
   - `src/components/social-studio/culto-titular.ts:35–42`: `division` en `640` o `768`, panel liso `0..division`, foto en `division..1280`, `veloBurdeosYoutube(ctx, pieza, p, division, division + 180)`. Al empezar en `alfa = 0,88` (o `0,80`) junto a un panel al `100 %`, introduce un pequeño escalón del `12–20 %` en `x = division` cuando el velo está activo.

---

## 3. Propuesta concreta y parametrizada

### 3.1 Geometría de la fotografía en portadas a sangre (`Miniatura · sangre` y `Crónica 16:9`)

**Recomendación: extender el rectángulo de foto a `x = 320..1280` (`ancho = 960 px`, centro en `x = 800 px`)**, en lugar de `x = 0..1280`:

| Criterio | `x = 0..1280` (`ancho 1280`) | **`x = 320..1280` (`ancho 960`) · Recomendado** |
|---|---|---|
| Centro de foto vertical (`zoom = 1`) | `x = 640` (invade el área de texto `56..680`) | **`x = 800` (62,5 % del lienzo · regla de tercios derecha)** |
| Ampliación vertical en foto 2:3 | `1,39×` sobre actual (amputa corona/potencias y base) | `1,04×` sobre actual (conserva aire vertical) |
| Costura en borde izquierdo de la foto | No existe (`x = 0`) | **Invisible:** queda oculta bajo `α = 1,00` (`x = 0..340`, margen de seguridad de `20 px`) |
| Presencia fotográfica bajo el texto | Excesiva si no se opaca igual hasta `x = 340` | Empieza a respirar suavemente desde `x = 340` hacia la derecha |

### 3.2 Unificación del degradado: una única rampa larga con curva *ease* (6 paradas)

Sustituir la superposición conflictiva (`veloBurdeosYoutube` + `veloLateralYoutube`) en portadas a sangre por **un único degradado horizontal suave** desde `x = 0` hasta `xFin`, con 6 paradas tipo *cubic ease / smoothstep* (análogo al velo vertical de `culto-titular.ts:401`) para eliminar cualquier banda de Mach y multiplicar por **~4,5×** la longitud de transición (de `140 px` a `640 px` en `medio`):

#### Paradas recomendadas en tema oscuro (`#5a0a1f`, `burgundy-deep`)

| Posición `x` (px) | `sutil` («Foto discreta») · `xFin = 1040` | **`medio` («Equilibrado») · `xFin = 980`** | `marcado` («Foto más visible») · `xFin = 900` | Zona editorial |
|---|---|---|---|---|
| `0 .. 340` | `1,00` | **`1,00`** | `1,00` | Oculta el borde de foto (`x = 320`) sin costura; protege escudo y antetítulo. |
| `460` | `0,97` | **`0,95`** | `0,92` | Inicio del fundido bajo la parte media del titular. |
| `580` | `0,92` | **`0,87`** | `0,82` | Último tercio del titular y sede canónica. |
| **`680`** *(fin texto/firma)* | **`0,85`** | **`0,76`** | **`0,75`** | **Suelo AA garantizado incluso sobre foto blanca `#ffffff` (ver §3.3).** |
| `780` | `0,58` | **`0,44`** | `0,28` | Flanco izquierdo del Cristo (brazo/rodilla): se integra con volumen, sin corte. |
| `880` | `0,28` | **`0,15`** | `0,04` | Costado/rostro: tinte atmosférico muy ligero. |
| `xFin` (`1040`/`980`/`900`) | `0,00` | **`0,00`** | `0,00` | Fotografía 100 % limpia hasta `x = 1280`. |

*(Si se desea mantener el checkbox «Velo burdeos» por compatibilidad con el flujo previo y fichas guardadas: el velo base ya usa esta curva suave `medio`/`marcado` sin muro en `680`, y activar «Velo burdeos» despliega el selector `sutil`/`medio`/`marcado` y, si se quiere un refuerzo extra sobre la foto, desplaza `xFin` +80 px hacia la derecha; aún más limpio es mostrar siempre el selector «Nivel de velo» en las portadas a sangre y conservar `veloBurdeosYoutube` solo en los paneles partidos `banda` y `Culto 16:9`.)*

#### Adaptación a tema claro (`#faf8f5`, `paper`)

En tema claro sobre foto negra `#000000`, la tinta secundaria `muted` (`#665e57`, usada en sede y crédito) necesita `α ≥ 0,90` para alcanzar AA `4,5:1` (igual que `culto-titular.ts:399`). Por tanto, en tema claro:
- Se fija un suelo `α ≥ 0,90` hasta `x = 680` (`1,00` en `0..340`, `0,97` en `460`, `0,94` en `580`, `0,90` en `680`).
- Desde `x = 680` hasta `xFin` (`1020` / `960` / `880` según nivel), cae con la misma curva *ease* (`0,52` en `780`, `0,18` en `880`, `0,00` en `xFin`).

### 3.3 Verificación de contraste WCAG AA (peor caso fotográfico)

Cálculo de luminancia relativa WCAG 2.1 en el borde derecho del texto y la firma (`x = 680`), sobre la fotografía más adversa posible:

| Tema y caso adverso | Alfa en `x = 680` | Color de tinta (token) | Uso y cuerpo | Ratio calculado | Mínimo WCAG AA | Estado |
|---|---|---|---|---|---|---|
| Oscuro `#5a0a1f` sobre **blanco `#ffffff`** | `0,76` (`medio`) | `#fbf6ee` (`on-dark`) | Titular `58–96 px` / subtítulo `28–40 px` | **6,66 : 1** | 3,0 : 1 (grande) / 4,5 : 1 (normal) | Cumple AAA / AA |
| Oscuro `#5a0a1f` sobre **blanco `#ffffff`** | `0,76` (`medio`) | `#e0cfc4` (`on-dark-muted`) | Sede `14,7 px` / crédito `11–14 px` | **4,74 : 1** | **4,5 : 1** (normal) | **Cumple AA** |
| Oscuro `#5a0a1f` sobre **blanco `#ffffff`** | `0,87` (`x = 580`) | `#dcc28c` (`gold-light`) | Antetítulo `24–30 px` bold (siempre `< 450 px`) | **6,10 : 1** *(a `x=580`)* | 3,0 : 1 (grande) / 4,5 : 1 (normal) | **Cumple AA** |
| Oscuro `#5a0a1f` sobre **blanco `#ffffff`** | `0,75` (`marcado`) | `#e0cfc4` (`on-dark-muted`) | Crédito en borde `x = 680` | **4,59 : 1** | **4,5 : 1** (normal) | **Cumple AA** |
| Claro `#faf8f5` sobre **negro `#000000`** | `0,90` (suelo claro) | `#2b2b2b` (`ink`) | Titular / subtítulo | **10,6 : 1** | 4,5 : 1 | Cumple AAA |
| Claro `#faf8f5` sobre **negro `#000000`** | `0,90` (suelo claro) | `#8b0000` (`burgundy`) | Antetítulo / firma | **7,45 : 1** | 4,5 : 1 | Cumple AAA |
| Claro `#faf8f5` sobre **negro `#000000`** | `0,90` (suelo claro) | `#665e57` (`muted`) | Sede / crédito | **4,79 : 1** | **4,5 : 1** (normal) | **Cumple AA** |

Firma institucional (`x = 56..680`, `y = 550..676`), emblema parroquial, zona segura (`56..1224`, `44..676`) y zona libre de duración de YouTube (`x = 1020..1280`, `y = 610..720`) permanecen **100 % intactas**.

### 3.4 Comportamiento ante fotos con fondo negro vs. fondo claro

- **Fondo negro (estudio, p. ej. `01-portada-cristo.jpg`):** en `medio` (`0,44` en `x = 780`, `0,15` en `880`) o `marcado` («Foto más visible», `0,28` en `780`, `0,04` en `880`), el brazo y la rodilla del Cristo emergen progresivamente desde la penumbra burdeos sin corte vertical ni pérdida anatómica.
- **Fondo claro (calle/fachada, p. ej. `cristo-humildad-paciencia-espalda.webp`):** en `medio` (y especialmente en `sutil`, `0,85` en `680` y `0,58` en `780`), la fachada blanca queda suavemente atenuada antes de acercarse al texto, sin banda vertical y con contraste AA garantizado sobre blanco puro.

### 3.5 ¿Conviene desplazar automáticamente `positionX` a la derecha?

**No.** Por dos motivos matemáticos verificados en `encuadre.ts:16–21` y `remuestreo.ts:67–71`:
1. En fotos **verticales** con `zoom = 1`, `positionX` no tiene efecto (`sw === naturalWidth`). El posicionamiento automático a la derecha se logra colocando el rectángulo de foto en `x = 320..1280` (centro en `x = 800`, tercio derecho).
2. En fotos **horizontales** (`naturalWidth / naturalHeight > 1,333`), `dibujarRecorte` calcula `sx = (naturalWidth - sw) * (positionX / 100)`: aumentar `positionX` por encima de `50` recorta más por la derecha y **empuja un sujeto centrado hacia la izquierda (hacia el texto)**. Mantener `positionX = 50` por defecto dentro de `[320, 1280]` sitúa automáticamente el motivo centrado en `x = 800` y deja al usuario el ajuste manual en `LienzoFoto`.

---

## 4. Impacto en regresión visual y alcance por modelo

### 4.1 Piezas de la regresión visual (`npm run regresion`)

Tras revisar `scripts/regresion-png.mjs:51–62` y `226–256`, la suite de **70 piezas** comprende exclusivamente formatos verticales `4:5` y `9:16`:
- **38 piezas históricas:** `M01-0`, `M01-1`, `M02-0`, `M02-1`, `M02-2`, `M02B-0`, `M03-0`..`M03-3`, `M04-0`, `M05-0`..`M05-2` (4:5 y 9:16), `M06-0` (9:16), `agenda-portada`, `agenda-semana` y `diaria-1-lunes`..`diaria-7-domingo`.
- **32 piezas visuales (`M09`–`M16`):** `M09-0` a `M16-0` en `4-5` y `9-16`, `claro` y `oscuro`.

**Impacto en la regresión: 0/70 piezas afectadas (70/70 deben permanecer idénticas byte a byte).** No hay que regenerar la referencia histórica ni la de plantillas visuales.

### 4.2 Aplicación a los tres modelos 16:9

| Modelo 16:9 | ¿Aplicar el mismo cambio? | Detalle |
|---|---|---|
| **Miniatura de YouTube (`sangre`)** | **Sí (cambio principal)** | Foto en `x = 320..1280` (`960 px`) + rampa única *ease* de 6 paradas parametrizada por `nivelVelo` (`sutil`/`medio`/`marcado`). |
| **Crónica 16:9** | **Sí (idéntico a Miniatura `sangre`)** | Misma geometría (`320..1280`) y misma función común `veloLateralYoutube` parametrizada por `nivelVelo`. |
| **Miniatura (`banda`) y Culto 16:9** | **Adaptado a panel partido** | Conservan su división limpia (`x = 640` / `768`, con filete oro en `banda` y opción `fotoCompleta`). Solo cuando `veloBurdeosYoutube` está activo, mejorar `veloBurdeosYoutube` a una curva *ease* de 5 paradas que arranque en **`1,00`** (no `0,88`) en `x = division` y caiga suavemente a `0,00` en `division + 260/300/360` según `nivelVelo`, eliminando el escalón del `12–20 %` en la costura. |

---

## 5. Encargo listo para Codex

### 5.1 Archivos a modificar
1. `src/components/social-studio/youtube.tsx`
   - Rediseñar `veloLateralYoutube(ctx, fondo, nivel = 'medio', claro = false)` con la curva *ease* de 6 paradas de §3.2 (rango `0..xFin`, `1,00` en `0..340`, `≥ 0,75` en oscuro y `≥ 0,90` en claro en `x = 680`, caída suave hasta `xFin = 1040 / 980 / 900`).
   - En `veloBurdeosYoutube(ctx, pieza, p, inicioFoto, alcance)` (usado en `banda` y `Culto 16:9`), sustituir las 2 paradas lineales por una rampa *ease* de 5 paradas (`1,00 → 0,72 → 0,38 → 0,12 → 0,00`) desde `inicioFoto` hasta `inicioFoto + alcance` (`360` / `300` / `240` px según `sutil` / `medio` / `marcado`), evitando el escalón en `x = division`.
   - En `ControlVeloYoutube`: añadir una prop opcional `soloNivel?: boolean` (o modo continuo para portadas a sangre) para mostrar directamente el deslizador `Nivel de velo` en `Miniatura · sangre` y `Crónica 16:9`, manteniendo el checkbox `Velo burdeos` + deslizador en `Miniatura · banda` y `Culto 16:9`. Conservar lectura compatible del campo `veloBurdeosYoutube` en fichas guardadas.
2. `src/components/social-studio/miniatura-youtube.ts`
   - En `composicion === 'sangre'` (líneas 44–48): cambiar `dibujarFoto(ctx, assets.photo, pieza, 360, 0, ancho - 360, alto)` a `dibujarFoto(ctx, assets.photo, pieza, 320, 0, ancho - 320, alto)` y llamar únicamente a `veloLateralYoutube(ctx, fondo, pieza.nivelVelo, claro)` (sin doble degradado encima).
   - En `composicion === 'banda'` (líneas 49–52): mantener `fotoPanelYoutube(..., 640, ancho - 640, ...)` y pasar el alcance a `veloBurdeosYoutube`.
3. `src/components/social-studio/cronica.ts`
   - En `dibujarCronicaYoutube` (líneas 71–73): cambiar `fotoPanelYoutube(..., 360, 920, ...)` a `fotoPanelYoutube(..., 320, 960, ...)` y usar únicamente `veloLateralYoutube(ctx, fondo, pieza.nivelVelo, claro)`.
4. `src/components/social-studio/culto-titular.ts`
   - En `dibujarCultoYoutube` (línea 42): actualizar la llamada a `veloBurdeosYoutube(ctx, pieza, p, division)` para usar la nueva rampa *ease* desde `1,00` en `x = division`.
5. `src/components/social-studio/MiniaturaYoutubeEditor.tsx` y `src/components/social-studio/CronicaEditor.tsx`
   - Pasar `soloNivel` a `ControlVeloYoutube` cuando la composición sea portada a sangre (`composicionMiniatura === 'sangre'` en Miniatura; `youtube === true` en Crónica), manteniendo intacta la persistencia en `useFichaTrabajo` para fichas previas.

### 5.2 Verificaciones obligatorias para Codex
1. `npm run typecheck`, `npm run lint` y `npm run build` en verde (código 0).
2. `npm run regresion` con el servidor local en `127.0.0.1:3103`: confirmar **70/70 piezas aprobadas** sin regenerar referencias.
3. Ejecutar `.orq/miniatura-velo/capturar.mjs` (ampliándolo si conviene para recorrer los 3 niveles `sutil`/`medio`/`marcado` y tema `claro`/`oscuro`, además de `Culto 16:9` y `Virgen de la Encarnación`), guardando capturas antes/después en `.orq/miniatura-velo/despues/`.

### 5.3 Criterios de aceptación medibles
- **Dimensiones exactas:** `1280 × 720 px` en todas las piezas 16:9; peso PNG comprobado con aviso `> 2 MB` vigente.
- **Sin corte brusco ni costura vertical:** el salto de opacidad entre cualquier par de puntos separados `100 px` no supera `32 pp` (frente a `69 pp` actuales); no aparece línea vertical en `x = 320`, `x = 680` ni `x = 820` sobre `cristo-humildad-paciencia-espalda.webp`.
- **Integridad de la figura:** en `01-portada-cristo.jpg` (nivel `medio`), el brazo derecho y la rodilla derecha del Cristo de la Humildad (`x = 700..820`) se leen con volumen y se funden progresivamente hacia el texto.
- **Contraste WCAG AA verificado en el píxel compuesto:** sobre foto blanca `#ffffff` (oscuro) y negra `#000000` (claro), mínimo `≥ 4,5:1` en sede/crédito/antetítulo y `≥ 3,0:1` en titular a lo largo de toda la caja `x = 50..680` en los tres niveles de velo.
- **Zonas seguras y firma intactas:** escudo, emblema parroquial, `Sagrada / Cena / Sevilla`, sede y zona de duración (`1020..1280`, `610..720`) sin alteraciones ni invasiones.
- **Compatibilidad y regresión:** fichas `.json` y proyectos IndexedDB anteriores abren sin error; **70/70** piezas de `npm run regresion` idénticas.

---

## RESUMEN
1. **Causa raíz:** `veloLateralYoutube` (`youtube.tsx:74–79`) mantiene `96,9–100 %` de burdeos opaco hasta `x = 680` y cae en picado a `0 %` en `x = 820` (**solo 140 px**, lineal), amputando brazo y rodilla del Cristo y creando una costura vertical.
2. **Por qué no bastó adelantar 140 px:** `veloBurdeosYoutube` se pinta *debajo* de `veloLateralYoutube`, que vuelve a aplastar todo hasta `x = 680`; por eso `velo` y `sinvelo` son casi idénticos.
3. **Solución en portadas a sangre (Miniatura `sangre` y Crónica 16:9):** extender la foto a `x = 320..1280` (`960 px`, centro en tercio derecho `x = 800`) y sustituir el doble velo por **una única rampa *ease* de 6 paradas** (`340 → 900/980/1040 px`) controlada por `nivelVelo`.
4. **Contraste AA garantizado:** `α ≥ 0,75` en oscuro (`≥ 4,59:1` para crédito sobre blanco puro; `6,66:1` en titular) y `α ≥ 0,90` en claro (`4,79:1` sobre negro) en `x = 680`, manteniendo firma y zonas seguras intactas.
5. **Paneles partidos (`banda` y Culto 16:9):** mantienen su división (`640`/`768`); su `veloBurdeosYoutube` opcional pasa a rampa *ease* desde `1,00` en `x = division` para eliminar el escalón del `12–20 %`.
6. **Encuadre horizontal:** no forzar `positionX` a la derecha (en verticales con `zoom = 1` no actúa y en horizontales empuja el sujeto hacia el texto); el origen `x = 320` ya centra la talla en `x = 800`.
7. **Impacto:** `0/70` piezas afectadas en `npm run regresion` (todas son 4:5 y 9:16).
8. **Verificación pendiente (no ejecutada en este modo solo lectura):** `typecheck`, `lint`, `build`, `npm run regresion` y capturas antes/después con `capturar.mjs` quedan listos en el encargo para Codex.
