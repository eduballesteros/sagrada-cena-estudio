# Encargo · Modelo «Agenda especial de culto» (`agenda-culto`)

Fecha: 8 de diciembre de 2026  
Proyecto: `C:\Users\balle\Documents\Proyectos\sagrada-cena-estudio-redes`  
Referencia visual: publicación/historia de `@sagradacenadesevilla` del *Martes 8 de diciembre · Devoto besamanos a Nuestra Señora del Subterráneo* (composición partida en dos columnas: fotografía vertical del Titular a sangre a la izquierda y panel editorial de horarios en *Cormorant Garamond* a la derecha).

## Objetivo

Añadir un nuevo modelo guiado independiente llamado **«Agenda especial de culto»** (`id: 'agenda-culto'`) para días de cultos solemnes (besamanos, besapiés, veneraciones, triduos o funciones) que requieren mostrar el horario detallado de la jornada junto al retrato del Sagrado Titular.

No sustituye ni modifica `agenda-diaria` (M07), `agenda-semanal` (M02), `culto-titular` (M01) ni ninguna de las 38 piezas de regresión existentes.

## Antes de empezar

1. Leer `AGENTS.md`, `DESIGN.md` y `.agents/skills/sagrada-cena-design/SKILL.md`.
2. Revisar en `src/components/social-studio/`:
   - `modelos.ts`, `model.ts`, `render.ts`, `identidad.ts`, `encuadre.ts`
   - `culto-titular.ts` (referencia directa de `componerCultoBanda`: *Cormorant Garamond* unificada, equilibrio de líneas y excepción de pie compacto)
   - `AgendaEditor.tsx`, `SocialStudio.tsx`, `ModelThumbnail.tsx`, `descargas.ts`, `textos-publicacion.ts`

## Especificación visual y de composición

### Destinos, formatos y temas
- **Destinos:** Publicación `4:5` (`1080 × 1350`, recomendado) e Historia `9:16` (`1080 × 1920`), `destino: perfilesDestino.ambos`.
- **Datos compartidos y encuadre propio:** ambos formatos comparten textos, fotografía y tema, pero mantienen `zoom`, `posX` y `posY` independientes por formato.
- **Tema inicial:** `claro` (fiel a la referencia), con conmutador **Claro / Oscuro**.
- **Paleta estricta desde `src/styles/variables.css`** (sin colores inventados ni negro puro, `border-radius: 0`, contraste WCAG ≥ 4,5:1 en texto normal y ≥ 3:1 en texto grande):
  - **Claro:** fondo de panel `--color-paper` (`#FAF8F5`), tinta principal `--color-ink` (`#2B2B2B`), acentos (cabecera institucional, `de <mes>`, horas) en `--color-burgundy` (`#8B0000`), metadatos en `--color-muted` (`#665E57`), filetes finos (`1–1,5 px`) en `--color-line-strong` (`#CFC3B0`) o `--color-muted`. Nunca usar `--color-gold` (`#C5A059`) como texto sobre claro.
  - **Oscuro:** fondo de panel `--color-burgundy-deep` (`#5A0A1F`), tinta principal `--color-on-dark` (`#FBF6EE`), acentos en `--color-gold-light` (`#DCC28C`), metadatos en `--color-on-dark-muted` (`#E0CFC4`), filetes en `--color-line-on-dark` (`#7D3045`).

### Estructura en dos columnas (split vertical)
1. **Columna izquierda (~52–54 % del ancho, p. ej. `x = 0..568`):**
   - Fotografía vertical del Sagrado Titular a sangre de borde superior a inferior (`y = 0..alto`) y pegada al borde izquierdo, sin velos, sin bordes ni textos encima.
   - Sin fotografía cargada, base lisa `--color-chapel` (`#1C1311`).
   - Render con `dibujarFoto` de `encuadre.ts` y soporte de encuadre interactivo en `LienzoFoto.tsx`.
