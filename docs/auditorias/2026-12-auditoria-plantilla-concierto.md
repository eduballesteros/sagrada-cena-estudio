# Auditoría editorial y técnica: Plantilla de acto cultural con fotografía protagonista

**Fecha:** 12 de diciembre de 2026  
**Proyecto:** Estudio de Redes · Hermandad Sacramental de la Sagrada Cena (Sevilla)  
**Alcance:** Solo lectura (sin modificaciones de código ni ejecución de terminal).  
**Evidencias auditadas:**
- Cartel original: `.orq/plantilla-concierto/cartel-original.jpeg`
- Cuatro piezas generadas: `.orq/plantilla-concierto/concierto-oscuro-4-5.png`, `concierto-claro-4-5.png`, `concierto-oscuro-9-16.png`, `concierto-claro-9-16.png`
- Recursos fuente: `.orq/plantilla-concierto/orquesta-hd.jpg` (`760 × 507 px`, relación `1,50:1`), `.orq/plantilla-concierto/ocs-logo.png` (fondo blanco opaco, relación casi cuadrada `~0,88:1`)
- Código y normas: `AGENTS.md`, `DESIGN.md`, `src/styles/variables.css`, `src/components/social-studio/evento-externo.ts`, `ExternoEditor.tsx`, `model.ts`, `identidad.ts`, `emblema-parroquial.ts`, `render.ts`, `cronica.ts`, `modelos.ts`, `evento-inscripcion.ts`, `campana.ts`, `textos-publicacion.ts`, `ficha-trabajo.ts`

---

## 1. Diagnóstico visual honesto: las cuatro piezas frente al cartel original

El intento de adaptar el cartel del *Concierto de Navidad* con `Evento externo` + «Foto grande a todo el ancho» produce cuatro piezas institucionalmente correctas en paleta y tipografía, pero **editorialmente fallidas** para un concierto benéfico con densidad informativa media-alta.

### 1.1. Medidas reales observadas en el lienzo

| Elemento | 4:5 (`1080 × 1350`) | 9:16 (`1080 × 1920`) | Consecuencia visual |
|---|---|---|---|
| Zona segura / fin contenido | `x=80..1000`, `y=72..1054` (`contentEnd`) | `x=80..1000`, `y=250..1592` (`contentEnd`) | Área útil real: `982 px` (4:5) y `1342 px` (9:16). |
| Fotografía (`pintarFotoGrande`) | `720 × 480 px` en `(180, 124)` hasta `y=604` | `899 × 600 px` en `(90, 302)` hasta `y=902` | En 4:5 consume el **49 %** del alto útil; en 9:16 amplía `orquesta-hd.jpg` (`760 px`) a `899 px` (`1,18×`). |
| Fundido de bordes (`destination-in`) | `40 px` izq./der., `28 px` arriba, `106 px` abajo | `40 px` izq./der., `28 px` arriba, `132 px` abajo | Halo lechoso en tema claro; viñeta oscura sobre instrumentos en primera fila en tema oscuro. |
| Inicio de textos (`inicio`) | `y = 567` (`37 px` **dentro** de la foto) | `y = 856` (`46 px` **dentro** de la foto) | «NAVIDAD EN LOS TERCEROS» pisa la flauta, las piernas y la trompa dorada. |
| Espacio restante para textos | **`487 px`** (`y=567..1054`) para 10 líneas | **`736 px`** (`y=856..1592`) para 11 líneas | En 4:5 el bloque editorial queda asfixiado; en 9:16 sobra aire vacío arriba y el bloque inferior sigue apelotonado. |
| Logotipo colaborador (OCS) | Caja `77 × 84 px` (`53 × 60 px` útiles con placa blanca) | Caja `77 × 84 px` (`53 × 60 px` útiles con placa blanca) | Texto interno «Orquesta de Cámara de Sevilla» reducido a ~`3 px` de alto (borrón ilegible). |
| Emblema parroquial (`pie`) | `78 × 72 px` en `(922, 1146)` | `85 × 78 px` en `(915, 1681)` | Aislado en el pie sin la leyenda «A beneficio del Templo» que le da sentido. |
| Firma + Sede canónica | Filete `y=1102`, escudo `y=1126..1238`, sede `y=1250` (`21 px`) | Filete `y=1640`, escudo `y=1664..1776`, sede `y=1788` (`21 px`) | Correcta y consistente, pero sin relación visual con el bloque derecho del pie. |

### 1.2. Cinco fallos críticos de dirección de arte

1. **Jerarquía colapsada y ritmo vertical monótono:**  
   Todas las líneas editoriales (ciclo, título, fecha, orquesta, director, donativo, venta directa, taquilla el mismo día y Bizum) están **centradas en una sola columna de 10–11 renglones seguidos**. No hay separación estructural entre la **ficha artística** (qué y quién) y la **información práctica de taquilla** (cuánto, dónde comprar, Fila cero). Al mezclar `Dirige: Archil Pochkua` en el mismo bloque que `Entradas:` y `Si no puedes asistir: Bizum 00527`, el ojo no puede escanear el cartel en tres segundos.
