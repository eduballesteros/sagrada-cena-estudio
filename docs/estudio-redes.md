# Estudio de Redes

Herramienta de comunicación para `@sagradacenadesevilla`, accesible en `/estudio-redes`.
Es una aplicación independiente de la web pública, con metadatos
`noindex, nofollow, noarchive`. No aparece en la navegación pública ni en el sitemap.
Esta separación no añade autenticación: quien conozca la dirección puede abrir la herramienta.
No guarda contenidos ni permite consultar datos del panel.

## Uso

1. Elegir «Agenda semanal» en la galería o «Empezar en blanco» para elegir plantilla,
   variante y formato. M06 siempre utiliza 9:16.
2. Escribir contenido aprobado. La agenda y la cronología admiten una línea por acto,
   con `día o año | descripción`. Apertura, agenda semanal y cronología exigen al menos una fila
   completa; una fila incompleta bloquea la descarga e indica su número y cómo corregirla.
   La numeración del carrusel es opcional: vacía o con espacios exporta sin paginación.
   Si se escribe, debe usar dos cifras por parte, `NN | TT`, con `1 ≤ NN ≤ TT` (por ejemplo,
   `02 | 04`). Cualquier otro valor bloquea la descarga. Los ejemplos solo aparecen en los
   placeholders de los campos, nunca se añaden al lienzo ni al PNG.
3. Abrir una fotografía local JPG, PNG o WebP de hasta 20 MB y 48 megapíxeles,
   o utilizar el retrato de Nuestra Señora de la Encarnación del archivo del proyecto.
   Ajustar zoom y posición vertical. La hornacina solo admite retratos de los Sagrados Titulares.
4. Añadir autoría y comprobar que existe autorización para publicar. El fondo predeterminado
   es la Capilla Sacramental, acreditada a la Hermandad en `docs/creditos.md`. El fondo patrimonial
   no lleva crédito impreso en el PNG; el crédito «Foto: …» de la fotografía principal se mantiene.
5. Revisar la composición con las zonas seguras. Si un texto no cabe, se bloquea la descarga
   hasta acortarlo; un comunicado extenso recomienda dividir el contenido en dos láminas.
6. Descargar el PNG. El nombre utiliza la fecha local del dispositivo:
   `AAAA-MM-DD_Tipo_4-5.png` o `AAAA-MM-DD_Tipo_9-16.png`.

Los textos se mantienen al cambiar de plantilla dentro de la pestaña. Al cerrarla o recargar,
se pierden los borradores. La herramienta genera imágenes estáticas; no publica en Instagram,
no crea vídeo. El modelo de agenda prepara una serie de dos láminas en memoria.

## Modelo de agenda semanal · fase 1

El modelo prepara una portada y una semana en Post 4:5. Por defecto utiliza el próximo lunes.
El control de fecha ajusta cualquier otro día al lunes de su semana y anuncia el ajuste.
El titular es fijo y el intervalo de portada se genera automáticamente, incluidos cambios de mes y año.
Los actos habituales proceden de [la especificación aprobada](modelos/agenda-semanal.md): son
textos precargados revisables, no ejemplos. Las demás casillas comienzan vacías.

El selector sobre la vista previa conserva los textos de cada lámina. La descarga corresponde
solo a la activa: `AAAA-MM-DD_Agenda_01-portada.png` y `AAAA-MM-DD_Agenda_02-semana.png`,
con la fecha del lunes elegido. La numeración de M03 no interviene en esta serie de M02.
La semana exige marcar «He revisado los actos de esta semana». Editar contenido o ajustar
la fecha dentro de la misma semana conserva la revisión; cambiar de semana la desmarca.
Las cabeceras se regeneran y las descripciones editadas se conservan para revisarlas de nuevo.
Un desbordamiento sigue bloqueando la descarga aunque la casilla esté marcada.

La lámina semanal usa provisionalmente las siete filas de la variante existente.
La composición con varios actos por día, horario de apertura y emblema parroquial corresponde
a la fase 2. La portada heráldica centra el grupo de escudo, titular y referencia sobre el filete,
con escudo de hasta 460 px de alto, proporción natural y firma en su posición original.

Elegir otra tarjeta con trabajo sin descargar pide confirmación dentro de la página.
Todo permanece únicamente en esta pestaña, sin localStorage ni IndexedDB.

## Plantillas

| Código | Variantes |
|---|---|
| M01 | Cultos: foto a sangre / hornacina de Titular |
| M02 | Portada heráldica / apertura / agenda semanal |
| M02B | Comunicado crema |
| M03 | Portada / foto y texto / cronología / cierre con dirección web |
| M04 | Juventud y Caridad: foto, etiqueta y datos prácticos |
| M05 | Burdeos / crema con rombo / detalle fotográfico |
| M06 | Portada de Reel centrada |

## Implementación

- `src/components/social-studio/model.ts`: catálogo, campos, zonas seguras y nombre de archivo.
- `modelos.ts`: registro extensible, procedencia de textos, fechas locales y nombres de serie.
- `ModelThumbnail.tsx`: miniaturas de la galería dibujadas con el motor de composición.
- `render.ts`: composición en Canvas 2D a 1080 × 1350 o 1080 × 1920 píxeles.
- `SocialStudio.tsx`: editor, apertura local de imágenes y descarga mediante `canvas.toBlob`.
- `src/app/`: layout y páginas de esta aplicación independiente.
- Colores resueltos en el navegador desde los tokens de `src/styles/variables.css`.
- Fuentes locales con `next/font/local`: Cinzel y Lato del proyecto; Cormorant Garamond
  y las cursivas Lato copiadas de los paquetes `@fontsource`, con sus licencias OFL incluidas.
  No se solicitan fuentes a Google durante el uso ni durante la compilación.

La previsualización y el PNG utilizan el mismo bitmap. Las guías son elementos HTML externos
al lienzo, de modo que no se incluyen en el archivo exportado. No se utiliza una captura DOM,
ni se envía la fotografía a una API. Las imágenes locales se decodifican con URL de objeto,
que se revocan tras la carga; no se guardan en localStorage ni en una base de datos.

El pie de todos los PNG conserva la firma institucional y sus filetes, sin el usuario de Instagram.
El fondo patrimonial puede elegirse y restaurarse, sin campo de autoría ni crédito impreso en la pieza.
El usuario permanece en la cabecera del editor. En las cuatro variantes de M03, la paginación
se sitúa bajo el filete horizontal, abajo a la derecha: borde de tinta en x=1000, centrada
verticalmente con el escudo del pie. Se miden ascendentes y descendentes reales con Lato de
26 px y se conserva el color de la numeración. No resta altura al contenido; el ajuste de texto
sigue avisando y bloqueando la descarga cuando no cabe.

Los márgenes proceden de `DESIGN.md`: 80 px a los lados, 72 px arriba/abajo en posts,
250/340 px en Stories. El recorte 3:4 de Reel es de 1080 × 1440, centrado a 240 px
de los bordes superior e inferior. M06 añade 80 px dentro del borde superior de ese recorte.
Las guías ayudan a componer; se debe revisar el recorte real en Instagram antes de publicar.

## Comprobaciones locales

```powershell
npm run typecheck
npm run lint
npm run build
npm run dev
```

Abrir `http://127.0.0.1:3103/estudio-redes`.
No necesita variables de entorno, base de datos ni migraciones.

Validar visualmente al editar plantillas, especialmente textos extensos, créditos y ambas
proporciones. Para la salida, comprobar dimensiones del PNG y ausencia de guías.
