---
name: sagrada-cena-estudio-redes
description: >-
  Guía completa para usar, operar y mantener el proyecto Estudio de Redes de la Hermandad de
  la Sagrada Cena de Sevilla (arranque en local, elección entre los 16 modelos guiados y
  plantillas libres M01–M16, creación de fichas JSON portátiles, gestión de proyectos locales,
  fondos patrimoniales, IA opcional, exportación PNG y verificación con regresión visual).
  Úsala siempre que el usuario pida usar el Estudio de Redes, elegir o configurar una pieza
  para redes sociales/YouTube en este proyecto, preparar una ficha .json para cualquier modelo
  o modificar y verificar el código del estudio.
---

# Estudio de Redes · Hermandad de la Sagrada Cena

Aplicación independiente (Next.js, cliente puro para el lienzo) que genera piezas PNG listas
para publicar en `@sagradacenadesevilla` y YouTube sin subir fotografías a ningún servidor ni
depender de Payload, Postgres ni la web principal.

> Para generar específicamente un `ficha.json` del modelo `carrusel-editorial` a partir de una
> crónica, nota o documento, usa también la skill `sagrada-cena-cronicas`. Para cambios de diseño
> o tokens visuales, consulta `DESIGN.md` y la skill `sagrada-cena-design`.

## 1. Arranque, rutas y entorno

Requiere **Node.js ≥ 24**.

```powershell
npm ci
npm run dev
```

- **Editor:** `http://127.0.0.1:3103` (alias: `/estudio-redes`).
- **Catálogos del sistema visual:** `/design-system/preview.html` y `/design-system/preview-dark.html` (se sincronizan automáticamente en `predev` y `prebuild` mediante `scripts/sync-catalogues.mjs`).
- **Guía rápida para Comunicación:** accesible desde el propio editor y en `docs/guia-comunicacion.md` (guía extendida en `docs/guia-de-uso.md`).
- **Variables opcionales (`.env.local`):** no son necesarias para el editor ni para exportar PNG.
  - `GEMINI_API_KEY`, `GEMINI_IMAGE_MODEL`, `GEMINI_TEXT_MODEL`: habilitan los asistentes opcionales `/api/ia/detalle` (detalles ilustrados) y `/api/ia/texto` (mejorar o acortar pies de publicación).
  - `ESTUDIO_PASSWORD`: protege el acceso mediante `/acceso` en producción; si está vacía, acceso directo.
  - `IA_DETALLE_MAX_POR_HORA` (def. 20) e `IA_TEXTO_MAX_POR_HORA` (def. 60): límites por IP.

## 2. Árbol de decisión: modelos guiados y composición libre

La galería ofrece **16 modelos guiados** (`src/components/social-studio/modelos.ts`). Todos
empiezan sin datos editoriales de muestra; completa únicamente datos confirmados.

