Añade el modelo «Evento externo» a la galería del Estudio de Redes de la Sagrada Cena de Sevilla.

PROYECTO
C:\Users\balle\Documents\Proyectos\sagrada-cena-estudio-redes

ANTES DE EMPEZAR
1. Lee AGENTS.md, DESIGN.md y la skill .agents/skills/sagrada-cena-design/SKILL.md.
2. Lee docs/modelos/catalogo-necesidades.md (punto «Evento externo o diocesano», «Observaciones de marca» y
   sección «Destino de cada modelo»), docs/modelos/agenda-semanal.md (registro de modelos, orígenes de texto y
   «Restaurar texto del modelo») y el código de src/components/social-studio (model.ts, modelos.ts, render.ts,
   SocialStudio.tsx, ModelThumbnail.tsx, fondos.ts y velos.ts). Reutiliza el motor existente y la carga local
   de imágenes; no dupliques motores ni alteres plantillas existentes.

QUÉ ES
Una pieza para difundir actos organizados por otras entidades en los que participa o colabora la Hermandad
(vigilia diocesana de adoración, visita guiada con una entidad cultural, donación de sangre, actos del Consejo
o de la parroquia). Mantiene la identidad visual de la Hermandad e incorpora un espacio regulado para el
logotipo de la entidad colaboradora:
- Entidad organizadora como antetítulo (Lato 700 en mayúsculas con tracking amplio, p. ej. «Archidiócesis de
  Sevilla» o «Centro de Transfusión Sanguínea»).
- Título del acto en Cinzel («Vigilia Diocesana de Adoración»).
- Fecha generada en castellano («Sábado 12 de diciembre») y hora («20:00 h») destacadas.
- Lugar del acto («Iglesia de Nuestra Señora de Consolación · Los Terceros» u otro editable).
- Texto breve opcional de dos o tres líneas con información práctica o de participación.
- Fotografía opcional de apoyo (cargada localmente en el navegador; sin foto, composición tipográfica limpia).
- Hueco reservado para el logotipo de la entidad colaboradora (subida local en el navegador, nunca al servidor),
  con jerarquía estricta respecto al escudo de la Hermandad, que siempre manda:
  - Posición: extremo derecho del pie, bajo el filete horizontal en --color-gold, alineado al margen derecho
    seguro (x=1000) y centrado verticalmente con el bloque de firma de la Hermandad (Escudo | Sagrada / Cena /
    Sevilla, que permanece inalterable a la izquierda).
  - Tamaño máximo: altura máxima de 84 px (el 75 % de los 112 px del escudo de la Hermandad, de modo que el
    escudo siempre domine visualmente) y anchura máxima de 280 px, encajado con proporción natural (contain),
    sin deformar ni recortar.
  - Separación mínima: al menos 160 px libres entre el extremo derecho de la firma de la Hermandad y el borde
    izquierdo del hueco del logotipo colaborador (además de respetar el espacio libre del 25 % del ancho
    alrededor del escudo según DESIGN.md). Si se coloca una etiqueta discreta («Organiza» / «Colabora») o un
    filete vertical fino (--color-line o --color-line-on-dark), mantener al menos 24 px de aire respecto al
    logotipo.
  - Contraste del logotipo: sobre variante clara (--color-paper), el logotipo se integra directamente; sobre
    variante oscura (--color-burgundy-band / --color-burgundy-deep), ofrecer una casilla opcional «Colocar el
    logotipo sobre fondo blanco» (superficie recta con border-radius: 0 en --color-white y relleno interno de
    12 px, manteniendo la altura total dentro de los 84 px máximos) para logotipos externos oscuros sin versión
    en blanco. Si no se carga logotipo, no se dibuja ningún recuadro ni marcador vacío.

VARIANTES Y FORMATOS
- Destino: Publicación e Historia (el campo de destino y el filtro de la galería se implementan en una tarea
  común previa; este modelo declara su destino en el registro).
- Variantes visuales:
  1. «Crema editorial» (predeterminada, porque integra limpiamente logotipos de terceros a color u oscuros):
     fondo --color-paper, titular en --color-burgundy, texto en --color-ink, metadatos en --color-muted, filetes
     en --color-gold y apoyo opcional en --color-wash.
  2. «Burdeos patrimonial»: fondo --color-burgundy-band hacia --color-burgundy-deep (liso o con fondo
     patrimonial de fondos.ts y velo de tres niveles de velos.ts), textos en --color-white y --color-on-dark,
     acentos en --color-gold-light y filetes en --color-gold.
- Formatos: Publicación 4:5 (1080×1350, zona segura x: 80–1000, y: 72–1278) e Historia 9:16 (1080×1920, zona
  segura x: 80–1000, y: 250–1580), cada una con composición propia (en 9:16, menor densidad de texto, cuerpos
  mayores y respeto de las zonas superior e inferior de Instagram, manteniendo la misma regla de tamaño máximo
  y separación del logotipo respecto al escudo).
- Encuadre independiente por formato: si se añade fotografía opcional, 4:5 y 9:16 guardan cada uno su propio
  encuadre (zoom y posición vertical); el logotipo colaborador se comparte entre ambos formatos sin deformarlo.
