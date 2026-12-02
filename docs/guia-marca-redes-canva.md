# Guía de Dirección de Arte, Kit de Marca en Canva y Sistema Modular de Redes Sociales
**Hermandad de la Sagrada Cena de Sevilla (`@sagradacenadesevilla`)**

---

## Fase 1. Auditoría visual de la nueva web y del Instagram actual

### 1A. Auditoría de la nueva web en desarrollo

> **Fuente:** Código fuente y hojas de estilo de la nueva web (`src/styles/variables.css`, `src/app/(frontend)/globals.css`, `Hero.module.css`, `TitularFeature.module.css`, `Footer.module.css`, `MainNavigation.module.css`, `BrotherhoodLife.module.css`, `NewsHighlight.module.css`, `AgendaList.module.css`, `src/data/titulares.ts` y `src/data/site.ts`), incluyendo `/titulares/encarnacion`, portada, menú, pie de página, noticias y agenda de cultos.

#### Paleta de colores exacta de la web (tokens computados)

| Rol en la web | Nombre del color | Código HEX | Uso real detectado en el DOM / CSS |
| :--- | :--- | :--- | :--- |
| **Fondo principal** | Crema / Papel | `#FAF8F5` | Fondo global del `<body>`, páginas interiores y fichas de Titulares. |
| **Fondo puro** | Blanco lienzo | `#FFFFFF` | Cabecera del escudo, navegación y portada (referencia a la túnica de lienzo blanco, Regla 28). |
| **Fondo secundario claro** | Arena / Lavado | `#F3EEE6` | Bandas alternas en fichas de Titulares (p. ej., *Historia* en `/titulares/encarnacion`). |
| **Fondo corporativo oscuro** | Burdeos banda | `#800020` | Cabeceras de Titulares, franja *Vida de hermandad*, bloque *Sagrados Titulares* y pie de página. |
| **Fondo oscuro profundo** | Burdeos profundo | `#5A0A1F` | Fondos de acento oscuro, degradados y contenedores de noticias. |
| **Fondo oscuro extremo** | Burdeos nocturno | `#4A0819` | Base del carrusel de portada. |
| **Fondo de capilla** | Penumbra capilla | `#1C1311` | Velario virtual y fondo tras las hornacinas de los Titulares. |
| **Primario corporativo** | Burdeos vino | `#8B0000` | Titular de portada (`SAGRADA CENA`), enlaces, categorías, antetítulos y `H2`/`H3` sobre claro. |
| **Acento ornamental** | Oro corporativo | `#C5A059` | Filetes (`1–2 px`), rombo a 45°, siluetas y marcos de hornacina. **No usar como texto sobre claro.** |
| **Acento sobre oscuro** | Oro claro | `#DCC28C` | Antetítulos, fechas destacadas y subtítulos sobre burdeos (contraste 6:1 sobre `#800020`). |
| **Acento dorado legible sobre claro** | Oro texto | `#85652A` | Antetítulos sobre crema/arena (contraste AA 4,6:1). |
| **Texto sobre claro** | Tinta antracita / Piedra | `#2B2B2B` · `#665E57` | Cuerpo de lectura principal (`#2B2B2B`) y pies de foto / metadatos (`#665E57`). |
| **Texto sobre oscuro** | Blanco / Crema claro / Atenuado | `#FFFFFF` · `#FBF6EE` · `#E0CFC4` | Titulares y cuerpo sobre `#800020` y `#5A0A1F`. |
| **Bordes y divisores** | Beige / Burdeos línea | `#E2DACD` · `#CFC3B0` · `#7D3045` | Filetes de `1 px` sobre claro y sobre oscuro. |

#### Tipografías y lenguaje gráfico de la web
- **Titulares (`Cinzel`, variable `400–900`):** Capitales romanas de inscripción en peso `400` (Regular) y `500` (Medium), interlineado compacto (`0.95–1.12`) y tracking contenido (`-0.005em` a `0.02em`).
- **Texto, etiquetas y botones (`Lato`, `400` y `700`):** Cuerpo legible con interlineado amplio (`1.7–1.8`); antetítulos y botones en `Lato Bold`, MAYÚSCULAS y tracking muy abierto (`0.18em`). Citas institucionales en `Lato Italic`.
- **Geometría:** `border-radius: 0` en toda la interfaz (esquinas rectas), con la **hornacina / arco de medio punto** (`999px 999px 0 0 / 42% 42% 0 0` + filete exterior dorado de `1 px`) reservada únicamente a retratos de los Sagrados Titulares.
- **Tono editorial:** Sobrio, documentado, patrimonial y claro; sin exclamaciones gratuitas ni adornos estridentes.

---

### 1B. Auditoría visual del Instagram actual (`@sagradacenadesevilla`) y las dos publicaciones fijadas

> **Comprobación en directo:** El perfil oficial activo es **`@sagradacenadesevilla`** (*Hermandad de la Sagrada Cena*, 18,8 mil seguidores, Iglesia de Ntra. Sra. de Consolación «Los Terceros»). El antiguo usuario `@lacenadesevilla` que aún figuraba en `src/data/site.ts` no está disponible *(conviene actualizar ese enlace en la web)*.