2. **Legibilidad insuficiente en móvil (visto a 1/3 de tamaño, ~360 px de ancho):**  
   A escala de pantalla de teléfono (`0,333×`):
   - El cuerpo de `body` en 4:5 (`28 px` base, bajando hasta `24 px` con autoajuste) se renderiza a **`8,0–9,3 px` CSS** efectivos. En 5 líneas centradas de distinto ancho y tinta secundaria (`#665E57` / `#E0CFC4`), la lectura se vuelve fatigosa.
   - En 9:16 (`32 px` base → `~10,6 px` CSS), la mejora es marginal porque la línea `Entradas: Los Terceros (c/ Sol), mar. a sáb., 11–13:30 h y 18–21 h` roza los márgenes laterales (`x=80..1000`) y obliga a abreviaturas forzadas.
   - El titular `CONCIERTO DE NAVIDAD` en 4:5 (`68 px` Cinzel en una línea) casi toca el borde de la zona segura, mientras que la fecha `VIERNES 18 DE DICIEMBRE · 20:30 H` usa Cinzel (`40 px`) con un peso visual que compite con el título y resta protagonismo a «Orquesta de Cámara de Sevilla» (`34 px` Lato 700).
3. **Peso y tratamiento defectuoso de la fotografía:**  
   La viñeta difuminada en los cuatro lados (`pintarFotoGrande`) no pertenece al lenguaje sobrio y arquitectónico de `DESIGN.md` (esquinas rectas, filetes finos, velos continuos de borde a borde). En tema claro (`concierto-claro-4-5.png` y `9-16.png`), el difuminado blanco sobre columnas de piedra crema crea un efecto «nube» anticuado y hace que el antetítulo burdeos pierda nitidez sobre los bordes de la foto.
4. **Pie sobrecargado y logotipo colaborador humillado:**  
   - En tema oscuro, el logo de la OCS encerrado en una placa blanca `#FFFFFF` de `77 × 84 px` pegada al lado del emblema parroquial circular parece un **parche adhesivo** y no parte de la composición.
   - En tema claro, el fondo blanco puro (`#FFFFFF`) de `ocs-logo.png` recorta un **rectángulo blanco visible** sobre el fondo `paper` (`#FAF8F5`) porque no se funde con `multiply`.
   - Además, el emblema parroquial aparece «huérfano» en el pie: quien no conozca el escudo de San Román no entiende por qué está ahí, ya que «a beneficio del Templo» quedó enterrado en medio del texto.
5. **Comparativa directa frente al cartel original:**

| Qué se pierde respecto al cartel original | Qué se gana respecto al cartel original |
|---|---|
| Presencia arquitectónica de la iglesia de Los Terceros como fondo contextual. | Coherencia total con la identidad visual de la Hermandad (paleta, Cinzel/Lato/Cormorant, microcabecera, firma y sede canónica). |
| Año del ciclo (**2026**) en «Navidad en los Terceros». | Fotografía de la orquesta íntegra sin recortar músicos de los extremos (aunque perjudicada por el fundido lateral). |
| Claridad de taquilla: se perdió *«desde dos horas antes del inicio del concierto»* y se mutiló *«De Martes a Sábado»* en *«mar. a sáb.»*. | Doble formato nativo `4:5` y `9:16` con zonas seguras de Instagram y exportación local sin servidor. |
| Presencia digna del logotipo de la OCS (~`130 px` de alto en blanco sobre burdeos en el cartel original frente a `60 px` en caja blanca). | Limpieza tipográfica general frente a las cuatro fuentes mezcladas y el resplandor difuso del cartel de WhatsApp. |
| Asociación visual directa entre **Emblema parroquial**, **«A beneficio del Templo»** y **«Fila cero: Bizum 00527»**. | Control de contraste y ausencia de texto recortado por desbordamiento. |

---

## 2. Causas estructurales en el motor actual

El problema no es de «retoque de píxeles» en `evento-externo.ts`, sino de **arquitectura de datos y de composición**.

1. **Esquema de campos rígido e inadecuado (`StudioText`):**  
   `evento-externo.ts` depende de los seis campos fijos `eyebrow`, `title`, `details`, `openingHours`, `reference`, `body` (más `cta`). Para un concierto benéfico el usuario se ve obligado a **secuestrar campos**:
   - `reference` (etiquetado *«Lugar»*) se usó para «Orquesta de Cámara de Sevilla».
   - `openingHours` (validado en `ExternoEditor.tsx:95` con la regex estricta `^([01]?\d|2[0-3]):[0-5]\d(?: h)?$`) quedó inutilizado al unir fecha y hora en `details`.
   - Cinco conceptos distintos (director, donativo, beneficio, dos puntos de venta y Bizum) tuvieron que volcarse en un único `<textarea>` (`body`).
2. **Una sola caja `body` con el atajo `dia: true`:**  
   En `evento-externo.ts:63`, la opción `fotoGrande` activa `dia: true` (pensado en `identidad.ts:65` para negritas de días de la semana hasta `:`) y pinta todo centrado (`pintarIdentidad(..., true)`). Sin lista estructurada ni columnas, cualquier acto con más de dos datos prácticos se convierte en un muro centrado de difícil lectura.
3. **Autoajuste ciego que encoge todo a la vez:**  
   El bucle `while (...) reduccion++` (`evento-externo.ts:71`) reduce simultáneamente título, fecha, intérprete y cuerpo hasta mínimos ilegibles en móvil (`body` baja hasta `24 px` en 4:5), sin reducir antes la fotografía ni proponer una segunda lámina.
