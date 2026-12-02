Añade el modelo «Campaña» a la galería del Estudio de Redes de la Sagrada Cena de Sevilla.

PROYECTO
C:\Users\balle\Documents\Proyectos\sagrada-cena-estudio-redes

ANTES DE EMPEZAR
1. Lee AGENTS.md, DESIGN.md y la skill .agents/skills/sagrada-cena-design/SKILL.md.
2. Lee docs/modelos/catalogo-necesidades.md (punto «Campaña o venta» y sección «Destino de cada modelo»),
   docs/modelos/agenda-semanal.md (registro de modelos, orígenes de texto y «Restaurar texto del modelo») y el
   código de src/components/social-studio (model.ts, modelos.ts, render.ts, SocialStudio.tsx,
   ModelThumbnail.tsx, fondos.ts y velos.ts). Reutiliza el motor existente, la carga local de imágenes, la
   galería de fondos y el velo de tres niveles; no dupliques motores ni alteres plantillas existentes.

QUÉ ES
Una pieza institucional para campañas de la Hermandad: Lotería de Navidad, bolsa de caridad, recogida de
alimentos o campañas benéficas estacionales. Mantiene la sobriedad editorial de DESIGN.md sin estética comercial
ni cajas pesadas:
- Escudo de la Hermandad bien proporcionado (respetando el espacio libre del 25 % de su ancho) y antetítulo de
  la campaña (p. ej. «Lotería de Navidad» o «Bolsa de Caridad»).
- Lema grande en Cinzel, protagonista y legible a primera vista.
- Bloque claro de datos prácticos separado con filetes finos (--color-gold, --color-line o --color-line-on-dark,
  según la superficie): dato destacado opcional (p. ej. número de lotería), precio o donativo, dónde adquirirla
  o entregar y fechas u horario.
- Fotografía o imagen local opcional (por ejemplo, el décimo de lotería o una foto de la campaña), cargada
  únicamente en el navegador; sin imagen, el espacio se reequilibra para dar más aire al escudo, al lema y a los
  datos prácticos.
- Firma institucional abajo dentro de la zona segura (Escudo | Sagrada / Cena / Sevilla) y crédito fotográfico
  opcional si se incluye fotografía.

VARIANTES Y FORMATOS
- Destino: Publicación e Historia (el campo de destino y el filtro de la galería se implementan en una tarea
  común previa; este modelo declara su destino en el registro).
- Variantes visuales:
  1. «Burdeos institucional»: fondo --color-burgundy-band hacia --color-burgundy-deep (liso o con fondo
     patrimonial de fondos.ts y velo de tres niveles de velos.ts), textos en --color-white y --color-on-dark,
     acentos en --color-gold-light y filetes en --color-gold. Indicada para Lotería de Navidad y campañas
     solemnes.
  2. «Crema editorial»: fondo --color-paper, banda de apoyo en --color-wash si procede, titular y destacados en
     --color-burgundy, cuerpo en --color-ink, metadatos en --color-muted y filetes en --color-gold. Indicada
     para campañas de caridad o recogidas con varios datos prácticos.
- Formatos: Publicación 4:5 (1080×1350, zona segura x: 80–1000, y: 72–1278) e Historia 9:16 (1080×1920, zona
  segura x: 80–1000, y: 250–1580), cada una con composición propia (en 9:16, mayor tamaño tipográfico, menor
  densidad y respeto estricto de las zonas superior e inferior de Instagram).
- Encuadre independiente por formato: cuando se carga una fotografía o imagen local (p. ej. un décimo), 4:5 y
  9:16 guardan cada uno su propio encuadre (zoom y posición vertical) para ajustar el recorte sin descolocar el
  otro formato.
- Al abrir el modelo, ofrece ambas láminas («1 · Publicación 4:5» y «2 · Historia 9:16») compartiendo los datos
  de la campaña, con nombres de descarga claros (AAAA-MM-DD_Campana_01-publicacion.png y
  AAAA-MM-DD_Campana_02-historia.png).