Las **dos publicaciones fijadas** (**1. `HORARIO DE APERTURA`** y **2. `AGENDA`**), junto con las portadas de Historias Destacadas (*Apertura Templo* y *Agenda*), definen ya una **identidad visual muy lograda y reconocible** que encaja de forma natural con el burdeos `#800020` / `#5A0A1F` de la nueva web:

1. **Fondo firma (lienzo carmesí patrimonial):** No es un color plano, sino una **fotografía barroca de Los Terceros** (retablo, columnas, molduras y volutas en perspectiva) **velada en duotono burdeos/carmesí profundo (`#800020` en luces medias → `#5A0A1F` en sombras y viñeteado)**. Aporta riqueza patrimonial sin restar legibilidad.
2. **Estructura de carrusel de 2 láminas (Portada heráldica + Interior tipográfico):**
   - **Portada (slide 1):** Retícula simétrica centrada. Arriba, titular en serif romana MAYÚSCULAS (`HORARIO DE APERTURA` / `AGENDA`) + subtítulo de fechas en sans ligera cursiva (`DEL 30 DE NOVIEMBRE AL 6 DE DICIEMBRE`); en el centro, **escudo oficial a todo color a gran tamaño** (~55 % del alto útil); abajo, firma centrada con separador vertical **`SAGRADA CENA | SEVILLA`**.
   - **Interior (slide 2):** Texto **blanco puro `#FFFFFF`** flotando directamente sobre el mismo fondo burdeos texturizado, **sin cajas, sin recuadros y sin bordes**. En *Horario de apertura* usa columna única centrada (`Lunes | Cerrado`, `SANTA MISA`); en *Agenda semanal* usa cabecera a 3 puntos (escudo izquierda, titular centrado, monograma derecha) y listado alineado a la izquierda por días (`Lunes 30`… `Domingo 6`).
3. **Firma institucional (*lockup*) del pie:** En la esquina inferior izquierda de las láminas interiores aparece un recurso excelente que debemos convertir en estándar del sistema:
   > **[Escudo oficial a color] `|` `Sagrada` / `Cena` / `Sevilla`** (filete vertical blanco de `1–2 px` separando el escudo de las tres líneas en serif cursiva alineadas a la izquierda).
4. **Signo gráfico transversal — La barra vertical (`|`):** Se repite como hilo conductor en firmas de portada (`SAGRADA CENA | SEVILLA`), tabulación de horarios (`Martes | 11:30-13:30`) y el filete vertical del *lockup* del pie.
5. **Contraste tipográfico:** Combina **serif clásica en mayúsculas/negrita** para titulares y días con **sans-serif ligera en cursiva** (*Lato Light Italic*) para horarios, fechas y actos, usando **negrita cursiva** (*Lato Bold Italic*) para destacar los cultos principales.

#### Criterio de Dirección de Arte (puente Web + Instagram)
El sistema modular que se define a continuación **conserva intacta la elegancia y el reconocimiento inmediato de las dos publicaciones fijadas** (fondo burdeos barroco velado, blanco puro, escudo a todo color, separador `|`, *lockup* del pie y ausencia total de ruido) y lo **unifica con la nueva web** mediante `Cinzel` + `Lato`, el acento sutil en Oro Claro `#DCC28C` / Oro `#C5A059`, la hornacina para Titulares y la variante clara en Crema `#FAF8F5` para piezas de lectura larga o mayor luminosidad.

---

## Fase 2. Kit de Marca para Canva (`@sagradacenadesevilla`)

### 2.1 Paleta oficial para Canva y regla de proporción

Configurar en **Canva → Marca → Kits de marca → Colores**:

| Grupo en Canva | Nombre recomendado | Código HEX | Función exacta en piezas sociales |
| :--- | :--- | :--- | :--- |
| **Paleta Principal** | **Burdeos Banda** | `#800020` | Color maestro del perfil (fijadas, portadas, cultos, agenda y duotono de fondos barrocos). |
| **Paleta Principal** | **Burdeos Profundo** | `#5A0A1F` | Sombras del fondo barroco, viñeteado y degradados sobre fotografías de Titulares. |
| **Paleta Principal** | **Blanco Puro** | `#FFFFFF` | Tipografía principal, filete vertical `|` y textos sobre fondo burdeos (igual que las fijadas). |
| **Paleta Principal** | **Crema Papel** | `#FAF8F5` | Fondo editorial alternativo para comunicados extensos, interiores de carrusel y Juventud/Caridad. |
| **Paleta de Acentos** | **Burdeos Vino** | `#8B0000` | Titulares, encabezados y etiquetas sobre fondos claros (`#FAF8F5` / `#FFFFFF`). |
| **Paleta de Acentos** | **Tinta Antracita** | `#2B2B2B` | Cuerpo de lectura sobre fondos claros (nunca negro puro `#000000`). |
| **Paleta de Acentos** | **Oro Claro** | `#DCC28C` | Antetítulos, fechas destacadas y subtítulos sutiles sobre fondo burdeos (`contraste 6:1`). |
| **Paleta de Acentos** | **Oro Corporativo** | `#C5A059` | Filetes (`1–2 px`), rombo a 45° y marco de hornacina. **Solo ornamento sobre claro.** |

