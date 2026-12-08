# Culto con Titular

## Carrusel de Culto con Titular · norma vigente · 8 de diciembre de 2026

Sustituye las reglas históricas de banda y programa descritas más abajo. Solo afecta
la portada en banda y la lámina 02 del modelo guiado; dirección A a sangre,
plantillas libres, agenda-culto y las 38 piezas de regresión se conservan.

La banda mantiene foto limpia y pie en tres columnas. Cuando alcanza su inicio
máximo, centra cabecera y títulos de una o dos líneas antes de la fecha. Usa el
enlace «al» ante Señor / Santísimo Cristo, «a» ante Nuestra Señora / Virgen / María
y conserva la preposición final del acto. Pie con filete line-strong / line-on-dark,
un único templo (referencia o SEDE_CANONICA) y crédito «Fotografía: …».

El programa usa fondo plano paper / burgundy-deep antes de la filigrana oficial
seleccionada (Ninguno / Escudo / Propio), sin capas opacas posteriores. No lleva
remates, microcabecera, antetítulo ni rombos. Toda su tipografía es Cormorant 400,
con día en cursiva 400: no se sintetizan pesos. Tinta ink / on-dark, acento burgundy /
gold-light y secundario muted / on-dark-muted. Filetes de 1,5 px line-strong /
line-on-dark. Área x=80–1000; y=84–1304 / 250–1776.

Cabecera izquierda acto / a(l) Titular, hasta tres líneas, 62→42 / 68→46 px,
interlineado 1,14 y filete 30/36 px después. Tabla: día x=80–260, 34→26 / 38→26 px;
hora x=280–490 y descripción x=514–1000, 36→26 / 40→26 px, interlineado 1,24.
Las franjas se mantienen enteras; puntos se normalizan a dos puntos y guiones a
raya corta «–», sin sufijo h forzado. Sin hora, texto desde x=280 hasta 1000.
Día y primer acto comparten línea base; filetes entre días y huecos limitados
(evitan dispersar programas cortos). El exceso al mínimo bloquea la exportación
y omite el cuerpo; no invade el pie previamente reservado.

**Excepción de pie compacto de la lámina 02:** sustituye firma() únicamente aquí.
Tras el filete, a 24 px, escudo proporcionado de 96/108 px en x=80; a su derecha,
24 px de separación y «Hermandad Sacramental / de la Sagrada Cena» en 36/40 px,
centrado vertical. Paginación opcional derecha a 24 px, secundaria. Lema opcional
26 px bajo el escudo, centrado, mayúsculas, tracking 2 px, hasta dos líneas,
24→20 / 26→20 px y tinta secundaria. Sin lema se compacta la reserva del pie.

Verificación: scripts/verificar-culto-carrusel.mjs; evidencias PNG y resultados
en .orq/culto-carrusel/despues/. Las imágenes elegidas siguen en el navegador.


### Verificación del carrusel · 8 de diciembre de 2026

Build, tipos y lint correctos. Regresión antes y después: 38/38 idénticas,
sin regenerar la referencia. Dirección A: 104 casos y 16 descargas sin regresiones.
Carrusel: 22 PNG descargados iguales al lienzo, más las cuatro descargas conjuntas;
ambos temas y formatos, con/sin lema, filigrana Escudo y Propio (escudo oficial local
como recurso de prueba), cuatro días, líneas sin hora y bloqueo por exceso.
Contraste de tinta sobre el fondo compuesto antes de dibujar cada texto: mínimo
5,996:1; no incluye el suavizado de los bordes de letras. Se comprueban cajas
interactivas de acto, Titular, día, actos y lema. Sin errores de navegador ni subidas.
Evidencias y detalle: .orq/culto-carrusel/despues/resultados.json; reproducción
con node scripts/verificar-culto-carrusel.mjs y servidor local 3103 existente.

## Dirección A · foto a sangre

Norma vigente del 3 de diciembre de 2026. Sustituye la hornacina y las bandas de
fotografía anteriores exclusivamente en el modelo guiado. M01 libre no cambia.
Fuente de verdad del pulido: `.orq/culto-auditoria-agy.md`, puntos 1–4.
La propuesta `.orq/culto-propuesta-agy.md` conserva la dirección A.

## Composición

Foto local a sangre en 1080 × 1350 o 1080 × 1920, cover, sin deformar, base
`chapel` si falta foto. Zoom desde 1 y posición inicial 18 %, independientes
por formato; cambiar de lámina conserva encuadre. Reemplazar foto reinicia ambos
encuadres y conserva el crédito, con aviso de revisión. Sin envío a servidor.

Bloque centrado en x=90, ancho 900, anclado abajo en y=1046/1348; crece hasta
mínimo y=560/820. Firma, escudo, filetes y crédito pertenecen al motor común.
Zonas seguras: x=80–1000; y=72–1278 / 250–1580.

