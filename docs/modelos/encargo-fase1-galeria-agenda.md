Implementa la fase 1 de la galería de modelos del Estudio de Redes de la Sagrada Cena de Sevilla.

PROYECTO
C:\Users\balle\Documents\Proyectos\sagrada-cena-estudio-redes

ANTES DE EMPEZAR
1. Lee AGENTS.md, DESIGN.md y la skill .agents/skills/sagrada-cena-design/SKILL.md.
2. Lee la especificación docs/modelos/agenda-semanal.md (fuente de verdad del modelo) y, como contexto, las propuestas P01, P02, P03 y P10 de docs/auditorias/2026-12-02-mejora-codex.txt.
3. Lee src/components/social-studio/model.ts, render.ts, SocialStudio.tsx y SocialStudio.module.css.
4. Si usas alguna API de Next.js, consulta antes node_modules/next/dist/docs.

OBJETIVO DE ESTA FASE
Que el equipo pueda elegir «Agenda semanal» en una galería, indicar el lunes de la semana y obtener un carrusel de 2 láminas listo para revisar y descargar, sin escribir fechas a mano. La composición definitiva de la lámina de agenda (día con varios actos, horario de apertura y emblema) es la FASE 2: no la implementes ahora.

1. Registro de modelos
- Crea src/components/social-studio/modelos.ts con un tipo de modelo extensible: id estable, nombre, descripción breve y una lista ordenada de láminas. Cada lámina declara plantilla, variante, formato, sufijo de nombre de archivo y los textos que aporta el modelo.
- Distingue en el tipo los textos FIJOS aprobados (los aporta el modelo) de los textos GENERADOS (p. ej. fechas) y de los PRECARGADOS revisables (actos habituales). Nada de esto es texto de ejemplo: F01 sigue vigente para los campos que el usuario debe rellenar.
- Registra de momento un solo modelo: «Agenda semanal», según docs/modelos/agenda-semanal.md.

2. Galería en el editor
- Añade, antes de «Composición», un paso «Empieza con un modelo» con tarjetas: «Agenda semanal» y «Empezar en blanco» (el flujo actual sin cambios).
- Cada tarjeta muestra una miniatura dibujada con el mismo motor (renderComposition sobre un canvas pequeño o escalado), el nombre y la descripción. Accesible con teclado, con foco visible y nombre accesible.
- Elegir un modelo con trabajo sin descargar en curso no debe destruirlo sin avisar: pide confirmación dentro de la página (no uses window.confirm ni alert).

3. Series de láminas
- Cuando el modelo tiene varias láminas, muestra encima de la vista previa un selector de láminas («1 · Portada», «2 · Semana») accesible (botones con aria-current o pestañas con roles correctos).
- Cada lámina conserva sus propios textos en memoria al cambiar entre ellas. El botón de descarga exporta la lámina activa.
- La numeración de M03 no interviene aquí (las láminas son M02).
- Nombre de descarga en series: AAAA-MM-DD_Agenda_01-portada.png y AAAA-MM-DD_Agenda_02-semana.png, donde la fecha es la del LUNES de la semana elegida (no la de hoy). Fuera de series, el nombre actual no cambia.

4. Modelo «Agenda semanal»
- Control «Semana que empieza el lunes…» (input type="date"). Si la fecha elegida no es lunes, ajústala al lunes de esa semana y dilo en un mensaje de estado; por defecto, el próximo lunes.
- Lámina 1 · Portada (M02 · Portada heráldica): titular «Agenda»; subtítulo generado en el campo de referencia:
  - meses distintos: «Del 30 de noviembre al 6 de diciembre»
  - mismo mes: «Del 1 al 7 de diciembre»
  - años distintos: «Del 29 de diciembre de 2026 al 4 de enero de 2027»
  Calcula las fechas en hora local, sin toISOString.
- Lámina 2 · Semana (provisional hasta la fase 2): usa la variante existente M02 · Agenda semanal con 7 filas, una por día, «Lunes 30 | …», con la cabecera generada desde la fecha y la descripción formada por las líneas habituales de ese día de docs/modelos/agenda-semanal.md unidas con « · ». Titular «Agenda semanal».
- Las líneas precargadas son editables. La descarga de la lámina 2 queda bloqueada hasta marcar «He revisado los actos de esta semana» (casilla junto al campo); cambiar la fecha o el contenido no desmarca la casilla, pero cambiar de semana sí.
- Si con las 7 filas el texto no cabe, el aviso existente debe seguir bloqueando la descarga: no recortes.

5. Portada heráldica más equilibrada (solo M02 · Portada heráldica)
- Al retirar el usuario de Instagram del pie, la mitad inferior queda vacía. Centra verticalmente el grupo escudo + titular + subtítulo en el espacio entre el margen superior y el filete del pie, y aumenta el escudo para que la pieza se parezca a las portadas de agenda publicadas (escudo grande y centrado), sin deformarlo (relación natural), sin salir de las zonas seguras (80 px laterales; 72 px arriba/abajo en 4:5; 250/340 px en 9:16) y sin mover la firma.
- No cambies las demás variantes.

RESTRICCIONES
- Colores solo de src/styles/variables.css; fuentes de public/fonts; texto de interfaz y comentarios en castellano; «Sagrada Cena», nunca «La Sagrada Cena».
- Todo permanece en el navegador. No uses localStorage ni IndexedDB en esta fase.
- No añadas dependencias. No hagas commit, push ni despliegues.
- No rompas el flujo «Empezar en blanco»: debe comportarse como ahora.

VERIFICACIÓN
1. npm run build, npm run typecheck y npm run lint con código 0.
2. En Chrome con el servidor 127.0.0.1:3103 y el botón real «Descargar PNG» (puedes reutilizar Playwright de C:\Users\balle\AppData\Local\Temp\estudio-redes-audit; deja ahí las pruebas nuevas):
   - Agenda con lunes 30/11/2026 → portada «Del 30 de noviembre al 6 de diciembre»; semana con «Lunes 30» … «Domingo 6».
   - Lunes 07/12/2026 → «Del 7 al 13 de diciembre». Lunes 28/12/2026 → «Del 28 de diciembre de 2026 al 3 de enero de 2027».
   - Elegir un miércoles → se ajusta al lunes y se anuncia.
   - Lámina 2 bloqueada hasta marcar la casilla; tras marcarla descarga 1080×1350.
   - Nombres de archivo: 2026-11-30_Agenda_01-portada.png y 2026-11-30_Agenda_02-semana.png.
   - Cambiar entre láminas conserva los textos de cada una.
   - Portada heráldica: grupo centrado, escudo sin deformar, dentro de zonas seguras en 4:5 y 9:16.
   - «Empezar en blanco»: las 29 combinaciones de la matriz siguen descargando a su tamaño y la descarga coincide con la previsualización.
   - Navegación de la galería y del selector de láminas solo con teclado.

ENTREGA
Responde en castellano: archivos creados y modificados, decisiones tomadas, resultado de build/typecheck/lint, tabla de casos con resultado observado y lo que no hayas podido verificar.