*(Auxiliares: **Arena `#F3EEE6`** y **Beige `#E2DACD`** para bloques y líneas sobre crema; **Crema atenuado `#E0CFC4`** para notas secundarias sobre burdeos).*

#### Regla de proporción cromática (60 / 30 / 10)
- **Modo Fijadas / Solemne (predominante en el feed — Cultos, Agenda, Horarios, Portadas y Reels):**
  - **65 %** Fondo burdeos patrimonial (`#800020` / `#5A0A1F` sobre textura barroca de Los Terceros) o fotografía del Titular velada en burdeos.
  - **28 %** Tipografía y filetes en **Blanco `#FFFFFF`** (y `#FBF6EE`).
  - **7 %** Acento heráldico/litúrgico (esmaltes del escudo oficial + detalles puntuales en `#DCC28C` / `#C5A059`).
- **Modo Editorial Claro (Comunicados largos, Interiores patrimoniales, Juventud y Caridad):**
  - **60 %** Fondo limpio **Crema Papel `#FAF8F5`** (o `#FFFFFF`).
  - **30 %** Estructura y lectura (`#2B2B2B` en cuerpo + `#8B0000` en titulares + `#E2DACD` en divisores).
  - **10 %** Acento patrimonial (`#C5A059` en filetes/rombo + `#F3EEE6` en cajas de datos).

#### Cómo crear el «Fondo Burdeos Patrimonial» en Canva (clave de las fijadas)
Guardar una página maestra en Canva con este fondo ya bloqueado para reutilizarlo en 1 clic:
1. Colocar a sangre una fotografía de arquitectura/retablo de Los Terceros (en blanco y negro o con saturación `-100`).
2. Aplicar **Ajustar → Contraste `+15`**, **Brillo `-20`** y **Viñeta `35–45`**.
3. Colocar encima un rectángulo a pantalla completa en **Burdeos Banda `#800020`** con **Transparencia `82–86 %`** (o usar el efecto **Duotono** de Canva con Luces `#800020` y Sombras `#4A0819`).
4. Resultado: textura barroca muy sutil que da profundidad sin molestar jamás al texto blanco.

### 2.2 Emparejamiento tipográfico en Canva

Tanto **`Cinzel`** como **`Lato`** (y **`Cormorant Garamond`**) son **nativas y gratuitas en Canva**, sin necesidad de comprar licencias:

| Nivel en Canva | Fuente exacta | Disponibilidad | Peso y estilo | Uso exacto (Web + Fijadas IG) |
| :--- | :--- | :--- | :--- | :--- |
| **Titular principal (H1)** | **Cinzel** *(o Playfair Display Bold si se quiere réplica exacta de las fijadas)* | Nativa gratuita en Canva | Regular (`400`) o Medium (`500`) — MAYÚSCULAS | Unifica 100 % la web y el perfil. *(Si se usa Canva Pro, subir Cinzel Variable `.ttf`/`.otf` de la web para disponer de peso `500` exacto).* |
| **Encabezados de día / Subtítulos (H2)** | **Cormorant Garamond** *(o Cinzel Regular)* | Nativa gratuita en Canva | Bold (`700`) en mayúscula inicial (`Lunes 30`, `Martes 1`) | Mantiene la elegancia serif en minúsculas que `Cinzel` no tiene (igual que en la *Agenda Semanal* fijada). |
| **Etiquetas y Antetítulos** | **Lato** | Nativa gratuita en Canva | Bold (`700`), MAYÚSCULAS, tracking `160–180` | Antetítulos de sección y botones (rasgo directo de la nueva web). |
| **Fechas, horarios y cuerpo ligero** | **Lato** | Nativa gratuita en Canva | **Light Italic (`300i`)** y **Bold Italic (`700i`)** para destacar cultos | Replica fielmente la ligereza editorial de las dos publicaciones fijadas (`DEL 30 DE NOVIEMBRE AL 6 DE DICIEMBRE`, listados de horarios y agenda). |
| **Cuerpo de lectura extensa** | **Lato** | Nativa gratuita en Canva | Regular (`400`) y Bold (`700`) | Comunicados oficiales, textos patrimoniales y párrafos de más de 3 líneas (máxima legibilidad). |
| **Lockup del pie (`Sagrada / Cena / Sevilla`)** | **Cormorant Garamond** *(o Playfair Display)* | Nativa gratuita en Canva | Regular Italic (`400i`), 3 líneas a la izquierda | Firma fija junto al escudo y el filete vertical blanco `|`. |

### 2.3 Normas de uso del escudo oficial y del *lockup* institucional

Subir el escudo oficial (`340 × 452 px`, proporción `3:4` vertical) al Kit de Marca en **PNG transparente de alta resolución (mín. 1200 px de alto) o SVG**:

