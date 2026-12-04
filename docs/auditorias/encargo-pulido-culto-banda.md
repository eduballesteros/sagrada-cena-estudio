# Encargo de pulido · Culto con Titular (composición en banda editorial)

Fecha: 4 de diciembre de 2026  
Proyecto: `C:\Users\balle\Documents\Proyectos\sagrada-cena-estudio-redes`  
Referencia visual: cartel real de *Veneración y devoto besamanos a Nuestra Señora del Subterráneo, Reina de Cielos y Tierra* (7 y 8 de diciembre).

## Diagnóstico tras la prueba real

Al replicar el cartel real del Besamanos de Ntra. Sra. del Subterráneo en *Culto con Titular → composición «Foto limpia arriba + banda editorial»* (tema claro), el resultado actual queda por debajo del cartel original de la Hermandad por tres motivos concretos:

1. **Velo superior sobre la corona (`culto-titular.ts`, líneas 94–101):** aunque la composición `banda` retira el velo inferior sobre el rostro, sigue pintando el degradado superior de `220 px` (`420 px` en 9:16) para la microcabecera `SAGRADA CENA · SEVILLA`, lavando la parte superior de la corona y restando limpieza a la fotografía.
2. **Proporción foto / banda desequilibrada (`culto-titular.ts`, línea 74):** la fotografía queda reducida a ~50 % del lienzo (frente al ~65 % del cartel original) porque el apilado vertical de textos centrados más el bloque estándar de firma inferior (`geometriaPie`) consume casi la mitad del alto del cartel y deja un vacío asimétrico a la derecha del pie.
3. **Mezcla tipográfica menos solemne:** combinar *Cinzel* en mayúsculas + *Cormorant Garamond* cursiva + *Lato* negrita resulta más rígido y menos cofrade que la composición serifa unificada del cartel real.

## Mejoras a implementar (alcance exclusivo de `cultoComposicion === 'banda'`)

La composición `sangre` (dirección A) y el resto de modelos **no se alteran**.

### 1. Fotografía protagonista sin velo superior (~62–66 % en 4:5)
- En `cultoComposicion === 'banda'`, **no dibujar el degradado superior ni la `microcabecera` sobre la fotografía** en 4:5 (en 9:16 respetar la zona segura superior sin lavar el rostro ni la corona).
- La fotografía ocupa toda la franja superior limpia hasta `yBanda` (~60–65 % del alto útil en 4:5), rematada por un filete fino (`1–2 px`) antes de la banda editorial.

### 2. Banda editorial compacta con serifa unificada (*Cormorant Garamond*)
Sustituir el apilado actual en `banda` por una maquetación editorial clásica en 3 tiempos:
1. **Cabecera de Hermandad** centrada en la parte superior de la banda: `Hermandad Sacramental de la Sagrada Cena` en burdeos (`p.burgundy` en claro / `p['gold-light']` en oscuro), cuerpo pequeño y peso firme.
2. **Titular devocional unificado** centrado en *Cormorant Garamond* (caja alta/baja, regular, nunca mayúsculas forzadas): integra el acto y el Sagrado Titular/advocación con naturalidad (p. ej. *«Veneración y devoto besamanos a Nuestra Señora del Subterráneo, Reina de Cielos y Tierra»*), ajustando tamaño automáticamente para encajar en 2–3 líneas equilibradas.
3. **Fecha destacada alineada a la derecha** justo encima de una línea horizontal fina (`1–1,5 px`), p. ej. `7 y 8 de diciembre` (y hora si se rellena), en *Cormorant Garamond*.

### 3. Pie compacto de 3 columnas bajo la línea horizontal
En `cultoComposicion === 'banda'`, reemplazar el pie alto estándar (`geometriaPie`) por un **pie editorial compacto de una sola franja** (documentando la excepción explícita en `DESIGN.md` junto a la de 9:16):
- **Izquierda:** actos por día (`rows`, p. ej. *Lunes 7: veneración y vigilia / Martes 8: besamanos y Eucaristía*) alineados a la izquierda en *Cormorant Garamond* legible (contraste ≥ 4,5:1).
- **Centro:** escudo de la Hermandad centrado y contenido en altura (sin ocupar 3 líneas de texto adicionales).
- **Derecha:** sede canónica (`SEDE_CANONICA`: *Iglesia Ntra Sra de Consolación (Los Terceros)*) y, debajo si existe, crédito fotográfico (*Fotografía: …*) alineados a la derecha en *Cormorant Garamond* cursiva.
- Si `rows` está vacío, mantener el equilibrio visual centrando el escudo y conservando la sede/crédito a la derecha (o centrados bajo el escudo).
- Funciona en tema **claro** y **oscuro**, y en **4:5** y **9:16** (respetando la zona segura inferior en 9:16).

## Criterios de aceptación
1. La réplica del cartel de *Veneración y devoto besamanos a Ntra. Sra. del Subterráneo* (4:5 claro) logra una presencia fotográfica (~62–66 %), limpieza de corona y equilibrio tipográfico comparables al cartel original de referencia.
2. Las piezas en composición `sangre` y el resto de modelos mantienen **38/38** en `npm run regresion` (sin cambios no deseados).
3. `DESIGN.md` documenta la composición editorial `banda` y su pie compacto de 3 columnas.
4. `npm run typecheck`, `npm run lint` y `npm run build` pasan sin errores.