| Si necesitas… | Modelo (`id`) | Formatos | Notas clave |
|---|---|---|---|
| Convocar un culto con retrato del Titular | **Culto con Titular** (`culto-titular`) | 4:5 · 9:16 | Portada a sangre con velo o foto limpia arriba + banda; lámina 2 opcional de programa. |
| Horario detallado de una jornada solemne con retrato | **Agenda especial de culto** (`agenda-culto`) | 4:5 · 9:16 | Tramos horarios (`hora`, `descripcion`, `nota`) junto al retrato del Titular. |
| Programa semanal de la Hermandad | **Agenda semanal** (`agenda-semanal`) | 4:5 | 2 láminas (`01-portada` y `02-semana`), carga voluntaria de semana habitual y botón **Sacar agendas diarias** (7 historias). |
| Actos y horarios de un solo día | **Agenda diaria** (`agenda-diaria`) | 9:16 | Secciones ordenables por tipo; reaprovecha la semanal de la sesión si coincide la semana. |
| Convocar un acto sin fotografía | **Convocatoria** (`convocatoria`) | 4:5 · 9:16 | Tipográfica (M08) con fecha, hora, lugar y descripción breve. |
| Precios por grupo, entradas o inscripciones | **Evento con inscripción** (`evento-inscripcion`) | 4:5 · 9:16 | Modalidades *Inscripción por grupos* o *Concierto / entrada*; 1 o 2 láminas, sello opcional y modo *Sin recortar*. |
| Lotería, donativos o recogidas | **Campaña** (`campana`) | 4:5 · 9:16 | Hasta 3 imágenes apiladas en modo *Sin recortar*, tamaño estándar/protagonista, escudo superior opcional. |
| Difundir un acto de otra entidad | **Evento externo** (`evento-externo`) | 4:5 · 9:16 | Fotografía y logotipo colaborador locales (verificar permiso del logo). |
| Narrar un acto celebrado con varias láminas temáticas | **Carrusel editorial** (`carrusel-editorial`) | 4:5 · 9:16 | De 2 a 8 láminas (`portada`, `cronologia`, `foto-relato`, `cierre`), tema propio por lámina. Ver skill `sagrada-cena-cronicas`. |
| Resumen fotográfico rápido de un acto celebrado | **Crónica** (`cronica`) | 4:5 · 9:16 | Portada con título/fecha + hasta 4 fotos adicionales (máx. 5 fotos) con paginación y crédito. |
| Cita dominical y oración | **Domingo y oración** (`domingo-oracion`) | 4:5 · 9:16 | 1 lámina o 2 consecutivas (cita + oración); admite fondos patrimoniales o locales. |
| Comunicado institucional largo | **Comunicado oficial** (`comunicado`) | 4:5 · 9:16 | 1 o 2 láminas crema editorial con paginación automática `01 \| 02` y cierre. |
| Puntos de paso y horas de procesión o traslado | **Itinerario y horarios** (`itinerario`) | 4:5 · 9:16 | Tabla limpia de hasta 16 puntos de paso (`hora`, `lugar`). |
| Fallecimiento y misa funeral | **Necrológica sobria** (`necrologica`) | 4:5 · 9:16 | Sin fotografía, cruz lineal oro, oración breve y datos opcionales de misa funeral. |
| Portada vertical para un Reel o vídeo | **Portada de Reel** (`portada-reel`) | 9:16 | Acceso directo a `M06`; respetar el recorte central `1080 × 1440` (`y=240–1680`). |
| Portada horizontal para YouTube | **Miniatura de YouTube** (`miniatura-youtube`) | 16:9 (`1280 × 720`) | 3 composiciones (`sangre`, `banda`, `heraldica`) y distintivo opcional (`4K`, `Estreno`, `Resumen`). |

### Composición libre (`libre`)
Permite crear series de **1 a 10 láminas** mezclando plantillas (`src/components/social-studio/model.ts`):
- **Oficiales:** `M01` (Cultos: sangre / hornacina solo Titulares), `M02` (Portada / horario / semanal solo 4:5), `M02B` (Comunicado), `M03` (Carrusel patrimonial), `M04` (Juventud y Caridad), `M05` (Efeméride / frase), `M06` (Portada Reel solo 9:16).
- **Foto protagonista:** `M09` (Portada a sangre), `M10` (Foto enmarcada), `M11` (Foto y bloque de color), `M12` (Ventana vertical).
- **Tipográficas:** `M13` (Titular que cruza), `M14` (Tipográfica sin foto).
- **Varias fotos por lámina:** `M15` (Díptico, 2 fotos), `M16` (Mosaico, 3 fotos).

## 3. Flujo de trabajo para crear y exportar una pieza

1. **Elegir modelo y formato:** Publicación (`4-5`, `1080 × 1350`), Historia (`9-16`, `1080 × 1920`) o YouTube (`1280 × 720`). Si se necesitan publicación e historia, revisar el encuadre de cada formato por separado.
2. **Completar datos confirmados:**
   - En *Culto con Titular* y *Evento con inscripción* puede usarse **Plantilla de acto frecuente** (Triduo, Quinario, Besamanos, Función principal, Misa de Hermandad, Cabildo General) para crear la estructura vacía.
   - En *Agenda semanal*, marcar **He revisado los actos de esta semana** antes de exportar la lámina 2; las temporadas oficiales son solo `Invierno` y `Verano` (aplicación manual, nunca automática).
3. **Imágenes, fondos y velos:**
   - Formatos admitidos: **JPG, PNG o WebP** hasta **20 MiB** y **48 megapíxeles** (se rechazan SVG y HEIC). Todo se procesa en memoria local en el navegador.
   - Reservar la **hornacina de M01** exclusivamente a retratos de los Sagrados Titulares.
   - **8 fondos patrimoniales** (`src/components/social-studio/fondos.ts`): `capilla-sacramental` (predeterminado), `subterraneo-luto`, `cristo-humildad-paciencia-espalda`, `paso-sagrada-cena-nazarenos`, `senor-sagrada-cena-contraluz`, `yeserias-los-terceros`, `monograma-mariano-los-terceros` y `damasco-burdeos`.
   - **Velos:** `sutil`, `medio` (predeterminado) y `marcado`. La filigrana (escudo o símbolo propio) se muestra sobre fondo liso y se oculta automáticamente sobre fondo patrimonial.