1. **Escudo protagonista (Portadas heráldicas tipo Fijadas 1 y 2):** Siempre a **todo color**, centrado sobre el fondo burdeos patrimonial, ocupando entre el **48 % y el 56 % del alto del lienzo** (aprox. `500–560 px` de ancho en 4:5). Sin sombras pesadas ni resplandores artificiales.
2. **Escudo en *lockup* de pie (láminas interiores, avisos y carruseles):**
   - Composición fija: **Escudo a color (`68–76 px` ancho)** + separación `16 px` + **filete vertical de `1,5 px` de grosor** (`#FFFFFF` sobre burdeos; `#C5A059` o `#8B0000` sobre crema) de la misma altura que el escudo + separación `16 px` + **`Sagrada` / `Cena` / `Sevilla`** en 3 líneas (`Cormorant Garamond Italic 22–24 pt`, interlineado `1.05`).
   - En la esquina opuesta (inferior derecha) se coloca la firma **`@sagradacenadesevilla`** (`Lato Light Italic 18 pt` o `Lato Bold 15 pt` MAYÚSCULAS tracking `150`), o un bloque compacto alineado a la derecha (como el resumen de *Horario de apertura* en la fijada 2).
3. **Zona de respeto y tamaño mínimo:** Margen libre mínimo del **25 % del ancho del escudo** a su alrededor; nunca por debajo de **60 px de ancho** en lienzos de 1080 px ni deformado. Sobre fotografías muy cargadas sin velo, usar la versión monocroma en `#FFFFFF` o `#DCC28C`.

---

## Fase 3. Sistema modular de plantillas para redes sociales (`@sagradacenadesevilla`)

### Base común del sistema (retícula y zonas seguras de Instagram)

| Parámetro | Post vertical 4:5 (`1080 × 1350 px`) | Stories / Reels 9:16 (`1080 × 1920 px`) |
| :--- | :--- | :--- |
| **Márgenes laterales** | `80 px` izquierda y derecha (ancho útil: `920 px`) | `80 px` izquierda y derecha (ancho útil: `920 px`) |
| **Margen superior seguro** | `72 px` | **`250 px`** (libre de avatar y barra de Stories) |
| **Margen inferior seguro** | `72 px` | **`340 px`** (libre de barra de respuesta e interfaz de Reels) |
| **Firma fija estándar** | **Portadas:** centrada al pie (`SAGRADA CENA \| SEVILLA`). **Interiores:** *lockup* `Escudo \| Sagrada / Cena / Sevilla` abajo a la izquierda + `@sagradacenadesevilla` abajo a la derecha. | A `340 px` del borde inferior: *lockup* compacto centrado o firma `SAGRADA CENA \| SEVILLA` + `@sagradacenadesevilla`. |
| **Regla de cajas y bordes** | **Sin cajas pesadas ni bordes redondeados (`border-radius: 0`).** Solo filetes finos (`1–2 px`), barra vertical `|` y hornacina para retratos de Titulares. | Misma limpieza: el texto flota sobre el fondo burdeos patrimonial o sobre fondo crema limpio. |

---

### Plantilla 1 · Convocatoria de Cultos
*Uso: Quinarios, Triduos, Funciones Principales, Besamanos, Vía Crucis, Misas de Hermandad y Cultos Eucarísticos.*

- **Retícula y márgenes:**
  - **Post 4:5 (`1080 × 1350 px`):** Dos variantes coherentes con las fijadas y la web:
    - *Variante A (Fotografía a sangre):* Retrato del Titular en los 2/3 superiores, fundido hacia abajo en el fondo burdeos `#5A0A1F` / `#800020`, con el bloque de datos centrado en el tercio inferior (márgenes `80 px` laterales, `68 px` inferior).
    - *Variante B (Hornacina sobre fondo burdeos patrimonial):* Fondo barroco en duotono `#800020` (el mismo de las fijadas) con el retrato del Titular enmarcado en **arco de hornacina** (`680 × 680 px`, filete exterior `#C5A059` de `1,5 px` a `8 px`) y datos de culto centrados debajo.
  - **Story 9:16 (`1080 × 1920 px`):** Fotografía del Titular en la mitad superior (`y = 0` a `1100 px`) fundida en `#5A0A1F`; bloque de datos centrado entre `y = 1080 px` y `y = 1540 px`.
  - **Escudo y firma:** Escudo oficial (`76 px` ancho) centrado arriba (`y = 64 px` en 4:5; `y = 260 px` en 9:16) o en *lockup* inferior izquierdo si la corona del Titular llega arriba; pie centrado **`SAGRADA CENA | SEVILLA`** o `@sagradacenadesevilla`.