4. **Parche `pintarFotoGrande` incompatible con alta resolución 2× y con el sistema visual:**  
   En `evento-externo.ts:34`, `capa.width = ancho; capa.height = alto;` rasteriza el canvas auxiliar siempre a **escala 1×**, rompiendo la promesa de nitidez de la descarga `2×` documentada en `DESIGN.md`. Además, superpone `eyebrow` sobre el 35 % inferior del fundido sin comprobar contraste real contra los píxeles de la foto.
5. **Logotipo colaborador atrapado en el pie (`geometriaLogotipo`) y bug de etiqueta:**  
   `geometriaLogotipo` (`evento-externo.ts:16-21`) encierra cualquier logotipo en `x=720..1000`, `alto ≤ 84 px` (`60 px` con placa blanca). En `evento-externo.ts:92`, cuando `emblemaParroquial === 'pie'`, desplaza `caja.x` a la izquierda, pero **en la línea 98 la etiqueta `cta` sigue pintándose fija en `x = 720`**, desalineándose del logotipo.
6. **¿Resuelve mejor el caso `evento-inscripcion.ts` o `campana.ts`?**
   - **`evento-inscripcion.ts` (modalidad `entrada` / `conciertoConIdentidad`):** es el antecedente más cercano y aporta tres aciertos reutilizables —banda lateral oro para fecha/hora/lugar, modo `entera` + `multiply` sobre papel y carrusel de 2 láminas (`01 | 02`)—, pero **no sirve tal cual**: no admite logotipos colaboradores, no tiene campos semánticos culturales (intérpretes, director, beneficio, puntos de venta múltiples, Fila cero/Bizum), ni ofrece composición con velo burdeos continuo tipo `cronica.ts`.
   - **`campana.ts`:** está concebido para Lotería y recogidas (escudo superior grande, dato numérico protagonista `number`), carece de carrusel, de logotipos colaboradores y de estructura de taquilla.

---

## 3. Propuesta de plantilla nueva y dedicada: «Concierto y acto cultural» (`acto-cultural`)

Se propone crear un **modelo guiado independiente** (`id: 'acto-cultural'`, nombre *«Concierto y acto cultural»*) válido para conciertos de Navidad o Cuaresma, pregones, presentaciones de cartel, conferencias, mesas redondas, exposiciones y actos benéficos.

- **Tema inicial:** Oscuro (`burgundy-band` → `burgundy-deep`), con conmutador Claro/Oscuro.
- **Formatos:** Publicación `4:5` (`1080 × 1350`) e Historia `9:16` (`1080 × 1920`), con textos compartidos y encuadre fotográfico independiente por formato.
- **Láminas:** 1 lámina (cartel completo) o **carrusel de 2 láminas (`01 | 02`)** con aviso automático si en 4:5 el texto supera el umbral de legibilidad móvil.
- **Firma común y zonas seguras:** 100 % intactas (`safeArea` y `geometriaPie` de `model.ts`, `firma()` de `render.ts`).

### 3.1. Campos semánticos propios (`ActoCulturalDatos`)

| Grupo en el editor | Campo | Tipo / comportamiento | Ejemplo del Concierto de Navidad |
|---|---|---|---|
| **1. Composición** | `composicion` | `'velo'` (A) \| `'marco'` (B) \| `'cartel'` (C) | `'velo'` o `'cartel'` |
| | `carrusel` | `boolean` (1 lámina vs. 2 láminas `01 \| 02`) | `true` en 4:5; opcional en 9:16 |
| **2. Acto** | `ciclo` | Texto breve opcional | `Navidad en los Terceros · 2026` |
| | `titulo` | Obligatorio (`Cinzel`, caja normal) | `Concierto de Navidad` |
| | `interpretes` | Texto protagonista (orquesta, coro, pregonero, autor) | `Orquesta de Cámara de Sevilla` |
| | `director` | Opcional (director, presentador, moderador) | `Dirige: Archil Pochkua` |
| | `programa` | Multilínea opcional (va en Lámina 2 y/o pie de Instagram) | Repertorio / obras |
| **3. Cita** | `fecha` + `fechaTexto` | Selector de fecha + texto editable | `Viernes 18 de diciembre` |
| | `hora` | Texto libre (sin regex rígida; admite dos pases) | `20:30 h` |
| | `lugar` | Selector con `SEDE_CANONICA` + opción *«Omitir en cuerpo si coincide con el pie»* | *(Omitido si ya figura Los Terceros en el pie)* |
| **4. Acceso y donativo** | `donativoEtiqueta` + `donativo` | *Donativo* / *Entrada* / *Entrada libre* + importe | `Donativo` · `7 €` |
| | `beneficio` | Opcional (fin benéfico) | `A beneficio del Templo` |
| | `puntosVenta` | Lista estructurada de 0 a 4 filas `{ id, titulo, detalle }` | 1) `Venta directa` → `Templo de Los Terceros (c/ Sol). De martes a sábado, de 11:00 a 13:30 h y de 18:00 a 21:00 h.`<br>2) `Día del concierto` → `Puerta de acceso por Ponce de León, desde dos horas antes del inicio.` |
| | `filaCeroEtiqueta` + `filaCero` | Opcional | `Fila cero` · `Bizum 00527` |
| **5. Fotografía** | `foto` + `encuadres` | Local, `modoFoto: 'cubrir' \| 'entera'`, `nivelVelo` | `orquesta-hd.jpg` |
| | `credito` | Opcional (ayuda explícita: *«Dejar vacío si es foto cedida sin autor»*) | *(vacío)* |
| **6. Entidades** | `colaboradores` | 0 a 2 logotipos `{ imagen, etiqueta, placaOscuro, multiplicarClaro }` | `ocs-logo.png` |
| | `emblemaParroquial` | Estándar (`ninguno`, `superior-derecha`, `superior-izquierda`, `pie`) + opción *«Vincular a la leyenda A beneficio del Templo»* | Vinculado al bloque benéfico |

