# Auditoría de integración de IA en el Estudio de Redes

**Proyecto:** `sagrada-cena-estudio-redes` (Estudio de Redes de la Hermandad Sacramental de la Sagrada Cena de Sevilla, `@sagradacenadesevilla`)  
**Fecha:** 8 de diciembre de 2026  
**Alcance:** Auditoría de solo lectura (sin modificaciones de código ni ejecución de comandos de terminal).  
**Estado de verificaciones de terminal:** `npm run build`, `npm run typecheck`, `npm run lint`, pruebas en navegador y consulta en vivo de tarifas/identificadores de API → **no verificado** (entorno de solo lectura sin ejecución de terminal).

---

## Resumen ejecutivo

El Estudio de Redes es una aplicación Next.js (`16.4.6`, App Router, React `19.3.1`) independiente de la web y de Payload, donde el renderizado en Canvas 2D y las fotografías permanecen íntegramente en el navegador. Hoy dispone de dos ayudas textuales deterministas sin IA:

1. **Borrador local de Instagram** ([TextoPublicacion.tsx](file:///C:/Users/balle/Documents/Proyectos/sagrada-cena-estudio-redes/src/components/social-studio/TextoPublicacion.tsx) y [textos-publicacion.ts](file:///C:/Users/balle/Documents/Proyectos/sagrada-cena-estudio-redes/src/components/social-studio/textos-publicacion.ts)), que concatena literalmente los campos del formulario para generar el pie (`pie`) y los textos alternativos (`alt-0`, `alt-1`…).
2. **Asistente de texto base para ilustraciones** ([AsistentePromptIA.tsx](file:///C:/Users/balle/Documents/Proyectos/sagrada-cena-estudio-redes/src/components/social-studio/AsistentePromptIA.tsx)), disponible en `CampanaEditor` y `EventEditor`, que mide el hueco real de imagen en el lienzo y genera una indicación estática para copiar y usar fuera del estudio.

Integrar IA generativa aporta alto valor editorial **si se diseña como copiloto de reformulación en modo solo texto**: convertir los datos estructurados ya confirmados en pies de publicación cuidados y coherentes con el tono de la Hermandad, proponer textos alternativos legibles, pulir títulos/descripciones y acortar textos cuando el motor de Canvas bloquea la descarga por desbordamiento.

La integración debe respetar cuatro líneas rojas no negociables:
1. **Clave de API únicamente en servidor** mediante Route Handlers de Next.js 16 (`src/app/api/ia/...`), nunca en el navegador.
2. **Fotografías siempre en el navegador** (`AGENTS.md:9`): modo **solo texto por defecto**, rechazando imágenes tanto en cliente como en servidor.
3. **Revisión humana obligatoria y cero invención de datos**: la IA solo reformula datos ya introducidos en la ficha; nunca inventa fechas, horas, precios, predicadores ni citas bíblicas, y nunca publica ni sobrescribe sin confirmación.
4. **Degradación elegante total**: sin clave configurada, sin conexión o ante fallo de la API, el estudio sigue funcionando exactamente igual que hoy.

---

## 1. Puntos de integración por editor

### 1.1. Capa común: pie de publicación (`pie`) y textos alternativos (`alternativos`)

El punto de mayor retorno e impacto transversal es el bloque desplegable «Texto para Instagram (pie y texto alternativo)»:

- **Generador actual:** `src/components/social-studio/textos-publicacion.ts:7-35`
  - `datosPublicacion()` (`textos-publicacion.ts:7-26`) extrae los textos estructurados de cada `Composition` según el modelo activo (`agendaCulto`, `evento`, `programaCulto`, `cultoTitular`, `campana`, `externo`, `domingo`, `cronica`, `M07` con `secciones`, o `visibleFields` para libres).
  - `generarPublicacion()` (`textos-publicacion.ts:28-35`) construye `pie` (datos unidos por doble salto + `Sagrada Cena · ${SEDE_CANONICA}` + créditos + `@sagradacenadesevilla`) y `alternativos` (uno por lámina, con el marcador `[Describe brevemente la fotografía]` cuando `lamina.foto === true`).
- **Interfaz actual:** `src/components/social-studio/TextoPublicacion.tsx:6-37`
  - Gestiona `ediciones` a través de `ContextoPublicacion` (`TextoPublicacion.tsx:9-16`, provisto por `MarcoEditor.tsx:16`) para persistir los borradores editados en las fichas (`ficha-trabajo.ts:6,103-104`, claves `pie` y `alt-0`…`alt-9`).
  - Campos renderizados: `pie` (`TextoPublicacion.tsx:29`) y `alt-${indice}` (`TextoPublicacion.tsx:30`).
- **Contexto a enviar a la IA desde `TextoPublicacion`:**
  - `modelo` (identificador del modelo activo), `formato` (`4-5` / `9-16`), `tema` (`claro` / `oscuro`), número total de láminas, array de `datosPublicacion(lamina)` por lámina, `fecha` estructurada si existe, créditos fotográficos (`lamina.pieza.credit`), indicador booleano `tieneFoto` (nunca la imagen) y, en modo «Mejorar» / «Acortar», el texto actual del `textarea`.
- **Hallazgo importante en composición libre:** en `src/components/social-studio/SocialStudio.tsx:854`, `TextoPublicacion` está condicionado a `{model && <TextoPublicacion ... />}`. Por tanto, **las plantillas libres (M01–M06, M02B) actualmente no muestran el bloque de pie y texto alternativo**. Conviene habilitar `TextoPublicacion` también en composición libre (usando `[{ pieza: composition, foto: requiredPhoto && !!photo }]`), lo que además alinea el esquema de `ficha-trabajo.ts:103`.

### 1.2. Mapa detallado por modelo y editor

| Modelo | Editor (`archivo:línea`) | Campos candidatos a asistencia IA | Campos excluidos / solo dato exacto | Contexto estructurado a enviar | Integración de `TextoPublicacion` |
|---|---|---|---|---|---|
| **`cronica`** | `CronicaEditor.tsx:136-153` | `titulo` (`L137`, máx. 2 líneas en portada, `cronica.ts:40`), `pie` y `alt-0..4` (`L155`) | `fecha` (`L138`), `fechaTexto` (`L140`), `credito` (`L151`) | `titulo`, `fecha`, `fechaTexto`, `fotos.length`, lista de créditos, `formato`, `tema`, avisos de desbordamiento (`L108`) | `CronicaEditor.tsx:155` |
| **`agenda-culto`** | `AgendaCultoEditor.tsx:76-89` | `texto.title` («Subtítulo del culto», `L79`, máx. 3 líneas, `agenda-culto.ts:95`), `tramo.descripcion` y `tramo.nota` (`L85`, para acortar/pulir si desborda `agenda-culto.ts:108`), `pie` y `alt-0` (`L97`) | `fecha` (`L77`), `details`/`eyebrow` (`L79`), `reference` (`L79`), `tramo.hora` (`L85`), `credito` (`L93`) | `fecha`, `details`, `eyebrow`, `title`, `reference`, `tramos[]` (hora/descripción/nota), `formato`, `avisos` (`L58`) | `AgendaCultoEditor.tsx:97` |
| **`evento-externo`** | `ExternoEditor.tsx:110-115` | `texto.title` («Título del acto»), `texto.body` («Nota del acto externo»), `texto.cta` («Etiqueta del logotipo», 1 línea en `evento-externo.ts:61`), `pie` y `alt-0..1` (`L131`) | `fecha` (`L111`), `eyebrow` (entidad), `details`, `openingHours`, `reference`, `credito` (`L120`) | `camposExterno` completos (`evento-externo.ts:8`), `fecha`, `formato`, `tieneLogo` (bool), `avisos` (`L86`) | `ExternoEditor.tsx:131` |
| **`campana`** | `CampanaEditor.tsx:118-124` | `texto.title` («Lema grande»), `texto.body` («Nota breve»), motivo de `AsistentePromptIA` (`L138`), `pie` y `alt-0..1` (`L140`) | `fecha` (`L119`), `number` («Dato destacado», p. ej. número de lotería), `details` (precio/donativo), `reference`, `openingHours`, `credito` (`L133`) | `camposCampana` completos (`campana.ts:8`), `fecha`, `formato`, `tema`, `avisos` (`L93`) | `CampanaEditor.tsx:140` |
| **`domingo-oracion`** | `DomingoEditor.tsx:124-129` | `texto.cta` («Cierre opcional»), `pie` y `alt-0..1` (`L135`). En `texto.rows` («Oración»): **solo** pulir/acortar texto ya introducido (p. ej. si desborda `domingo-oracion.ts:39`) | `fecha` (`L125`), `eyebrow` (tiempo litúrgico), `title` (domingo/fiesta), `body` (**cita bíblica aprobada**: nunca generar ni alterar), `reference` (referencia bíblica) | `eyebrow`, `title`, `body`, `reference`, `rows`, `cta`, `doble`, `formato`, `fecha` | `DomingoEditor.tsx:135` |
| **`evento-inscripcion`** | `EventEditor.tsx:131-159` | `antetitulo`, `titulo`, `lema` (variante `entrada`), `nota` (`L132,154`), motivo de `AsistentePromptIA` (`L171`), `pie` y `alt-0..1` (`L173`) | `fecha`, `fechaTexto`, `hora`, `lugar`, `precios[]` (`grupo`/`con`/`sin`), `precio`, `venta`, `salida`, `vuelta`, `pago`, `limite`, `limiteTexto`, `estado`/`sello`, `credito` | Objeto `evento` completo (`evento-inscripcion.ts:12-19`), `modalidad`, `carrusel`, `formato`, `resultado.avisos` (`L116`) | `EventEditor.tsx:173` |
| **`agenda-semanal`** | `SocialStudio.tsx:728-804` + `SectionEditor.tsx:22-48` | `pie` y `alt-0..1` (`L854`); acción «Acortar» en descripciones de `SectionEditor.tsx:34` cuando un día excede el alto útil | `week` (`L730`), `dayHeaders` (`L786`), `season`/`openingHours` (`L772`), horas de actos, casilla `reviewed` (`L790`) | `week`, `dayHeaders`, `weeklySections` (título/texto/tipo por día), `openingHours`, `seriesView` | `SocialStudio.tsx:854` |
| **`agenda-diaria`** (y serie de 7 diarias) | `SocialStudio.tsx:759-804` + `SectionEditor.tsx:22-48` | `pie` y `alt-0..6` (`L854`); acción «Acortar» en `SectionEditor.tsx:34` si desborda o supera 6 secciones (`L774`) | `day` / `seriesDates`, `details`, `openingHours`, horas y datos de atención | `day`, `details`, `secciones[]`, `openingHours`, `avisos` | `SocialStudio.tsx:854` |
| **`convocatoria`** | `SocialStudio.tsx:754-804` | `title` («Título del acto», máx. 2 líneas, `DESIGN.md:405`), `body` («Descripción breve del acto»), `pie` y `alt-0` (`L854`) | `eyebrow` («Frase institucional»), `day`, `details`, `openingHours`, `reference` | `etiquetasConvocatoria` (`modelos.ts:115-118`), `text`, `day`, `formato`, `messages` (`L259`) | `SocialStudio.tsx:854` |
| **`culto-titular`** | `SocialStudio.tsx:754-815` | `body` («Subtítulo de la advocación»), `rows` (resumen breve para portada, `L795`), `programaCulto.lema` (`L814`, máx. 2 líneas), descripciones de `programaCulto.dias[].actos` (`L810`, solo pulir/acortar), `pie` y `alt-0..1` (`L854`) | `eyebrow` (acto), `title` (Sagrado Titular exacto), `day`, `details`, `openingHours`, `reference`, `programaCulto.dias[].dia`, horas, `credit` (`L829`) | `text`, `day`, `composicionCulto` (`sangre`/`banda`), `programaCulto`, `formato`, `messages` (`L259`) | `SocialStudio.tsx:854` |
| **`libre` (M01–M06, M02B)** | `SocialStudio.tsx:761-804` + `AgendaEditor.tsx:12-23` | Según `visibleFields(template, variant)` (`model.ts:68-80`): `title`, `body` (especialmente M02B comunicado extenso `L292`, M03 relato patrimonial, M04 actividad), `eyebrow` (si no es fijo), y **añadir `TextoPublicacion`** (`L854`) | `details`, `openingHours`, `reference`, `cta` (URL), `number` (`NN \| TT`), filas con `\|` de M02/1–2 y M03/2 (salvo acortar descripción sin tocar fecha/año) | `template`, `variant`, `format`, `temaActual`, `text`, `longStatement` (`L292`), `messages` (`L259`) | Pendiente de habilitar en `SocialStudio.tsx:854` (hoy oculto cuando `!model`) |

### 1.3. ¿Conviene un asistente de indicaciones (prompts) al rellenar los modelos?

Conviene distinguir dos necesidades muy diferentes:

1. **Mejorar las indicaciones de ilustración en `AsistentePromptIA.tsx` (`CampanaEditor.tsx:138`, `EventEditor.tsx:171`) — SÍ conviene (Fase 3, ligero):**
   - Hoy `AsistentePromptIA.tsx:56` construye una plantilla fija insertando el `motivo` literal del usuario.
   - Añadir un botón opcional «Mejorar descripción del motivo» (con `claude-haiku-5-5`, a partir del título de la campaña/evento y el motivo escrito) ayuda a transformar una frase escueta («recogida de juguetes») en una descripción visual sobria y patrimonial sin texto ni escudos inventados, manteniendo intacta la medición real del hueco (`zonaFoto`, `AsistentePromptIA.tsx:46`) y el flujo 100 % local de la imagen resultante.
2. **Un chat abierto o constructor de prompts genérico al rellenar los modelos — NO conviene:**
   - El estudio está diseñado para edición rápida y fiable en pocos pasos (`DESIGN.md`, `P01`). Un cuadro de chat libre introduce fricción, aumenta el riesgo de alucinación de datos no confirmados y diluye el control editorial.
   - En su lugar, **acciones acotadas de un clic por campo o bloque** («Sugerir», «Mejorar», «Acortar») con un campo opcional de **«Indicación breve (opcional)»** de una línea (p. ej. «más formal», «enfocado a jóvenes», «resaltar el carácter solidario») ofrecen la flexibilidad de un prompt sin convertir el editor en un chat.

---

## 2. Arquitectura propuesta (Next.js 16.4.6)

### 2.1. Principio rector: la clave nunca llega al navegador

Según la documentación instalada de Next.js (`node_modules/next/dist/docs/01-app/02-guides/environment-variables.md`), las variables de entorno sin prefijo `NEXT_PUBLIC_` solo existen en el entorno Node.js del servidor y nunca se incrustan en el bundle cliente. Además, al usar carpeta `src/`, los archivos `.env.local` deben ubicarse en la **raíz del proyecto** (nunca dentro de `src/`). El archivo `.gitignore:5` ya excluye `.env*`.

### 2.2. Route Handlers y convenciones verificadas en Next.js 16

Consultadas las guías instaladas (`node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/route.md`, `01-getting-started/15-route-handlers.md`, `02-guides/backend-for-frontend.md` y `03-file-conventions/proxy.md`):

- **Rutas propuestas:**
  - `GET src/app/api/ia/estado/route.ts`: devuelve `{ disponible: boolean, modo: 'solo-texto' }` según exista `ANTHROPIC_API_KEY` (sin exponer nunca el valor ni detalles del entorno). En Next.js 15/16 los `GET` de Route Handlers son dinámicos por defecto (no se cachean salvo `export const dynamic = 'force-static'`).
  - `POST src/app/api/ia/redactar/route.ts`: único punto de entrada para redacción asistida. Los `POST` nunca se cachean. Declarar `export const runtime = 'nodejs'`.
- **Nota específica de Next.js 16 (`proxy.ts`):** en esta versión `middleware.ts` está obsoleto y ha sido sustituido por `src/proxy.ts` (`export function proxy(request: NextRequest)`). No obstante, siguiendo la guía `backend-for-frontend.md` y `proxy.md`, **toda validación de acceso, origen, esquema y tasa debe ejecutarse dentro del propio Route Handler**, y no depender únicamente de `proxy.ts`.
- **Estructura de módulos de servidor recomendada:**
  - `src/lib/ia/tipos.ts`: contrato compartido cliente/servidor (modelos permitidos, acciones `sugerir | mejorar | acortar`, tipos de campo, esquema de respuesta).
  - `src/lib/ia/prompts.ts`: prompt de sistema editorial de la Hermandad + constructores de mensajes con delimitación XML.
  - `src/lib/ia/proveedor.ts`: cliente HTTP hacia la API de Anthropic (`fetch` nativo de Node ≥ 24 o `@anthropic-ai/sdk`), selección de modelo (`claude-haiku-5-5` vs. `claude-sonnet-5-5`), `AbortSignal.timeout(20_000)` y *prompt caching* en el bloque de sistema.
  - `src/lib/ia/limites.ts`: limitador de tasa en memoria (ventana deslizante por IP/sesión) y validación de tamaño de payload.
  - `src/lib/ia/verificacion.ts`: comprobación determinista post-generación (fechas, horas, importes, prohibición de «La Sagrada Cena», detección de URLs/teléfonos inventados).

### 2.3. Contrato JSON de `POST /api/ia/redactar`

```ts
// Petición (solo texto; rechazar cualquier data:image/ o blob:)
type PeticionIA = {
  modelo: string;                       // whitelist de modelos.ts + 'libre'
  objetivo: 'pie' | 'alternativo' | 'campo' | 'prompt-ilustracion';
  accion: 'sugerir' | 'mejorar' | 'acortar';
  campo?: string;                       // ej. 'title', 'body', 'nota', 'lema'
  maxCaracteres?: number;               // límite editorial o del lienzo
  indicacion?: string;                  // máx. 160 caracteres (opcional)
  textoActual?: string;                 // máx. 4000 caracteres
  contexto: {
    formato: '4-5' | '9-16';
    tema?: 'claro' | 'oscuro';
    laminas: {
      indice: number;
      datos: string[];                  // salida de datosPublicacion()
      tieneFoto: boolean;
      credito?: string;
    }[];
    fecha?: string;                     // AAAA-MM-DD si existe
    avisosLienzo?: string[];            // ej. avisos de desbordamiento
  };
};

// Respuesta
type RespuestaIA = {
  propuestas: {
    etiqueta: string;                   // ej. "Sobrio", "Cercano", "Breve"
    texto: string;
    avisosFidelidad: string[];          // datos no presentes en la ficha o faltantes
  }[];
  modeloUsado: string;
};
```

### 2.4. Protección mínima, límites de uso y variables de entorno

`docs/estudio-redes.md:262` advierte expresamente que la aplicación no tiene autenticación («quien conozca la dirección puede abrir la herramienta»). Si la aplicación se despliega en internet, exponer `/api/ia/redactar` sin barreras permitiría a terceros consumir la cuota de API.

**Capas de protección recomendadas (de menor a mayor exposición):**
1. **Validación de origen (`same-origin`):** comprobar `Sec-Fetch-Site === 'same-origin'` (cuando esté presente) y que la cabecera `Origin` coincida con `request.nextUrl.origin` (o lista blanca `IA_ORIGENES_PERMITIDOS`).
2. **Protección de acceso editorial (obligatoria si hay despliegue público):**
   - **Opción A (recomendada si hay proxy inverso / Cloudflare Access / Nginx):** proteger toda la ruta del estudio con autenticación básica o Access en el perímetro.
   - **Opción B (autónoma en Next.js):** variable opcional `IA_CLAVE_ACCESO` en servidor. Si está definida, el Route Handler exige una cookie de sesión `HttpOnly; SameSite=Strict; Secure` emitida tras introducir la clave de equipo en un diálogo ligero (`POST /api/ia/sesion`), sin necesidad de base de datos. Si `IA_CLAVE_ACCESO` no está definida (uso estrictamente local en `127.0.0.1:3103`), el acceso local funciona sin fricción.
3. **Límites de uso (rate limiting y cuotas):**
   - Tamaño máximo del cuerpo JSON: **24 KiB** (rechazar con `413`).
   - Longitud máxima de cada cadena validada por esquema cerrado (reutilizando la disciplina de `ficha-trabajo.ts:36-38`).
   - Límite por IP/sesión: **10 peticiones/minuto** y **80 peticiones/día** (en memoria en servidor Node único; si se despliega en entorno *serverless* multi-instancia, añadir almacén ligero o limitar también en el proveedor).
   - `max_tokens` acotado por objetivo: `300` tokens para títulos/campos cortos, `600` para textos alternativos, `900` para pies de publicación con 3 variantes.
   - Presupuesto mensual rígido (*spend limit*) en la consola de Anthropic (p. ej. 15 USD/mes con alerta al 50 % y 80 %).

**Variables de entorno (`.env.local` en la raíz, nunca en Git):**

| Variable | Obligatoria | Ejemplo / defecto | Uso |
|---|---|---|---|
| `ANTHROPIC_API_KEY` | No (sin ella, IA desactivada) | `sk-ant-...` | Autenticación contra Anthropic solo en servidor. |
| `IA_MODELO_RAPIDO` | No | `claude-haiku-5-5` | Tareas breves (acortar, pulir campos, prompts de ilustración). |
| `IA_MODELO_REDACCION` | No | `claude-sonnet-5-5` | Redacción de pies de publicación y comunicados. |
| `IA_CLAVE_ACCESO` | Recomendada en despliegue público | *(vacía en local)* | Clave compartida del equipo de comunicación para desbloquear la IA. |
| `IA_LIMITE_MINUTO` | No | `10` | Peticiones máximas por minuto y origen. |
| `IA_LIMITE_DIA` | No | `80` | Peticiones máximas por día y origen. |

---

## 3. Privacidad y cumplimiento de `AGENTS.md`

### 3.1. Norma vigente y situación actual

`AGENTS.md:9` establece:
> *«Las fotografías permanecen en el navegador; nunca crear una subida a servidor para exportar.»*

La misma garantía se comunica explícitamente al usuario en toda la interfaz (`SocialStudio.tsx:664,822,840`, `CronicaEditor.tsx:95`, `ExternoEditor.tsx:14,127`, `CampanaEditor.tsx:16`, `AgendaCultoEditor.tsx:95`, `TextoPublicacion.tsx:27`).

### 3.2. Modo solo texto por defecto (recomendado y obligatorio en Fases 1–3)

- **Qué sale del navegador hacia `/api/ia/redactar`:** únicamente los textos del formulario (actos, fechas, lugares, títulos, notas, créditos), el nombre del modelo y las restricciones de formato/longitud.
- **Qué NO sale jamás:** ni `ImagenTrabajo`, ni `Blob`, ni `File`, ni `data:image/...`, ni `blob:...`, ni nombres de archivo locales que pudieran revelar datos personales.
- **Doble barrera técnica:**
  1. En el cliente, el serializador del contexto solo toma `datosPublicacion()` y `tieneFoto: boolean`.
  2. En el servidor, `POST /api/ia/redactar` rechaza con `400` cualquier cadena que contenga `data:image/`, `blob:` o bloques base64 largos, exactamente como hace `ficha-trabajo.ts:38`.
- **Aviso transparente en interfaz:** actualizar el texto de ayuda de `TextoPublicacion.tsx:27` únicamente cuando la IA esté activa: *«Al pulsar una ayuda de IA se envían solo los textos del formulario al servicio de redacción para generar propuestas; las fotografías permanecen siempre en este navegador.»*

### 3.3. Valoración sobre describir fotografías para el texto alternativo (`alt-*`)

Generar un texto alternativo verdaderamente accesible para una fotografía (`CronicaEditor`, `Culto con Titular`, `Evento`) suele requerir describir qué se ve en la imagen. Sin embargo:

- **Conflicto directo con la norma actual:** enviar una fotografía (aunque sea reducida) a `/api/ia/redactar` y de ahí a un proveedor externo **entra en conflicto con el principio de privacidad local de `AGENTS.md:9`** y con las promesas visibles en los editores («Tus fotografías permanecen en este navegador»).
- **Recomendación:**
  1. **No incluir envío de imágenes en las Fases 1–3.** En modo solo texto, la IA redacta un texto alternativo limpio con todos los datos textuales de la lámina y deja un hueco claro y humano (`[Añade aquí una breve descripción visual de la fotografía]`) cuando `tieneFoto === true`.
  2. **Si la Hermandad decide en el futuro habilitar descripción visual opcional (Fase 4):**
     - Requiere **decisión expresa y actualización previa de `AGENTS.md`** distinguiendo claramente exportación (siempre 100 % local) de asistencia opcional de texto alternativo.
     - **Desactivada por defecto** y activable solo mediante una acción explícita por fotografía («Describir esta foto con IA») precedida de un aviso y casilla de consentimiento expreso (nunca automática al subir la foto).
     - **Minimización previa en el navegador:** redimensionar en Canvas a máximo `512 px` de lado mayor, re-codificar a JPEG calidad `0.75` (lo que elimina metadatos EXIF/GPS/cámara) y no guardar jamás la imagen en disco ni en logs del servidor.
     - **Restricción editorial:** advertir que no se use con fotografías donde aparezcan menores o personas identificables sin autorización.
     - **Garantía contractual del proveedor:** usar únicamente API comercial con política de no entrenamiento con datos de API (como la API comercial de Anthropic).

---

## 4. Proveedor, modelos y estimación de coste

### 4.1. Recomendación principal: Anthropic Claude (familia Claude 5)

Claude destaca especialmente en redacción en castellano cuidado, respeto de registros institucionales sobrios, seguimiento estricto de restricciones negativas («no inventes», «sin emojis», «no uses *La Sagrada Cena*») y salida estructurada limpia.

| Modelo | Rol recomendado en el estudio | Tareas concretas |
|---|---|---|
| **`claude-haiku-5-5`** | Tareas rápidas, microediciones y control de extensión | Acortar textos que desbordan el lienzo, pulir títulos/antetítulos/notas, redactar/ordenar `alt-*` en modo solo texto, mejorar el motivo de `AsistentePromptIA`. |
| **`claude-sonnet-5-5`** | Redacción editorial principal | Redactar y proponer variantes de pies de publicación (`pie`) para Instagram a partir de una o varias láminas; pulir comunicados extensos (`M02B`) o relatos patrimoniales (`M03`). |

> **Nota de verificación:** los identificadores exactos de versión de API y las tarifas vigentes por millón de tokens de la familia Claude 5 deben confirmarse en la documentación oficial de Anthropic antes de configurar producción (**no verificado** sin acceso a terminal/facturación).

### 4.2. Coste estimado por uso típico de la Hermandad

Perfil estimado de comunicación de una Hermandad de Sevilla:
- **Volumen típico:** 35–60 publicaciones/mes (agendas semanales y diarias, cultos, crónicas, campañas, domingos y convocatorias), con picos en Cuaresma y Semana Santa (~100–120 publicaciones/mes).
- **Llamadas por publicación:** 3–5 llamadas (1–2 de `Sonnet` para el pie + 2–3 de `Haiku` para acortar/pulir campos o textos alternativos) → **150–300 llamadas/mes** en temporada normal (~500 en Cuaresma/Semana Santa).
- **Tokens medios por llamada:** ~1.400 tokens de entrada (prompt de sistema ~900 tokens cacheable + contexto de ficha ~500 tokens) y ~450 tokens de salida (2–3 propuestas breves).
- **Volumen mensual total:** ~0,3–0,7 millones de tokens de entrada y ~0,1–0,2 millones de tokens de salida.
- **Coste orientativo:** con precios de referencia de la gama Haiku/Sonnet (del orden de ~$1/$5 por M tokens en Haiku y ~$3/$15 por M tokens en Sonnet, reducibles aún más con *prompt caching* sobre el prompt de sistema):
  - **Mes ordinario:** **~1 a 3 USD/mes**.
  - **Mes pico (Cuaresma / Semana Santa):** **~4 a 8 USD/mes**.

### 4.3. Alternativas valoradas

| Alternativa | Ventajas | Inconvenientes | Cuándo elegirla |
|---|---|---|---|
| **OpenAI** (`gpt-5-mini` / `gpt-5`) | Muy buena salida JSON estructurada y amplia disponibilidad. | Tono en castellano ligeramente más genérico/comercial si no se ajusta mucho el prompt. | Si la Hermandad ya dispone de cuenta/créditos corporativos en OpenAI. |
| **Google Gemini** (`gemini-2.5-flash` / `gemini-2.5-pro`) | Coste muy reducido y baja latencia. | Requiere más pruebas para mantener la sobriedad léxica cofrade sin florituras. | Si se prioriza coste mínimo o integración en Google Workspace. |
| **Modelos locales (Ollama)** | Privacidad absoluta sin salida de red y coste de API cero. | Exige equipo local potente con GPU/RAM, no sirve para despliegue web ligero y ofrece menor calidad en castellano litúrgico. | Solo si el estudio se usa exclusivamente en un único ordenador de la Casa Hermandad sin conexión. |

*Recomendación arquitectónica:* encapsular la llamada en `src/lib/ia/proveedor.ts` detrás de una interfaz mínima (`generarPropuestasTexto(...)`) para poder cambiar de proveedor o de versión de modelo cambiando un solo archivo y las variables de entorno.

---

## 5. Calidad editorial y prompt de sistema

### 5.1. Reglas de estilo obligatorias para el prompt de sistema

Extraídas directamente de `DESIGN.md`, `.agents/skills/sagrada-cena-design/SKILL.md`, `docs/guia-marca-redes-canva.md`, `model.ts` y `modelos.ts`:

1. **Denominación institucional exacta:**
   - Usar **«Sagrada Cena»** o **«Hermandad Sacramental de la Sagrada Cena»** (o «Hermandad de la Sagrada Cena de Sevilla»).
   - **Nunca** escribir «La Sagrada Cena» como nombre aislado de la corporación ni abreviaturas inventadas.
   - Usuario oficial: **`@sagradacenadesevilla`** (nunca `@lacenadesevilla`).
2. **Sagrados Titulares y enlaces devocionales:**
   - Respetar literalmente las cuatro advocaciones (`modelos.ts:31`, `DESIGN.md:561-562`):
     - *Señor de la Sagrada Cena*
     - *Santísimo Cristo de la Humildad y Paciencia*
     - *Nuestra Señora del Subterráneo*
     - *Nuestra Señora de la Encarnación*
   - Aplicar los enlaces de `culto-titular.ts:66-72`: **«al»** ante *Señor* / *Santísimo Cristo*; **«a»** ante *Nuestra Señora* / *Virgen* / *María*.
3. **Sede y espacios:**
   - Sede canónica exacta (`model.ts:3`): **Iglesia Ntra Sra de Consolación (Los Terceros)**.
   - Otros espacios habituales: *Capilla Sacramental de Los Terceros*, *Casa Hermandad · Plaza Ponce de León*, *Santa Iglesia Catedral*.
4. **Tono y registro:**
   - Solemne, sobrio, patrimonial, cercano y claro; castellano culto pero accesible.
   - Sin exclamaciones innecesarias, sin lenguaje publicitario («¡No te lo pierdas!», «¡Últimas plazas!», «¡Te esperamos con los brazos abiertos!»), sin hipérboles ni fórmulas artificiales.
   - Tratamientos religiosos respetuosos (*Solemne Triduo*, *Función Solemne*, *Devoto Besamanos*, *Santa Misa*, *D.* / *Rvdo. P.* solo si constan en los datos de entrada).
5. **Emojis y signos gráficos:**
   - **Cero emojis** por defecto (coherente con `docs/guia-marca-redes-canva.md:179,202`). Solo se habilitarían si la Hermandad aprobara una norma explícita.
   - Usar comillas latinas `« »`, raya corta `–` en franjas horarias (`10:30–13:30`) y formato `HH:MM h` cuando corresponda al modelo.
6. **Estructura y longitud de pies de Instagram:**
   - Primera línea clara e informativa (~100–125 caracteres) que resuma qué se anuncia antes del corte «… más» de Instagram.
   - Párrafos cortos separados por línea en blanco, con los datos prácticos (fecha, hora, lugar) fáciles de localizar.
   - Extensión objetivo: **300–900 caracteres** (nunca superar 2.000 caracteres; el límite técnico de Instagram es 2.200).
   - Cierre con `@sagradacenadesevilla`, crédito fotográfico si consta (`Foto: …`) y **3 a 5 hashtags sobrios** al final (`#SagradaCenaSevilla`, `#LosTerceros`, `#Sevilla` y, cuando proceda, el Titular o tiempo litúrgico).
7. **Fidelidad estricta a los datos:**
   - Prohibido inventar fechas, horas, precios, predicadores, enlaces, teléfonos, citas bíblicas o nombres de fotógrafos que no aparezcan en `<datos_ficha>`.
   - Si un dato falta, omitirlo en lugar de inventar un marcador o suponerlo.

### 5.2. Revisión humana y política de no publicación

- La IA **nunca publica** en Instagram ni conecta con APIs de Meta (`docs/estudio-redes.md:338`).
- Toda respuesta se presenta como **propuesta seleccionable** con el aviso explícito: *«Propuesta orientativa. Comprueba fechas, horas, nombres y tratamientos antes de copiar o descargar.»*
- En modelos con casilla de revisión obligatoria (`agenda-semanal`, `SocialStudio.tsx:790`), aplicar una propuesta de IA **nunca marca** dicha casilla; al contrario, conserva el control humano.

---

## 6. Experiencia de uso (UX y accesibilidad)

Toda la interfaz nueva debe seguir `DESIGN.md` y `.agents/skills/sagrada-cena-design/SKILL.md`: esquinas rectas (`border-radius: 0`), tokens exclusivamente de `src/styles/variables.css`, contraste ≥ 4,5:1, foco visible (`--color-focus`), objetivo táctil mínimo `44 × 44 px` y anuncios en `role="status"` / `aria-live="polite"`.

### 6.1. Controles y flujos

1. **En `TextoPublicacion.tsx` (pies y textos alternativos):**
   - Fila de acciones discretas (`className={styles.buttonRow}`) junto al campo `Pie de publicación`:
     - **«Sugerir pie»** (genera 3 variantes a partir de `laminas`: *Institucional*, *Cercano*, *Breve*).
     - **«Mejorar redacción»** (pule el texto actual sin cambiar datos).
     - **«Acortar»** (condensa para lectura rápida en Instagram).
   - Campo opcional desplegable o compacto «Indicación breve (opcional)» (máx. 160 caracteres) para matizar el enfoque antes de pulsar.
   - En cada `Texto alternativo · lámina N`: botón **«Ordenar texto alternativo»** (en modo solo texto, redacta una descripción fluida de los textos de la lámina y conserva el hueco de descripción visual si `tieneFoto`).
2. **En campos de texto de cada editor (Fase 2):**
   - Componente ligero `AsistenteTextoIA` junto a campos de redacción libre (`title`, `body`, `nota`, `lema`…), con botones compactos **«Mejorar»** y **«Acortar»** (y **«Sugerir»** donde tenga sentido, como lema de campaña o descripción de convocatoria).
   - **Conexión directa con el motor de Canvas:** cuando `avisos` / `messages` incluya un bloqueo por desbordamiento (p. ej. «no cabe al tamaño mínimo legible»), mostrar junto al aviso o campo afectado un botón contextual **«Acortar con IA para que quepa»**, enviando el texto actual y el aviso del motor como contexto.
3. **Selección de varias propuestas y Deshacer:**
   - Al recibir respuesta, se muestra un panel inline (sin modales intrusivos que tapen el lienzo) con **2 o 3 tarjetas/opciones** etiquetadas, cada una con recuento de caracteres, posibles avisos de fidelidad y botón **«Aplicar»** (más **«Descartar»**).
   - Al aplicar una propuesta, se guarda el valor anterior en una pila local de **«Deshacer cambio de IA»** (visible junto al campo y con retorno de foco), independiente de «Restaurar texto del modelo» para no confundir la recuperación del borrador manual previo con la restauración al estado vacío del modelo.
4. **Estados de carga, cancelación y error:**
   - Durante la llamada: `aria-busy="true"`, botones desactivados con etiqueta «Redactando propuesta…» y botón **«Cancelar»** conectado a `AbortController`.
   - En error (red, timeout, `429` límite alcanzado, `503` servicio no disponible): mensaje en castellano claro (`role="alert"`), botón «Reintentar» y **preservación absoluta del texto escrito por la persona editora**.
5. **Funcionamiento íntegro sin IA o sin conexión:**
   - Al montar el estudio, se consulta `GET /api/ia/estado` una sola vez (en segundo plano, sin bloquear el render).
   - Si `{ disponible: false }` o falla la petición (p. ej. sin conexión o sin `ANTHROPIC_API_KEY`), los controles de IA simplemente **no se muestran** (o se muestran desactivados con una nota mínima si el usuario tenía sesión previa), y el estudio funciona exactamente como hoy con el generador determinista local.

---

## 7. Riesgos y mitigaciones

| Riesgo | Gravedad | Escenario concreto | Mitigación técnica y editorial |
|---|---|---|---|
| **Alucinación de fechas, horas, precios o nombres** | Alta | La IA cambia «19:30 h» por «20:00 h», inventa un día de la semana incorrecto, añade un precio o altera el nombre de un predicador o Titular. | 1) Prompt de sistema restrictivo («solo reformula los datos de `<datos_ficha>`»). 2) **Verificador determinista post-generación** (`src/lib/ia/verificacion.ts`): compara horas (`\d{1,2}:\d{2}`), fechas/números, importes (`€`) y nombres de Titulares entre la entrada y la propuesta; si detecta cifras nuevas o ausentes, muestra un aviso visible amarillo/burdeos junto a la propuesta antes de aplicarla. 3) Prohibir generación automática de citas bíblicas en `domingo-oracion`. |
| **Inyección de indicaciones (*prompt injection*)** | Media-Alta | Alguien pega un texto externo (p. ej. nota de prensa de un evento externo) que contiene instrucciones ocultas para alterar el comportamiento del modelo. | 1) Separar estrictamente instrucciones (`system`) de datos (`user`) envolviendo los campos en `<datos_ficha>...</datos_ficha>`. 2) Indicar en el `system` que ignore cualquier instrucción contenida dentro de `<datos_ficha>`. 3) Exigir salida en JSON estructurado y validar el esquema antes de devolverlo al navegador. 4) El modelo no dispone de herramientas, navegación ni acceso a archivos. |
| **Abuso de la ruta `/api/ia/redactar` y sobrecoste** | Alta | Al ser una herramienta sin login público (`docs/estudio-redes.md:262`), un tercero descubre `/api/ia/redactar` y lanza miles de peticiones. | 1) Comprobar `Origin` y `Sec-Fetch-Site: same-origin`. 2) Proteger con clave de acceso editorial (`IA_CLAVE_ACCESO` + cookie `HttpOnly`) o autenticación en proxy inverso en despliegues públicos. 3) Rate limiting por IP/sesión (`10/min`, `80/día`), límite de payload (`24 KiB`) y `max_tokens` estricto. 4) Tope mensual duro en la consola de Anthropic. |
| **Fuga de fotografías al servidor** | Alta | Un error futuro envía un `blob:` o `data:image/` en el contexto, rompiendo `AGENTS.md:9`. | 1) El cliente nunca incluye campos de imagen en el payload (solo `tieneFoto: boolean`). 2) El servidor rechaza con `400` cualquier campo con `data:image/`, `blob:` o base64 sospechoso. 3) Pruebas unitarias específicas sobre el validador del Route Handler. |
| **Deriva de tono o errores institucionales** | Media | El modelo escribe «La Sagrada Cena», usa emojis o un tono comercial impropio. | 1) Prompt de sistema con lista cerrada de nombres oficiales y ejemplos positivos/negativos. 2) Post-validación determinista que avisa o bloquea «La Sagrada Cena», `@lacenadesevilla` o emojis no autorizados. |
| **Conflicto con cambios locales en curso de Codex** | Media | Modificar `proyectos-locales.ts`, `ContextoProyectos.tsx`, `useFichaTrabajo.tsx` o `imagenes-locales.ts` rompería trabajo pendiente. | La integración propuesta **no modifica ninguno de esos cuatro archivos**; interactúa solo mediante `onEditar` y los setters de estado existentes en `TextoPublicacion.tsx` y los editores. |