- **Jerarquía tipográfica:**
  - **Antetítulo:** `Lato Bold`, `18 pt` (4:5) / `20 pt` (9:16), MAYÚSCULAS, tracking `180`, color `#DCC28C`. *(Ej.: `SOLEMNES CULTOS | IGLESIA DE LOS TERCEROS`)*
  - **Titular del culto:** `Cinzel Regular` (o `Medium`), `50–58 pt` (4:5) / `56–64 pt` (9:16), interlineado `1.08`, color `#FFFFFF`.
  - **Fechas y hora:** En una línea limpia con el separador de las fijadas: `Lato Light Italic 26–28 pt` en `#FFFFFF` (o fecha en `Cinzel 28 pt` `#DCC28C` `|` hora en `Lato Bold 24 pt` `#FFFFFF`). *(Ej.: `Del 15 al 17 de octubre | 20:30 h`)*
  - **Lugar y predicador:** `Lato Light Italic` (o `Regular`), `22 pt`, interlineado `1.4`, color `#FFFFFF` / `#E0CFC4`. Destacar el nombre del predicador en `Lato Bold Italic`.
- **Tratamiento de imagen:**
  - Encuadrar rostro y corona/potencias en la mitad superior sin cortes.
  - En Canva, aplicar **degradado lineal vertical** desde abajo en **Burdeos Profundo `#5A0A1F`** (`95 %` en la base → `#800020` al `75 %` a media altura → `0 %` arriba) para que el texto blanco flote con contraste perfecto.
- **Reglas de «Sí / No»:**
  - **Sí** mantener la limpieza de las fijadas: el texto flota sobre el degradado burdeos sin encerrarlo en rectángulos ni pastillas.
  - **No** meter más de 4 bloques de datos en la portada (si hay horarios distintos por día, usar una **2.ª lámina interior** idéntica a la fijada *Agenda* con el fondo burdeos patrimonial).
  - **No** tapar el rostro ni las manos del Titular con texto y acreditar siempre al fotógrafo (`Lato Regular 13 pt`, `#E0CFC4` al `70 %`).

---

### Plantilla 2 · Comunicado, Aviso Oficial y Agenda/Horarios (Estilo Fijadas)
*Uso: Comunicados de Junta de Gobierno, Agenda Semanal, Horarios de Apertura, avisos de Secretaría/Mayordomía y cambios de última hora.*

Incluye **dos modos oficiales** según la naturaleza del aviso:
- **Modo A · Institucional / Agenda / Horarios (réplica exacta de las 2 fijadas):** Fondo **burdeos patrimonial texturizado (`#800020`–`#5A0A1F`)**, texto blanco `#FFFFFF`, sin cajas ni marcos. Ideal para **Agenda Semanal**, **Horarios de Templo/Misas** y **Avisos breves de 2 láminas** (Slide 1: Portada Heráldica con Escudo grande; Slide 2: Texto limpio).
- **Modo B · Comunicado extenso de Secretaría / Junta:** Fondo **Crema Papel `#FAF8F5`** para descansos de lectura cuando hay varios párrafos, con escudo centrado arriba, filete `#C5A059` (`2 px`) y texto en `#2B2B2B`.

- **Retícula y márgenes:**
  - **Post 4:5 (`1080 × 1350 px`):** Márgenes laterales de `88–96 px` (`888–904 px` de ancho útil). En **Portada Heráldica (Slide 1)**: titular centrado a `y = 110 px`, escudo oficial centrado (`520 px` ancho), firma `SAGRADA CENA | SEVILLA` a `y = 1230 px`. En **Interior (Slide 2)**: titular centrado a `y = 85 px` (opcionalmente flanqueado por escudo pequeño a la izquierda y monograma a la derecha como en *Agenda Semanal*), cuerpo aireado y *lockup* `Escudo | Sagrada / Cena / Sevilla` en esquina inferior izquierda (`x = 80 px, y = 1180 px`).
  - **Story 9:16 (`1080 × 1920 px`):** Mismo fondo burdeos patrimonial o crema `#FAF8F5`, contenido estrictamente entre `y = 270 px` y `y = 1540 px`, márgenes laterales `88 px`.
- **Jerarquía tipográfica:**
  - **Titular:** `Cinzel Regular` (o `Medium`), `44–52 pt`, MAYÚSCULAS, color `#FFFFFF` (Modo A) o `#8B0000` (Modo B).
  - **Subtítulo de rango de fechas / área:** `Lato Light Italic`, `22–24 pt`, MAYÚSCULAS, tracking `60`, color `#FFFFFF` (o `#DCC28C` en Modo A; `#85652A` en Modo B).
  - **Encabezados de día / apartado (Agenda):** `Cormorant Garamond Bold`, `28–30 pt`, mayúscula inicial (`Lunes 30`, `Martes 1`), color `#FFFFFF`.
  - **Cuerpo de listado (Agenda/Horarios):** `Lato Light Italic`, `22–24 pt` (en Agenda de 7 días: `19–21 pt`), interlineado `1.35`, color `#FFFFFF`; destacar cultos principales en `Lato Bold Italic`. Usar separador `|` en horarios (`Martes | 11:30–13:30`).
  - **Cuerpo de Comunicado largo (Modo B sobre crema):** `Lato Regular`, `26–28 pt`, interlineado `1.55`, alineado a la izquierda, color `#2B2B2B`; plazos y fechas en `Lato Bold` `#8B0000`.
