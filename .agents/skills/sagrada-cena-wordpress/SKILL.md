---
name: sagrada-cena-wordpress
description: >-
  Genera y publica entradas en el WordPress oficial de la Hermandad de la Sagrada Cena de
  Sevilla (https://sagradacenadesevilla.org) usando exactamente su sistema visual editorial
  (.hc, tipografías Playfair Display y EB Garamond, paleta burdeos #8B0000 y oro #C5A059,
  cabecera hc-cab, filas hc-fila/hc-dest, listas hc-lista, botones hc-boton y galería
  Gutenberg). Úsala siempre que el usuario pida preparar, maquetar o publicar una entrada,
  noticia, crónica, convocatoria o aviso en la web WordPress de la Hermandad.
---

# Entradas WordPress · Hermandad de la Sagrada Cena

Genera el HTML exacto de las entradas de `https://sagradacenadesevilla.org` y, cuando se
configuren credenciales, las sube como borrador o publicadas mediante la API REST oficial
de WordPress (`/wp-json/wp/v2/posts` y `/wp-json/wp/v2/media`).

## Recurso incluido

- Generador y publicador (Node.js sin dependencias externas):
  `.agents/skills/sagrada-cena-wordpress/scripts/publicar-wordpress.mjs`

## 1. Sistema visual exacto de `sagradacenadesevilla.org`

Todas las entradas se envuelven en `<div class="hc">...</div>` seguido del bloque `<style>`
oficial con:
- **Tipografías:** `Playfair Display` (título y epígrafes en mayúsculas), `EB Garamond` (lectura) e `Inter`/`Arial` (categoría visual y botones).
- **Paleta:** `--vino: #8B0000`, `--oro: #C5A059`, `--linea: #EADCC9`, `--tinta: #2C2C2C`, fondo `#fff`.
- **Dos estructuras oficiales:**
  1. **Convocatoria / Cultos / Evento / Aviso:** `<header class="hc-cab">` (`p.hc-cat` + `h2`) + `<section class="hc-intro">` + una o varias `<section class="hc-fila">` (`h3` a la izquierda + `div.hc-cont` a la derecha con párrafos, `<ul class="hc-lista">` o `<a class="hc-boton">`). Las filas clave usan `class="hc-fila hc-dest"` (borde superior oro de 2 px).
  2. **Crónica / Priostía / Noticia narrativa:** `<header class="hc-cab">` (`p.hc-cat` + `h2`) + `<article class="hc-cuerpo">` con párrafos narrativos + galería de WordPress opcional (`wp-block-gallery`) debajo del `<style>`.
- **Taxonomía actual del sitio:** categoría `[1]` (*Sin categoría*) por defecto.

## 2. Esquema JSON de entrada

```json
{
  "titulo": "Título exacto de la entrada en WordPress",
  "categoriaVisual": "Cultos",
  "titularCabecera": "Titular dentro del bloque .hc (si omite, usa titulo)",
  "estado": "draft",
  "intro": [
    "Párrafo de presentación con **destacados en burdeos sobre oro suave**."
  ],
  "cuerpo": [
    "Usar cuerpo en lugar de intro cuando sea crónica, priostía o noticia narrativa."
  ],
  "filas": [
    { "titulo": "Fecha", "parrafos": ["**19 de diciembre de 2026**"] },
    { "titulo": "Lugar", "parrafos": ["Iglesia de Nuestra Señora de Consolación (Los Terceros)"] },
    {
      "titulo": "Horario",
      "lista": [
        "**10:30 h:** Apertura del templo",
        "**12:00 h:** Misa Solemne"
      ]
    },
    {
      "titulo": "Inscripción",
      "destacada": true,
      "boton": { "texto": "Inscribirme por WhatsApp", "url": "https://wa.me/34647532759" }
    }
  ],
  "imagenDestacada": { "ruta": "foto-portada.jpg", "alt": "Descripción accesible" },
  "galeria": [
    { "ruta": "foto-1.jpg", "alt": "Descripción foto 1", "pie": "Pie opcional" }
  ]
}
```

## 3. Flujo de trabajo

1. **Redactar el JSON** con el contenido verificado y las normas de estilo del apartado 4.
2. **Generar y revisar el HTML** (siempre primero, sin tocar WordPress):
   ```powershell
   node .agents/skills/sagrada-cena-wordpress/scripts/publicar-wordpress.mjs --entrada <datos.json> --solo-html <salida.html>
   ```
3. **Publicar en WordPress (solo cuando el usuario lo pida):**
   - Requiere en `.env.local` (o variables de entorno) `WP_USER` y `WP_APP_PASSWORD` (*Contraseña de aplicación* de WordPress; `WP_URL` toma por defecto `https://sagradacenadesevilla.org`). Nunca guardar contraseñas dentro de la skill ni en el repositorio.
   - Crear en **borrador por defecto** (`draft`) para revisión visual antes de publicar:
     ```powershell
     node .agents/skills/sagrada-cena-wordpress/scripts/publicar-wordpress.mjs --entrada <datos.json> --publicar --estado draft
     ```
   - Usar `--estado publish` solo si el usuario pide publicar directamente, y `--actualizar <ID>` para modificar una entrada ya creada.

## 4. Reglas de estilo y revisión de la Hermandad

- **Títulos sin `CRÓNICA:`:** el título principal y el `<h2>` van directos al acto o tema (el tipo de publicación va en `categoriaVisual`, p. ej. *Cultos*, *Priostía*, *Crónica*, *Retiro de Adviento*).
- **Denominación y sede:** «Sagrada Cena» o «Hermandad Sacramental de la Sagrada Cena» (nunca «La Sagrada Cena»). Sede: «Iglesia de Nuestra Señora de Consolación (Los Terceros)»; si se abrevia, siempre **`Ntra. Sra.`** con puntos, nunca `Ntra Sra`.
- **Tiempos verbales en crónicas:** narrar hechos ya celebrados en **pretérito perfecto simple** (*«permaneció expuesta»*, *«culminó el domingo 6 de diciembre»*), sin presentes ni demostrativos dependientes del día (*«este domingo»*, *«hoy»*).
- **Agradecimientos en 1.ª persona del plural:** *«Desde la Hermandad queremos expresar nuestro más sincero agradecimiento…»*, sin mezclar 3.ª y 1.ª persona en el mismo párrafo.
- **Tratamientos y mayúsculas devocionales:** `D.` y `Dª.` (punto tras la `ª`, nunca `D.ª`), `Ntra. Sra.` con puntos, coherencia en mayúsculas (*«nuestra Santísima Madre»*, *«Misa Solemne»*, *«Besamanos»*). Horarios en formato `10:30 h` o `de 10:30 a 13:30 h`.
- **No inventar datos:** si falta una hora, nombre o lugar en la fuente, se omite o se consulta antes de publicar.