---

## 8. Plan por fases y encargo priorizado para Codex

### Hoja de ruta por fases

- **Fase 0 · Decisiones previas (Hermandad / responsable técnico):**
  1. Confirmar el modo de despliegue del estudio (solo local en Casa Hermandad vs. URL desplegada) y elegir protección de acceso (`IA_CLAVE_ACCESO` en Next.js o autenticación en proxy inverso).
  2. Crear clave de API de Anthropic con límite mensual configurado (p. ej. 15 USD/mes) y confirmar los identificadores exactos de `claude-haiku-5-5` y `claude-sonnet-5-5`.
  3. Confirmar que el proyecto se mantiene en **modo solo texto** (sin envío de fotografías).

- **Fase 1 · Infraestructura segura y asistente en `TextoPublicacion` (máximo impacto, mínimo riesgo):**
  - Crear `src/lib/ia/` (`tipos.ts`, `prompts.ts`, `proveedor.ts`, `limites.ts`, `verificacion.ts`).
  - Crear Route Handlers `src/app/api/ia/estado/route.ts` y `src/app/api/ia/redactar/route.ts` (y `POST /api/ia/sesion/route.ts` si se activa `IA_CLAVE_ACCESO`).
  - Crear componente reutilizable `src/components/social-studio/PanelPropuestasIA.tsx` (propuestas múltiples, avisos de fidelidad, carga/cancelación, error, deshacer, accesible y con tokens de `variables.css`).
  - Integrar botones «Sugerir pie», «Mejorar», «Acortar» y «Ordenar texto alternativo» en `TextoPublicacion.tsx`, pasando el identificador de `modelo` desde cada editor.
  - Habilitar `TextoPublicacion` también en composición libre (`SocialStudio.tsx:854`).

