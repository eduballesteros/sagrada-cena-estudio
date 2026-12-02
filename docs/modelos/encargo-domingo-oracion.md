Añade el modelo «Domingo y oración» a la galería del Estudio de Redes de la Sagrada Cena de Sevilla.

PROYECTO
C:\Users\balle\Documents\Proyectos\sagrada-cena-estudio-redes

ANTES DE EMPEZAR
1. Lee AGENTS.md, DESIGN.md y la skill .agents/skills/sagrada-cena-design/SKILL.md.
2. Lee docs/modelos/catalogo-necesidades.md (punto «Tiempo litúrgico y oración» y sección «Destino de cada
   modelo»), docs/modelos/agenda-semanal.md (registro de modelos, orígenes de texto y «Restaurar texto del
   modelo») y el código de src/components/social-studio (model.ts, modelos.ts, render.ts, SocialStudio.tsx,
   ModelThumbnail.tsx, fondos.ts y velos.ts). Revisa en especial cómo compone M05 «Frase / Evangelio» (variantes
   «Burdeos patrimonial» y «Crema con rombo»); reutiliza el motor, la galería de fondos y el velo de tres
   niveles sin duplicar motores ni alterar M05 libre.

QUÉ ES
Una pieza sobria de oración y tiempo litúrgico para domingos y fiestas señaladas (por ejemplo, «Primer Domingo
de Adviento»). Se apoya exclusivamente en la tipografía, los filetes y el rombo de DESIGN.md —y, de forma
opcional, en un fondo patrimonial de fondos.ts con el velo burdeos de velos.ts—. No lleva imágenes generadas,
velas ilustradas, coronas ni iconos ajenos a la identidad:
- Tiempo litúrgico como antetítulo (Lato 700 en mayúsculas con tracking amplio): Adviento, Navidad, Cuaresma,
  Pascua o Tiempo Ordinario. El color litúrgico se aplica solo si existe en src/styles/variables.css (por
  ejemplo, superficie clara --color-paper o --color-white en Navidad y Pascua); para los tiempos cuyo color
  litúrgico no existe en variables.css (Adviento, Cuaresma, Tiempo Ordinario), se mantiene la paleta
  corporativa y se usa filete en --color-gold (nunca texto en --color-gold sobre claro).
- Título del domingo o fiesta en Cinzel («Primer Domingo de Adviento»).
- Ornamento separador de cita (rombo sólido o filete fino en --color-gold, según DESIGN.md).
- Cita bíblica en Cormorant Garamond cursiva con su referencia en Lato 700 («Jeremías 33, 14»).
- Oración opcional debajo de la cita, claramente diferenciada en jerarquía y ritmo de lectura.
- Firma institucional abajo dentro de la zona segura (Escudo | Sagrada / Cena / Sevilla y filete en
  --color-gold).

VARIANTES Y FORMATOS
- Destino: Publicación e Historia (el campo de destino y el filtro de la galería se implementan en una tarea
  común previa; este modelo declara su destino en el registro).
- Variantes visuales (coherentes con M05):
  1. «Crema editorial»: fondo --color-paper, texto en --color-ink, titular y referencia en --color-burgundy,
     filetes y rombo en --color-gold, metadatos en --color-muted.
  2. «Burdeos patrimonial»: fondo --color-burgundy-band con degradado hacia --color-burgundy-deep, opción de
     fondo patrimonial de fondos.ts (o burdeos liso) y velo de tres niveles de velos.ts (Sutil, Medio por
     defecto, Marcado), texto en --color-white o --color-on-dark, antetítulo y acento en --color-gold-light,
     filetes en --color-gold.
- Formatos: Publicación 4:5 (1080×1350, zona segura x: 80–1000, y: 72–1278) e Historia 9:16 (1080×1920, zona
  segura x: 80–1000, y: 250–1580), cada una con composición propia (no un estiramiento de la otra: en 9:16,
  respeto estricto de las zonas tapadas por Instagram, cuerpos ligeramente mayores y mayor aire vertical).
- Carrusel de dos láminas en 4:5 cuando el texto sea largo (o activable manualmente):
  - Lámina 1 («01 · Cita»): tiempo litúrgico, título del domingo o fiesta, cita bíblica y referencia;
    paginación 01 | 02 en la posición oficial de DESIGN.md (x=1000, Lato 26 px, centrada con el escudo).
  - Lámina 2 («02 · Oración»): título recordatorio, texto completo de la oración y cierre opcional; paginación
    02 | 02.
  - En Historia 9:16, si la cita y la oración no caben juntas al mínimo legible, avisar claramente y proponer
    acortar la oración o dejar solo la cita en la historia (sin recortar nunca el texto).
- Si se usa fondo patrimonial propio en lugar de un fondo del catálogo, cada formato (4:5 y 9:16) guarda su
  propio encuadre de imagen.
