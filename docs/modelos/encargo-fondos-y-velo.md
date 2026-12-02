Implementa la galería de fondos y el velo de tres niveles del Estudio de Redes de la Sagrada Cena de Sevilla.

PROYECTO
C:\Users\balle\Documents\Proyectos\sagrada-cena-estudio-redes

ANTES DE EMPEZAR
1. Lee AGENTS.md, DESIGN.md y la skill .agents/skills/sagrada-cena-design/SKILL.md.
2. Lee docs/creditos.md (procedencia de los fondos nuevos) y el código actual de src/components/social-studio (model.ts, modelos.ts, render.ts, SocialStudio.tsx), incluida la declaración de recursos por variante añadida al corregir F04.

1. Galería de fondos (para todas las variantes que usan fondo patrimonial)
- Registra en un único sitio (p. ej. src/components/social-studio/fondos.ts) los fondos disponibles: el actual de la Capilla Sacramental de Los Terceros y los cuatro nuevos de public/images/fondos/ (subterraneo-luto, cristo-humildad-paciencia-espalda, paso-sagrada-cena-nazarenos, senor-sagrada-cena-contraluz). Cada uno con id estable, nombre legible y ruta. Añadir un fondo nuevo debe consistir solo en copiar el archivo y añadir una entrada.
- Sustituye en el editor la sección del fondo por un selector con miniaturas (botones con aria-pressed o un radiogroup accesible, foco visible), con el nombre de cada fondo. «Subir uno propio» se mantiene y sigue siendo local; «Restaurar» vuelve al fondo por defecto (Capilla Sacramental).
- Carga perezosa: solo se descarga la imagen del fondo elegido (las miniaturas pueden ser la misma imagen a tamaño reducido por CSS o el lienzo; no añadas archivos de miniatura si no hace falta).
- El fondo elegido se aplica a todas las láminas de un modelo (la agenda) y se conserva al cambiar de plantilla.
- El fondo se encuadra a «cover» centrado; no deformar.

2. Velo de tres niveles (fondo patrimonial y fotografías a sangre)
- Sustituye el deslizador libre del velo burdeos por un control de tres niveles: «Sutil», «Medio» y «Marcado» (radiogroup accesible). «Medio» es el valor por defecto y debe reproducir exactamente el aspecto actual (las piezas por defecto quedan idénticas byte a byte).
  - Sutil: la imagen se ve menos, más burdeos.
  - Marcado: la imagen se ve más.
- El mismo control actúa sobre el fondo patrimonial y sobre el velo de las fotos a sangre (M01 Foto a sangre, M05 Detalle fotográfico), según la variante activa. Ocúltalo donde no haya ni fondo ni foto a sangre.
- Elige los valores de Sutil y Marcado para que el texto blanco y el oro claro mantengan contraste ≥ 4,5:1 en el peor caso (blanco puro de la imagen bajo el velo), con el método de la auditoría (docs/auditorias/2026-12-02-fallos-codex.txt, apartado de contraste). Documenta los valores y el contraste resultante. Que «Marcado» no pueda hacer ilegible el texto.

RESTRICCIONES
- Colores solo de src/styles/variables.css; fuentes de public/fonts; interfaz y comentarios en castellano; «Sagrada Cena», nunca «La Sagrada Cena».
- Todo en el navegador; sin dependencias nuevas; sin commit, push ni despliegue.
- No imprimas créditos del fondo en la pieza (decisión vigente). La procedencia está en docs/creditos.md.
- Actualiza DESIGN.md (fondos disponibles, tres niveles del velo con sus valores y contraste) y docs/estudio-redes.md.

VERIFICACIÓN
1. npm run build, npm run typecheck y npm run lint con código 0.
2. En Chrome sobre 127.0.0.1:3103 con el botón real «Descargar PNG» (deja las pruebas en C:\Users\balle\AppData\Local\Temp\estudio-redes-audit):
   - Con fondo por defecto y velo «Medio», las 29 combinaciones y las dos láminas de la agenda son idénticas byte a byte a las anteriores.
   - Cada uno de los cinco fondos × tres niveles en M02 Portada heráldica, M02 Agenda semanal y M05 Burdeos patrimonial: PNG correctos; adjunta una hoja de contactos.
   - M01 Foto a sangre con foto propia: Sutil / Medio / Marcado cambian el velo.
   - Contraste calculado ≥ 4,5:1 para blanco y oro claro en el peor caso de cada nivel.
   - Solo se solicita la imagen del fondo elegido (comprueba las peticiones de red).
   - El fondo elegido se mantiene entre las dos láminas de la agenda y al cambiar de plantilla.
   - Selector de fondos y de velo usables solo con teclado.

ENTREGA
Responde en castellano: archivos creados y modificados, valores elegidos para los tres niveles y su contraste, resultado de build/typecheck/lint, tabla de casos con resultado observado, ruta de la hoja de contactos y lo que no hayas podido verificar.
