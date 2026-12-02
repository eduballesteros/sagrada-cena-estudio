Implementa la fase 2 del modelo «Agenda semanal» del Estudio de Redes de la Sagrada Cena de Sevilla: la composición definitiva de la lámina de la semana.

PROYECTO
C:\Users\balle\Documents\Proyectos\sagrada-cena-estudio-redes

ANTES DE EMPEZAR
1. Lee AGENTS.md, DESIGN.md y la skill .agents/skills/sagrada-cena-design/SKILL.md.
2. Lee docs/modelos/agenda-semanal.md (fuente de verdad) y docs/modelos/encargo-fase1-galeria-agenda.md (lo ya construido).
3. Lee src/components/social-studio/modelos.ts, model.ts, render.ts, SocialStudio.tsx y SocialStudio.module.css.
4. Referencia visual: las agendas publicadas en @sagradacenadesevilla (semanas del 31/08/2026 y del 30/11/2026), descritas en docs/modelos/agenda-semanal.md. Se toma su estructura, no sus fuentes ni colores: manda DESIGN.md.

1. Nueva composición de M02 · «Agenda semanal» (variante 2)
Sustituye el dibujo actual de esta variante (filas «día | acto» en dos columnas) por bloques de día:
- Cabecera: escudo de la Hermandad a la izquierda, titular centrado («Agenda semanal») y emblema parroquial a la derecha (public/images/institucional/emblema-parroquia-san-roman.webp), ambos con el mismo alto visual, sin deformar y dentro de las zonas seguras. El emblema forma parte siempre de esta variante.
- Cuerpo en una columna: por cada día, una cabecera («Lunes 30») en la tipografía editorial en negrita y debajo sus líneas en Lato cursiva. Una línea que empiece por «*» se dibuja destacada (Lato cursiva en negrita) y el «*» no se dibuja.
- Mismo cuerpo de letra para TODOS los días y todas las líneas: si no cabe, reduce el conjunto de forma uniforme hasta un mínimo (líneas ≥ 24 px y cabeceras ≥ 30 px en la salida de 1080 px). Por debajo de ese mínimo, aviso concreto («La semana no cabe. Acorta las líneas de [día] o divide la agenda en dos láminas.») y descarga bloqueada. Nunca recortes en silencio ni dejes palabras sueltas al final de una línea partida si se puede evitar (equilibra el salto).
- Las líneas largas parten dentro del ancho de 920 px con sangría coherente.
- Pie: la firma institucional queda exactamente donde está. A la derecha, donde antes estaba el usuario de Instagram, un bloque «Horario de apertura» (encabezado en la tipografía editorial en negrita y el horario en Lato cursiva, alineado a la derecha en x = 1000), sin tocar el filete, la firma ni los créditos. Si no hay horario, el bloque no se dibuja.
- 4:5 es el formato del modelo. En 9:16 la variante debe seguir funcionando con las zonas seguras de Stories.

2. Entrada de datos
- Formato del campo de filas, compatible con el actual: «día | línea». Varias filas consecutivas con el mismo día se agrupan bajo una sola cabecera. Ejemplo:
  Lunes 30 | Templo cerrado
  Lunes 30 | Priostía 19:00 h
  Jueves 3 | *Reposición al Culto del Stmo. Cristo de la Humildad y Paciencia 18:00 h
- Añade el campo «Horario de apertura» (multilínea, opcional) visible solo en esta variante.
- En el modelo «Agenda semanal», sustituye el textarea de filas de la lámina 2 por un editor de siete días: cada día con su cabecera generada (no editable) y un cuadro de texto de una línea por renglón, con una ayuda breve sobre «*» para destacar. Por debajo se sigue guardando en el campo de filas con el formato anterior, de modo que la vista previa y la validación son las mismas.
- Actualiza modelos.ts: los actos precargados de cada día pasan a ser líneas separadas (no unidas con « · »).
- Horario por temporada: en modelos.ts registra las temporadas «Invierno» y «Verano» con los horarios de docs/modelos/agenda-semanal.md (una línea por renglón, tal como se dibujarán). En el modelo, un selector «Temporada» rellena el campo «Horario de apertura» de la lámina 2; el texto sigue siendo editable. Elige por defecto Invierno de octubre a mayo y Verano de junio a septiembre según el lunes elegido, y dilo en la ayuda del selector (Comunicación confirmará las fechas exactas).