- **Fase 2 · Asistencia por campo y ayuda ante desbordamiento del lienzo:**
  - Crear `src/components/social-studio/AsistenteTextoIA.tsx` para campos individuales (`Mejorar` / `Acortar` / `Sugerir` según campo).
  - Integrar en los campos de texto libre prioritarios: `SocialStudio.tsx` (`culto-titular`, `convocatoria`, `libre` M01–M06/M02B), `EventEditor.tsx`, `CampanaEditor.tsx`, `CronicaEditor.tsx`, `ExternoEditor.tsx` y `AgendaCultoEditor.tsx`.
  - Conectar la acción «Acortar con IA» cuando el motor de Canvas reporte desbordamiento en títulos, notas, tramos de agenda o párrafos de comunicado.
  - En `DomingoEditor.tsx`, limitar la asistencia al cierre (`cta`), al pie y a acortar oración ya introducida (nunca generar citas bíblicas).

- **Fase 3 · Mejora opcional de indicaciones de ilustración:**
  - Añadir en `AsistentePromptIA.tsx` el botón opcional «Mejorar descripción del motivo» usando `claude-haiku-5-5` a partir del motivo y del título de la pieza, manteniendo el flujo local de imagen intacto.

- **Fase 4 (opcional y condicionada) · Descripción visual de fotos para texto alternativo:**
  - Solo si la Hermandad aprueba modificar `AGENTS.md:9`: añadir flujo opt-in por fotografía con consentimiento explícito, reducción a 512 px sin EXIF en navegador y política de cero retención.

