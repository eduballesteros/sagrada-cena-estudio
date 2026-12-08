# Encargo · Carrusel de «Culto con Titular» (lámina 1 banda + lámina 2 programa)

Fecha: 8 de diciembre de 2026  
Proyecto: `C:\Users\balle\Documents\Proyectos\sagrada-cena-estudio-redes`  
Redacción: agy (revisión de diseño), guardado y comprobado por Claude.  
Referencias visuales: carrusel real de `@sagradacenadesevilla` en `.orq/culto-carrusel/ejemplo-01-portada.jpeg` (portada con fotografía limpia arriba y banda editorial clara) y `.orq/culto-carrusel/ejemplo-02-programa.jpeg` (programa por días en tres columnas, filetes horizontales, pie con escudo y lema, filigrana mariana suave). Capturas previas del Estudio: `.orq/culto-carrusel/actual-01-banda-claro-4-5.png` y `.orq/culto-carrusel/actual-02-programa-4-5.png`.

## Objetivo

Acercar el carrusel de dos láminas del modelo guiado **«Culto con Titular»** (`cultoComposicion === 'banda'` + lámina `02 · Programa`) al lenguaje editorial de las convocatorias reales de la Hermandad:

1. **Prioridad — Lámina 2 (`02 · Programa`, `culto-programa.ts`):** cabecera limpia alineada a la izquierda en Cormorant Garamond, tabla de tres columnas (día en cursiva burdeos/oro claro, hora o franja alineada y descripción), filetes horizontales entre días, pie propio con escudo + «Hermandad Sacramental / de la Sagrada Cena» + lema opcional, y filigrana existente visible.
2. **Ajustes puntuales — Lámina 1 (`componerCultoBanda`, `culto-titular.ts`):** hueco vertical en títulos cortos, color del filete, conector `al`, prefijo `Fotografía:` y duplicidad de templo.

No modifica la composición `cultoComposicion === 'sangre'` (dirección A), ni las plantillas libres, ni `agenda-culto`, ni ninguna de las 38 piezas de regresión.

## Antes de empezar

1. Leer `AGENTS.md`, `DESIGN.md` y `.agents/skills/sagrada-cena-design/SKILL.md`.
2. Ver las referencias de `.orq/culto-carrusel/`.
3. Revisar en `src/components/social-studio/`: `culto-programa.ts` (`componerPrograma`, `separarActo`), `culto-titular.ts` (`componerCultoBanda`), `render.ts` (fondo, `pintarFiligrana`, `remateInferior`, `dibujarProgramaCulto`, `firma()`), `filigrana.ts` y `SelectorFiligrana.tsx` (ya conectados a la lámina 2 en `SocialStudio.tsx`), `agenda-culto.ts` (tokens de filete y pie compacto) y `SocialStudio.tsx` (ayuda del campo de actos y del lema).

## Archivos a modificar

- `culto-programa.ts`: rediseño de `componerPrograma` y mejora de `separarActo`.
- `culto-titular.ts`: ajustes puntuales en `componerCultoBanda`.
- `render.ts`: en `programaCulto`, omitir `remateInferior` y `firma()`, pintar el fondo plano antes de `pintarFiligrana` y pasar `assets.crest` y la paginación a `dibujarProgramaCulto`.
- `SocialStudio.tsx`: ayuda de la lámina 2 (admite franjas como `10:30–13:30`; el lema va en el pie).
- Documentación: `docs/modelos/culto-titular.md` y `DESIGN.md` (norma vigente + excepción de pie compacto de la lámina 2).

## Especificación

### Paleta (`src/styles/variables.css`) y fuentes

Sin colores inventados (no usar azul para el lema), sin negro puro, `border-radius: 0`, nunca `--color-gold` como texto sobre claro. Contraste ≥ 4,5:1 (texto normal) y ≥ 3:1 (grande).

- **Claro:** fondo `--color-paper`; tinta `--color-ink`; acento (columna de día, cabecera de lámina 1) `--color-burgundy`; secundario (lema, paginación) `--color-muted`; filetes `1,5 px` `--color-line-strong`.
- **Oscuro:** fondo liso `--color-burgundy-deep` en ambas láminas; tinta `--color-on-dark`; acento `--color-gold-light`; secundario `--color-on-dark-muted`; filetes `--color-line-on-dark`.
- **Tipografía:** Cormorant Garamond (`fuentes.editorial`) en toda la lámina 2 y en la banda. Solo pesos ya cargados: `400`, `700` e `italic 400` (no sintetizar otros).

### Lámina 2 · Programa