### 3.2. Tres composiciones alternativas (4:5 y 9:16)

Todas respetan estrictamente `x=80..1000`, `contentEnd=1054` (4:5) / `1592` (9:16) y la firma común (`footerLineY=1102` / `1640`, escudo `112 px`, sede `y=1250` / `1788`).

#### Composición A · «Portada con velo burdeos» (foto protagonista + velo continuo estilo `cronica.ts`)
Recomendada para **carrusel 01 | 02** o piezas con pocos datos en portada, y para cualquier foto vertical o apaisada con aire superior/inferior.

```text
  4:5 (1080 × 1350)                           9:16 (1080 × 1920)
+-----------------------------------+       +-----------------------------------+
| [remate superior]          y=0    |       | [zona segura sup.]       y=0..250 |
|  SAGRADA CENA · SEVILLA    y=72   |       |  SAGRADA CENA · SEVILLA    y=250  |
|  [velo sup. suave sobre foto]     |       |  [velo sup. suave y=186..340]     |
|                                   |       |                                   |
|      FOTOGRAFÍA A SANGRE          |       |       FOTOGRAFÍA A SANGRE         |
|      zona limpia y=120..420       |       |       zona limpia y=340..780      |
|                                   |       |                                   |
|  ~~~~~ velo continuo 0→100% ~~~~  |       |  ~~~~~ velo continuo 0→100% ~~~~  |
|  y=380..544 (100% antes de texto) |       |  y=760..920 (100% antes de texto) |
|  NAVIDAD EN LOS TERCEROS · 2026   |       |  NAVIDAD EN LOS TERCEROS · 2026   |
|  Concierto de Navidad             |       |  Concierto de Navidad             |
|  Orquesta de Cámara de Sevilla    |       |  Orquesta de Cámara de Sevilla    |
|  Dirige: Archil Pochkua           |       |  Dirige: Archil Pochkua           |
|  --- <> ---                       |       |  --- <> ---                       |
|  | Viernes 18 dic. · 20:30 h      |       |  | Viernes 18 de diciembre        |
|  | Donativo: 7 € · A beneficio... |       |  | 20:30 h · Donativo: 7 €        |
|  [Col. izq: Venta] [Col. der:     |       |  [Venta directa + Día concierto]  |
|   Bizum + Logo/Emblema]    y=1054 |       |  [Fila cero + Logo + Emblema]1592 |
| --------------------------------- |       | --------------------------------- |
| [Escudo] | Sagrada Cena Sevilla   |       | [Escudo] | Sagrada Cena Sevilla   |
| Iglesia de Ntra. Sra...    y=1278 |       | Iglesia de Ntra. Sra...    y=1816 |
+-----------------------------------+       +-----------------------------------+
```

| Caja (Composición A) | 4:5 (`x, y, ancho, alto`) | 9:16 (`x, y, ancho, alto`) | Notas |
|---|---|---|---|
| Fotografía a sangre | `0, 0, 1080, 600` | `0, 0, 1080, 960` | `cover` con `positionY` inicial `30 %` para proteger rostros. |
| Velo superior (microcabecera) | `0, 0, 1080, 168` | `0, 186, 1080, 164` | Gradiente `0 → alfa → 0` (estilo `cronica.ts`). |
| Velo inferior continuo | `0, 360, 1080, 240` | `0, 740, 1080, 220` | 5 paradas hasta **opacidad 1,0** `24 px` antes del texto. |
| Bloque artístico (ciclo, título, intérpretes, director) | `80, 560, 920, 232` | `80, 944, 920, 276` | Alineado a la izquierda (`x=80`) para lectura editorial rápida. |
| Banda cita y donativo (`roles.banda` + filete oro izq. `3 px`) | `80, 812, 920, 112` | `80, 1244, 920, 136` | Fecha \| hora en `Lato 700`, donativo + fin benéfico debajo. |
| Banda logística / estante colaboradores (1 lámina) o aire (carrusel) | `80, 944, 920, 110` | `80, 1404, 920, 188` | En 4:5 (1 lámina), resumen breve + logo; en carrusel, solo logo(s) + «Desliza →». |
| Firma institucional común | `80, 1102, 920, 176` | `80, 1640, 920, 176` | Intacta (`render.ts`). |

#### Composición B · «Cartel clásico con marco limpio» (foto rectangular sin fundidos)
Recomendada para **fotos apaisadas de grupo** (como `orquesta-hd.jpg`) donde no se puede perder ni un rostro de los extremos y se rechaza el difuminado en los bordes.

