Añade el modelo «Evento con inscripción» a la galería del Estudio de Redes de la Sagrada Cena de Sevilla.

PROYECTO
C:\Users\balle\Documents\Proyectos\sagrada-cena-estudio-redes

ANTES DE EMPEZAR
1. Lee AGENTS.md, DESIGN.md y la skill .agents/skills/sagrada-cena-design/SKILL.md.
2. Lee docs/modelos/catalogo-necesidades.md (punto «Evento con inscripción» y sección «Destino de cada modelo»),
   docs/modelos/agenda-semanal.md (registro de modelos, orígenes de texto y «Restaurar texto del modelo») y el
   código de src/components/social-studio (model.ts, modelos.ts, render.ts, SocialStudio.tsx y
   ModelThumbnail.tsx). Revisa cómo compone M04 «Juventud y Caridad» en render.ts para mantener coherencia con
   el lenguaje claro de la casa sin alterar M04 libre ni duplicar motores.

QUÉ ES
Una pieza informativa de publicación para convivencias, peregrinaciones, viajes y actos de hermandad o juventud
que requieren inscripción previa (p. ej. «Convivencia en El Rocío»). Parte del lenguaje editorial claro de
DESIGN.md (papel crema --color-paper, arena --color-wash, banda burdeos --color-burgundy-band, filetes oro
--color-gold, texto tinta --color-ink y esquinas rectas border-radius: 0), sin cajas pesadas ni estética
comercial:
- Fotografía opcional en cabecera (en el navegador; si no se carga foto, el espacio se aprovecha para los datos).
- Antetítulo opcional (p. ej. «Convivencia» o «Juventud»), título del evento en Cinzel burdeos vino, fecha
  generada en castellano y lugar.
- Tabla de precios por grupo con columnas diferenciadas «Con autobús» y «Sin autobús» (p. ej. Hermanos, No
  hermanos, Menores), maquetada con filetes finos y alternancia suave de arena, nunca con bordes redondeados.
- Bloque de horarios de salida y vuelta (hora y punto de encuentro).
- Forma y lugar de pago (p. ej. Mayordomía, Secretaría o transferencia) y fecha límite de inscripción destacada
  en burdeos vino.
- Sello opcional de estado («Aplazado», «Cancelado», «Completo») que se superpone sobre la pieza ya hecha sin
  rehacerla ni perder ningún texto ni dato. Debe mantener la sobriedad de DESIGN.md: esquinas rectas, colores
  exclusivos de variables.css (por ejemplo, banda burdeos o burdeos profundo con filete oro y texto blanco, con
  contraste ≥ 4,5:1), legible a primera vista y sin tapar la firma institucional ni salirse de la zona segura.
- Firma institucional abajo dentro de la zona segura (Escudo | Sagrada / Cena / Sevilla) y crédito fotográfico
  opcional si hay fotografía.

VARIANTES Y FORMATOS
- Destino: Publicación.
- Formato único: Publicación 4:5 (1080×1350, zona segura x: 80–1000, y: 72–1278). No ofrece 9:16.
- Modos de composición:
  1. Lámina única (4:5): reúne cabecera, fecha y lugar, tabla de precios, horarios, pago y fecha límite cuando
     todo cabe dentro del tamaño mínimo legible.
  2. Carrusel de dos láminas (4:5): disponible siempre como opción y recomendado automáticamente cuando el
     contenido no quepa en una sola lámina:
     - Lámina 1 («01 · Evento y precios»): fotografía opcional, antetítulo, título, fecha, lugar y tabla de
       precios por grupo (con y sin autobús). Paginación 01 | 02 en la posición exacta de DESIGN.md (x=1000,
       Lato 26 px, centrada verticalmente con el escudo del pie).
     - Lámina 2 («02 · Horarios e inscripción»): título recordatorio, horarios de salida y vuelta, forma y lugar
       de pago, fecha límite de inscripción y nota breve opcional. Paginación 02 | 02.
- Si el usuario activa un sello de estado (Aplazado, Cancelado, Completo) sobre la pieza ya creada, se aplica
  sin alterar ni borrar los datos; en carrusel de dos láminas, el sello debe aparecer al menos en la portada y
  mantener coherencia en la segunda lámina para evitar equívocos si se comparte por separado.
- Nombres de descarga claros: AAAA-MM-DD_Evento-inscripcion_4-5.png en lámina única, y
  AAAA-MM-DD_Evento-inscripcion_01-evento.png / AAAA-MM-DD_Evento-inscripcion_02-inscripcion.png en carrusel.

