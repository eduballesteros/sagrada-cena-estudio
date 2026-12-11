---
name: sagrada-cena-word
description: >-
  Genera documentos Word (.docx) oficiales de la Hermandad de la Sagrada Cena de Sevilla
  (propuestas a la Junta de Gobierno, crónicas, informes, manuales, memorias, actas o notas)
  con el formato institucional exacto de la Hermandad —escudo, tipografías Georgia y Arial,
  paleta burdeos y oro, filetes, tablas, recuadros, cabecera y pie con paginación— sin
  necesidad de aportar un archivo .docx de ejemplo. Úsala siempre que el usuario pida crear,
  maquetar o pasar a Word un documento de la Hermandad en este proyecto.
---

# Documentos Word oficiales · Hermandad de la Sagrada Cena

Genera archivos `.docx` listos para presentar en Junta de Gobierno, archivar o distribuir,
replicando exactamente el formato institucional de la Hermandad sin pedir ningún documento
de referencia al usuario.

## Recursos incluidos en la skill

- Plantilla base limpia (con el escudo oficial, estilos, encabezados y pie paginado):
  `.agents/skills/sagrada-cena-word/plantilla/`
- Generador sin dependencias externas (Node.js):
  `.agents/skills/sagrada-cena-word/scripts/generar-word.mjs`

## 1. Formato visual garantizado (idéntico en todos los documentos)

- **Página:** A4 con márgenes de 2 cm y primera página diferenciada (`titlePg`, sin cabecera ni pie repetido en la portada).
- **Portada integrada:** escudo oficial centrado, antetítulo `HERMANDAD SACRAMENTAL DE LA SAGRADA CENA DE SEVILLA` (Arial 8 pt negrita `#85652A`), línea de tipo y fecha (Arial 7 pt `#665E57`, p. ej. `CRÓNICA DE HERMANDAD · DICIEMBRE DE 2026`), título principal en Georgia 16 pt negrita `#8B0000` con filete superior oro `#C5A059` (**sin anteponer `CRÓNICA:`** ni repetir el tipo de documento ya indicado en el antetítulo), y subtítulo en Georgia 11 pt cursiva `#665E57` con filete inferior burdeos `#8B0000`.
- **Cuerpo:** Georgia 10,5 pt `#2B2B2B` justificado, con énfasis en negrita burdeos `#8B0000`.
- **Epígrafes:** Arial 7,5 pt negrita `#85652A` con filete inferior `#E2DACD`; subepígrafes en Georgia 11 pt negrita `#8B0000`.
- **Tablas y recuadros:** cabecera burdeos `#8B0000` con texto blanco, filas alternas `#FAF8F5` y bordes `#E2DACD`; recuadros destacados con banda izquierda burdeos `#8B0000` y fondo `#FAF8F5`.
- **Cabecera y pie (páginas 2+):** cabecera derecha en Arial 7,5 pt `#665E57` con filete inferior `#E2DACD`; pie con `Sagrada Cena | Sevilla · Iglesia de Nuestra Señora de Consolación (Los Terceros)` a la izquierda y `Página X de Y` a la derecha.
- **Cierre:** cita o lema opcional centrado en Georgia 12 pt cursiva `#8B0000` bajo filete oro `#C5A059`. **No añadir al final del cuerpo la línea `Sagrada Cena | Sevilla · ...`** porque ya aparece en el pie de página.

## 2. Flujo de trabajo

1. **Reunir y contrastar el contenido** a partir de la petición del usuario (y de las fuentes oficiales que indique). No inventar fechas, nombres, cargos ni horarios.
2. **Escribir un archivo JSON temporal** (por ejemplo en la carpeta `scratch/` de la conversación) con la estructura indicada en el apartado 3.
3. **Ejecutar el generador:**
   ```powershell
   node .agents/skills/sagrada-cena-word/scripts/generar-word.mjs --entrada <datos.json> --salida <ruta-salida.docx>
   ```
   Si el usuario no indica otra carpeta, guardar el `.docx` en la raíz del proyecto o en `output/` con un nombre claro en castellano (p. ej. `PROPUESTA_JUNTA_<TEMA>.docx` o `CRONICA_<ACTO>.docx`).
4. **Verificar el resultado:** el propio script valida todos los XML internos con el parser de .NET y empaqueta el `.docx` con rutas estándar OPC (`/`). Confirmar tamaño y existencia del archivo antes de entregarlo.

## 3. Esquema JSON de entrada

```json
{
  "antetitulo": "PROPUESTA A LA JUNTA DE GOBIERNO · DICIEMBRE DE 2026",
  "titulo": "TÍTULO PRINCIPAL EN MAYÚSCULAS",
  "subtitulo": "Entradilla breve en cursiva que resume el propósito del documento",
  "cabecera": "HERMANDAD DE LA SAGRADA CENA · PROPUESTA DE REDES SOCIALES",
  "citaFinal": "«Adoremus in aeternum Sanctissimum Sacramentum»",
  "bloques": [
    { "tipo": "epigrafe", "texto": "1. OBJETO Y JUSTIFICACIÓN" },
    { "tipo": "parrafo", "texto": "Texto normal con **énfasis en burdeos**, __negrita oscura__ y *cursiva*." },
    { "tipo": "subepigrafe", "texto": "Subapartado destacado" },
    { "tipo": "lista", "elementos": ["**Punto clave:** explicación breve."] },
    { "tipo": "numerada", "elementos": ["**Primer paso:** descripción."] },
    { "tipo": "recuadro", "titulo": "IDEA PRINCIPAL", "texto": "Resumen destacado en caja." },
    {
      "tipo": "tabla",
      "cabeceras": ["Columna 1", "Columna 2"],
      "filas": [["**Dato**", "Descripción con\nsalto de línea"]],
      "anchos": [3000, 6638]
    },
    { "tipo": "imagen", "ruta": "ruta/local/foto.jpg", "pie": "Pie de foto opcional.", "anchoCm": 14.5 },
    { "tipo": "salto_pagina" }
  ]
}
```