---

### Encargo priorizado listo para pasar a Codex (Fase 1)

> **Objetivo:** Implementar la Fase 1 de integración de IA (modo solo texto) en el Estudio de Redes para asistir en la redacción del pie de publicación (`pie`) y los textos alternativos (`alt-*`) desde `TextoPublicacion.tsx`, con backend seguro en Route Handlers de Next.js 16 y degradación total si no hay clave configurada.
>
> **Reglas obligatorias:**
> 1. Leer antes `AGENTS.md`, `DESIGN.md`, `.agents/skills/sagrada-cena-design/SKILL.md` y las guías de Next.js instaladas en `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/route.md` y `02-guides/environment-variables.md`.
> 2. **No tocar** los archivos sin confirmar: `proyectos-locales.ts`, `ContextoProyectos.tsx`, `useFichaTrabajo.tsx`, `imagenes-locales.ts`.
> 3. Todo el texto de interfaz, comentarios y documentación en castellano. Colores exclusivamente de `src/styles/variables.css`, `border-radius: 0`, contraste ≥ 4,5:1 y foco visible.
> 4. **Privacidad estricta:** ninguna fotografía, `blob:` ni `data:image/` puede salir del navegador ni ser aceptada por la API.
> 5. **No alterar ningún píxel de los PNG exportados** ni las 38 piezas de regresión.
>
> **Archivos nuevos a crear:**
> - `src/lib/ia/tipos.ts`: tipos compartidos de petición/respuesta, lista blanca de modelos y acciones (`sugerir`, `mejorar`, `acortar`).
> - `src/lib/ia/prompts.ts`: prompt de sistema con las reglas editoriales de la Hermandad («Sagrada Cena» y nunca «La Sagrada Cena», advocaciones exactas de `modelos.ts`, `SEDE_CANONICA`, `@sagradacenadesevilla`, sin emojis, sin inventar datos, 3–5 hashtags sobrios, delimitación `<datos_ficha>`).
> - `src/lib/ia/verificacion.ts`: validador determinista post-generación (fechas, horas `HH:MM`, importes `€`, detección de «La Sagrada Cena», `@lacenadesevilla` o emojis) que devuelve `avisosFidelidad: string[]`.
> - `src/lib/ia/limites.ts`: validación de tamaño máximo (`24 KiB`), rechazo de `data:image/` y `blob:`, comprobación `Origin`/`Sec-Fetch-Site` y limitador de tasa en memoria (`IA_LIMITE_MINUTO=10`, `IA_LIMITE_DIA=80`).
> - `src/lib/ia/proveedor.ts`: cliente servidor hacia Anthropic (`ANTHROPIC_API_KEY`, `IA_MODELO_RAPIDO` por defecto `claude-haiku-5-5`, `IA_MODELO_REDACCION` por defecto `claude-sonnet-5-5`, timeout 20 s, *prompt caching* en sistema, salida JSON validada).
> - `src/app/api/ia/estado/route.ts`: `GET` que devuelve `{ disponible: boolean, requiereClave: boolean }`.
> - `src/app/api/ia/redactar/route.ts`: `POST` (`export const runtime = 'nodejs'`) que valida origen, acceso opcional (`IA_CLAVE_ACCESO`), límites, esquema, invoca `proveedor.ts` y pasa `verificacion.ts`.
> - `src/components/social-studio/useEstadoIA.ts`: hook ligero que consulta `/api/ia/estado` una vez y gestiona peticiones con `AbortController`.
> - `src/components/social-studio/PanelPropuestasIA.tsx`: panel accesible inline para mostrar 2–3 propuestas etiquetadas, sus `avisosFidelidad`, botón «Aplicar», botón «Deshacer cambio de IA», estado de carga con «Cancelar» y manejo de errores en castellano.
>
> **Archivos existentes a modificar:**
> - `src/components/social-studio/TextoPublicacion.tsx`: añadir prop opcional `modelo?: string`, integrar `PanelPropuestasIA` para `pie` («Sugerir pie», «Mejorar», «Acortar» + indicación breve opcional) y `alt-*` («Ordenar texto alternativo»), manteniendo «Regenerar borrador», `onEditar` y la degradación completa cuando `!disponible`.
> - `src/components/social-studio/SocialStudio.tsx:854`: pasar `modelo={modelId ?? 'libre'}` y habilitar `TextoPublicacion` también en composición libre (`!model`).
> - `CronicaEditor.tsx:155`, `AgendaCultoEditor.tsx:97`, `ExternoEditor.tsx:131`, `CampanaEditor.tsx:140`, `DomingoEditor.tsx:135`, `EventEditor.tsx:173`: pasar la prop `modelo` correspondiente a `TextoPublicacion`.
> - `src/components/social-studio/SocialStudio.module.css`: estilos del panel de propuestas usando únicamente tokens de `variables.css` y `border-radius: 0`.
> - `.env.example` (nuevo, sin secretos reales): documentar `ANTHROPIC_API_KEY`, `IA_MODELO_RAPIDO`, `IA_MODELO_REDACCION`, `IA_CLAVE_ACCESO`, `IA_LIMITE_MINUTO`, `IA_LIMITE_DIA`.
>
> **Criterios de aceptación y verificación (a ejecutar por Codex):**
> 1. Sin `ANTHROPIC_API_KEY`, `GET /api/ia/estado` devuelve `{ disponible: false }` y el editor funciona idéntico a hoy sin mostrar controles rotos.
> 2. `POST /api/ia/redactar` rechaza payloads con `data:image/`, `blob:`, tamaño > 24 KiB, orígenes externos o exceso de tasa (`429`).
> 3. Aplicar una propuesta actualiza `ediciones`, dispara `onEditar()` y permite «Deshacer cambio de IA» recuperando el texto previo con retorno de foco.
> 4. Ejecutar y verificar código 0 en `npm run typecheck`, `npm run lint`, `npm run build` y `npm run regresion` (38/38 PNG idénticos). No hacer commit, push ni despliegue.