- **Tratamiento de imagen:**
  - En Modo A, únicamente la **fotografía barroca de Los Terceros velada en duotono burdeos** (sin añadir otras fotos). En Modo B, fondo liso `#FAF8F5` sin fotografía.
- **Reglas de «Sí / No»:**
  - **Sí** usar siempre el *lockup* `Escudo | Sagrada / Cena / Sevilla` en la esquina inferior izquierda de las láminas interiores y la firma `SAGRADA CENA | SEVILLA` centrada en las portadas heráldicas.
  - **No** bajar el tamaño del cuerpo por debajo de `19 pt` en agendas ni de `24 pt` en comunicados: si el texto es largo, dividir en 2 diapositivas.
  - **No** añadir recuadros de color, viñetas con emojis ni líneas divisorias entre cada día de la agenda (en la fijada *Agenda Semanal*, la jerarquía serif negrita vs. sans ligera cursiva basta por sí sola).

---

### Plantilla 3 · Carrusel informativo o patrimonial
*Uso: Historia de los Titulares (`/titulares/encarnacion`, etc.), patrimonio artístico de Los Terceros, explicaciones del Domingo de Ramos y noticias de fondo.*

Sistema de **3 módulos** que enlaza la estética de las fijadas con la editorialidad de la nueva web:

- **Módulo A · Portada (Slide 1):**
  - **Retícula:** Fondo **burdeos patrimonial (`#800020`)** con fotografía del Titular o pieza patrimonial (en hornacina o a sangre con degradado `#5A0A1F` abajo). Márgenes `80 px`. Escudo pequeño arriba a la izquierda (`68 px` ancho) y numeración `01` arriba a la derecha (`Cinzel 22 pt`, `#DCC28C`).
  - **Jerarquía:** Antetítulo `Lato Bold 18 pt` MAYÚSCULAS tracking `180` `#DCC28C` (`PATRIMONIO | LOS TERCEROS`) → Titular `Cinzel Regular 48–54 pt` `#FFFFFF` → Pie `DESLIZA →` en `Lato Light Italic 20 pt` `#FFFFFF`.
- **Módulo B · Diapositivas interiores (Foto + Texto):**
  - **Retícula:** Fondo **Crema Papel `#FAF8F5`** (o **Burdeos patrimonial** en carruseles cortos de 2–3 láminas). Márgenes `80 px` laterales, `72 px` arriba/abajo.
    - *Foto arriba (`920 × 540 px`, esquinas rectas `0 px`)* + crédito en `Lato Regular 14 pt` `#665E57` + filete dorado `2 px` (`64 px` ancho) + subtítulo + párrafo.
    - *Variante cronológica (como en `/titulares/encarnacion`):* 3–4 hitos separados por filete `1 px` `#E2DACD`, con el año en `Cinzel 28 pt` `#8B0000` y el texto en `Lato Regular 23 pt` `#2B2B2B`.
  - **Pie fijo:** *Lockup* `Escudo | Sagrada / Cena / Sevilla` abajo a la izquierda (`64 px` escudo) y `@sagradacenadesevilla` + paginación `02 | 05` abajo a la derecha.
- **Módulo C · Cierre con CTA hacia la web (Última diapositiva):**
  - **Retícula:** Vuelve al **fondo burdeos patrimonial de las fijadas (`#800020`)** para cerrar con fuerza. Composición centrada: Escudo oficial (`110 px` ancho) → titular de cierre (`Cinzel 40–44 pt` `#FFFFFF`) → subtítulo (`Lato Light Italic 24 pt` `#FBF6EE`) → **botón de contorno fino blanco o dorado** (`border: 1,5 px`, `border-radius: 0`, sin relleno) con **`LEER EN LA WEB | SAGRADACENADESEVILLA.ORG`** (`Lato Bold 16 pt`, tracking `160`).
- **Tratamiento de imagen:** En portada, degradado lineal en `#5A0A1F` (`0 %` → `90 %`). En interiores sobre crema, fotos limpias sin filtros; si una foto vertical va en espacio horizontal, usar la técnica de la web: **misma foto detrás muy desenfocada (`Desenfoque 40`, brillo `-25`) y la foto completa centrada delante**.
- **Reglas de «Sí / No»:**
  - **Sí** mantener el ritmo cromático *Portada Burdeos → Interiores Crema → Cierre Burdeos* para dar respiración a la lectura y coherencia a la cuadrícula.
  - **No** escribir más de 50–60 palabras por diapositiva interior ni usar texto justificado.
  - **No** mezclar tipografías nuevas ni iconos decorativos; apoyarse solo en `Cinzel`, `Lato`, filetes finos y el separador `|`.

---

### Plantilla 4 · Juventud y Diputación de Caridad
*Uso: Grupo Joven, convivencia, recogidas de alimentos, campañas solidarias, formación y voluntariado.*

*Criterio:* Más luz y cercanía para conectar con jóvenes y familias, pero **100 % reconocible como `@sagradacenadesevilla`** (mismas fuentes, mismo burdeos `#800020` / `#8B0000`, mismo *lockup* del pie y separador `|`).