4. **Ilustraciones e IA opcional:**
   - **Sí usar IA para:** grabados a plumilla de arquitectura/templos, acuarelas editoriales sobrias y ornamentos decorativos (integración sobre papel disponible en tema claro).
   - **Nunca usar IA para:** sustituir fotos reales de los Sagrados Titulares, recrear personas reales de la Hermandad ni generar escudos inventados.
5. **Conservar el trabajo:**
   - **Guardar proyecto** (IndexedDB `sagrada-cena-proyectos` v2): guarda ficha completa + fotos/recursos locales en el navegador y activa autoguardado tras 1,5 s. En trabajos nuevos se guarda un borrador ligero sin fotos tras 2,5 s.
   - **Guardar ficha / Abrir ficha (`.json`):** archivo portátil versión 1 (máx. 512 KiB) validado por `src/components/social-studio/ficha-trabajo.ts`. **No incluye fotografías** (enumera en `recargar` las imágenes a volver a cargar; la primera recarga conserva los encuadres).
   - **Ejemplos listos para abrir o tomar como molde:** carpetas en `public/proyectos-iniciales/` (`bienvenida-contacto`, `cronica-besamanos-subterraneo`, `cronica-humildad`, `formacion-rosario`, `retiro-adviento`).
6. **Revisar y exportar PNG:**
   - Resolver todos los avisos de contenido y desbordamiento (el motor bloquea la descarga si un texto no cabe al tamaño mínimo para proteger la firma).
   - Las guías de zona segura son HTML superpuesto y **nunca se exportan** al PNG.
   - Convenio único de nombre: `modelo-destino-fecha-lamina-formato.png` (minúsculas, guiones, sin tildes; fecha `AAAA-MM-DD` solo si hay selector estructurado).
   - Copiar el **Texto para Instagram (pie y texto alternativo)** y sustituir `[Describe brevemente la fotografía]` cuando haya foto local.

## 4. Normas de marca, zonas seguras y estilo

- **Denominación:** siempre «Sagrada Cena» o «Hermandad Sacramental de la Sagrada Cena»; **nunca «La Sagrada Cena»**.
- **Sede canónica:** «Iglesia de Nuestra Señora de Consolación (Los Terceros)». Casa de Hermandad: «Plaza Ponce de León, 10».
- **Zonas seguras:**
  - Publicación `1080 × 1350`: `x=80–1000`, `y=72–1278`.
  - Historia `1080 × 1920`: `x=80–1000`, `y=250–1580` (`M06` desde `y=320`). Por decisión vigente del 3/12/2026, la firma inferior de historias ocupa `y=1640–1816` (filete en `y=1640`, escudo de 112 px en `y=1664–1776`, crédito desde `y=1788`).
- **Rigor editorial:** no inventar fechas, horas, nombres ni hashtags; un crédito fotográfico identifica autoría pero **no concede autorización** para publicar.

## 5. Mantenimiento y desarrollo del proyecto

Cuando se modifique código dentro de `sagrada-cena-estudio-redes`:

1. **Reglas del repositorio (`AGENTS.md`):**
   - Leer `DESIGN.md` y `.agents/skills/sagrada-cena-design/SKILL.md` antes de diseñar o tocar estilos.
   - Antes de usar APIs de Next.js 16, consultar la guía instalada en `node_modules/next/dist/docs/`.
   - Todo el texto de interfaz, comentarios y documentación en **castellano**.
   - Colores exclusivamente desde `src/styles/variables.css`; conservar fuentes locales y licencias en `public/fonts/`.
   - **Nunca** crear subidas de fotografías a servidor para exportar. Mantener intactas la firma, las zonas seguras y las dimensiones exactas de los PNG.
   - Las carpetas en `references/auditoria` son evidencia histórica, no código de la aplicación.
2. **Verificación obligatoria tras cambios:**
   ```powershell
   npm run typecheck
   npm run lint
   npm run build
   ```
3. **Regresión visual (70 piezas con datos fijos):**
   - Con el servidor en marcha en `http://127.0.0.1:3103`:
     ```powershell
     npm run regresion -- referencia   # antes del cambio
     npm run regresion                 # después del cambio (tolerancia 2/255 y 0,1 %)
     ```
   - Si un cambio altera piezas intencionadamente, listarlas explícitamente y regenerar la referencia solo tras revisarlas.
   - Existen scripts de verificación focalizados en `scripts/verificar-*.mjs` (p. ej. `verificar-libre-multilamina.mjs`, `verificar-plantillas-visuales.mjs`, `verificar-carrusel-editorial.mjs`, `verificar-miniatura-youtube.mjs`).
4. **Control de versiones:** no desplegar ni hacer `commit`/`push` salvo petición expresa del usuario.