2. **Columna derecha (~46–48 % del ancho, p. ej. `x = 568..1080`):**
   - Panel editorial liso con margen interior lateral cómodo (`40–44 px`).
   - En `4:5`, margen superior e inferior editorial (`~48–56 px`). En `9:16`, respetar las zonas seguras de historia (`y >= 250` arriba y `y <= 1776` abajo, coherente con `culto-titular.ts` banda y la excepción acordada de pie en `DESIGN.md`).

### Jerarquía tipográfica del panel derecho (*Cormorant Garamond* unificada)
Todo el contenido de la columna derecha va alineado a la izquierda, de arriba abajo:

1. **Cabecera institucional:** dos líneas en *Cormorant Garamond Italic*, color acento:
   - `Hermandad Sacramental`
   - `de la Sagrada Cena`
2. **Fecha protagonista en dos líneas:**
   - Línea 1: día de la semana y número (ej. `Martes 8`), cuerpo display en *Cormorant Garamond* redonda, tinta principal.
   - Línea 2: `de <mes>` (ej. `de diciembre`), cuerpo medio-grande en *Cormorant Garamond Italic*, color acento.
3. **Subtítulo del culto:** (ej. `Devoto besamanos a Nuestra Señora del Subterráneo`), en *Cormorant Garamond* redonda, tinta principal, con salto de línea equilibrado (2–3 líneas). Se omite si está vacío.
4. **Filete horizontal fino** (`1–1,5 px`) a lo ancho del área útil de la columna derecha.
5. **Lista de horarios / actos del día:**
   - Cada tramo horario se compone de:
     - **Hora o franja** (ej. `10:30–14:30`, `12:00`, `16:00–16:30`, `20:30`): *Cormorant Garamond* redonda o semibold, color acento.
     - **Descripción del acto** (ej. `Besamanos`, `Eucaristía, oficiada por nuestro párroco D. Francisco Blanc Castán`): debajo de la hora, *Cormorant Garamond* redonda, tinta principal, multilínea.
     - **Nota secundaria opcional** (ej. `(cantado por el coro de Campanilleros de la Hermandad)`): justo debajo o a continuación en *Cormorant Garamond Italic*, manteniendo contraste ≥ 4,5:1.
   - **Autoajuste y desbordamiento:** reducir progresivamente los tamaños y huecos de la lista cuando haya muchos actos para mantener lectura cómoda y aire; si al tamaño mínimo no cabe antes del filete inferior, avisar con `Problem` y bloquear la descarga (sin invadir el pie).
6. **Filete horizontal fino** inferior.
7. **Pie compacto institucional** (documentar explícitamente como excepción de pie compacto en `DESIGN.md`, igual que `componerCultoBanda`):
   - A la izquierda: escudo oficial de la Hermandad sin deformación (`~56–64 px` de alto).
   - A su derecha, en dos bloques compactos en *Cormorant Garamond* legible:
     - Sede canónica (`SEDE_CANONICA`, por defecto `Iglesia Ntra Sra de Consolación (Los Terceros)` o editable/seleccionable desde `lugaresCulto`).
     - Crédito fotográfico opcional: `Fotografía: <autor>` (se omite si está vacío).

## Datos, edición e integración

- **Inicio vacío (norma P01):** al abrir el modelo en el editor, los campos editoriales comienzan vacíos (sin precargar actos ni cultos inventados). La galería (`ModelThumbnail.tsx`) y las pruebas usan muestra orientativa sin precargarla en el editor.
- **Campos del editor:**
  - Fotografía local del Titular (permanece en el navegador; nunca subida a servidor) + crédito fotográfico opcional.
  - Selector de fecha (`input[type="date"]`) que genera automáticamente las dos líneas de fecha en castellano (`Martes 8` / `de diciembre`), conservando edición manual.
  - Subtítulo del culto, con sugerencias rápidas a partir de `actosCulto` y `titularesCulto` de `modelos.ts`.
  - Editor estructurado de tramos horarios (añadir, editar, subir, bajar y quitar entradas) con campos `Hora` (obligatorio), `Descripción` (obligatorio) y `Nota en cursiva (opcional)`.
  - Sede / lugar con valor seleccionable de `lugaresCulto` (`SEDE_CANONICA` disponible) y edición libre.
  - Conmutador Claro / Oscuro y selector de formato `4:5` / `9:16`.
