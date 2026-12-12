# Encargo · YouTube: emblema parroquial y velo burdeos

Petición del usuario (11/12/2026): en las piezas 16:9 de YouTube falta poder añadir el escudo de la parroquia
y el efecto rojo de la Hermandad que lleva la portada de la Crónica.

## Alcance: las tres piezas 16:9
Miniatura de YouTube, Culto con Titular 16:9 y Crónica 16:9 (plantillas en src/components/social-studio/
miniatura-youtube.ts, culto-titular.ts, cronica.ts y su módulo común de YouTube; editores correspondientes).

## 1. Emblema parroquial
- Reutilizar SelectorEmblemaParroquial y emblema-parroquial.ts tal como funcionan en los demás editores
  (mismo control, misma opción «sin emblema» por defecto, mismo archivo local en el navegador).
- Colocación en 16:9: dentro de la firma común de YouTube, junto al escudo de la Hermandad y a su misma altura
  óptica, sin invadir la zona del texto ni la esquina inferior derecha. Escala proporcional a la del escudo.
- Si no se elige emblema, no se añade heráldica ni se desplaza la firma.

## 2. Velo burdeos · corrección del 12/12/2026

La [auditoría completa](../auditorias/2026-12-auditoria-velo-youtube.md) sustituye
el ajuste del 11/12: adelantar solo el velo opcional dejaba encima el protector
fijo, casi opaco hasta x=680 y con una caída de 140 px. Ese doble velo cortaba la figura.

- Miniatura `sangre` y Crónica 16:9 extienden el rectángulo de foto a x=320–1280
  (960 × 720, centro x=800). El encuadre manual se conserva, sin forzar `positionX`.
- Usan una única rampa ease aproximada por seis paradas: x=340, 580, 680, 780,
  880 y final. Antes de x=340 es opaca y oculta el borde de la foto con 20 px de margen.
  Color exclusivamente `burgundy-deep` en oscuro y `paper` en claro.
- El selector «Nivel de velo» está siempre visible en estas dos portadas.
  `veloBurdeosYoutube` sigue guardándose y leyéndose en fichas y proyectos antiguos,
  pero no añade otra capa en portadas a sangre. Cambiar a Banda recupera su estado.
- Miniatura `banda` y Culto 16:9 mantienen su división en x=640/768 y la opción
  de fotografía completa. Conservan casilla opcional + selector; la rampa arranca
  con α=1 en la división y termina en división +360/300/240 px según el nivel.
  Sus cinco alfas son 1 / 0,72 / 0,38 / 0,12 / 0, sin escalón inicial.

### Parámetros de las seis paradas a sangre

| Tema / nivel | x=340 | x=580 | x=680 | x=780 | x=880 | Final (α=0) |
|---|---|---|---|---|---|---|
| Oscuro · Sutil | 1 | 0,92 | 0,85 | 0,58 | 0,28 | 1040 |
| Oscuro · Medio | 1 | 0,87 | 0,76 | 0,44 | 0,15 | 980 |
| Oscuro · Marcado | 1 | 0,82 | 0,75 | 0,435 | 0,115 | 920 |
| Claro · Sutil | 1 | 0,97 | 0,90 | 0,715 | 0,40 | 1040 |
| Claro · Medio | 1 | 0,95 | 0,90 | 0,65 | 0,33 | 1000 |
| Claro · Marcado | 1 | 0,94 | 0,90 | 0,60 | 0,30 | 980 |

Las alfas se cuantizan hacia arriba a un byte para conservar los suelos AA.
Se ajustan los finales aproximados de la auditoría: caer desde 0,75 en x=680
hasta 0 en x=900, o desde 0,90 hasta 0 en x=880, entra en conflicto con el límite
de 32 puntos de alfa por 100 px. Los finales 920 y 980 permiten cumplir ambas
condiciones. La mayor caída real de las paradas cuantizadas es 31,765 pp/100 px.

## Restricciones
Colores solo de variables.css; 1280×720 exactos; firma común y zonas seguras intactas; aviso de 2 MB vigente;
castellano. Guardado en Mis trabajos y proyectos locales: los campos nuevos deben persistir y los trabajos
antiguos abrirse sin errores.

## Verificación del 12/12/2026

- `npm run build`, `npm run typecheck` y `npm run lint`: código 0.
- `node scripts/verificar-velo-youtube.mjs`: seis curvas reales comprobadas,
  contraste medido en píxeles Canvas compuestos sobre blanco puro (oscuro) y
  negro puro (claro), sin texto ni suavizado de letras. Entre x=50 y 680:
  mínimo de tinta principal 6,50:1 en oscuro / 10,65:1 en claro; sede y crédito
  4,63:1 / 4,78:1. El acento oscuro se verifica hasta x=580: mínimo 5,10:1.
  α en x=680: mínimo 192/255 (oscuro) y 230/255 (claro).
- También comprueba 12 rampas activas de panel (dos temas, tres niveles y dos
  divisiones), cinco paradas desde α=1, y 12 casos desactivados sin dibujo.
- Capturas originales antes del cambio y nuevas con sufijo `-despues.png` en
  `.orq/miniatura-velo/`; hoja comparativa `hoja.png`, mediciones `verificacion.json`.
  Ocho parejas antes/después (Humildad y espalda en ambos modelos) y 24 capturas
  adicionales con emblema en la firma (cuatro composiciones × dos temas × tres
  niveles). Los 32 PNG nuevos se comprueban a 1280 × 720 y se revisa la hoja.
  Reproducción: `node .orq/miniatura-velo/capturar.mjs --despues` con el 3103 activo.
  Sin argumento captura el estado inicial: no usarlo después para sobrescribir el antes.
- Firma, emblema, zona segura y aviso de 2 MB mantienen código y coordenadas.
  Todos los PNG 16:9 conservan 1280 × 720.
- No se ejecuta la regresión visual por petición expresa. Alcance revisado:
  los cambios de dibujo quedan en funciones exclusivas de YouTube; no se tocan
  `velos.ts`, motores verticales ni las 70 referencias. La identidad de sus píxeles
  queda sin comprobación empírica en este encargo.
- Se reutiliza el servidor previo de 3103; no se inicia ningún servidor.

## Implementación

- Los tres editores reutilizan `SelectorEmblemaParroquial`: en YouTube ofrece
  «No mostrar» y «En la firma de YouTube». Las posiciones guardadas de los formatos
  verticales se interpretan dentro de la firma al pasar a 16:9.
- `emblema-parroquial.ts` conserva la proporción del recurso local, con 78,4 px de
  altura, junto al escudo. La firma reserva su ancho y desplaza solo el separador
  y «Sagrada / Cena / Sevilla»; sede, crédito y esquina inferior derecha se conservan.
- `veloBurdeosYoutube` sigue siendo un booleano opcional, inicialmente falso,
  efectivo en paneles partidos. `nivelVelo` gobierna las rampas horizontales
  específicas de YouTube; los parámetros compartidos verticales no cambian.
- Ambos valores se guardan mediante `useFichaTrabajo` en fichas y proyectos locales.
  Las fichas anteriores admiten los campos ausentes y recuperan los valores iniciales.
- Las portadas a sangre cambian intencionadamente incluso con el booleano legado
  desactivado: la corrección elimina el muro lateral fijo. Las fichas mantienen
  su esquema y la persistencia existente mediante `useFichaTrabajo`.