- Nombres de descarga claros: AAAA-MM-DD_Domingo-oracion_01-publicacion.png y
  AAAA-MM-DD_Domingo-oracion_02-historia.png (o _01-cita.png y _02-oracion.png en carrusel 4:5).

DATOS Y EDICIÓN
- Campos guiados:
  - Tiempo litúrgico: selector (Adviento, Navidad, Cuaresma, Pascua, Tiempo Ordinario) editable a mano por si
    procede una solemnidad o fiesta concreta.
  - Título del domingo o fiesta (p. ej. «Primer Domingo de Adviento»).
  - Cita bíblica (cuadro multilínea).
  - Referencia bíblica (p. ej. «Jeremías 33, 14»).
  - Oración (cuadro multilínea opcional).
- Conmutador para 4:5 «Una lámina / Carrusel de dos láminas (cita y oración)» que conserva todos los textos al
  cambiar de modo.
- Selector de variante visual («Crema editorial» / «Burdeos patrimonial») y, en «Burdeos patrimonial», acceso a
  la galería de fondos de fondos.ts (con opción de fondo liso) y al velo de tres niveles de velos.ts.
- Todos los textos son editables a mano e incluyen el botón «Restaurar texto del modelo» cuando cambian respecto
  al valor del modelo (con nombre accesible que identifique el campo, activable con teclado y devolviendo el
  foco al campo).
- Los campos opcionales vacíos (como la oración o la referencia) no se pintan y la composición se reequilibra
  verticalmente.
- Desbordamiento: reducir tamaños de forma ordenada hasta un mínimo legible sin partir palabras ni salirse de la
  zona segura. Si en 4:5 de una lámina no cabe al mínimo, no recortar: avisar claramente, proponer activar el
  carrusel de dos láminas y bloquear la descarga de la lámina desbordada.
- Miniatura en la galería «Empieza con un modelo» renderizada con el mismo motor Canvas, con su destino
  (Publicación e Historia).

RESTRICCIONES
- Colores exclusivamente de src/styles/variables.css; fuentes de public/fonts; interfaz, comentarios y
  documentación en castellano; «Sagrada Cena», nunca «La Sagrada Cena».
- Prohibido generar imágenes, velas ilustradas, iconos o adornos fuera de DESIGN.md; esquinas rectas
  (border-radius: 0).
- Todo en el navegador; sin dependencias nuevas; sin commit, push ni despliegue.
- No cambies el resultado de las plantillas y modelos existentes (las 29 combinaciones libres —incluida M05— y
  los modelos ya presentes deben producir PNG idénticos byte a byte).
- Documenta el modelo en docs/modelos/domingo-oracion.md y actualiza DESIGN.md y docs/estudio-redes.md.

VERIFICACIÓN
Instrucciones para quien implemente:
1. Ejecutar npm run build, npm run typecheck y npm run lint y confirmar código 0 en los tres.
2. En Chrome sobre 127.0.0.1:3103, usando el botón real «Descargar PNG» (guardando las pruebas en
   C:\Users\balle\AppData\Local\Temp\estudio-redes-audit):
   - Caso de referencia «Adviento · Primer Domingo de Adviento · cita de Jeremías 33, 14 · oración» en 4:5
     (1080×1350) y 9:16 (1080×1920), tanto en variante «Crema editorial» como en «Burdeos patrimonial» (liso y
     con fondo patrimonial en los tres niveles de velo).
   - Comprobación de los cinco tiempos litúrgicos verificando que solo se usan colores de variables.css y filete
     en --color-gold cuando el color litúrgico no está en la paleta.
   - Caso de texto largo que desborda una lámina 4:5: comprobar aviso claro, sugerencia de carrusel y bloqueo de
     descarga; activar el carrusel de dos láminas (01 | 02 cita y 02 | 02 oración) conservando todos los textos
     y descargar ambas láminas.
   - Casos límite: oración vacía, referencia vacía, título largo, edición manual + «Restaurar texto del modelo»
     (teclado y devolución de foco) y tinta dentro de las zonas seguras de 4:5 y 9:16.
   - Contraste ≥ 4,5:1 de todos los textos sobre todas las superficies y velos con el método de la auditoría de
     DESIGN.md.
   - Miniatura visible en la galería con su destino correcto.
   - Regresión: las 29 combinaciones libres (especialmente M05) y los modelos existentes idénticos byte a byte.
   - Hoja de contactos con todos los casos.

ENTREGA
Responde en castellano: archivos creados y modificados, decisiones de diseño (tratamiento de los tiempos
litúrgicos dentro de variables.css, diferencias entre 4:5 y 9:16 y reparto del carrusel cita/oración), resultado
de build/typecheck/lint, tabla de casos con resultado observado, ruta de la hoja de contactos y lo que no hayas
podido verificar.

DECISIONES TOMADAS (2 de diciembre de 2026)
- En historia 9:16, si el texto es largo, se generan dos historias seguidas (cita y oración), igual que el carrusel de 4:5, con nombres de descarga ordenados.