Campos opcionales con valor por defecto institucional:
- `organizacion`: `HERMANDAD SACRAMENTAL DE LA SAGRADA CENA DE SEVILLA`
- `mostrarEscudo`: `true`
- `firma`: omitida por defecto (no usar `Sagrada Cena | Sevilla · ...` al final del cuerpo porque ya figura en el pie de página)
- `anchos` en `tabla`: suma recomendada `9638` twips (ancho útil en A4 con márgenes de 2 cm); si se omite, se reparte equitativamente.

## 4. Normas de estilo institucional

- Escribir siempre **«Sagrada Cena»** o **«Hermandad Sacramental de la Sagrada Cena»**; nunca «La Sagrada Cena».
- Sede canónica: **«Iglesia de Nuestra Señora de Consolación (Los Terceros)»** (si se abrevia por espacio, escribir siempre **«Iglesia de Ntra. Sra. de Consolación (Los Terceros)»** con puntos en `Ntra. Sra.`, nunca `Ntra Sra`). Casa de Hermandad: **«Plaza Ponce de León, 10»**.
- Castellano culto, solemne, sobrio y cercano. Sin emojis, sin exclamaciones innecesarias ni tono comercial.
- Comillas latinas « », separador «·» y horarios en formato «10:30 h» o «de 10:30 a 13:30 h».
- Mayúscula en Sagrados Titulares, advocaciones y cultos oficiales (Señor de la Sagrada Cena, Santísimo Cristo de la Humildad y Paciencia, Nuestra Señora del Subterráneo, Nuestra Señora de la Encarnación, Misa Solemne, Función Principal de Instituto).
- Cita final sugerida según el documento:
  - General / institucional / eucarístico: `«Adoremus in aeternum Sanctissimum Sacramentum»`
  - Cultos a Nuestra Señora del Subterráneo: `«Regina et Imperatrix Caelorum et Terrae, ora pro nobis»`

## 5. Reglas de estilo y revisión para crónicas de Hermandad

Antes de dar por finalizada cualquier crónica o documento de hermandad, aplica y verifica siempre estas normas:

1. **Tiempos verbales en pasado (crónica de hechos ya celebrados):**
   - Narra todos los cultos, actos y horarios ya celebrados en **pretérito perfecto simple** (ej.: *"permaneció expuesta"*, *"culminó el domingo 6 de diciembre"*), evitando formas en presente o pretérito perfecto compuesto como *"ha permanecido"* o *"culmina"*.
   - No uses demostrativos dependientes del día de redacción (*"este domingo"*, *"este fin de semana"*, *"hoy"*) para fechas concretas; usa siempre el artículo con la fecha (*"el domingo 6 de diciembre"*).
   - Mantén coherencia temporal también en el subtítulo o entradilla.

2. **Agradecimientos en primera persona del plural:**
   - Redacta siempre los agradecimientos y fórmulas de cercanía en **primera persona del plural** (ej.: *"Desde la Hermandad queremos expresar nuestro más sincero agradecimiento..."*, *"agradecemos profundamente..."*).
   - No mezcles tercera persona (*"la Hermandad desea expresar su..."*) y primera persona (*"nuestro Santísimo Cristo"*, *"agradecemos"*) dentro del mismo párrafo.

3. **Títulos, tratamientos, abreviaturas y mayúsculas devocionales:**
   - **Títulos sin el prefijo `CRÓNICA:`:** el título principal debe ir directo al acto o tema (ej.: *«DEVOTO BESAMANOS DE NTRA. SRA. DEL SUBTERRÁNEO, REINA DE CIELOS Y TIERRA»*), sin anteponer `CRÓNICA:` porque el tipo de documento ya aparece en el antetítulo superior.
   - Escribe la abreviatura de *Doña* siempre como **`Dª.`** (con el punto después de la `ª`, nunca `D.ª`) y *Don* como **`D.`**.
   - Cuando se abrevie *Nuestra Señora*, escribir siempre **`Ntra. Sra.`** con sus puntos (ej.: *«Ntra. Sra. de Consolación»*, *«Ntra. Sra. del Subterráneo»*), **nunca** `Ntra Sra` sin puntos (incluidos encabezados y pies de página).
   - Mantén coherencia en las mayúsculas al referirte a los Titulares y a la Virgen (ej.: *"nuestra Santísima Madre"* / *"nuestra Madre"*, evitando alternar con *"nuestra madre"* en minúscula).

4. **Revisión final antes de exportar a PDF:**
   - Comprueba específicamente: (a) que el título principal no empiece por `CRÓNICA:`, (b) ningún verbo en presente/futuro en párrafos de cierre o calendario de cultos, (c) todas las apariciones de `D.` / `Dª.` y `Ntra. Sra.` (siempre con puntos, también en cabecera y pie), (d) coherencia de persona gramatical en los agradecimientos, y (e) que no aparezca al final del texto la línea `Sagrada Cena | Sevilla · ...` (ya incluida en el pie de página).