- **Archivos a crear / actualizar:**
  - Nuevo motor de render: `src/components/social-studio/agenda-culto.ts`.
  - Nuevo componente editor (si conviene separarlo para claridad): `src/components/social-studio/AgendaCultoEditor.tsx` (o integración limpia en `SocialStudio.tsx`).
  - Registro en `modelos.ts`, `model.ts`, `render.ts`, `SocialStudio.tsx`, `ModelThumbnail.tsx`.
  - Convenio de nombres PNG en `descargas.ts`:
    - `agenda-culto-publicacion-YYYY-MM-DD-4-5.png` (o sin fecha si no se eligió)
    - `agenda-culto-historia-YYYY-MM-DD-9-16.png`
  - Texto sugerido de publicación en `textos-publicacion.ts`.
  - Documentación: crear `docs/modelos/agenda-culto.md` y actualizar `DESIGN.md` con la especificación y la excepción de pie compacto.

## Restricciones

- Todo en castellano (`Sagrada Cena`, nunca `La Sagrada Cena`).
- Sin dependencias nuevas, sin subir fotos a servidor y sin tocar los PNG de los modelos existentes.
- Seguir el flujo de `docs/orquestacion.md`: alcance acotado, un commit por formato (`4:5` y `9:16`) si Claude lo ordena así, sin push ni despliegue sin indicación de Claude.

## Criterios de aceptación y verificación

1. **Checks técnicos:** `npm run typecheck`, `npm run lint` y `npm run build` con código `0`.
2. **Regresión visual:** con servidor en `127.0.0.1:3103`, `npm run regresion` debe devolver **38/38 idénticas** byte a byte.
3. **Pruebas del nuevo modelo** (evidencias fuera del repositorio en `%TEMP%\estudio-redes-audit\agenda-culto\`):
   - Exportación PNG real (`1080 × 1350` y `1080 × 1920`) en **claro** y **oscuro**.
   - Caso de referencia completo (5 tramos horarios, nota en cursiva, sede y crédito fotográfico) comparable en limpieza, proporción y jerarquía al cartel de referencia del 8 de diciembre.
   - Caso breve (2–3 tramos sin nota) y caso denso (6 tramos) con autoajuste limpio.
   - Caso de desbordamiento: muestra aviso y bloquea descarga sin invadir el pie.
   - Caso sin fotografía: columna izquierda en `--color-chapel` sin errores.
   - Contraste WCAG ≥ 4,5:1 en todos los textos del panel derecho en claro y oscuro.
4. **Formato de entrega para orquestación (`docs/orquestacion.md`):**
   - **Codex:** terminar el log con bloque `RESUMEN` (≤ 15 líneas) indicando commits, resultado de `build`/`typecheck`/`lint`, `regresion` (38/38) y ruta de evidencias.
   - **agy:** responder en modo solo lectura con `ALCANCE`, `CRITERIOS` y `DATOS PARA CORREGIR`.

## Ajustes del director (Claude) — prevalecen sobre lo anterior

1. Commits temáticos en lugar de uno por formato: (a) `feat(agenda-culto): ...` con motor, editor, registro, descargas y textos; (b) `docs(agenda-culto): ...` con `docs/modelos/agenda-culto.md`, `DESIGN.md` e incluye también este encargo `docs/modelos/encargo-agenda-culto.md`. Sin push.
2. Además de las evidencias en `%TEMP%\estudio-redes-audit\agenda-culto\`, copiar el caso de referencia en claro y oscuro (4:5 y 9:16, 4 PNG) a `.orq/agenda-culto/` para revisión de agy.
3. Si el servidor de desarrollo no está en marcha, arrancarlo (`npm run dev`, puerto 3103) para la regresión y las pruebas, y pararlo al acabar.
4. Terminar con el bloque `RESUMEN` (≤ 15 líneas).