DATOS Y EDICIÓN
- Campos guiados:
  - Antetítulo opcional y título del evento.
  - Fecha del evento: selector de fecha que genera el texto en castellano («Sábado 14 de noviembre»), editable a
    mano.
  - Lugar del evento.
  - Tabla de precios por grupo: filas editables (grupo, precio con autobús, precio sin autobús) permitiendo
    añadir o quitar grupos. Si ningún grupo lleva precio «Con autobús» (o «Sin autobús»), esa columna se omite
    automáticamente para no dejar columnas vacías.
  - Horarios: salida (hora y lugar) y vuelta (hora y lugar o estimación).
  - Forma y lugar de pago.
  - Fecha límite de inscripción: selector de fecha con texto generado en castellano («Hasta el jueves 10 de
    noviembre»), editable a mano.
  - Nota breve opcional (p. ej. plazas limitadas o documentación necesaria).
  - Sello de estado: selector («Sin sello», «Aplazado», «Cancelado», «Completo») y texto editable del sello por
    si se requiere concordancia de género (p. ej. «CANCELADA» para «Convivencia»).
  - Fotografía opcional (carga local en el navegador), zoom, posición vertical y crédito fotográfico opcional.
  - Conmutador «Una lámina / Carrusel de dos láminas» que conserva íntegros todos los textos, precios, foto y
    estado al cambiar entre un modo y otro.
- Todos los textos son editables a mano e incluyen «Restaurar texto del modelo» cuando cambian respecto al valor
  del modelo (con nombre accesible que identifique el campo, activable con teclado y devolviendo el foco).
- Los campos vacíos no se pintan y la composición se reequilibra verticalmente.
- Desbordamiento: reducir tamaños de forma ordenada hasta un mínimo legible sin partir palabras ni salirse de
  x=80–1000, y=72–1278. Si en una lámina no cabe al mínimo, no recortar ni dibujar texto cortado: avisar
  claramente, proponer activar el carrusel de dos láminas y bloquear la descarga de la lámina desbordada.
- Miniatura en la galería «Empieza con un modelo» renderizada con el mismo motor Canvas, con su etiqueta de
  destino («Publicación»).

RESTRICCIONES
- Colores exclusivamente de src/styles/variables.css; fuentes de public/fonts; interfaz, comentarios y
  documentación en castellano; «Sagrada Cena», nunca «La Sagrada Cena».
- Todo en el navegador: las fotografías permanecen en el dispositivo y nunca se envían al servidor.
- Sin dependencias nuevas; sin commit, push ni despliegue.
- No cambies el resultado de las plantillas y modelos existentes (las 29 combinaciones libres —incluida M04— y
  los modelos ya presentes deben producir PNG idénticos byte a byte).
- Documenta el modelo en docs/modelos/evento-inscripcion.md y actualiza DESIGN.md y docs/estudio-redes.md.

VERIFICACIÓN
Instrucciones para quien implemente:
1. Ejecutar npm run build, npm run typecheck y npm run lint y confirmar código 0 en los tres.
2. En Chrome sobre 127.0.0.1:3103, usando el botón real «Descargar PNG» (guardando las pruebas en
   C:\Users\balle\AppData\Local\Temp\estudio-redes-audit):
   - Caso completo «Convivencia en El Rocío» en lámina única 4:5 (con foto y sin foto): 3 grupos de precios con
     y sin autobús, horarios de salida y vuelta, forma y lugar de pago y fecha límite.
   - Aplicación y retirada de los tres sellos de estado (Aplazado, Cancelado / Cancelada, Completo) comprobando
     que se aplican sin rehacer la pieza ni perder datos.
   - Caso extenso que desborda una lámina: comprobar aviso claro, sugerencia de carrusel y bloqueo de descarga;
     cambiar al carrusel de dos láminas conservando todos los datos y descargar ambas láminas con paginación
     01 | 02 y 02 | 02.
   - Casos límite: evento sin autobús (columna omitida limpiamente), campos opcionales vacíos, fechas con cambio
     de mes/año, y edición manual + «Restaurar texto del modelo» con teclado y foco.
   - Contraste ≥ 4,5:1 de todos los textos (sobre papel, arena, banda burdeos y sello de estado) con el método
     de la auditoría de DESIGN.md.
   - Miniatura visible en la galería con su etiqueta de destino «Publicación» y verificación de que el modelo no
     ofrece 9:16.
   - Regresión: las 29 combinaciones libres (especialmente M04) y los modelos existentes idénticos byte a byte.
   - Hoja de contactos con todos los casos.

ENTREGA
Responde en castellano: archivos creados y modificados, decisiones de diseño (maquetación de la tabla de
precios, diseño y colocación del sello de estado y reparto entre las dos láminas del carrusel), resultado de
build/typecheck/lint, tabla de casos con resultado observado, ruta de la hoja de contactos y lo que no hayas
podido verificar.

DECISIONES TOMADAS (2 de diciembre de 2026)
- El sello de estado se imprime en las dos láminas del carrusel, por si alguien reenvía una suelta.
