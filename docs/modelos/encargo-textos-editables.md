Continuación (decisión del responsable de comunicación): en los modelos, ningún texto debe quedar bloqueado.

- Quita el readOnly de los campos de origen «fijo» y «generado» en SocialStudio.tsx. Todos los textos de todas las láminas de un modelo son editables, igual que en «Empezar en blanco».
- Haz editables también las cabeceras de día del editor de siete días de la lámina «Semana».
- Cuando un campo fijo, generado o una cabecera de día se haya modificado respecto al valor del modelo, muestra junto al campo un botón «Restaurar texto del modelo» que recupera el valor original (para los generados, el valor calculado con la semana actual). Accesible con teclado y con nombre que indique qué campo restaura.
- Al cambiar de semana: los textos generados y las cabeceras de día se recalculan solo si no se han modificado a mano. Si alguno se modificó, se conserva y se avisa en el estado («Has cambiado a mano las fechas de …; revísalas para la nueva semana») sin bloquear la descarga.
- Mantén la casilla «He revisado los actos de esta semana» y el resto del comportamiento de las fases 1 y 2.
- Actualiza docs/estudio-redes.md y docs/modelos/agenda-semanal.md.

Verificación: npm run build, npm run typecheck y npm run lint con código 0; en Chrome: editar «Agenda» → se dibuja el nuevo titular y aparece «Restaurar»; restaurar devuelve «Agenda»; editar el subtítulo y cambiar de semana conserva el texto editado con aviso; sin editarlo, se recalcula; editar «Lunes 7» funciona y se restaura; regresión de las 29 combinaciones de «Empezar en blanco».

No hagas commit. Responde en castellano con archivos modificados y resultados.
