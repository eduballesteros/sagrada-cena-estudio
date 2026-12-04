# Encargo de mejora · Auditoría práctica con convocatorias reales

Fecha: 4 de diciembre de 2026  
Proyecto: `C:\Users\balle\Documents\Proyectos\sagrada-cena-estudio-redes`

## Contexto y evidencia

Tras la refactorización del flujo en dos pantallas (*Inicio → Editor enfocado*) y la unificación del rojo burdeos institucional (`--color-burgundy-band` `#800020` → `--color-burgundy-deep` `#5a0a1f`) en fondos oscuros lisos, se ha sometido el Estudio de Redes a una batería de pruebas con **seis convocatorias reales de la Hermandad**:

1. **Zambomba Melismas** (*Certamen de Navidad en Los Terceros*) → replicada en *Evento con inscripción → Concierto / entrada*.
2. **Veneración y devoto besamanos a Ntra. Sra. del Subterráneo** (carrusel de 2 láminas: portada con Titular + programa de horarios de Lunes 7 y Martes 8) → replicada en *Culto con Titular* + *Composición libre M02*.
3. **Convivencia Hermandad** (portada fotográfica) → replicada en *Crónica* (**resultado sobresaliente, sin cambios necesarios**).
4. **Convivencia en El Rocío** (ilustración a plumilla de la Ermita + precios con/sin autobús + horarios + pago + marca de agua) → replicada en *Evento con inscripción → Inscripción por grupos*.
5. **Lotería de Navidad (cartel con escudo y 3 décimos)** → replicada en *Campaña* (tema oscuro).
6. **Lotería de Navidad (3 décimos apilados sobre retablo de Los Terceros)** → replicada en *Campaña* con fondo patrimonial.

## Antes de empezar

1. Leer `AGENTS.md`, `DESIGN.md`, `src/styles/variables.css` y `.agents/skills/sagrada-cena-design/SKILL.md`.
2. Conservar intactas las reglas del proyecto:
   - Todo el texto de interfaz, comentarios y documentación en castellano.
   - Colores exclusivamente de `src/styles/variables.css`; fuentes y licencias de `public/fonts`.
   - Fotografías e ilustraciones 100 % locales en el navegador (nunca subir a servidor).
   - Mantener `border-radius: 0`, contrastes AA/AAA, zonas seguras y dimensiones exactas de los PNG (`1080 × 1350` y `1080 × 1920`).
   - Capturar `npm run regresion -- referencia` antes de cada bloque de cambios y verificar `npm run typecheck`, `npm run lint`, `npm run build` y `npm run regresion` al terminar (listando expresamente cualquier pieza alterada a propósito).

---

## Hallazgos y mejoras a implementar (priorizadas)

### 1. Evento con inscripción (`EventEditor.tsx` y `evento-inscripcion.ts`)
**Problemas observados en Melismas y El Rocío:**
- La caja de imagen siempre recorta en `cover` sobre una franja panorámica fija (`230 px` en inscripción, `430 px` en entrada). En fotos de grupos musicales (*Melismas*) corta cabezas de la fila trasera y parte del logotipo; en ilustraciones verticales/arquitectónicas (*Ermita del Rocío*) corta la cruz de la espadaña y la base.
- Las ilustraciones a plumilla o detalles generados con IA sobre fondo blanco muestran un recuadro grisáceo sobre el fondo crema `#FAF8F5`.
- El divisor con rombo dorado bajo el título (`CONVIVENCIA EN EL ROCÍO`) queda demasiado pegado a la línea de fecha.

**Solución:**
- Añadir selector de **Modo de imagen**: `Sin recortar` (`contain`, igual que en `CampanaEditor`) y `Encuadre` (`cover` con zoom/posición).
- Añadir casilla **«Integrar sobre papel (ilustración / IA)»** (disponible en tema claro): dibuja la imagen con `ctx.globalCompositeOperation = 'multiply'` dentro de un `ctx.save()/restore()`, fundiendo limpiamente dibujos a plumilla, grabados o acuarelas sobre fondo blanco con el papel crema de la Hermandad.
- Aumentar el margen inferior del divisor con rombo bajo el título para que nunca roce la fecha.

