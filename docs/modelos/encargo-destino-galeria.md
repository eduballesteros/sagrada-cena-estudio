Añade el destino (historia o publicación) a cada plantilla y modelo del Estudio de Redes de la Sagrada Cena
de Sevilla, con etiqueta y filtro en la galería.

PROYECTO
C:\Users\balle\Documents\Proyectos\sagrada-cena-estudio-redes

ANTES DE EMPEZAR
1. Lee AGENTS.md, DESIGN.md y la skill .agents/skills/sagrada-cena-design/SKILL.md.
2. Lee docs/modelos/catalogo-necesidades.md (sección «Destino de cada modelo»), docs/pendientes.md, las
   propuestas P08 y P10 de docs/auditorias/2026-12-02-mejora-codex.txt y el código de
   src/components/social-studio (model.ts, modelos.ts, render.ts, SocialStudio.tsx, ModelThumbnail.tsx).

QUÉ HACER
1. Registro: cada plantilla (M01–M06 y sus variantes) y cada modelo de la galería declara en un único sitio
   su destino: «Publicación» (4:5), «Historia» (9:16) o ambos, y el formato recomendado. Para M01–M06 elige
   el destino según DESIGN.md y el uso real (docs/modelos/catalogo-necesidades.md) y justifícalo en la entrega.
   Agenda semanal: publicación. Agenda diaria: historia.
2. Galería «Empieza con un modelo» y selector de plantillas: etiqueta visible «Publicación», «Historia» o
   ambas en cada tarjeta, y un filtro accesible (Todas / Publicación / Historia) que se recuerda mientras
   la pestaña siga abierta.
3. Formatos: el selector de formato solo ofrece los que corresponden al destino. Si un cambio de plantilla
   deja un formato no válido, pasa al recomendado y avísalo con un mensaje discreto.
4. Nombres de descarga (P10): incluyen modelo o plantilla, destino, fecha si la hay y formato, en minúsculas
   y sin espacios (p. ej. agenda-semanal-publicacion-2026-11-30-01.png, agenda-diaria-historia-2026-12-01.png).
   Mantén los nombres que ya usa «Descargar las siete» si encajan; documenta el patrón.
5. Separa en el código las medidas y zonas seguras de publicación y de historia (P08) sin cambiar ningún
   valor actual.

RESTRICCIONES
- Colores solo de src/styles/variables.css; fuentes de public/fonts; interfaz, comentarios y documentación en
  castellano; «Sagrada Cena», nunca «La Sagrada Cena».
- Todo en el navegador; sin dependencias nuevas; sin commit, push ni despliegue.
- Ningún PNG cambia: el contenido de las piezas debe ser idéntico byte a byte (solo cambian los nombres de
  archivo).
- Actualiza DESIGN.md, docs/estudio-redes.md, docs/guia-de-uso.md (sección de elegir plantilla) y marca el
  punto en docs/pendientes.md como resuelto.

VERIFICACIÓN
1. npm run build, npm run typecheck y npm run lint con código 0.
2. En Chrome sobre 127.0.0.1:3103 (pruebas fuera del repositorio, en la carpeta temporal de auditoría):
   - Cada plantilla y modelo muestra su etiqueta; el filtro funciona con teclado y ratón.
   - Una plantilla solo de historia no ofrece 4:5 y viceversa; el cambio forzado de formato avisa.
   - Nombres de descarga según el patrón en todas las plantillas y modelos.
   - Regresión: las 29 combinaciones, las dos láminas semanales y las agendas diarias idénticas byte a byte.

ENTREGA
En castellano: archivos creados y modificados, tabla de destino por plantilla con su justificación,
patrón de nombres, resultado de build/typecheck/lint, tabla de casos y lo no verificado. No te detengas a
preguntar; ante una duda elige lo más conservador y documéntalo.
