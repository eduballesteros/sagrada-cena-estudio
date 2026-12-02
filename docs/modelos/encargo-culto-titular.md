Añade el modelo «Culto con Titular» a la galería del Estudio de Redes de la Sagrada Cena de Sevilla.

PROYECTO
C:\Users\balle\Documents\Proyectos\sagrada-cena-estudio-redes

ANTES DE EMPEZAR
1. Lee AGENTS.md, DESIGN.md y la skill .agents/skills/sagrada-cena-design/SKILL.md.
2. Lee docs/modelos/catalogo-necesidades.md (punto «Culto con Titular» y sección «Destino de cada modelo»),
   docs/modelos/agenda-semanal.md (cómo se registran los modelos, los orígenes de texto y «Restaurar texto del
   modelo») y el código de src/components/social-studio (model.ts, modelos.ts, render.ts, SocialStudio.tsx,
   ModelThumbnail.tsx, fondos.ts y velos.ts). Reutiliza el motor existente y la lógica de M01 «Foto a sangre» y
   del velo de tres niveles; no dupliques motores ni alteres M01 libre.

QUÉ ES
Una pieza fotográfica para anunciar un culto o acto presidido por uno de los Sagrados Titulares (reposición al
culto, devoto besapiés, besamanos, triduo, función solemne, veneración o vía crucis). Parte de la estructura de
M01 «Foto a sangre», convertida en un modelo guiado con campos específicos y fecha generada (referencia de
estructura, no de estilo; manda DESIGN.md):
- Fotografía del Titular a sangre con el velo burdeos de tres niveles de velos.ts (Sutil, Medio por defecto y
  Marcado), que garantiza contraste ≥ 4,5:1 en toda la zona de lectura.
- Título del acto en cursiva real (Cormorant Garamond cursiva o Lato cursiva, según jerarquía de DESIGN.md),
  p. ej. «Reposición al culto».
- Advocación del Sagrado Titular en protagonista tipográfico (Cinzel en capitales romanas), p. ej. «Santísimo
  Cristo de la Humildad y Paciencia».
- Fecha generada en castellano («Jueves 3 de diciembre») y hora («18:00 h») claras y legibles.
- Iglesia o lugar del culto («Iglesia de Nuestra Señora de Consolación · Los Terceros»).
- Firma institucional abajo dentro de la zona segura (Escudo | Sagrada / Cena / Sevilla y filete dorado) y
  crédito fotográfico opcional («Foto: …»).

VARIANTES Y FORMATOS
- Destino: Publicación e Historia.
- Formatos: Publicación 4:5 (1080×1350, zona segura x: 80–1000, y: 72–1278) e Historia 9:16 (1080×1920, zona
  segura x: 80–1000, y: 250–1580).
- Cada formato tiene su propia composición, no un estiramiento de la otra:
  - En 4:5, el bloque de texto arranca sobre la mitad inferior velada (coherente con el 42 % de M01) dejando
    respirar el rostro y la talla del Titular en la parte superior.
  - En 9:16, la composición respeta las zonas tapadas por la cabecera y la barra de respuesta de Instagram
    (y: 250–1580), ajusta el inicio del degradado y del bloque de texto, emplea cuerpos ligeramente mayores
    para lectura rápida en pantalla móvil y evita cualquier elemento de texto o firma fuera de la zona segura.
- Al abrir el modelo, ofrece ambas láminas («1 · Publicación 4:5» y «2 · Historia 9:16») compartiendo los datos
  del culto para no escribirlos dos veces, con nombres de descarga claros (por ejemplo,
  AAAA-MM-DD_Culto-titular_01-publicacion.png y AAAA-MM-DD_Culto-titular_02-historia.png). Si la fotografía
  necesita distinto recorte vertical entre 4:5 y 9:16, permite ajustar el encuadre (zoom y posición vertical) por
  lámina o documenta el comportamiento elegido.

