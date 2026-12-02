Añade el modelo «Crónica» a la galería del Estudio de Redes de la Sagrada Cena de Sevilla.

PROYECTO
C:\Users\balle\Documents\Proyectos\sagrada-cena-estudio-redes

ANTES DE EMPEZAR
1. Lee AGENTS.md, DESIGN.md y la skill .agents/skills/sagrada-cena-design/SKILL.md.
2. Lee docs/modelos/catalogo-necesidades.md (punto «Crónica» y sección «Destino de cada modelo»),
   docs/modelos/agenda-semanal.md (registro de modelos, series de varias láminas y «Restaurar texto del modelo»)
   y el código de src/components/social-studio (model.ts, modelos.ts, render.ts, SocialStudio.tsx y
   ModelThumbnail.tsx). Revisa cómo dibujan fotografía a sangre y paginación M01, M03 y M05 en render.ts;
   reutiliza el motor existente sin duplicarlo ni alterar las variantes previas.

QUÉ ES
Una pieza fotográfica para resumir un acto ya celebrado (convivencia con una banda, visita, acto de juventud,
presentación, besapiés o actividad de hermandad). A diferencia de M01 «Foto a sangre» (que cubre media foto con
un degradado para texto largo), aquí la fotografía se muestra limpia y sin velo en su mayor parte, y la
información se concentra en una banda inferior burdeos sólida (referencia de estructura, no de estilo; manda
DESIGN.md):
- Fotografía a sangre ocupando todo el ancho del lienzo (1080 px) hasta la banda inferior, con encuadre cover
  ajustable (zoom y posición vertical) y sin deformar.