| Caja (Composición B) | 4:5 (`x, y, ancho, alto`) | 9:16 (`x, y, ancho, alto`) | Notas |
|---|---|---|---|
| Microcabecera | `80, 72, 920, 36` | `80, 250, 920, 36` | Con filete oro `1 px`. |
| Fotografía enmarcada (filete oro `1,5 px`, sin fundido) | `80, 128, 920, 410` | `80, 308, 920, 540` | En `modoFoto='entera'`, se centra sobre `burgundy-darker` (oscuro) o `wash` (claro) sin recortar ni un píxel. |
| Bloque artístico centrado | `80, 562, 920, 210` | `80, 880, 920, 260` | Ciclo (`22–24 px`), Titular (`58→46 px`), Intérpretes (`34→30 px`), Director (`28 px`). |
| Banda cita (`fecha \| hora` + donativo) | `80, 792, 920, 92` | `80, 1168, 920, 116` | Superficie `roles.banda`, barra izquierda `gold` `3 px`. |
| Dos columnas logísticas (izq. venta / der. Fila cero + logos) | Izq: `80, 904, 540, 150`<br>Der: `644, 904, 356, 150` | Izq: `80, 1312, 540, 280`<br>Der: `644, 1312, 356, 280` | Separador vertical `1 px` `line`/`line-on-dark` en `x=632`. |
| Firma institucional común | `80, 1102, 920, 176` | `80, 1640, 920, 176` | Intacta (`render.ts`). |

#### Composición C · «Editorial asimétrica» (foto derecha + identidad colaboradora izquierda)
Inspirada en el equilibrio real del cartel original y **óptima para fotos apaisadas de baja resolución (`≤800 px` de ancho)** porque la fotografía se encaja a `536 px` de ancho (**reducción `0,70×`**, máxima nitidez sin interpolación).

```text
  4:5 (1080 × 1350)
+---------------------------------------------------+
|  SAGRADA CENA · SEVILLA                      <>   |  y=72
| ------------------------------------------------- |  y=108
|                                                   |
|  [LOGO OCS]          +-------------------------+  |  y=132
|  180 × 100 px        |                         |  |
|                      |   FOTO ORQUESTA         |  |
|  NAVIDAD EN LOS      |   536 × 380 px          |  |
|  TERCEROS · 2026     |   (proporción ~1,41:1,  |  |
|                      |    sin ampliar 760 px)  |  |
|  Orquesta de         |                         |  |
|  Cámara de           +-------------------------+  |  y=512
|  Sevilla                                          |
| ------------------------------------------------- |  y=540
|  Concierto de Navidad                             |  y=560 (Cinzel 60 px)
|  Dirige: Archil Pochkua                           |  y=632
|  +---------------------------------------------+  |  y=676
|  | Viernes 18 de diciembre  |  20:30 h         |  |
|  | Donativo: 7 €  ·  A beneficio del Templo    |  |
|  +---------------------------------------------+  |  y=784
|  Venta directa               | Fila cero          |  y=808
|  Los Terceros (c/ Sol)       | Bizum 00527        |
|  Martes a sábado,            |                    |
|  11–13:30 h y 18–21 h        | [Emblema] A benef. |
|  Día del concierto:          |  San Román del     |
|  Ponce de León (2 h antes)   |            Templo  |  y=1054
| ------------------------------------------------- |  y=1102
|  [Escudo] | Sagrada Cena Sevilla                  |
|  Iglesia de Ntra. Sra. de Consolación...          |  y=1278
+---------------------------------------------------+
```

| Caja (Composición C) | 4:5 (`x, y, ancho, alto`) | 9:16 (`x, y, ancho, alto`) | Notas |
|---|---|---|---|
| Columna izq. superior (logo colaborador + ciclo + intérpretes) | `80, 132, 360, 380` | `80, 312, 360, 480` | El logo colaborador disfruta de hasta `220 × 104 px` sin competir con la firma. |
| Fotografía derecha (filete oro `1,5 px`) | `464, 132, 536, 380` | `464, 312, 536, 480` | Con `760 × 507`, en 4:5 no se amplía ni recorta caras. |
| Titular + director a todo el ancho | `80, 548, 920, 116` | `80, 824, 920, 152` | Titular `60→46 px` (4:5) / `68→50 px` (9:16). |
| Banda cita + donativo | `80, 680, 920, 108` | `80, 1004, 920, 132` | `roles.banda` + barra izquierda `gold` `3 px`. |
| Bloque inferior en dos columnas | Izq: `80, 812, 560, 242`<br>Der: `668, 812, 332, 242` | Izq: `80, 1168, 560, 424`<br>Der: `668, 1168, 332, 424` | Izquierda: puntos de venta completos en `Lato 28–30 px`. Derecha: Fila cero + cartela *A beneficio del Templo* con emblema parroquial. |
| Firma institucional común | `80, 1102, 920, 176` | `80, 1640, 920, 176` | Completamente despejada en su extremo derecho. |

### 3.3. Opción de carrusel (`01 | 02`): Portada + Lámina de entradas y programa

Cuando el texto de taquilla o programa supera la capacidad legible de 1 lámina (especialmente en `4:5`), el editor ofrece la casilla **«Carrusel de dos láminas (01 | 02)»** (mismo patrón ya probado en `evento-inscripcion.ts` y `comunicado.ts`):

