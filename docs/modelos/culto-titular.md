# Culto con Titular · dirección A

Norma vigente del 3 de diciembre de 2026. Sustituye la hornacina y las bandas de
fotografía anteriores exclusivamente en el modelo guiado. M01 libre no cambia.
Fuente de verdad del encargo: `.orq/culto-propuesta-agy.md`.

## Composición

Foto local a sangre en 1080 × 1350 o 1080 × 1920, cover, sin deformar, base
`chapel` si falta foto. Zoom desde 1 y posición inicial 18 %, independientes
por formato; cambiar de lámina conserva encuadre. Reemplazar foto reinicia ambos
encuadres y conserva el crédito, con aviso de revisión. Sin envío a servidor.

Bloque centrado en x=90, ancho 900, anclado abajo en y=1054/1356; crece hasta
mínimo y=560/820. Firma, escudo, filetes y crédito pertenecen al motor común.
Zonas seguras: x=80–1000; y=72–1278 / 250–1580.

| Campo | Fuente y peso | Publicación | Historia |
|---|---|---|---|
| Acto | Cinzel 600, mayúsculas | 64–40 px | 74–44 px |
| Titular | Cormorant 400 cursiva, caja original | 46–32 px | 52–34 px |
| Subtítulo | Cormorant 400 cursiva | 32–26 px | 36–28 px |
| Fecha y hora | Lato 700, separador oro | 38–30 px | 42–32 px |
| Actos por día | Lato 400, día antes de `:` en 700 | 32–26 px | 36–28 px |
| Templo | Cormorant 400 cursiva | 32–26 px | 36–28 px |

Medición y dibujo comparten `medirIdentidad`, sin dividir palabras. Reducción
uniforme de uno en uno hasta 40 pasos respetando los mínimos; acto siempre mayor
que Titular. Huecos max(12, 18/22−reducción/2). Vacíos omitidos, divisor con rombo
solo cuando hay devoción y datos. Descarga bloqueada si excede al mínimo.

## Velos e identidad

Oscuro: profundo hacia nocturno; claro: papel. Velo inferior desde
max(420/660, primera tinta−180), alfa cero al inicio y nivel seleccionado
0,96/0,88/0,80 en primera tinta−24. Para cumplir AA también en el carácter `|`
con oro ornamental o de texto, se refuerza continuamente hasta al menos 0,96
antes de los datos (24 px), en footerLineY−24 y al final. No hay panel opaco.
Este refuerzo desarrolla el mínimo de contraste de la especificación aprobada.

El templo claro usa `ink`. Velo local de microcabecera desde safe.top−64 hasta
safe.top+100, meseta .38–.65 del recorrido; microcabecera sin filete. Remate
superior propio de Culto y remate inferior sin perímetro. Solo tokens de
`src/styles/variables.css`; fuentes y licencias conservadas.

Selector Sutil/Medio/Marcado visible en ambos temas. Fondos patrimoniales ocultos;
ninguna textura heredada cambia el PNG de Culto. Nombre institucional «Sagrada
Cena». Firma de tres líneas a la izquierda sin cambios en el código común.

## Edición

Se mantienen fecha generada y editable, seis actos, cuatro advocaciones, actos
por día, restauración por campo y etiquetas P01. Los datos editoriales se abren
vacíos según P01; la muestra orientativa se carga explícitamente en la auditoría.
Foto, textos, tema, crédito y velo compartidos; encuadres por formato. Las cajas
medidas llevan al campo con clic y teclado, también fecha/hora por separado.
El diálogo común conserva o descarta trabajo al cambiar de plantilla.

Nombres de descarga con el convenio existente de modelo, destino, fecha y formato.
No se añaden persistencia, dependencias ni subidas.

## Verificación reproducible

- `node scripts/verificar-culto-a.mjs`: 6 actos × 4 advocaciones × 2 temas × 2
  formatos, fotos de Cristo y Virgen según tipo, opcionales, varios días,
  exceso, cajas, diálogo, zonas seguras y PNG descargados iguales al Canvas.
- `node scripts/contrastes-culto-a.mjs`: mide píxeles de los fondos renderizados
  sin tinta sobre blanco bajo oscuro y negro bajo claro, todos los textos,
  separador, microcabecera y crédito, tres velos y ambos formatos.
- `node scripts/hoja-culto-a.mjs`: antes/después, muestras y contactos.
- `npm run build`, `npm run typecheck`, `npm run lint`, `npm run regresion`.

Evidencias en `%TEMP%/estudio-redes-audit/culto-a/`: PNG, `resultados.json`,
`contrastes.json`, `firmas-antes.json` y `contactos.html/png`. Fotos de prueba:
Señor de la Sagrada Cena a contraluz y Encarnación de archivo; son recursos locales
existentes y no se atribuyen a otras tallas concretas en la matriz de ajuste.
La hoja antes/después usa la advocación que corresponde a cada fotografía.
No se certifican Instagram, móvil físico ni lector de pantalla reales.

## Resultado observado

104 casos correctos y 16 descargas reales idénticas a sus lienzos. Muestra
orientativa: primera tinta y=794 en 4:5 y y=1060 en 9:16; acto 64/74 px,
Titular 46/52 px. La parada densa inferior comienza en y=770/1036, después de
la mitad superior; se conserva la protección local de microcabecera solicitada.
La matriz completa cabe, incluidos varios días; vacíos sin divisor huérfano,
y exceso extremo bloqueado en ambos formatos. Firma tipográfica idéntica en
los ocho pares antes/después; código común del escudo y filetes sin cambios.
Contraste mínimo adverso: claro 4,659:1; oscuro 4,719:1. Medición sobre los
píxeles renderizados y todos los colores de tinta, incluido el separador.
Cero errores de página y cero subidas en la auditoría. P01 conserva sus etiquetas,
campos vacíos, diálogo y foco a 390 px. Móvil físico y lector real no comprobados.

Comprobaciones finales: build, typecheck y lint correctos; regresión anterior y
posterior 38/38 idénticas, ninguna pieza cambiada, referencia conservada.
Diálogo de cambio verificado en escritorio y 390 px. Un solo navegador headless
por ejecución, cerrado durante build. Se reutilizó el servidor previo de 3103.
Por .git de solo lectura, los tres commits se entregan en
`%TEMP%/estudio-redes-audit/culto-a.bundle`, sobre HEAD 0798aac.