- Banda inferior burdeos (--color-burgundy-band #800020) con esquinas rectas (border-radius: 0) y filete
  superior fino en oro (--color-gold) que separa limpiamente la foto del pie informativo.
- Dentro de la banda inferior, respetando la zona segura (x: 80–1000, y hasta 1278):
  - Título de la crónica en Cinzel blanco (--color-white), conciso (una o dos líneas).
  - Fecha generada en castellano («Domingo 15 de noviembre») en Cormorant Garamond cursiva u oro claro
    (--color-gold-light), con contraste ≥ 4,5:1 sobre la banda burdeos.
  - Firma institucional abajo (Escudo | Sagrada / Cena / Sevilla y filete dorado) y crédito fotográfico opcional
    («Foto: …»).
- Carrusel opcional de hasta 5 fotografías:
  - La banda inferior burdeos con título y fecha aparece únicamente en la primera lámina (portada).
  - Las fotografías 2 a 5 se muestran a sangre sin la banda de título y fecha, dejando el protagonismo completo
    a la imagen.
  - Cuando hay entre 2 y 5 fotos, se añade la paginación oficial (01 | NN … NN | NN) en la posición exacta de
    DESIGN.md (x=1000, Lato 26 px, centrada verticalmente con el pie). En las láminas 2 a 5, si se pinta
    paginación o crédito fotográfico sobre la fotografía, incluir una protección discreta en el borde inferior
    (degradado muy corto en --color-burgundy-deep o --color-chapel, sin banda de título) que asegure contraste
    ≥ 4,5:1 sea cual sea la foto; si solo hay 1 foto, no se pinta paginación.

VARIANTES Y FORMATOS
- Destino: Publicación.
- Formato único: Publicación 4:5 (1080×1350, zona segura x: 80–1000, y: 72–1278). No ofrece 9:16.
- Número de láminas dinámico: de 1 a 5 fotografías.
  - Con 1 foto: publicación individual con la banda inferior burdeos, sin paginación.
  - Con 2 a 5 fotos: carrusel donde la lámina 1 es la portada con banda inferior burdeos y las láminas 2 a 5
    son fotografías a sangre sin banda.
- Nombres de descarga ordenados: AAAA-MM-DD_Cronica_4-5.png cuando hay una sola foto, y
  AAAA-MM-DD_Cronica_01-portada.png, AAAA-MM-DD_Cronica_02-foto.png … hasta 05-foto.png en carrusel.

DATOS Y EDICIÓN
- Datos de portada (lámina 1):
  - Título de la crónica (editable, p. ej. «Convivencia con la Banda de Música»).
  - Fecha del acto: selector de fecha que genera el texto en castellano sin año («Domingo 15 de noviembre»),
    editable a mano. Al cambiar el selector, solo se recalcula si aún coincide con la fecha generada anterior;
    si se editó manualmente, se conserva y se avisa en el estado.
- Gestión del carrusel de fotos (1 a 5):
  - Botón para añadir fotografías adicionales hasta un máximo de 5 y control para retirar cualquier foto
    adicional sin perder las demás (con selector de láminas «1 · Portada», «2 · Foto 2», etc.).
  - Cada lámina guarda de forma independiente su fotografía local (JPG, PNG o WebP hasta 20 MB, sin subir al
    servidor), su encuadre (zoom y posición vertical) y su crédito fotográfico opcional (ofreciendo aplicar el
    mismo crédito a todas si las fotos son del mismo autor, sin impedir editarlo por lámina).
  - Ninguna lámina sin fotografía puede descargarse: validar cada lámina antes de exportar y avisar con claridad
    si falta alguna foto.
- Todos los textos son editables a mano e incluyen «Restaurar texto del modelo» cuando cambian respecto al valor
  del modelo (con nombre accesible que identifique el campo, activable con teclado y devolviendo el foco).
- Título largo: reducir el tamaño dentro de un mínimo legible sin ensanchar desproporcionadamente la banda ni
  partir palabras ni salirse de la zona segura; si aun así no cabe, avisar y bloquear la descarga.
- Miniatura en la galería «Empieza con un modelo» renderizada con el mismo motor Canvas, con su etiqueta de
  destino («Publicación»).

RESTRICCIONES
- Colores exclusivamente de src/styles/variables.css; fuentes de public/fonts; interfaz, comentarios y
  documentación en castellano; «Sagrada Cena», nunca «La Sagrada Cena».
- Todo en el navegador: las fotografías permanecen en el dispositivo y nunca se envían al servidor.
- Sin dependencias nuevas; sin commit, push ni despliegue.
- No cambies el resultado de las plantillas y modelos existentes (las 29 combinaciones libres y los modelos ya
  presentes deben producir PNG idénticos byte a byte).
- Documenta el modelo en docs/modelos/cronica.md y actualiza DESIGN.md y docs/estudio-redes.md.

VERIFICACIÓN
Instrucciones para quien implemente:
1. Ejecutar npm run build, npm run typecheck y npm run lint y confirmar código 0 en los tres.
2. En Chrome sobre 127.0.0.1:3103, usando el botón real «Descargar PNG» (guardando las pruebas en
   C:\Users\balle\AppData\Local\Temp\estudio-redes-audit):
   - Crónica de 1 foto (1080×1350) con caso tipo «Convivencia con la Banda de Música · Domingo 15 de noviembre»,
     verificando la banda inferior burdeos, la ausencia de paginación y la tinta dentro de la zona segura.
   - Carrusel completo de 5 fotos: comprobar que la banda inferior burdeos con título y fecha aparece únicamente
     en la lámina 1, que cada lámina conserva su foto, encuadre y crédito propios, y que la paginación 01 | 05 a
     05 | 05 es correcta.
   - Retirar una foto intermedia (p. ej. pasar de 4 a 3 fotos) y comprobar que se actualizan los números de
     lámina y paginación sin perder los datos ni los encuadres del resto.
   - Casos límite: título largo (60 caracteres), fecha editada manualmente + cambio de selector (con cambio de
     mes y año), restauración con «Restaurar texto del modelo» (teclado y foco) y lámina sin foto bloqueada.
   - Contraste ≥ 4,5:1 de todos los textos sobre la banda burdeos y de la paginación/crédito en las láminas 2 a
     5 sobre fotografía clara y oscura, con el método de la auditoría de DESIGN.md.
   - Miniatura visible en la galería con su etiqueta de destino «Publicación» y verificación de que el modelo no
     ofrece 9:16.
   - Regresión: las 29 combinaciones libres y los modelos existentes idénticos byte a byte.
   - Hoja de contactos con todos los casos.

ENTREGA
Responde en castellano: archivos creados y modificados, decisiones de diseño (altura y jerarquía de la banda
inferior burdeos, tratamiento del pie en las láminas 2 a 5 y gestión de múltiples fotografías en memoria),
resultado de build/typecheck/lint, tabla de casos con resultado observado, ruta de la hoja de contactos y lo que
no hayas podido verificar.

DECISIONES TOMADAS (2 de diciembre de 2026)
- En las fotos 2 a 5 del carrusel solo se pinta la paginación (y el crédito si existe); sin firma.