- **Lámina `01 | 02` (Portada):** Fotografía protagonista (Composiciones A, B o C con **+180 px** extra de aire), Ciclo, Titular, Intérpretes, Director, Banda de Fecha \| Hora + Donativo («7 € · A beneficio del Templo») y logotipo(s) colaborador(es). Paginación `01 | 02` en el pie común.
- **Lámina `02 | 02` (Entradas, programa y colaboración):** Sobre fondo editorial liso o patrimonial velado (sin foto principal):
  - Cabecera compacta (`y=128..236` en 4:5; `y=308..430` en 9:16): título del acto + fecha y hora.
  - **Puntos de venta** (`y=260..660` en 4:5): cada punto como subbloque con título en `Lato 700` (`32 px`, color acento) y detalle en `Lato 400` (`30 px`, interlineado `1,36`), **sin abreviaturas forzadas** (*«De martes a sábado, de 11:00 a 13:30 h y de 18:00 a 21:00 h»*; *«Las entradas podrán adquirirse en la puerta de acceso por Ponce de León desde dos horas antes del inicio del concierto»*).
  - **Banda de Donativo y Fila cero** (`y=684..860` en 4:5): `Donativo: 7 €` · `Fila cero: Bizum 00527` + cartela *A beneficio del Templo* con el emblema parroquial (`84 px`).
  - **Programa / Repertorio** opcional (si existe, ajusta el reparto vertical) + estante de logotipos colaboradores antes de `footerLineY`.

### 3.4. Tratamiento de fotografías (apaisadas, verticales y baja resolución)

- **Apaisadas de grupo (ej. `760 × 507`):** por defecto `positionY = 30 %` (protege cabezas). Si la foto tiene `< 900 px` de ancho, el editor muestra una sugerencia no bloqueante: *«Foto de resolución media (760 px): la composición C o el modo Entera evitan pérdida de nitidez»*.
- **Verticales (retratos, carteles pintados, detalles):** funcionan de forma natural en Composición A (velo burdeos inferior) o Composición B con `modoFoto = 'entera'`.
- **Prohibición del fundido a 4 lados:** sustituido por dos únicos tratamientos coherentes con `DESIGN.md`:
  1. **Velo continuo inferior** (Composición A, basado en `cronica.ts` + `velos.ts`): degradado suave en `burgundy-deep` (oscuro) o `paper` (claro) que alcanza **100 % opacidad `24 px` antes del texto**, dejando los rostros completamente limpios.
  2. **Marco rectangular limpio** (Composiciones B y C): corte recto `border-radius: 0` con filete `gold` de `1,5 px`, sin degradados sobre la foto.
- **Compatibilidad 2×:** todo dibujo de foto pasa por `dibujarFoto` / `dibujarRecurso` de `remuestreo.ts` sin canvas auxiliares a 1×.

### 3.5. Reparto editorial: qué va en la imagen y qué va en el texto de Instagram

| Dato | En la imagen (1 lámina) | En la imagen (Carrusel 01 \| 02) | En el pie de Instagram (`textos-publicacion.ts`) |
|---|---|---|---|
| Ciclo, título, intérpretes y director | Sí (portada) | Sí (Lámina 1) | Sí (párrafo de apertura) |
| Fecha, hora y donativo | Sí (banda destacada) | Sí (Lámina 1 y cabecera 2) | Sí (bloque estructurado) |
| Fin benéfico («A beneficio del Templo») | Sí (junto a donativo o emblema) | Sí (Láminas 1 y 2) | Sí |
| Puntos de venta y horarios completos | Resumido (o bloqueado si excede 28 px → sugiere carrusel) | **Completo sin abreviar** (Lámina 2) | **Completo sin abreviar**, dirección postal y notas de acceso |
| Fila cero / Bizum | Sí | Sí (Lámina 2) | Sí (fácil de copiar el código `00527`) |
| Programa / repertorio musical | No (satura el cartel) | Opcional (Lámina 2) | Sí (listado completo) |
| Biografía de la orquesta / enlaces / menciones | Nunca | Nunca | Sí (`@sagradacenadesevilla` + mención de la entidad) |
| Crédito fotográfico | Solo si existe autor acreditado | Solo si existe autor acreditado | Solo si existe autor acreditado |

En `textos-publicacion.ts`, la rama `if (c.actoCultural)` generará automáticamente el borrador del pie agrupando todos los campos semánticos (incluido el código Bizum y el programa si se rellenó) y los textos alternativos de cada lámina, manteniendo las ayudas locales existentes (*Copiar*, *Mejorar pie con IA*, *Acortar pie con IA*).

### 3.6. Reglas tipográficas y de color (exclusivamente `src/styles/variables.css`)

- **Umbral mínimo móvil (a 1/3 de tamaño):** ningún texto de contenido editorial puede bajar de **`28 px`** (`9,3 px` CSS). Si a `28 px` el bloque no cabe en 1 lámina, **no se encoge a `24 px`**: se bloquea la descarga con un mensaje claro que ofrece activar el carrusel `01 | 02` con un clic.
- **Escala tipográfica propuesta:**
  - *Ciclo:* `Lato 700` versales, `24 → 22 px`, tracking `3,6 px`, color `acento` (`burgundy` / `gold-light`).
  - *Titular:* `Cinzel 600` **caja normal** (norma 10/12 de `DESIGN.md`), tracking `-0,005 em`, `64 → 46 px` (4:5) / `72 → 50 px` (9:16), interlineado `1,14`, color `titulo` (`burgundy` / `white`).
  - *Intérpretes:* `Cormorant Garamond 600` (o `Lato 700`), `36 → 30 px` (4:5) / `40 → 32 px` (9:16), color `texto` (`ink` / `on-dark`).
  - *Director:* `Lato 400` con etiqueta `Lato 700`, `30 → 28 px`, color `secundario` (`muted` / `on-dark-muted`).
  - *Fecha y hora:* `Lato 700`, `36 → 30 px` (4:5) / `40 → 32 px` (9:16), separador `|` en `gold` / `muted`.
  - *Puntos de venta, donativo y Bizum:* `Lato 400` con título/etiqueta `Lato 700`, `30 → 28 px` (4:5) / `32 → 28 px` (9:16), interlineado `1,34`, alineación izquierda.
