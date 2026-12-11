---
name: sagrada-cena-web-noticias
description: >-
  Prepara y sube noticias a la nueva web en desarrollo de la Hermandad de la Sagrada Cena de
  Sevilla (repositorio /sagrada-cena, Next.js + Payload CMS 3 + Postgres): valida campos,
  construye el cuerpo Lexical con bloques nativos (imagen, galería, HTML y separador), sube
  medios a /api/medios y crea o actualiza borradores/noticias en /api/noticias, además de
  documentar la sincronización oficial desde WordPress (npm run importar:noticias). Úsala
  siempre que el usuario pida redactar, maquetar, subir o actualizar una noticia en la nueva
  web (/sagrada-cena).
---

# Noticias en la nueva web · `/sagrada-cena` (Payload CMS)

Prepara y publica noticias en la nueva web de la Hermandad (repositorio hermano
`C:\Users\balle\Documents\Proyectos\sagrada-cena`, basado en **Next.js 16 + Payload CMS 3.94 + Postgres**).

## Recurso incluido

- Validador y publicador (Node.js ≥ 24, sin dependencias externas):
  `.agents/skills/sagrada-cena-web-noticias/scripts/publicar-noticia-web.mjs`

## 1. Dos formas oficiales de subir noticias a `/sagrada-cena`

1. **Subir una noticia nueva o editar una existente por API REST de Payload** (flujo principal de esta skill):
   - Autentica con una cuenta del panel que tenga cargo `comunicacion` o `admin` (`POST /api/usuarios/login`).
   - Sube las fotografías a la colección `medios` (`POST /api/medios`) con `alt` obligatorio y `autor` opcional.
   - Crea o actualiza el documento en la colección `noticias` (`POST /api/noticias?draft=true` / `PATCH /api/noticias/:id?draft=true`), **siempre en borrador (`draft`) y con `avisarMoviles: false`**. El script **bloquea cualquier intento de publicar directamente**: la publicación definitiva se hace siempre manualmente desde `/admin` tras revisar la vista previa.
2. **Importar noticias ya publicadas en el WordPress actual (`sagradacenadesevilla.org`):**
   - Desde la raíz de `C:\Users\balle\Documents\Proyectos\sagrada-cena`:
     ```powershell
     npm run importar:noticias -- --prueba --ultimas=5
     npm run importar:noticias -- --ultimas=5
     ```
   - También admite `--solo=<idWP>`, `--desde=AAAA-MM-DD` y `--actualizar`. No envía avisos push ni sobreescribe borradores editados manualmente en el panel.

## 2. Esquema de la colección `noticias` y JSON de entrada

Campos reales de `src/payload/collections/Noticias.ts`:
- `title` (obligatorio, máx. 250 caracteres).
- `category` (obligatorio): exactamente uno de **`Comunicado`**, **`Cultos`**, **`Hermandad`** (por defecto) o **`Convocatoria`**.
- `summary` (obligatorio, máx. 320 caracteres): 1–2 frases para portada, listados y aviso móvil.
- `image` + `imageCaption` (opcional, máx. 200): imagen principal en `medios` (los carteles verticales se muestran enteros).
- `body` (Lexical richText): párrafos, subtítulos (`h2`, `h3`), citas (`cita`), listas (`lista`), línea separadora (`separador`) y bloques nativos **`imagen`**, **`galeria`** (mínimo 2 fotos) y **`html`** (plantilla `.hc` o incrustaciones seguras).
- `author` (opcional, máx. 200), `publishedAt` (ISO 8601; por defecto ahora), `slug` (opcional; se autogenera desde `title`, máx. 96). El script fuerza siempre `_status: "draft"` y `avisarMoviles: false`.

### JSON de entrada para `publicar-noticia-web.mjs`

```json
{
  "titulo": "Solemne Besamanos a Nuestra Señora del Subterráneo",
  "categoria": "Cultos",
  "resumen": "La Santísima Virgen permanecerá expuesta en devoto besamanos del 6 al 8 de diciembre en Los Terceros.",
  "autor": "Equipo de Comunicación",
  "fechaPublicacion": "2026-12-06T10:00:00+01:00",
  "estado": "draft",
  "avisarMoviles": false,
  "imagenPrincipal": {
    "ruta": "fotos/portada.jpg",
    "alt": "Nuestra Señora del Subterráneo en su altar de besamanos en Los Terceros",
    "autor": "Archivo de la Hermandad",
    "pie": "Altar de besamanos en la Iglesia de Nuestra Señora de Consolación."
  },
  "bloques": [
    { "tipo": "parrafo", "texto": "La **Hermandad Sacramental de la Sagrada Cena** celebra sus cultos anuales en la Iglesia de Nuestra Señora de Consolación (Los Terceros)." },
    { "tipo": "h2", "texto": "Horarios de apertura y cultos" },
    {
      "tipo": "lista",
      "ordenada": false,
      "elementos": [
        "**10:30 a 13:30 h:** Apertura del templo y besamanos.",
        "**12:00 h:** Misa Solemne."
      ]
    },
    { "tipo": "cita", "texto": "«Señor, quédate con nosotros.»" },
    {
      "tipo": "imagen",
      "ruta": "fotos/detalle.jpg",
      "alt": "Detalle del altar de cultos",
      "autor": "Nombre del fotógrafo",
      "pie": "Detalle del exorno floral.",
      "tamano": "mediana",
      "alineacion": "centro"
    },
    { "tipo": "separador" },
    {
      "tipo": "galeria",
      "pie": "Galería de la jornada.",
      "fotos": [
        { "ruta": "fotos/gal-1.jpg", "alt": "Momento de la Misa Solemne", "autor": "Archivo" },
        { "ruta": "fotos/gal-2.jpg", "alt": "Fieles ante la Santísima Virgen", "autor": "Archivo" }
      ]
    }
  ]
}
```