DATOS Y EDICIÓN
- Campos guiados:
  - Título del acto: editable, con valor inicial orientativo o sugerencias frecuentes editables («Reposición al
    culto», «Devoto besapiés», «Devoto besamanos», «Solemne Triduo», «Función Solemne», «Solemne Veneración»).
  - Titular: lista editable con las cuatro advocaciones oficiales exactas de DESIGN.md y titulares.ts («Señor de
    la Sagrada Cena», «Santísimo Cristo de la Humildad y Paciencia», «Nuestra Señora del Subterráneo», «Nuestra
    Señora de la Encarnación»), sin impedir escribir otra forma aprobada.
  - Fecha: selector de fecha que genera el texto en castellano sin año («Jueves 3 de diciembre»), editable a
    mano. Al cambiar la fecha del selector, solo se recalcula si aún coincide con la generada anterior; si se
    editó a mano, se conserva y se avisa en el estado.
  - Hora: texto corto con formato uniforme («18:00 h»); opcional.
  - Iglesia / lugar: precargado con la sede canónica («Iglesia de Nuestra Señora de Consolación · Los Terceros»)
    y sugerencias editables («Capilla Sacramental de Los Terceros», «Santa Iglesia Catedral»), sin impedir
    escribir otro lugar.
  - Fotografía del Titular (carga local en el navegador o archivo oficial disponible en el estudio), zoom,
    posición vertical, velo burdeos de tres niveles (Sutil, Medio, Marcado) y crédito fotográfico opcional.
- Todos los textos son editables a mano e incluyen el botón «Restaurar texto del modelo» cuando cambian
  respecto al valor del modelo (con nombre accesible que identifique el campo, activable con teclado y que
  devuelva el foco al campo).
- Los campos opcionales vacíos (hora o iglesia) no se pintan y la composición se reequilibra verticalmente.
- Textos largos (título del acto o advocación extensa): reducir el tamaño dentro de un mínimo legible sin partir
  palabras ni salirse de la zona segura; si aun así no cabe, avisar claramente y bloquear la descarga.
- Miniatura en la galería «Empieza con un modelo» renderizada con el mismo motor Canvas, mostrando su etiqueta
  de destino («Publicación · Historia» o las etiquetas «Publicación» e «Historia», coherente con el resto de la
  galería).

RESTRICCIONES
- Colores exclusivamente de src/styles/variables.css; fuentes de public/fonts; interfaz, comentarios y
  documentación en castellano; «Sagrada Cena», nunca «La Sagrada Cena».
- Todo en el navegador: las fotografías permanecen en el dispositivo y nunca se envían al servidor.
- Sin dependencias nuevas; sin commit, push ni despliegue.
- No cambies el resultado de las plantillas y modelos existentes (las 29 combinaciones libres —incluida M01— y
  los modelos ya presentes deben producir PNG idénticos byte a byte).
- Documenta el modelo en docs/modelos/culto-titular.md y actualiza DESIGN.md y docs/estudio-redes.md.

VERIFICACIÓN
Instrucciones para quien implemente:
1. Ejecutar npm run build, npm run typecheck y npm run lint y confirmar código 0 en los tres.
2. En Chrome sobre 127.0.0.1:3103, usando el botón real «Descargar PNG» (guardando las pruebas en
   C:\Users\balle\AppData\Local\Temp\estudio-redes-audit):
   - Caso de referencia «Reposición al culto · Santísimo Cristo de la Humildad y Paciencia · Jueves 3 de
     diciembre · 18:00 h · Iglesia de Nuestra Señora de Consolación · Los Terceros» en 4:5 (1080×1350) y 9:16
     (1080×1920), verificando que cada formato aplica su composición propia y toda la tinta queda dentro de su
     zona segura.
   - Comprobación con los cuatro Sagrados Titulares de la lista editable (en especial la advocación más larga) y
     con un texto libre de Titular.
   - Los tres niveles de velo (Sutil, Medio, Marcado) con cálculo de contraste ≥ 4,5:1 de todos los textos
     mediante el método de la auditoría de DESIGN.md.
   - Casos límite: título del acto largo (60 caracteres), hora vacía, iglesia vacía, edición manual de fecha y
     cambio de selector (incluyendo cambio de mes y de año), y restauración con «Restaurar texto del modelo»
     probando teclado y devolución de foco.
   - Miniatura visible en la galería con su etiqueta de destino correcta.
   - Regresión: las 29 combinaciones libres (especialmente M01) y los modelos existentes idénticos byte a byte.
   - Hoja de contactos con todos los casos.

ENTREGA
Responde en castellano: archivos creados y modificados, decisiones de diseño (en particular las diferencias de
composición entre 4:5 y 9:16 y la tipografía del título del acto), resultado de build/typecheck/lint, tabla de
casos con resultado observado, ruta de la hoja de contactos y lo que no hayas podido verificar.

DECISIONES TOMADAS (2 de diciembre de 2026)
- Cada formato (4:5 y 9:16) guarda su propio encuadre de la foto.