---

### 2. Culto con Titular (`SocialStudio.tsx` y `culto-titular.ts`)
**Problemas observados en el carrusel de Ntra. Sra. del Subterráneo:**
- Al usar un primer plano del rostro de un Titular (foto cuadrada o apaisada), el velo inferior de *foto a sangre* sube sobre la nariz y la boca de la Imagen.
- No existe una **Lámina 2 de Programa / Horarios** para un culto de varios días (Besamanos, Triduo, Quinario). Al recurrir a `M02`, se repite el día en cada línea, se truncan nombres largos de predicadores y se bloquea la descarga con 8 franjas horarias.

**Solución:**
- Añadir selector de **Composición de portada**:
  - `Foto a sangre con velo` (actual dirección A, ideal para fotografías verticales con aire).
  - `Foto limpia arriba + banda editorial` (mitad/dos tercios superiores limpios sin velo que tape al Titular + banda crema u oscura inferior con los datos del culto y firma).
- Añadir **Lámina 2 opcional · Programa / Horarios** dentro de *Culto con Titular* (carrusel de 2 láminas):
  - Bloques agrupados por día (cabecera de día una sola vez, ej. *Lunes 7*, *Martes 8*, sin repetirla en cada fila).
  - Filas de `hora + descripción multilínea` con ajuste tipográfico para que textos con predicador (*Misa Solemne, oficiada por nuestro párroco, el Rvdo. P. D. ...*) no se trunquen.
  - Campo opcional de lema o cierre inferior (ej. *Regina et Imperatrix Caelorum et Terrae*).

---

### 3. Campaña (`CampanaEditor.tsx`, `campana.ts` y `fondos.ts`)
**Problemas observados en las dos piezas de Lotería de Navidad:**
- La altura de la imagen está fijada en `210 px` en 4:5 (`270 px` en 9:16), incluso cuando no hay texto debajo. Con una composición vertical de 3 décimos, la imagen queda reducida a un sello diminuto rodeado de 600 px vacíos.
- No se pueden subir 2 o 3 imágenes sueltas apiladas (como los 3 décimos de cada Titular).
- El escudo superior se duplica con el escudo de la firma inferior cuando la propia imagen ya tiene peso heráldico.
- La galería de fondos patrimoniales solo incluye fotografías de cultos; falta una textura textil/ornamental sobria.

**Solución:**
- Hacer la **altura de la imagen adaptativa** al espacio libre real (con opción explícita de tamaño `Estándar` / `Protagonista` cuando la imagen es el centro de la pieza).
- Permitir **de 1 a 3 imágenes locales apiladas** en el bloque central de *Campaña* (con modo `Sin recortar` por defecto y separación uniforme).
- Añadir casilla **«Mostrar escudo superior»** (activada por defecto, desactivable para evitar duplicación).
- Incorporar una textura de **Damasco burdeos** sutil en `fondos.ts` (generada o alojada localmente en `public/images/fondos/` con su miniatura).

---

### 4. Símbolos y filigranas de fondo (marca de agua institucional)
**Motivación:** En programas de cultos (*Subterráneo* con anagrama mariano *Ave María*) y convocatorias (*El Rocío* con escudo en filigrana), un símbolo muy sutil centrado en el fondo aporta identidad sin restar legibilidad.

**Solución:**
- Añadir control opcional **«Símbolo de fondo (filigrana)»** en modelos editoriales sin foto a sangre (*Culto programa*, *Evento con inscripción*, *Campaña*, *Convocatoria*, *Domingo y oración*):
  - Opciones predefinidas: `Ninguno`, `Escudo de la Hermandad`, `Anagrama mariano (Ave María)`, `Emblema eucarístico` o `Subir símbolo local (PNG/JPG)`.
  - Renderizado centrado con opacidad muy baja controlada (`0.06`–`0.10` en claro; `0.08`–`0.12` en oscuro) y contraste garantizado ≥ 4,5:1 para toda la tinta superpuesta.

