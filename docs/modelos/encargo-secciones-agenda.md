Permite añadir secciones tipificadas a cada día en la agenda diaria y en la semanal del Estudio de Redes
de la Sagrada Cena de Sevilla.

PROYECTO
C:\Users\balle\Documents\Proyectos\sagrada-cena-estudio-redes

ANTES DE EMPEZAR
1. Lee AGENTS.md, DESIGN.md y la skill .agents/skills/sagrada-cena-design/SKILL.md.
2. Lee docs/modelos/agenda-semanal.md, docs/modelos/agenda-diaria.md y el código de
   src/components/social-studio (model.ts, modelos.ts, render.ts, SocialStudio.tsx), incluida la regla
   reciente de «Atención al hermano» (solo si la semanal la recoge ese día) y «Sacar agendas diarias».

QUÉ PIDE COMUNICACIÓN
Hoy la diaria tiene bloques fijos («Templo abierto», «Atención al hermano», «Cultos y actos»). Se quiere poder
añadir más secciones del mismo estilo según lo que haya ese día, eligiendo el tipo en una lista.

MODELO DE DATOS
- Cada día (en la semanal y en la diaria) tiene una lista ordenada de secciones. Cada sección: tipo, título y
  texto (una o varias líneas).
- Tipos con título precargado y editable: «Templo abierto», «Atención al hermano», «Santa Misa», «Culto»
  (Triduo, Quinario, Función…), «Besamanos / Besapiés», «Ensayo», «Cabildo», «Formación», «Priostía»,
  «Secretaría y Mayordomía», «Otro» (título libre). Registra los tipos en un único sitio para poder añadir
  más con una línea.
- «Templo abierto» se sigue rellenando con el horario de la temporada; el resto, vacío salvo lo que venga de
  la semanal.
- Compatibilidad: las líneas que ya existen en la semanal (incluido el «*» de negrita) se convierten sin
  pérdida a secciones; la semana del 30/11/2026 debe dar exactamente el mismo resultado que ahora.

EDICIÓN
- Por día: «Añadir sección» con el selector de tipo; reordenar (subir/bajar), editar y quitar cada sección.
  Todo accesible con teclado y con nombres claros para lector de pantalla.
- «Restaurar texto del modelo» sigue funcionando por sección.
- «Sacar agendas diarias» copia las secciones de cada día de la semanal a su diaria; la regla de «Atención al
  hermano» queda absorbida: solo aparece si el día tiene esa sección.

COMPOSICIÓN
- Diaria (9:16): cada sección es un bloque título en oro + texto en blanco, con el estilo actual.
- Semanal (4:5): cada sección se pinta como hoy las líneas del día (título y texto en una línea; los tipos de
  culto en negrita, como el «*» actual).
- CUIDADO CON EL ESCUDO DE ABAJO: el escudo inferior, la firma y la zona segura son intocables. El espacio para
  secciones termina por encima del escudo con un margen fijo. Con muchas secciones: primero se reduce el
  espacio entre bloques, después la letra hasta el mínimo (diaria 32 px; semanal, el mínimo vigente); si aun
  así no cabe, aviso que señala el día y bloqueo de la descarga. Nunca solapar ni mover el escudo, ni
  esconder secciones en silencio.
- Límite orientativo en la diaria: avisa a partir de 6 secciones aunque quepan («una historia con más de seis
  bloques se lee mal; considera dividirla»).

RESTRICCIONES
- Colores solo de src/styles/variables.css; fuentes de public/fonts; interfaz, comentarios y documentación en
  castellano; «Sagrada Cena», nunca «La Sagrada Cena».
- Todo en el navegador; sin dependencias nuevas; sin commit, push ni despliegue.
- Regresión byte a byte: las 29 combinaciones, las dos láminas semanales y las agendas diarias actuales.
- Actualiza docs/modelos/agenda-semanal.md, docs/modelos/agenda-diaria.md, DESIGN.md, docs/estudio-redes.md
  y docs/guia-de-uso.md (paso a paso de añadir secciones).

VERIFICACIÓN
1. npm run build, npm run typecheck y npm run lint con código 0.
2. En Chrome sobre 127.0.0.1:3103 (pruebas fuera del repositorio, en la carpeta temporal de auditoría):
   - Semana del 30/11/2026 sin cambios: PNG idénticos byte a byte a los actuales (semanal y siete diarias).
   - Diaria con 1, 3, 6 y 8 secciones de tipos distintos: medidas, aviso a partir de 6 y bloqueo si no cabe;
     comprueba con medidas que ninguna sección invade el escudo inferior ni la firma.
   - Semanal con un día cargado de secciones: ajuste, aviso con el día señalado y escudo intacto.
   - Añadir, reordenar, editar, quitar y restaurar secciones con teclado.
   - «Sacar agendas diarias» con secciones nuevas.
   - Hoja de contactos con los casos.

ENTREGA
En castellano: archivos creados y modificados, decisiones, resultado de build/typecheck/lint, tabla de casos
con resultado observado, medidas del margen sobre el escudo, ruta de la hoja de contactos y lo no verificado.
No te detengas a preguntar; ante una duda elige lo más conservador y documéntalo.
