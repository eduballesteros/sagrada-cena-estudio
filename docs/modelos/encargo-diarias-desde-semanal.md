Permite sacar las agendas diarias de la semana desde la agenda semanal del Estudio de Redes de la Sagrada Cena de Sevilla.

PROYECTO
C:\Users\balle\Documents\Proyectos\sagrada-cena-estudio-redes

ANTES DE EMPEZAR
1. Lee AGENTS.md, DESIGN.md y la skill .agents/skills/sagrada-cena-design/SKILL.md.
2. Lee docs/modelos/agenda-semanal.md, docs/modelos/agenda-diaria.md y el código de src/components/social-studio
   (model.ts, modelos.ts, render.ts, SocialStudio.tsx, ModelThumbnail.tsx).

IDEA
La agenda semanal ya contiene todo lo que necesita cada agenda diaria: los siete días, sus cultos y actos y el
horario de apertura de la temporada. Comunicación prepara la semanal una vez y, a partir de ella, debe poder
sacar las siete historias diarias sin volver a escribir nada. La plantilla «Agenda diaria» suelta se mantiene
para días sueltos o cambios de última hora.

QUÉ HACER
- En la agenda semanal, una acción «Sacar agendas diarias» que crea las siete historias (lunes a domingo) de
  esa semana con el modelo «Agenda diaria»: fecha generada, «Templo abierto» según la temporada y el día,
  «Atención al hermano» y los cultos y actos de ese día tal como están escritos en la semanal (incluidas las
  ediciones manuales).
- Las siete quedan como láminas revisables en el editor, con un selector de día como el de las láminas de la
  agenda semanal. Cada una se puede editar por separado sin tocar la semanal; «Restaurar texto del modelo»
  vuelve a lo que dice la semanal.
- Si después se cambia la semanal, avisar de que las diarias ya sacadas no se han actualizado y ofrecer
  «Volver a sacar desde la semanal» (confirmando, porque se pierden las ediciones de las diarias).
- Descarga: cada día por separado y «Descargar las siete», con nombres claros y ordenables
  (p. ej. agenda-diaria-2026-12-01-martes.png). Sin dependencias nuevas; si se descargan una a una, avisar de que
  el navegador puede pedir permiso para varias descargas.
- El fondo y el nivel de velo elegidos se comparten con la semanal.
- Mismas reglas de ajuste que la agenda diaria: letra mínima, aviso y bloqueo de descarga si un día no cabe,
  señalando qué día.

RESTRICCIONES
- Colores solo de src/styles/variables.css; fuentes de public/fonts; interfaz, comentarios y documentación en
  castellano; «Sagrada Cena», nunca «La Sagrada Cena».
- Todo en el navegador; sin subida a servidor; sin commit, push ni despliegue.
- No cambies el resultado de las plantillas y modelos existentes (PNG idénticos byte a byte), incluida la
  «Agenda diaria» suelta.
- Actualiza docs/modelos/agenda-semanal.md, docs/modelos/agenda-diaria.md, DESIGN.md y docs/estudio-redes.md.

VERIFICACIÓN
1. npm run build, npm run typecheck y npm run lint con código 0.
2. En Chrome sobre 127.0.0.1:3103:
   - Con la semana del 30/11/2026, sacar las siete diarias: cada PNG (1080×1920) coincide en contenido con su
     día de la semanal y es idéntico byte a byte al que produce la «Agenda diaria» suelta con los mismos datos.
   - Edición de una diaria sin afectar a la semanal ni a las demás; restaurar.
   - Cambio posterior en la semanal: aviso y «Volver a sacar» con confirmación.
   - «Descargar las siete»: siete archivos con los nombres esperados.
   - Día que no cabe: aviso con el día señalado.
   - Regresión: 29 combinaciones, dos láminas semanales y casos de la agenda diaria idénticos byte a byte.
   - Hoja de contactos con las siete historias.

ENTREGA
En castellano: archivos creados y modificados, decisiones, resultado de build/typecheck/lint, tabla de casos
con resultado observado, ruta de la hoja de contactos y lo no verificado. No te detengas a preguntar; ante una
duda elige lo más conservador y documéntalo.