1. **Lienzo y márgenes:** `x = 80..1000` (920 px). `4:5`: `y = 84..1304`. `9:16`: `y = 250..1776`. Se eliminan `remateSuperior`, `remateInferior`, `microcabecera`, el antetítulo «PROGRAMA», el titular Cinzel en mayúsculas y el `divisorIdentidad` con rombo.
2. **Filigrana:** no inventar ni generar el anagrama mariano. Conservar el selector Ninguno / Escudo / Propio. Pintar el fondo plano antes de `pintarFiligrana` y no tapar la filigrana con rectángulos opacos. `filigrana.ts` sin cambios destructivos.
3. **Cabecera:** título a partir de `t.eyebrow` (acto) y `t.title` (Titular) con el mismo enlace que `componerCultoBanda` (`a` ante «Nuestra Señora…», `al` ante «Señor…» / «Santísimo Cristo…»). Preferir dos líneas naturales (acto / `a(l) <Titular>`), hasta 3 líneas sin partir palabras. Cormorant `400`, izquierda, tinta principal, `62 px` (`68 px` en 9:16), mínimo `42` (`46`), interlineado `1,14`. Filete `1,5 px` a `30 px` (`36 px`) bajo la última línea.
4. **Tabla en 3 columnas:**
   - `separarActo`: admitir horas sueltas (`12:00`, `19.30 h`) y franjas (`10:30–13:30`, `16:00-16:30`, `18.00 - 20.00 h`), con separador opcional antes de la descripción; normalizar `.` → `:` y guiones → `–`; sin ` h` forzada. Sin hora: `hora = ''`.
   - **Día:** `x = 80..260`, Cormorant `italic 400`, color acento, línea base compartida con el primer acto del día; `34 px` (`38`), mínimo `26`.
   - **Hora:** `x = 280..490`, Cormorant `400`, tinta principal; `36 px` (`40`), mínimo `26`; nunca partir una franja.
   - **Descripción:** `x = 514..1000`, Cormorant `400`, tinta principal, multilínea, interlineado `1,24`, mismo tamaño que la hora.
   - Líneas sin hora: desde `x = 280`, ancho `720`.
   - Filete completo `1,5 px` entre días. Respiro del bloque `28–36 px` (mínimo `14`), entre actos `20–28 px` (mínimo `10`). El aire sobrante se reparte con tope para no dispersar programas cortos.
   - Desbordamiento: reservar el pie antes de medir; si al mínimo no cabe, `Problem` (`field: 'rows'`) y descarga bloqueada sin invadir el pie.
5. **Pie propio (excepción de pie compacto, documentar en `DESIGN.md`):** filete inferior `1,5 px`; a `24 px`, escudo `assets.crest` sin deformar, `96 px` (`108`) en `x = 80`; a su derecha (`+24 px`) «Hermandad Sacramental» / «de la Sagrada Cena» en Cormorant `400`, tinta principal, `36 px` (`40`), centrado vertical con el escudo; paginación `02 | 02` opcional a la derecha, `24 px`, color secundario. Lema opcional `26 px` debajo, centrado en `x = 540`, hasta 2 líneas, mayúsculas, `24 px` (`26`, mínimo `20`), tracking `2px`, color secundario; sin lema, el pie se compacta.

### Lámina 1 · Portada en banda

1. Títulos de 1–2 líneas: cuando `yBanda` queda fijado en su máximo, centrar verticalmente cabecera + título entre `yBanda` y la fecha, sin hueco vacío sobre la fecha.
2. Filete del pie: `claro ? p['line-strong'] : p['line-on-dark']` en lugar de `p.gold`.
3. Conector `al` ante «Señor…» / «Santísimo Cristo…»; `a` ante «Nuestra Señora…» / «Virgen…» / «María…»; espacio si el acto ya termina en preposición.
4. Crédito como `Fotografía: <autor>`; mostrar `t.reference.trim() || SEDE_CANONICA` sin apilar dos iglesias.

## Qué se conserva

Composición `sangre`, estructura general de la banda (foto limpia arriba, fecha a la derecha, pie de 3 columnas con escudo), inicio vacío (P01), datos compartidos entre láminas, encuadre por formato, cajas interactivas, nombres PNG y descarga conjunta. «Sagrada Cena», nunca «La Sagrada Cena».

## Regresión

Piezas afectadas: 0 de 38 (comprobado: `scripts/regresion-png.mjs` no usa `banda` ni `programaCulto`). `npm run regresion` debe dar 38/38 idénticas. No regenerar la referencia.

## Criterios de aceptación

1. `npm run typecheck`, `npm run lint` y `npm run build` con código 0.
2. Con el servidor en `127.0.0.1:3103`, `npm run regresion` 38/38.
3. `node scripts/verificar-culto-a.mjs` sin regresiones en `sangre`. Exportación PNG real del carrusel en claro y oscuro, 4:5 y 9:16. Contraste AA en ambas láminas, también con filigrana. Casos: programa de 2 días con franjas, descripción de 3 renglones y lema; sin lema; con filigrana (escudo y propia); denso (3–4 días); excesivo (aviso y bloqueo). Lámina 1: título de 1 línea, «Señor de la Sagrada Cena» con `al`, templo distinto de la sede.
4. Evidencias en `.orq/culto-carrusel/despues/`: `despues-01-banda-{claro,oscuro}-4-5.png`, `despues-02-programa-{claro,oscuro}-4-5.png`, `despues-01-banda-claro-9-16.png`, `despues-02-programa-claro-9-16.png`, `despues-02-programa-claro-filigrana-4-5.png`, `despues-01-banda-titulo-corto-4-5.png`.
5. Sin push ni despliegue. Terminar con bloque `RESUMEN` (≤ 15 líneas).
