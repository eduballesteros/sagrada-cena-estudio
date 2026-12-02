Aplica el pulido de diseño de la revisión del 2 de diciembre de 2026 al Estudio de Redes de la Sagrada Cena
de Sevilla.

PROYECTO
C:\Users\balle\Documents\Proyectos\sagrada-cena-estudio-redes

ANTES DE EMPEZAR
1. Lee AGENTS.md, DESIGN.md y la skill .agents/skills/sagrada-cena-design/SKILL.md.
2. Lee docs/modelos/agenda-semanal.md, docs/modelos/agenda-diaria.md y el código de
   src/components/social-studio (render.ts sobre todo), incluidas las secciones añadibles por día.
3. Exporta primero el estado actual de todas las piezas (29 combinaciones, dos láminas semanales y las siete
   diarias de la semana del 30/11/2026) como referencia «antes», fuera del repositorio.

ESTA TAREA CAMBIA PÍXELES A PROPÓSITO. Solo pueden cambiar las piezas que se citan; el resto debe quedar
idéntico byte a byte.

CAMBIOS (prioridad de mayor a menor)

Agenda diaria (9:16)
1. Cabecera: «Agenda diaria» con aire simétrico ≥ 36 px a cada signo (escudo a la izquierda, emblema
   parroquial a la derecha). Centra el título en el hueco entre los bordes interiores de los signos; si no
   cabe, baja el título a 72 px y los signos a 96 px.
2. Jerarquía: fecha y títulos de bloque en Cinzel 600 (está en public/fonts, fuente variable), mismo color.
   La fecha debe leerse antes que los horarios.
3. Pie: escudo inferior en torno a 200 px con aire ≥ 25 % de su ancho sobre el filete; firma
   «SAGRADA CENA | SEVILLA» en Lato 700, 32 px, tracking 0,12 em, como la portada semanal.
4. Nada de puntos volados huérfanos: cuando el texto de una sección separa cargo y horario con « · », se
   parte en dos renglones limpios (cargo / horario) en vez de dejar el punto al final de línea.
5. Días con pocas secciones: el bloque arranca como máximo en y = 650 y reparte el aire entre secciones, sin
   quedar flotando en el centro.

5 bis. Desbordamiento visible (diaria y semanal): cuando un día no cabe, la vista previa hoy queda vacía de
   secciones y no se ve qué sobra. Debe pintarse el contenido al tamaño mínimo y señalar en la vista previa,
   con una marca que no se exporta (como las guías de zona segura), la sección o el día que no cabe. La
   descarga sigue bloqueada mientras no quepa.

Agenda semanal (4:5)
6. Horario de apertura del pie: Lato 400 redonda, 22–23 px, interlineado 25 px, usando más ancho a la derecha
   (hasta x = 520–1000) sin invadir la firma. Es el dato operativo clave y hoy se lee a unos 6 px en el móvil.
7. Días: actos en Lato 400 redonda; la hora separada con «|» en el oro claro de la paleta
   («Santa Misa | 20:30 h»). Los cultos siguen en negrita como ahora.
8. Portada: «Del … al … de …» a 44–46 px en Cormorant Garamond Italic.

Plantillas base (compruébalo primero con el estado ACTUAL; si ya está bien, no lo toques y dilo)
9. M04: la banda fotográfica superior no debe cortar el rostro de una Titular. Encuadre por defecto que
   muestre el rostro entero, o banda algo más alta (420–460 px) si cabe sin romper el resto.
10. M04: banda de fecha con relleno vertical simétrico (24–28 px).
11. M05 cita sobre papel: centrar verticalmente el bloque en la zona de contenido si hoy queda pegado arriba.

Familia de firmas
12. Solo dos firmas: el lockup «Escudo | Sagrada / Cena / Sevilla» para piezas con pie a la izquierda y
    «SAGRADA CENA | SEVILLA» (Lato 700, 32 px, tracking 0,12 em) para piezas centradas (portada semanal,
    M06, agenda diaria). Documenta cuál usa cada pieza en DESIGN.md.

NO TOCAR
- Zonas seguras, colores (solo src/styles/variables.css), geometría recta, contraste ≥ 4,5:1, el velo de tres
  niveles y la regla de que la firma no lleva el usuario de Instagram ni crédito del fondo.

RESTRICCIONES
- Interfaz, comentarios y documentación en castellano; «Sagrada Cena», nunca «La Sagrada Cena».
- Todo en el navegador; sin dependencias nuevas; sin commit, push ni despliegue.
- Actualiza DESIGN.md, docs/modelos/agenda-semanal.md y docs/modelos/agenda-diaria.md con los valores nuevos.

VERIFICACIÓN
1. npm run build, npm run typecheck y npm run lint con código 0.
2. En Chrome sobre 127.0.0.1:3103 con «Descargar PNG» (pruebas fuera del repositorio):
   - Hoja «antes / después» de cada pieza cambiada, a tamaño 1080 y a 390 px de ancho (simulación de móvil).
   - Medidas: aire de la cabecera diaria a cada signo, aire del escudo inferior sobre el filete, tamaño final
     del horario semanal.
   - Piezas no citadas: idénticas byte a byte a la referencia «antes».
   - Casos límite: día con 6 secciones, semana cargada y horario de 5 renglones.

ENTREGA
En castellano: cambios aplicados y descartados (con motivo), valores finales, piezas que cambian, resultado de
build/typecheck/lint, rutas de las hojas «antes / después» y lo no verificado. No te detengas a preguntar;
ante una duda elige lo más conservador y documéntalo.