---

### 5. Tipografía editorial en cultos y programas
**Observación:** Las convocatorias reales de la Hermandad emplean serifa clásica (*Garamond/Cormorant*) en fechas, horarios y programas, mientras el estudio usa *Lato* (y *Lato Light cursiva* en `M02`), resultando más frío en piezas de culto.

**Solución:**
- Evaluar y documentar en `DESIGN.md` el uso de *Cormorant Garamond* (regular/bold, evitando cursiva fina en bloques densos) en la nueva Lámina 2 de Programa de Cultos y en subtítulos/horarios de *Culto con Titular*, manteniendo *Lato* para etiquetas de microcabecera, tablas de precios y datos técnicos donde prima la lectura rápida.

---

### 6. Pie institucional con sede canónica
**Requisito del usuario:** Incluir siempre la referencia a la sede canónica **«Iglesia de Ntra. Sra. de Consolación · Los Terceros»** en el pie de página institucional de las piezas.

**Solución:**
- Centralizar el ajuste en `geometriaPie` (`model.ts`) y en el bloque común de firma de `render.ts`, respetando:
  - El lockup del escudo + separador + `Sagrada Cena Sevilla` a la izquierda.
  - La línea de sede canónica (`Iglesia de Ntra. Sra. de Consolación · Los Terceros`) alineada a la derecha o integrada bajo el filete sin invadir el crédito fotográfico ni la paginación (`01 | 02`), manteniendo la excepción acordada en `DESIGN.md` para 9:16 y las zonas seguras en 4:5.
- Regenerar la referencia de regresión visual tras revisar las 38 piezas y documentar el cambio en `DESIGN.md`.

---

### 7. Asistente de prompts para ilustraciones con IA (1 clic)
**Motivación:** Hay recursos gráficos puntuales (grabado de la Ermita del Rocío, fachada de Los Terceros, estrella navideña, ornamentos) que el equipo generará con herramientas externas de IA para luego insertarlos en el estudio.

**Solución:**
- Añadir un componente ligero y reutilizable (`AsistentePromptIA.tsx`) dentro de un `<details>` discreto (**«¿Necesitas una ilustración con IA? Copiar prompt base»**) en *Evento con inscripción* y *Campaña*:
  - Selector de estilo base:
    1. *Plumilla / grabado sobre blanco* (calibrado para fondo `#FFFFFF` + casilla «Integrar sobre papel» en tema claro).
    2. *Acuarela editorial sobria sobre blanco*.
    3. *Motivo u ornamento sobre burdeos* (`#800020`, para tema oscuro).
  - Campo de texto corto para el motivo (ej. *"Ermita del Rocío"*, *"Fachada de Los Terceros"*).
  - Prompt generado automáticamente con: proporción exacta del hueco, fondo limpio, tono solemne sevillano y restricción estricta de **sin texto, sin letras, sin escudos inventados ni marcas de agua**.
  - Botón **«Copiar prompt»** con confirmación accesible (`role="status"`).

---

## Orden de ejecución recomendado

1. **Bloque A (alto impacto inmediato en carteles reales):** Puntos **1** (*Evento con inscripción*: Sin recortar + Integrar sobre papel + divisor) y **3** (*Campaña*: altura adaptativa + hasta 3 imágenes + escudo opcional + damasco).
2. **Bloque B (cultos y programas):** Puntos **2** (*Culto con Titular*: foto limpia arriba + Lámina 2 Programa/Horarios), **4** (*Filigranas de fondo*) y **5** (*Tipografía editorial*).
3. **Bloque C (identidad común y apoyo IA):** Puntos **6** (*Pie institucional con Los Terceros*, con actualización de `DESIGN.md` y referencia de regresión) y **7** (*Asistente de prompts IA copiable*).