- **Retícula y márgenes:**
  - **Post 4:5 (`1080 × 1350 px`):** Fondo **Crema `#FAF8F5`** (o `#FFFFFF`). Mitad superior (`620 px` alto) con fotografía luminosa de la actividad o 2 fotos en díptico separadas por medianil de `16 px` (`border-radius: 0`). Etiqueta recta sólida en `#800020` solapando el borde inferior de la foto; debajo, titular y bloque de datos prácticos sobre **Arena `#F3EEE6`** con filete vertical izquierdo de `4 px` en `#C5A059`. Márgenes: `72 px` laterales.
  - **Story 9:16 (`1080 × 1920 px`):** Foto en zona superior (`y = 250` a `1000 px`); tarjeta limpia en `#FAF8F5` (`y = 1020` a `1540 px`) con filete superior dorado de `3 px` y hueco previsto para sticker de enlace/encuesta.
  - **Escudo y firma:** *Lockup* `Escudo | Sagrada / Cena / Sevilla` abajo a la izquierda (`64 px` escudo) + `@sagradacenadesevilla` abajo a la derecha.
- **Jerarquía tipográfica:**
  - **Etiqueta de área (sobre pastilla recta `#800020`):** `Lato Bold`, `17 pt`, MAYÚSCULAS, tracking `180`, `#FFFFFF`. *(Ej.: `DIPUTACIÓN DE CARIDAD` · `JUVENTUD`)*
  - **Titular:** `Cinzel Regular`, `40–46 pt`, interlineado `1.1`, color `#8B0000` o `#2B2B2B`.
  - **Datos prácticos (en bloque `#F3EEE6`):** `Lato Bold 21 pt` `#8B0000` (`CUÁNDO |`, `DÓNDE |`, `CÓMO COLABORAR |`) + `Lato Regular 21 pt` `#2B2B2B`.
- **Tratamiento de imagen:** Fotos reales, luminosas y cálidas, sin velos burdeos oscuros encima. Si se escribe sobre foto en Story, colocar una banda suave en `#5A0A1F` al `55 %` solo tras el texto.
- **Reglas de «Sí / No»:**
  - **Sí** resumir horarios, puntos de entrega o Bizum en líneas claras con el separador `|`.
  - **No** introducir colores ajenos a la paleta (verdes, naranjas, azules) ni tipografías manuscritas o informales.
  - **No** usar pegatinas ni ilustraciones 3D de Canva; si se necesitan iconos, solo lineales finos (`1,5 px`) en `#8B0000` o `#C5A059`.

---

### Plantilla 5 · Efeméride / Frase / Evangelio
*Uso: Evangelio del domingo, citas de las Reglas, aniversarios históricos (1550, 1955, 1974, 1995…) y tiempos litúrgicos (Adviento, Cuaresma, Pascua).*

- **Retícula y márgenes:**
  - **Variante A · Burdeos patrimonial (coherente con las fijadas, ideal para Adviento/Cuaresma y efemérides solemnes):** Fondo barroco en duotono `#800020`–`#5A0A1F`, composición centrada con márgenes generosos de `110 px` a izquierda y derecha (`860 px` útil).
  - **Variante B · Crema editorial (`#FAF8F5`):** Traduce el bloque `.quote` de `/titulares/encarnacion` (rombo dorado a 45° arriba, cita en cursiva, fuente en burdeos).
  - **Variante C · Detalle fotográfico (4:5 y 9:16):** Plano detalle (manos del Señor, rostro de la Virgen, bordados) a sangre con velo uniforme en `#5A0A1F` al `68 %` (o `#1C1311` al `68 %`).
  - **Escudo y firma:** En 4:5, escudo pequeño (`64 px` ancho) arriba centrado o *lockup* `Escudo | Sagrada / Cena / Sevilla` abajo a la izquierda + `@sagradacenadesevilla` a la derecha. En 9:16, firma centrada a `y = 1560 px`.
- **Jerarquía tipográfica:**
  - **Antetítulo:** `Lato Bold`, `17 pt`, MAYÚSCULAS, tracking `180`, `#DCC28C` (sobre burdeos/foto) o `#85652A` (sobre crema). *(Ej.: `PRIMER DOMINGO DE ADVIENTO` · `EFEMÉRIDE | 1974`)*
  - **Ornamento central:** Rombo dorado `#C5A059` (`16 × 16 px` rotado `45°`) flanqueado por dos filetes de `56 px × 1 px`.
  - **Cita / Evangelio (15–35 palabras):** `Lato Light Italic` (sobre burdeos/foto, en `#FFFFFF`) o `Lato Italic` (sobre crema, en `#2B2B2B`), `34–40 pt` (4:5) / `38–44 pt` (9:16), interlineado `1.5`, con comillas latinas `« »`.
  - **Año de Efeméride (cuando es protagonista):** `Cinzel Regular 88–104 pt` en `#DCC28C` (sobre burdeos) o `#C5A059` (sobre crema).
  - **Referencia / Fuente:** `Lato Bold`, `17 pt`, MAYÚSCULAS, tracking `180`, `#DCC28C` (sobre oscuro) o `#8B0000` (sobre crema). *(Ej.: `LC 1, 38` · `REGLA 9 | VOCACIÓN CRISTIANA`)*
