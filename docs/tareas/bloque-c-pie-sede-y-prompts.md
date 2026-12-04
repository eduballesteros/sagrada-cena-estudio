# Bloque C · Pie con la sede canónica y asistente de prompts (puntos 6 y 7)

**Pedido por el responsable** (2026-12-04): «manda a codex». **Ejecuta**: Codex, en la rama `main`, sin commit
ni push. **Verifica**: Claude (regresión, navegador) antes de hacer commit.

## Antes de tocar nada
1. Leer `AGENTS.md`, `DESIGN.md` (sobre todo «Firma inferior de historias · norma vigente» y la tabla de firmas),
   `src/styles/variables.css` y los puntos 6 y 7 de `docs/auditorias/encargo-mejoras-convocatorias-reales.md`.
2. **No** ejecutar `npm run regresion -- referencia`: la referencia actual coincide con `main` (38/38). Este
   bloque cambia el pie a propósito, así que la regresión mostrará piezas distintas; Claude las revisa y
   regenera la referencia después.

## Nombre oficial de la sede (decidido por el responsable)
**«Iglesia Ntra Sra de Consolación (Los Terceros)»**: exactamente así, sin puntos tras «Ntra» y «Sra», con los
paréntesis. Sustituye a «Iglesia de Nuestra Señora de Consolación · Los Terceros» y a «Iglesia de Nuestra Señora de
Consolación» en las listas de lugares (`modelos.ts`, `campana.ts`, `evento-externo.ts`). Una sola constante
exportada (por ejemplo `SEDE_CANONICA` en `model.ts`) y todas las listas la usan. No cambiar «Capilla Sacramental
de Los Terceros» ni los nombres de fondos.

## Alcance (rutas permitidas)
`src/components/social-studio/` y `DESIGN.md`. Nada de `public/`, `scripts/`, dependencias ni referencias de
regresión.

## Criterios de aceptación
1. **Pie (punto 6).** Todas las piezas con la firma institucional muestran la sede canónica en el pie, centralizada
   en `geometriaPie` (`model.ts`) y en el bloque común de firma de `render.ts`, sin repetirla modelo a modelo.
   - Se conserva el bloque de la izquierda: escudo, filete vertical y «Sagrada / Cena / Sevilla».
   - La sede va en Lato, en un tamaño legible (mínimo 22 px en el lienzo de 1080), con el color secundario del
     tema y sin mayúsculas forzadas.
   - No pisa el crédito fotográfico, la paginación «01 | 02» ni las zonas seguras. En 9:16 se respeta la
     excepción de firma acordada en `DESIGN.md` (y=1664–1776).
   - Si el lugar del acto ya es la sede, no hace falta quitarla del pie: es firma institucional.
   - Funciona en claro y en oscuro, y en 4:5 y 9:16.
2. **Asistente de prompts (punto 7).** Nuevo `AsistentePromptIA.tsx`, dentro de un `<details>` con el texto
   «¿Necesitas una ilustración con IA? Copiar texto base», en *Evento con inscripción* y en *Campaña*.
   - Estilos: «Plumilla o grabado sobre blanco» (recomendar la casilla «Integrar sobre papel» en tema claro),
     «Acuarela sobria sobre blanco» y «Motivo u ornamento sobre burdeos» (#800020, para el tema oscuro).
   - Un campo corto para el motivo (por ejemplo, «Fachada de Los Terceros»).
   - El texto generado incluye la proporción del hueco de la imagen en la pieza, fondo limpio, tono solemne y la
     restricción: sin texto, sin letras, sin escudos inventados y sin marcas de agua. El texto del prompt puede ir
     en inglés si da mejores resultados, pero toda la interfaz va en castellano.
   - Botón «Copiar texto» con confirmación accesible (`role="status"`); si el portapapeles falla, se muestra el
     texto seleccionable con instrucciones.
   - Sin llamadas a servicios externos: solo genera y copia texto.
3. `DESIGN.md` documenta la nueva línea del pie (posición, tamaño, color) y el asistente.
4. `npx tsc --noEmit -p .`, `npx eslint src/components/social-studio` y `npm run build` pasan. Ejecutar
   `npm run regresion` y listar en el RESUMEN qué piezas cambian (deben ser solo las que llevan firma).

## RESUMEN final (solo esto)
```
RESUMEN
PIE: hecho | dudas: …
ASISTENTE: hecho | dudas: …
REGRESIÓN: idénticas n/38; cambian: <lista>
COMPROBACIONES: tsc/eslint/build ok|fallo
ARCHIVOS: <lista>
```