> También admite `{ "tipo": "html", "codigo": "<div class=\"hc\">...</div>", "centrado": true }`
> cuando se necesite una ficha estructurada con el diseño editorial de la web (el panel sanitiza
> scripts y estilos no seguros). En textos de párrafo, cita, encabezado o lista se admite marcado
> ligero `**negrita**`, `*cursiva*` y `[enlace](https://...)`.

## 3. Flujo de trabajo

1. **Redactar el JSON** verificando datos y estilo (apartado 4).
2. **Validar y previsualizar el payload Lexical sin escribir en la web (siempre primero):**
   ```powershell
   node .agents/skills/sagrada-cena-web-noticias/scripts/publicar-noticia-web.mjs --entrada <datos.json> --solo-payload <salida.json>
   ```
3. **Asegurar que la nueva web está accesible:**
   - En desarrollo local (`C:\Users\balle\Documents\Proyectos\sagrada-cena`):
     - Base de datos: `docker compose -f docker-compose.dev.yml up -d`
     - Servidor: `npm run dev` (`http://127.0.0.1:3000`) o `npm run dev:develop` (`http://127.0.0.1:3101`).
   - En entorno remoto/staging: indicar su URL en `WEB_URL` o `--url`.
4. **Subir la noticia en borrador (solo cuando el usuario lo pida):**
   - Configurar en `.env.local` (o variables de entorno) `WEB_URL` (por defecto `http://127.0.0.1:3000`), `WEB_EMAIL` y `WEB_PASSWORD` (cuenta con cargo `comunicacion` o `admin`). **Nunca guardar contraseñas en la skill ni en el repositorio.**
   - **Regla estricta — siempre en borrador:** crear o actualizar la noticia deja siempre `_status: "draft"` y `avisarMoviles: false`. Nunca publicar automáticamente ni disparar avisos push desde el script:
     ```powershell
     node .agents/skills/sagrada-cena-web-noticias/scripts/publicar-noticia-web.mjs --entrada <datos.json> --publicar
     ```
   - Actualizar un borrador existente: añadir `--actualizar <id>` (se conserva en borrador).
5. **Revisar y publicar manualmente en el panel:** abrir `${WEB_URL}/admin/collections/noticias/<id>`, comprobar la **Vista previa** y pulsar **Publicar** manualmente desde el panel cuando esté aprobada.

## 4. Reglas de estilo y rigor editorial de la Hermandad

- **Denominación y sede:** «Sagrada Cena» o «Hermandad Sacramental de la Sagrada Cena» (nunca «La Sagrada Cena»). Sede: «Iglesia de Nuestra Señora de Consolación (Los Terceros)»; si se abrevia, siempre **`Ntra. Sra.`** con puntos.
- **Títulos sin prefijos artificiales:** no anteponer `CRÓNICA:` ni `AVISO:` al título; la clasificación va en `categoria` (`Comunicado`, `Cultos`, `Hermandad`, `Convocatoria`).
- **Formato del título:** mayúscula solo inicial y en nombres propios e institucionales (Hermandad, Junta de Gobierno, Cabildo General, Función Principal, Domingo de Ramos, Corpus Christi, Sagrados Titulares); nunca todo en mayúsculas; sin exclamaciones, separadores (`|`, `–`, `·`) ni punto final; abreviaturas solo `Stmo.` y `Ntra. Sra.`; las crónicas empiezan por «Así fue…» / «Así vivimos…»; si dos títulos coinciden, añadir el año.
- **Criterio de categoría** (se decide por el sentido de la noticia, no por palabras sueltas):
  - `Cultos`: anuncio o crónica de un acto litúrgico o devocional (triduo, función, besamanos, veneración, misa, vía crucis, procesión, Corpus, exaltación) y la vestimenta de los Sagrados Titulares.
  - `Convocatoria`: cita a la que el hermano debe acudir o apuntarse con fecha (cabildos, elecciones, igualás y ensayos, papeletas de sitio, inscripciones, convivencias, retiros).
  - `Comunicado`: aviso oficial o informativo (suspensiones, cambios de horario, retiradas del culto, fallecimientos, campañas sanitarias o solidarias puntuales).
  - `Hermandad`: vida y patrimonio (restauraciones, donaciones, ajuar, caridad, conciertos, Junta de Gobierno, nombramientos, lotería, encuentros).
- **Tiempos verbales en crónicas:** narrar actos celebrados en **pretérito perfecto simple**, sin deícticos caducos (*«hoy»*, *«este domingo»*).
- **Tratamientos y horarios:** `D.` y `Dª.` (punto tras la `ª`), horarios en formato `10:30 h` o `de 10:30 a 13:30 h`, comillas latinas « ».
- **Imágenes y derechos:** subir originales en JPG, PNG, WebP o AVIF (evitar fotos recomprimidas por WhatsApp), incluir siempre `alt` descriptivo y verificar la autorización del autor.
- **No inventar datos:** si falta una fecha, hora o nombre en la fuente, se omite o se consulta antes de subir.
