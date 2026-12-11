# Auditoría · miniaturas de YouTube (16:9)

Autor: agy (solo lectura), 11 de diciembre de 2026. Encargo de Claude.

> **Aviso de Claude.** agy no pudo abrir YouTube ni i.ytimg.com: el inventario sale de búsqueda web
> indexada y no está verificado (títulos, fechas y frecuencias). Las afirmaciones sobre el código
> (ancho 1080 fijo, sin control de 2 MB en useExportarPNG.ts) tampoco se han comprobado aún.
> Antes de implementar P1, revisar a mano 10–15 miniaturas reales del canal.

## Revisión de Claude en el canal (11-12-2026, con navegador)

Canal @sagradacenasevilla: 433 vídeos, 2,21 K suscriptores. Revisados los 90 vídeos más recientes y los 30 directos.

- **Directos (pestaña En directo): todos llevan miniatura diseñada** y siguen el mismo esquema: imagen
  del Titular a un lado y un panel de texto con «Tercer día de triduo / en honor al / SEÑOR DE LA SAGRADA
  CENA / fecha y hora / iglesia», con escudos arriba. Es la convocatoria de culto en horizontal. El estilo
  cambia en cada ciclo (fondo amarillo, negro, burdeos o blanco con letra morada), sin un sistema común.
  Varios directos antiguos solo muestran el escudo sobre burdeos. Hay texto pegado a la esquina inferior
  derecha, donde YouTube pone la duración.
- **Vídeos subidos: la mayoría usa un fotograma automático** (pasos en la calle, detalles de imágenes).
  Hay pocos diseñados: «Reposición al culto» (cartel con hora y lugar), «Realeza de María», «Domingo de
  Ramos 2026» (franja de título pequeña abajo y escudo abajo a la derecha, ilegible en el móvil) y
  «Bendición Retablo Mayor».
- Categorías reales: directos de triduos, funciones y procesiones de Glorias y Corpus (cerca de 10 por
  ciclo de Titular, varios ciclos al año); clips de procesiones en 4K; patrimonio (retablo, Los Terceros,
  restauraciones); actos (Exaltación de la Eucaristía, Noche en Blanco, Repara mi iglesia).

**Conclusión:** la necesidad más frecuente y más clara es la **portada de directo de un culto**, que hoy
se hace a mano con un estilo distinto cada vez. Sube de prioridad Culto con Titular en 16:9 (convocatoria
con fecha, hora e iglesia), y se puede generar desde los mismos datos que la convocatoria de Instagram.
La plantilla nueva de miniatura (foto a sangre con título corto) cubre los clips de procesiones y de patrimonio.

## Categorías de vídeo (estimadas)

| Categoría | Ejemplos | Frecuencia | Formato |
|---|---|---|---|
| Directos de cultos internos | Triduos, quinarios, Función Principal, besamanos, reposiciones | Alta | 16:9 |
| Procesiones y salidas | Domingo de Ramos, Corpus, Glorias | Alta (estacional) | 16:9 |
| Patrimonio y documentales | Vídeos 4K del templo, restauraciones | Media | 16:9 |
| Actos culturales y música | Noche en Blanco, conciertos, pregones, conferencias | Media | 16:9 |
| Institucionales y avisos | Mensajes, presentaciones de carteles | Baja–media | 16:9 |
| Shorts | Momentos de pasos, detalles | Media–alta | 9:16 (ya cubierto por M06 y M09) |

## Reglas propias de la miniatura (1280×720)

- Legible a ~168×94 px: titular en Cinzel de 72–96 px (mínimo 58), 2–3 líneas y 3–6 palabras como máximo;
  antetítulo en Lato 700 de 24–30 px; fecha en Cormorant cursiva de 34–42 px. Sin párrafos ni tablas.
- Zona de la duración de YouTube libre de tinta: x 1020–1280, y 610–720 (guía HTML no exportable).
- Firma compacta horizontal (escudo de 56–64 px + «Sagrada Cena · Sevilla») abajo o arriba a la izquierda;
  zona segura: left 56, right 1224, top 44, bottom 676. Crédito fotográfico en la descripción del vídeo.
- Peso < 2 MB: comprobar blob.size; si se supera, avisar y ofrecer JPG de calidad 0,94.

## Propuesta: enfoque híbrido

No ampliar `Format` de forma global (obligaría a tocar más de 15 renderizadores y arriesga las 38 piezas).
1. **Plantilla nueva «Miniatura de YouTube»** en un módulo aislado (`miniatura-youtube.ts`), destino
   `youtube`, cuatro composiciones: foto a sangre con velo lateral; partida (texto a la izquierda y foto
   a la derecha); foto con banda izquierda y filete oro; heráldica sin foto. Distintivo opcional
   (En directo, Estreno, 4K, Resumen), claro/oscuro, vista previa a 168×94 px.
2. **'16-9' solo en las portadas** de algunas plantillas que ya existen, reutilizando foto y textos.

No adaptar: Comunicado, Itinerario, Necrológica, agendas, Domingo, Campaña, Externo, Carrusel editorial.

## Prioridades

> Orden decidido por Claude tras revisar el canal: primero P2 (portada de directo de culto), después P1.

| P | Plantilla | Cambio | Criterio de terminado |
|---|---|---|---|
| P1 | Miniatura de YouTube (nueva) | 4 composiciones nativas a 1280×720 | PNG exacto de 1280×720; titular legible en la vista de 168×94; zona de la duración libre; aviso si pesa más de 2 MB y alternativa JPG; guardado local; 38/38 piezas intactas |
| P2 | Culto con Titular | '16-9' solo en la portada | Composición partida con el Titular limpio a la derecha; firma compacta; 4:5 y 9:16 sin cambios |
| P3 | Crónica | '16-9' solo en la portada | Velo lateral, titular de 76–90 px y 2 líneas como máximo; sin paginación; 4:5 y 9:16 sin cambios |
| P4 | M09 · Portada a sangre | '16-9' | Velo lateral x 0–820, texto en x 56–680; encuadre propio por formato |
| P5 | M12 · Ventana vertical | '16-9' | Texto en x 56–620, foto en x 660–1280; encuadre propio |
| P6 | M06 / M02-0 heráldica | '16-9' | Escudo a la izquierda y titular sobre burdeos; contraste ≥ 4,5:1 |