| Campo | Fuente y peso | Publicación | Historia |
|---|---|---|---|
| Acto | Cinzel 600, mayúsculas | 64–40 px | 74–44 px |
| Titular | Cormorant 400 cursiva, caja original | 46–32 px | 52–34 px |
| Subtítulo | Cormorant 400 cursiva | 30–24 px | 34–26 px |
| Fecha y hora | Lato 700, separador oro | 38–30 px | 42–32 px |
| Actos por día | Lato 400, día antes de `:` en 700 | 30–24 px | 34–26 px |
| Templo | Cormorant 400 cursiva | 30–24 px | 34–26 px |

Medición y dibujo comparten `medirIdentidad`, sin dividir palabras. Reducción
uniforme de uno en uno hasta 40 pasos respetando los mínimos; acto siempre mayor
que Titular. Huecos max(12, 18/22−reducción/2). Vacíos omitidos, divisor con rombo
solo cuando hay devoción y datos. Tracking del acto 2/2,5 px. Hueco acto→Titular
−4 px; fecha/hora→días o templo +4 px. Aire del divisor max(26,32/36−round(reducción/2)),
rombo en su mitad y sin hueco adicional al final del grupo superior.
En convocatorias sin subtítulo ni días se ajusta desde mitad del lienzo+24 para
conservar media foto sin velo denso incluso si el tracking introduce un salto.
Descarga bloqueada si excede al mínimo.

## Velos e identidad

Oscuro: profundo hacia nocturno; claro: papel hacia wash en el pie. Velo inferior
desde max(420/660, primera tinta−240/280). Cinco paradas hasta primera tinta−24:
posiciones 0/.30/.62/.85/1, factores de alfa 0/.12/.48/.84/1. AlfaTexto es el nivel
seleccionado .96/.88/.80, con mínimo .90 en claro. Refuerzo suave en datos−24 a
max(alfa,.96) en claro y max(alfa,.92) en oscuro; pie desde safe.bottom−200 y al
final a max(alfa,.96). Ningún salto de alfa ni panel opaco.

Cabecera desde y=0 hasta 220 (4:5) o 420 (9:16). Paradas posición/factor del alfa:
4:5: 0/1, .42/1, .68/.42, .86/.12, 1/0;
9:16: 0/.65, .55/1, .67/1, .80/.38, .91/.10, 1/0.
Se conservan las seis paradas de Historia que especifica la auditoría completa.
Microcabecera sin filete; remates y firma comunes intactos. Subtítulo claro ink,
oscuro on-dark-muted; filas roles.texto; templo claro muted, oscuro on-dark-muted.
Solo tokens de `src/styles/variables.css`; fuentes y licencias conservadas.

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
- `node scripts/hoja-culto-pulido.mjs`: antes 041ebcf/después y recortes ampliados.
- `npm run build`, `npm run typecheck`, `npm run lint`, `npm run regresion`.

Los dos scripts aceptan `CULTO_DESTINO` para guardar las nuevas muestras en
`%TEMP%/estudio-redes-audit/culto-pulido/despues/`, con los nombres anteriores.
La hoja se genera en `%TEMP%/estudio-redes-audit/culto-pulido/contactos.png`.
La carpeta antes contiene las 16 muestras exportadas desde HEAD 041ebcf antes
de modificar código. La hoja compara los ocho pares de fotos, con recortes de
cabecera 9:16 y transición inferior clara; comprueba las 16 firmas tipográficas.

## Resultado observado del pulido

104 casos y 16 descargas idénticas a sus lienzos, sin errores ni subidas.
Primera tinta orientativa y=802/984,94; acto 64/73 px, Titular 46/51 px.
Los 73/51 px en Historia son el ajuste de un paso necesario tras añadir tracking
para preservar la mitad superior sin velo denso. El código anterior partía de
32/36 px para body/rows/reference; se aplica el destino 30→24 / 34→26 auditado.
Contraste adverso mínimo: claro 4,573:1; oscuro 4,719:1. Incluye microcabecera,
separador, templo y crédito en los tres velos, ambos temas y formatos.
Firma común idéntica en tinta y coordenadas en los 16 pares; M01 sin cambios.
Se mantienen opcionales sin huecos ni divisor huérfano y bloqueo por exceso.

Build, typecheck y lint correctos; regresión 38/38 idénticas, sin regenerar la
referencia. Navegadores cerrados durante build; servidor previo 3103 reutilizado.
Tres commits en castellano sobre HEAD 041ebcf, entregados por .git de solo lectura
en `%TEMP%/estudio-redes-audit/culto-pulido.bundle`.
No se certifican Instagram, móvil físico ni lector de pantalla reales.