- **Colores estrictos de `variables.css`:**
  - Tema oscuro: fondo `burgundy-band` (`#800020`) → `burgundy-deep` (`#5A0A1F`), banda `dark-2` (`#6A1329`), tinta `on-dark` (`#FBF6EE`), secundaria `on-dark-muted` (`#E0CFC4`), acento `gold-light` (`#DCC28C`), filetes `gold` (`#C5A059`) y `line-on-dark` (`#7D3045`).
  - Tema claro: fondo `paper` (`#FAF8F5`), banda `wash` (`#F3EEE6`), títulos y acentos `burgundy` (`#8B0000`), tinta `ink` (`#2B2B2B`), secundaria `muted` (`#665E57`), filetes `gold` (`#C5A059`) y `line` (`#E2DACD`). Nunca `#C5A059` como texto sobre claro.

### 3.7. Tratamiento del logotipo colaborador (0–2) y del emblema parroquial

- **Logotipos colaboradores (`0` a `2`):**
  - **Fuera del pie estrecho:** en Composición C ocupan el cuadrante superior izquierdo (`máx. 220 × 104 px`); en Composiciones A y B ocupan la columna derecha del bloque de colaboración o un estante propio sobre `footerLineY` (`máx. 180 × 96 px` con 1 logo; dos cajas de `150 × 84 px` separadas por un filete vertical `1 px` con 2 logos).
  - **Tema claro:** `ctx.globalCompositeOperation = 'multiply'` activo por defecto (desactivable), eliminando el rectángulo blanco fantasma de logos JPG/PNG con fondo blanco como `ocs-logo.png`.
  - **Tema oscuro:** selector explícito con dos modos:
    1. *Logo transparente / claro* (sin placa, directo sobre burdeos).
    2. *Cartela con placa* (`white` `#FFFFFF` si el archivo tiene fondo blanco opaco inseparable, o `paper` `#FAF8F5` si es transparente oscuro), siempre con `padding: 14 px` y **filete perimetral `gold` de `1 px`** (`border-radius: 0`), convirtiendo un recorte forzado en una cartela editorial integrada.
- **Emblema parroquial:**
  - Conserva las cuatro posiciones estándar de `emblema-parroquial.ts` (`ninguno`, `superior-derecha`, `superior-izquierda`, `pie`).
  - **Nueva integración contextual:** cuando `beneficio` tiene contenido (ej. *«A beneficio del Templo»*) y el usuario marca *«Mostrar junto al fin benéfico»*, el emblema (`84 px` en 4:5, `92 px` en 9:16) se dibuja dentro del bloque de colaboración/donativo emparejado con el texto `A beneficio del Templo` (como en el cartel original), descongestionando completamente la esquina derecha de la firma.

---

## 4. Plan de implementación por fases para Codex

### Fase 1 · Motor de render y contratos (sin tocar modelos existentes)
1. **Crear `src/components/social-studio/acto-cultural.ts`:** tipos (`ActoCulturalDatos`, `PuntoVenta`, `LogoColaborador`), `actoCulturalInicial`, `muestraActoCultural`, `nombreActoCultural` y `dibujarActoCultural` (Composiciones A, B, C + Lámina 2 de carrusel).
2. **Actualizar `src/components/social-studio/render.ts`:** añadir `actoCultural?: { datos: ActoCulturalDatos; pagina: number }` a `Composition`, `colaboradores?: (ImagenTrabajo | null)[]` a `Assets`, incluir `composition.actoCultural` en `usesTexture` y `number` (`01 | 02`), y despachar `else if (composition.actoCultural)` manteniendo `firma()` intacta.
3. **Actualizar `src/components/social-studio/emblema-parroquial.ts`:** añadir `if (composition.actoCultural?.datos.carrusel) return true;` en `tienePaginacion` y evitar dibujar doble emblema si el modelo ya lo integró en la cartela benéfica.
4. **Actualizar `src/components/social-studio/textos-publicacion.ts`:** añadir rama `if (c.actoCultural)` en `datosPublicacion`.
5. **Actualizar `src/components/social-studio/ficha-trabajo.ts`:** registrar los campos y límites cerrados del modelo `acto-cultural` (sin alterar esquemas previos).

### Fase 2 · Editor guiado y catálogo
1. **Crear `src/components/social-studio/ActoCulturalEditor.tsx`:** formulario por secciones plegables (`SeccionEditor`), selector de composición A/B/C, conmutador de carrusel `01 | 02`, lista editable de puntos de venta (añadir/quitar/reordenar), carga local de hasta 2 logotipos con controles de `multiply`/cartela, `SelectorEmblemaParroquial`, `SelectorFondo`, `TextoPublicacion` y `PanelDescarga` (individual y lote 2 láminas, 1× y 2×).
2. **Actualizar `src/components/social-studio/modelos.ts` y `SocialStudio.tsx`:** añadir la entrada `acto-cultural` al catálogo de modelos y registrarla en `editoresGuiados`.