3. Lo que no cambia
- M02 «Horario de apertura» (variante 1) conserva el dibujo de filas actual: así deja de ser idéntica a «Agenda semanal» (resuelve F03 de docs/auditorias/2026-12-02-fallos-codex.txt). Actualiza su validación para que no acepte la sintaxis de grupos si no aplica.
- M03 · Interior Cronología no cambia.
- Galería, series, nombres de archivo, fechas automáticas y casilla de revisión de la fase 1 siguen igual.

RESTRICCIONES
- Colores solo de src/styles/variables.css; fuentes de public/fonts; texto de interfaz y comentarios en castellano; «Sagrada Cena», nunca «La Sagrada Cena».
- Todo en el navegador; sin localStorage/IndexedDB; sin dependencias nuevas; sin commit, push ni despliegue.
- Documenta la variante (estructura, mínimos tipográficos, sintaxis de «*» y grupos, emblema y horario) en DESIGN.md y docs/estudio-redes.md, y actualiza docs/modelos/agenda-semanal.md marcando lo implementado.

VERIFICACIÓN
1. npm run build, npm run typecheck y npm run lint con código 0.
2. En Chrome sobre 127.0.0.1:3103, con el botón real «Descargar PNG» (reutiliza Playwright de C:\Users\balle\AppData\Local\Temp\estudio-redes-audit y deja allí las pruebas):
   - Prueba de aceptación principal: la semana real del 30/11/2026 completa (texto en docs/modelos/agenda-semanal.md y en el bloque siguiente) en 4:5. Indica si cabe con los mínimos, a qué cuerpo de letra queda y adjunta el PNG. Si no cabe, indica cuántas líneas sobran y deja el aviso.
     Lunes 30 | Templo cerrado
     Lunes 30 | Priostía 19:00 h
     Martes 1 | Templo abierto
     Martes 1 | Atención al Hermano (Hno. Mayor, Mayordomía y Secretaría) 19:30-21:30 h
     Martes 1 | Santa Misa 20:30 h
     Miércoles 2 | Templo abierto
     Miércoles 2 | Cambio de vestimenta de Ntra. Sra. de la Encarnación 21:00 h
     Jueves 3 | Templo cerrado por la mañana
     Jueves 3 | Templo abierto 18:00-21:00 h
     Jueves 3 | *Reposición al Culto del Stmo. Cristo de la Humildad y Paciencia 18:00 h
     Jueves 3 | Jueves Eucarístico 19:15-20:00 h
     Jueves 3 | *Santa Misa de acción de gracias por la reposición al culto del Stmo. Cristo de la Humildad y Paciencia 20:30 h
     Viernes 4 | Templo abierto
     Viernes 4 | Veneración al Stmo. Cristo de la Humildad y Paciencia
     Viernes 4 | Cabildo de Oficiales 20:45 h
     Sábado 5 | Templo abierto
     Sábado 5 | Veneración al Stmo. Cristo de la Humildad y Paciencia
     Sábado 5 | Santa Misa 20:30 h
     Domingo 6 | Templo abierto
     Domingo 6 | Veneración al Stmo. Cristo de la Humildad y Paciencia
     Domingo 6 | Misa de Hermandad 12:30 h
     Horario (invierno): L: cerrado | M: 11:30-13:30 y 18:00-21:00 / X-V: 10:30-13:30 y 18:00-21:00 / S: 10:30-13:30 y 19:00-21:00 | D: 11:00-14:00
   - La semana del 31/08/2026 con horario de verano.
   - Semana precargada del modelo sin cambios: cabe y descarga tras marcar la revisión.
   - Interceptando fillText: todos los días y líneas usan el mismo cuerpo; el «*» no se dibuja; las destacadas usan negrita.
   - Emblema y escudo sin deformar, mismo alto, dentro de zonas seguras; horario sin intersección con filete, firma ni créditos.
   - Semana con una línea absurdamente larga → aviso que nombra el día y descarga bloqueada.
   - Cambio de temporada rellena el horario; cambio de semana conserva las líneas y desmarca la revisión.
   - M02 «Horario de apertura» ya no produce el mismo bitmap que «Agenda semanal».
   - Regresión: 29 combinaciones de «Empezar en blanco» a su tamaño y PNG igual a la previsualización.
   - Editor de siete días usable solo con teclado y con etiquetas accesibles.

ENTREGA
Responde en castellano: archivos creados y modificados, decisiones tomadas (especialmente tipográficas), resultado de build/typecheck/lint, tabla de casos con resultado observado, ruta del PNG de la semana del 30/11/2026 y lo que no hayas podido verificar.
