Añade el modelo «Agenda diaria» a la galería del Estudio de Redes de la Sagrada Cena de Sevilla.

PROYECTO
C:\Users\balle\Documents\Proyectos\sagrada-cena-estudio-redes

ANTES DE EMPEZAR
1. Lee AGENTS.md, DESIGN.md y la skill .agents/skills/sagrada-cena-design/SKILL.md.
2. Lee docs/modelos/agenda-semanal.md, docs/modelos/catalogo-necesidades.md (punto «Agenda diaria») y el código
   de src/components/social-studio (model.ts, modelos.ts, render.ts, SocialStudio.tsx, ModelThumbnail.tsx y, si
   existe, fondos.ts con la galería de fondos y el velo de tres niveles).
3. Mira la referencia publicada: C:\Users\balle\Downloads\Hermandad\Historia de agenda diaria.png (1080×1920).
   Es referencia de estructura; manda DESIGN.md.

QUÉ ES
Una historia 9:16 (1080×1920) que se publica cada día. Estructura de arriba abajo:
- Cabecera «Agenda diaria» con el escudo pequeño a cada lado (o escudo y emblema parroquial, como en la agenda
  semanal; elige lo coherente con DESIGN.md y justifícalo).
- Fecha en oro y versalitas: «Martes 1 de diciembre».
- Bloques de título (oro) + texto (blanco), centrados:
  - «Templo abierto»: horario de ese día.
  - «Atención al hermano»: p. ej. «Hermano Mayor, Mayordomía y Secretaría · 19:30-21:30 h».
  - Cultos y actos del día (p. ej. «Santa Misa · 20:30 h»), uno o varios.
- Escudo grande abajo y la firma de la casa. Respeta las zonas seguras de historia (arriba y abajo).
- Fondo patrimonial con velo burdeos; usa la galería de fondos y el velo de tres niveles si ya existen.

DATOS Y EDICIÓN
- Selector de día (por defecto hoy). Al elegirlo:
  - La fecha se genera en castellano.
  - «Templo abierto» se rellena con el horario de ese día de la semana, interpretando el texto de la temporada
    elegida (temporadas en modelos.ts: «L: cerrado», «X-V: …», etc.). Si el día está cerrado, «Cerrado».
  - Los cultos se rellenan con las líneas de ese día de la agenda semanal cuando estén disponibles en la sesión.
  - «Atención al hermano» se precarga con un texto editable.
- Todo editable a mano, con «Restaurar texto del modelo», igual que en la agenda semanal. Los bloques vacíos
  no se pintan. El ajuste de tamaño debe mantener todo dentro de la zona segura y avisar si no cabe.
- Miniatura en la galería «Empieza con un modelo» con el mismo motor.

RESTRICCIONES
- Colores solo de src/styles/variables.css; fuentes de public/fonts; interfaz, comentarios y documentación en
  castellano; «Sagrada Cena», nunca «La Sagrada Cena».
- Todo en el navegador; sin dependencias nuevas; sin commit, push ni despliegue.
- No cambies el resultado de las plantillas y modelos existentes (PNG idénticos byte a byte).
- Documenta el modelo en docs/modelos/agenda-diaria.md y actualiza DESIGN.md y docs/estudio-redes.md.

VERIFICACIÓN
1. npm run build, npm run typecheck y npm run lint con código 0.
2. En Chrome sobre 127.0.0.1:3103 con el botón real «Descargar PNG» (pruebas en
   C:\Users\balle\AppData\Local\Temp\estudio-redes-audit):
   - PNG de 1080×1920 para un lunes (cerrado), un martes, un sábado y un domingo, en Invierno y en Verano.
   - El día con más cultos de la agenda del 30/11/2026 cabe sin salirse de la zona segura.
   - Ediciones manuales, restaurar y bloques vacíos.
   - Regresión: las 29 combinaciones y las láminas de la agenda semanal idénticas byte a byte.
   - Comparación lado a lado con la referencia publicada.

ENTREGA
Responde en castellano: archivos creados y modificados, decisiones de diseño, resultado de build/typecheck/lint,
tabla de casos con resultado observado, ruta de la comparación y lo que no hayas podido verificar.