- **Tratamiento de imagen:** En Variante C, aplicar desenfoque suave (`5–10`) si el fondo tiene bordados muy detallados + rectángulo `#5A0A1F` al `65–72 %` de opacidad (o degradado radial central más denso).
- **Reglas de «Sí / No»:**
  - **Sí** mantener al menos un **35–40 % de aire vacío** alrededor de la cita: la sobriedad sustituye a las infografías externas recargadas que rompen el perfil.
  - **No** usar comillas gigantes decorativas de Canva: el signo que introduce las citas es el **rombo dorado (`45°`)**.
  - **No** poner citas largas (>12 palabras) en `Cinzel` mayúsculas; usar `Lato Light Italic` / `Lato Italic` para lectura pausada.

---

### Plantilla 6 · Portada de Reel (9:16 con zona segura de cuadrícula 3:4)
*Uso: Resúmenes de cultos, procesiones, besamanos, patrimonio, entrevistas y Domingo de Ramos.*

- **Retícula y márgenes (protegida para el recorte 3:4 del perfil de Instagram):**
  - **Lienzo total:** `1080 × 1920 px` (9:16).
  - **Zona segura de la cuadrícula del perfil (3:4):** Rectángulo centrado de **`1080 × 1440 px`**, desde **`y = 240 px` hasta `y = 1680 px`**.
  - **Sub-zona ultrasegura para textos y escudo:** Centrada en **`920 × 1040 px`** (de `y = 440 px` a `y = 1480 px`, márgenes laterales `80 px`), garantizando que nada se corte ni en la cuadrícula 3:4 ni por la interfaz de Reels (`250 px` arriba / `340 px` abajo).
  - **Escudo y firma:** Escudo oficial (`72 px` ancho) centrado arriba dentro del recorte 3:4 (`y = 290 px`); firma **`SAGRADA CENA | SEVILLA`** (o `@sagradacenadesevilla`) centrada abajo dentro del recorte 3:4 (`y = 1580 px`).
- **Jerarquía tipográfica:**
  - **Antetítulo / Categoría:** `Lato Bold`, `20 pt`, MAYÚSCULAS, tracking `180`, color `#DCC28C`. *(Ej.: `DOMINGO DE RAMOS` · `LOS TERCEROS`)*
  - **Titular del Reel (3–6 palabras máx., 2–3 líneas):** `Cinzel Regular` (o `Medium`), `64–74 pt`, interlineado `1.06`, tracking `20`, color `#FFFFFF`.
  - **Subtítulo breve opcional:** `Lato Light Italic`, `24 pt`, color `#FFFFFF`, con separador `|` si incluye fecha y lugar.
- **Tratamiento de imagen:**
  - Elegir un fotograma nítido con el sujeto principal en la mitad superior del recorte 3:4 (`y = 380` a `1050 px`).
  - Aplicar un **degradado lineal vertical en Burdeos Profundo `#5A0A1F`** (`92 %` en `y = 1680` → `0 %` en `y = 950 px`) si el titular va abajo, o un **velo uniforme `#5A0A1F` al `55–65 %`** si el titular va centrado (integrándose visualmente en la cuadrícula con el tono carmesí de las dos fijadas).
  - *Truco en Canva:* Dejar en la plantilla maestra un **rectángulo guía de `1080 × 1440 px` centrado** (solo contorno fino cian/magenta) para comprobar el encuadre y eliminarlo/ocultarlo antes de exportar.
- **Reglas de «Sí / No»:**
  - **Sí** revisar la portada alejando el zoom de Canva al `15–20 %` para comprobar que el titular se lee igual de limpio que `HORARIO DE APERTURA` y `AGENDA` en la cuadrícula.
  - **No** colocar texto por encima de `y = 280 px` ni por debajo de `y = 1600 px`.
  - **No** superar las 6 palabras en el titular ni añadir botones falsos de «Play».

---

## Checklist rápido antes de publicar

1. **Coherencia con las fijadas y la web:** ¿Usa el fondo burdeos patrimonial (`#800020`–`#5A0A1F`) en piezas solemnes/portadas y crema `#FAF8F5` en lectura larga?
2. **Colores:** ¿Todos los colores salen del Kit de Marca y se ha evitado texto dorado `#C5A059` sobre crema?
3. **Tipografía:** ¿Titulares en `Cinzel` y horarios/textos en `Lato` (`Light Italic` para listados/fechas, `Regular` para párrafos, `Bold` MAYÚSCULAS para antetítulos)?
4. **Firma y signo gráfico:** ¿Lleva `SAGRADA CENA | SEVILLA` en portadas o el *lockup* `Escudo | Sagrada / Cena / Sevilla` + `@sagradacenadesevilla` en interiores?
5. **Limpieza:** ¿Sin cajas pesadas, sin esquinas redondeadas ajenas a la hornacina, con contraste sobre fotografía y respetando la autoría fotográfica?