- Al abrir el modelo, ofrece ambas láminas («1 · Publicación 4:5» y «2 · Historia 9:16») compartiendo los datos
  del acto, con nombres de descarga claros (AAAA-MM-DD_Evento-externo_01-publicacion.png y
  AAAA-MM-DD_Evento-externo_02-historia.png).

DATOS Y EDICIÓN
- Campos guiados:
  - Entidad organizadora (editable, p. ej. «Archidiócesis de Sevilla»).
  - Título del acto (editable).
  - Fecha: selector de fecha que genera el texto en castellano sin año («Sábado 12 de diciembre»), editable a
    mano. Al cambiar el selector, solo se recalcula si aún coincide con la generada anterior; si se editó a
    mano, se conserva y se avisa en el estado.
  - Hora (formato uniforme «20:00 h», opcional).
  - Lugar: editable, con sugerencias frecuentes («Iglesia de Nuestra Señora de Consolación · Los Terceros»,
    «Casa Hermandad · Plaza Ponce de León», «Santa Iglesia Catedral»).
  - Texto breve opcional (dos o tres líneas).
  - Logotipo de la entidad colaboradora: carga local en el navegador (PNG, WebP o JPG hasta 20 MB, admitiendo
    transparencia y aplicando la misma validación segura de localImage que el resto del estudio), botón para
    retirarlo y, en variante burdeos, casilla opcional «Colocar el logotipo sobre fondo blanco».
  - Fotografía opcional (carga local en el navegador) con encuadre independiente por formato (4:5 y 9:16) y
    crédito fotográfico opcional.
- Todos los textos son editables a mano e incluyen «Restaurar texto del modelo» cuando cambian respecto al valor
  del modelo (con nombre accesible que identifique el campo, activable con teclado y devolviendo el foco).
- Los campos vacíos (hora, lugar, texto breve, logotipo o fotografía) no se pintan y la composición se
  reequilibra verticalmente.
- Desbordamiento: reducir tamaños ordenadamente hasta un mínimo legible sin partir palabras ni salirse de la
  zona segura; si aun así no cabe, avisar claramente y bloquear la descarga.
- Miniatura en la galería «Empieza con un modelo» renderizada con el mismo motor Canvas, con su destino
  (Publicación e Historia).

RESTRICCIONES
- Colores exclusivamente de src/styles/variables.css; fuentes de public/fonts; interfaz, comentarios y
  documentación en castellano; «Sagrada Cena», nunca «La Sagrada Cena».
- Esquinas rectas (border-radius: 0); nunca deformar el escudo de la Hermandad ni el logotipo colaborador.
- Todo en el navegador: tanto el logotipo colaborador como la fotografía opcional permanecen en el dispositivo
  y nunca se envían al servidor.
- Sin dependencias nuevas; sin commit, push ni despliegue.
- No cambies el resultado de las plantillas y modelos existentes (las 29 combinaciones libres y los modelos ya
  presentes deben producir PNG idénticos byte a byte).
- Documenta el modelo en docs/modelos/evento-externo.md y actualiza DESIGN.md y docs/estudio-redes.md.

VERIFICACIÓN
Instrucciones para quien implemente:
1. Ejecutar npm run build, npm run typecheck y npm run lint y confirmar código 0 en los tres.
2. En Chrome sobre 127.0.0.1:3103, usando el botón real «Descargar PNG» (guardando las pruebas en
   C:\Users\balle\AppData\Local\Temp\estudio-redes-audit):
   - Caso «Vigilia Diocesana de Adoración» con logotipo colaborador apaisado (ratio ancho, p. ej. 4:1) y caso
     «Campaña de donación de sangre» con logotipo cuadrado/vertical (ratio 1:1 o 1:2) en 4:5 (1080×1350) y 9:16
     (1080×1920), verificando en ambos que el logotipo no supera 84×280 px, no se deforma y conserva ≥ 160 px
     de separación respecto a la firma de la Hermandad.
   - Comprobación en variante «Crema editorial» y en variante «Burdeos patrimonial» (con y sin la opción de
     fondo blanco bajo el logotipo) y caso sin logotipo colaborador (sin recuadro vacío).
   - Comprobación con fotografía opcional verificando que 4:5 y 9:16 guardan cada uno su propio encuadre.
   - Casos límite: título largo (60 caracteres), hora y texto breve vacíos, cambio de fecha con cambio de mes y
     año, y edición manual + «Restaurar texto del modelo» con teclado y foco.
   - Contraste ≥ 4,5:1 de todos los textos en ambas variantes y velos con el método de la auditoría de
     DESIGN.md.
   - Miniatura visible en la galería con su destino correcto.
   - Regresión: las 29 combinaciones libres y los modelos existentes idénticos byte a byte.
   - Hoja de contactos con todos los casos.

ENTREGA
Responde en castellano: archivos creados y modificados, decisiones de diseño (reglas exactas del hueco del
logotipo colaborador en 4:5 y 9:16, tratamiento sobre variante oscura y relación visual con el escudo de la
Hermandad), resultado de build/typecheck/lint, tabla de casos con resultado observado, ruta de la hoja de
contactos y lo que no hayas podido verificar.

DECISIONES TOMADAS (2 de diciembre de 2026)
- Un solo logotipo colaborador por pieza, con una etiqueta editable encima («Colabora» por defecto; también «Organiza» o «En colaboración con»), que puede dejarse vacía.