### Fase 3 · Qué hacer con «Foto grande» en `Evento externo`
- **Recomendación:** **revertir la casilla «Foto grande a todo el ancho» (`pintarFotoGrande` y `fotoCompleta`) en `ExternoEditor.tsx` y `evento-externo.ts`** una vez publicado `acto-cultural`, **manteniendo compatibilidad de lectura** en `ficha-trabajo.ts` (aceptar `fotoCompleta` como campo opcional legado sin fallar al abrir fichas antiguas).
- **Por qué revertirla y no mantenerla:** mantener un parche visualmente inferior (fundido a 4 lados a 1×, texto pisando la foto, 5 líneas centradas ilegibles) duplica flujos y confunde al usuario entre *Evento externo* y *Concierto y acto cultural*. *Evento externo* debe volver a su propósito limpio: avisos sencillos de actos organizados por otras entidades (Archidiócesis, Consejo, otras hermandades).
- **Corrección menor opcional en `evento-externo.ts:98`:** alinear la etiqueta `cta` con `caja.x` en lugar de `720` fijo cuando `emblemaParroquial === 'pie'` (sin impacto en las 70 piezas de regresión porque ninguna usa emblema + etiqueta a la vez).

### Fase 4 · Verificación, documentación y regresión visual
> **Nota de estado:** en esta auditoría de solo lectura **no verificado** (no se han ejecutado comandos de terminal). Codex deberá ejecutar tras implementar:
- `npm run typecheck`, `npm run lint` y `npm run build`.
- `npm run regresion` con el servidor en marcha: **las 70 piezas existentes deben resultar 70/70 idénticas** (la plantilla nueva es independiente y no debe alterar ninguna pieza previa; tampoco si se revierte `fotoGrande`, salvo que alguna pieza de regresión activara ese flag, lo cual no ocurre en las 70 de referencia).
- Script nuevo `scripts/verificar-acto-cultural.mjs`: renderizar y verificar el caso real del *Concierto de Navidad* en Composiciones A/B/C × 4:5/9:16 × Claro/Oscuro × 1/2 láminas, comprobando contraste ≥ 4,5:1, ausencia de texto < 28 px, resolución 2× y descarga PNG/JPG.
- Actualizar `DESIGN.md` y crear `docs/modelos/acto-cultural.md`.

---

## 5. Riesgos y decisiones que debe tomar la Hermandad (máximo 5)

1. **¿Acepta la Hermandad el carrusel `01 | 02` como solución estándar en 4:5 cuando haya venta detallada?**  
   Si se exige meter foto protagonista + ficha artística + horarios completos de dos puntos de venta + Fila cero en una única imagen `4:5`, inevitablemente habrá que elegir entre reducir la foto (Composición C) o abreviar textos. Confirmar si el carrusel `01 | 02` es aceptable para conciertos benéficos.
2. **Solicitud de logotipos limpios a entidades colaboradoras:**  
   Para evitar placas rectangulares sobre fondo burdeos en tema oscuro, conviene establecer como práctica habitual pedir a orquestas, coros o entidades colaboradoras su **logotipo en PNG transparente (y versión en blanco)** junto con la fotografía.
3. **Política de omisión de sede duplicada en el cuerpo:**  
   Cuando el acto se celebre en Los Terceros, confirmar si se prefiere omitir la línea «Lugar» en el cuerpo del cartel para no repetir *Iglesia de Nuestra Señora de Consolación (Los Terceros)* que ya aparece en la firma institucional inferior.
4. **Crédito fotográfico opcional en fotos promocionales:**  
   Confirmar que, en fotos cedidas por entidades culturales sin autor acreditado, el campo crédito se deja vacío por defecto y no se muestra `Foto: …`.
5. **Retirada de «Foto grande» en `Evento externo`:**  
   Aprobar la retirada de esa casilla de `ExternoEditor.tsx` al estrenar *Concierto y acto cultural*, evitando que convivan dos plantillas solapadas para el mismo uso.

---

## RESUMEN

Las cuatro piezas generadas con `Evento externo` fallan por un problema estructural, no de retoque: la foto difuminada a 4 lados consume el 49 % del alto en 4:5, el antetítulo pisa la fotografía, cinco datos distintos se apelotonan centrados en `body` hasta `24 px` (ilegibles en móvil a 1/3), el logo de la OCS queda reducido a `53 × 60 px` sobre un parche blanco y el emblema parroquial aparece desvinculado de «A beneficio del Templo». La recomendación principal es **crear un modelo guiado dedicado —«Concierto y acto cultural» (`acto-cultural`)—** con campos semánticos propios (intérpretes, director, donativo, fin benéfico, lista de puntos de venta, Fila cero/Bizum y 0–2 colaboradores), **tres composiciones** (velo burdeos continuo estilo `cronica.ts`, marco limpio y cartel asimétrico óptimo para fotos apaisadas de baja resolución), **tipografía mínima de `28 px`**, **carrusel `01 | 02`** cuando la taquilla sea extensa y **retirada del parche «Foto grande» de `Evento externo`**, sin alterar ninguna de las 70 piezas de regresión.