DATOS Y EDICIÓN
- Campos guiados:
  - Antetítulo / tipo de campaña: editable, con sugerencias frecuentes («Lotería de Navidad», «Bolsa de Caridad»,
    «Recogida de alimentos»).
  - Lema grande (editable).
  - Dato destacado opcional (p. ej. «N.º 41.230» para lotería; si se deja vacío, no se dibuja).
  - Precio o donativo opcional (p. ej. «Décimo 23 € · 3 € de donativo»).
  - Dónde adquirirla o entregar: editable, con sugerencias frecuentes («Mayordomía y Secretaría · Casa
    Hermandad», «Iglesia de Nuestra Señora de Consolación · Los Terceros»).
  - Fechas u horario (texto editable, p. ej. «Hasta el 18 de diciembre · M y J de 19:30 a 21:30 h»).
  - Nota breve opcional (p. ej. destino benéfico o productos más necesarios).
  - Fotografía o imagen local opcional (JPG, PNG o WebP hasta 20 MB, sin subir al servidor), con encuadre
    propio (zoom y posición vertical) guardado por formato (4:5 y 9:16), botón para retirarla y crédito
    fotográfico opcional.
- Todos los textos son editables a mano e incluyen «Restaurar texto del modelo» cuando cambian respecto al valor
  del modelo (con nombre accesible que identifique el campo, activable con teclado y devolviendo el foco).
- Los campos vacíos (número, precio, nota, imagen) no se pintan y la composición se reequilibra verticalmente.
- Desbordamiento: reducir tamaños ordenadamente hasta un mínimo legible sin partir palabras ni salirse de la
  zona segura; si aun así no cabe, avisar claramente y bloquear la descarga.
- Miniatura en la galería «Empieza con un modelo» renderizada con el mismo motor Canvas, con su destino
  (Publicación e Historia).

RESTRICCIONES
- Colores exclusivamente de src/styles/variables.css; fuentes de public/fonts; interfaz, comentarios y
  documentación en castellano; «Sagrada Cena», nunca «La Sagrada Cena».
- Esquinas rectas (border-radius: 0); sin cajas pesadas, pastillas ni adornos comerciales.
- Todo en el navegador: las imágenes permanecen en el dispositivo y nunca se envían al servidor.
- Sin dependencias nuevas; sin commit, push ni despliegue.
- No cambies el resultado de las plantillas y modelos existentes (las 29 combinaciones libres y los modelos ya
  presentes deben producir PNG idénticos byte a byte).
- Documenta el modelo en docs/modelos/campana.md y actualiza DESIGN.md y docs/estudio-redes.md.

VERIFICACIÓN
Instrucciones para quien implemente:
1. Ejecutar npm run build, npm run typecheck y npm run lint y confirmar código 0 en los tres.
2. En Chrome sobre 127.0.0.1:3103, usando el botón real «Descargar PNG» (guardando las pruebas en
   C:\Users\balle\AppData\Local\Temp\estudio-redes-audit):
   - Caso «Lotería de Navidad» (con número, precio, dónde adquirirla, fechas e imagen local del décimo) en 4:5
     (1080×1350) y 9:16 (1080×1920), comprobando que cada formato aplica su composición propia y conserva su
     propio encuadre de imagen al alternar entre ambos.
   - Caso «Bolsa de Caridad / Recogida de alimentos» sin imagen local y sin campo de número, en variante crema y
     en variante burdeos (con fondo liso y con fondo patrimonial + velos).
   - Casos límite: lema largo (60 caracteres), todos los campos opcionales vacíos, texto que desborda (aviso y
     descarga bloqueada), edición manual + «Restaurar texto del modelo» con teclado y foco.
   - Contraste ≥ 4,5:1 de todos los textos en ambas variantes y en los tres niveles de velo, con el método de la
     auditoría de DESIGN.md.
   - Miniatura visible en la galería con su destino correcto.
   - Regresión: las 29 combinaciones libres y los modelos existentes idénticos byte a byte.
   - Hoja de contactos con todos los casos.

ENTREGA
Responde en castellano: archivos creados y modificados, decisiones de diseño (encaje de la imagen opcional del
décimo sin deformar, jerarquía de los datos prácticos y diferencias entre 4:5 y 9:16), resultado de
build/typecheck/lint, tabla de casos con resultado observado, ruta de la hoja de contactos y lo que no hayas
podido verificar.

DECISIONES TOMADAS (2 de diciembre de 2026)
- La imagen opcional ofrece dos modos: «Encuadre» (cover con zoom y posición) y «Sin recortar» (contain, para décimos o carteles que deben verse enteros).
