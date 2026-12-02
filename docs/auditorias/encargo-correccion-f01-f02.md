Corrige los fallos F01 y F02 del Estudio de Redes de la Sagrada Cena de Sevilla.

PROYECTO
C:\Users\balle\Documents\Proyectos\sagrada-cena-estudio-redes

ANTES DE EMPEZAR
1. Lee AGENTS.md, DESIGN.md y la skill .agents/skills/sagrada-cena-design/SKILL.md.
2. Lee la descripción completa de F01 y F02 (evidencia, reproducción y corrección propuesta) en docs/auditorias/2026-12-02-fallos-codex.txt.
3. Lee src/components/social-studio/model.ts, render.ts y SocialStudio.tsx antes de cambiar nada.
4. Si tocas alguna API de Next.js, consulta antes node_modules/next/dist/docs.

F01 · Ningún contenido de ejemplo debe llegar a un PNG descargado
- Separa los textos de ejemplo de la previsualización del contenido exportable. Un campo vacío o con solo espacios no puede exportarse como «Día o año | Acto confirmado», «01 | 05» ni ningún otro texto que el usuario no haya escrito.
- Agenda y cronología (M02 «Horario de apertura» y «Agenda semanal», M03 «Interior Cronología»): bloquea la descarga si no hay al menos una fila con día/año y descripción. Las filas incompletas (falta una de las dos partes) también bloquean, con un aviso que indique el número de fila y cómo corregirla.
- Numeración de lámina en M03 (decisión editorial adoptada):
  - Campo vacío o solo espacios → la pieza se exporta SIN paginación (no se dibuja nada en su lugar).
  - Valor con formato válido «NN | TT» (1 ≤ NN ≤ TT) → se dibuja.
  - Cualquier otro valor (incompleto, NN > TT, 00, texto) → bloquea la descarga con un aviso que explique el formato esperado con un ejemplo.
- La previsualización puede seguir mostrando una guía de ejemplo, pero debe distinguirse claramente como tal (por ejemplo, atenuada) y nunca formar parte del bitmap exportado. Si eso complica el motor, prefiere no mostrar ejemplos en el lienzo y usar el placeholder del campo.

ESTADO DEL ÁRBOL DE TRABAJO
Una ejecución anterior de esta misma tarea se interrumpió a mitad. Hay cambios sin confirmar en src/components/social-studio/model.ts, render.ts y SocialStudio.tsx. Revisa `git diff`: conserva lo que sea correcto para F01, rehaz lo que no lo sea y descarta lo que contradiga las decisiones nuevas de F02 indicadas abajo.

F02 · Nueva ubicación de la paginación y retirada del usuario de Instagram del pie (decisión del responsable de comunicación)
- Retira el texto «@sagradacenadesevilla» del pie de TODAS las piezas exportadas (render.ts, hoy en las líneas ~200 y ~205): tanto del pie centrado (M02 Portada heráldica y M06) como del pie con escudo y «Sagrada Cena Sevilla». El resto de la firma institucional (escudo, filete dorado vertical, «Sagrada Cena Sevilla», «SAGRADA CENA | SEVILLA» y el filete horizontal) se mantiene exactamente igual. No cambies el @ de la cabecera de la interfaz del editor (SocialStudio.tsx): solo desaparece de los PNG.
- Mueve la numeración de M03 («02 | 04») a la esquina inferior derecha, dentro del bloque del pie y por debajo del filete horizontal, en el espacio que deja libre el usuario de Instagram: alineada a la derecha con el margen de 80 px (borde derecho en x = 1000) y centrada verticalmente con la firma del pie (escudo y «Sagrada Cena Sevilla»). Usa el color y la tipografía actuales de la numeración.
- Mide la caja real del texto (ascendentes y descendentes) y comprueba que no toca el filete, el escudo, «Sagrada Cena Sevilla» ni la línea de créditos, en 4:5 y en 9:16, en las cuatro variantes de M03.
- Como la numeración sale de la zona de contenido, devuelve a la zona de contenido la altura que ahora se le reservaba encima del filete, si la hubiera.
- Actualiza la documentación afectada para que refleje la decisión: DESIGN.md (firma social: sin usuario de Instagram en el pie; paginación de carrusel abajo a la derecha) y docs/estudio-redes.md.
- No muevas la firma, no alteres las zonas seguras (laterales 80 px; post 72 px arriba/abajo; Stories 250/340 px) ni las dimensiones del PNG (1080×1350 y 1080×1920).
- Si la reserva quita altura al contenido, el ajuste existente de texto debe seguir avisando y bloqueando cuando algo no quepa; nada puede recortarse en silencio.

RESTRICCIONES
- Colores solo de src/styles/variables.css; fuentes de public/fonts. Texto de interfaz y comentarios en castellano.
- Las fotografías permanecen en el navegador.
- No toques nada fuera de lo necesario para F01 y F02. No resuelvas F03–F07 en esta tarea.
- No añadas dependencias al proyecto. No hagas commit, push ni despliegues.

VERIFICACIÓN
1. npm run build, npm run typecheck y npm run lint deben terminar con código 0.
2. Prueba en navegador con el botón real «Descargar PNG» (puedes reutilizar Playwright y los scripts de C:\Users\balle\AppData\Local\Temp\estudio-redes-audit; el servidor de desarrollo está en 127.0.0.1:3103):
   - M02 agenda con la lista vacía y con solo espacios → descarga bloqueada con aviso.
   - M03 cronología con una fila sin «|» o sin descripción → bloqueada con aviso que nombra la fila.
   - M03 con numeración vacía → PNG sin paginación; con «02 | 04» → PNG con paginación abajo a la derecha, bajo el filete, sin intersección con filete, firma ni créditos (comprueba las cajas en las 8 combinaciones M03 × formato); con «5 | 3» y «abc» → bloqueada.
   - Ninguna de las 29 combinaciones contiene «@sagradacenadesevilla» en el PNG (compruébalo interceptando las llamadas a fillText durante el render) y la firma conserva su posición anterior.
   - Regresión: las 29 combinaciones de la matriz de la auditoría siguen descargando a 1080×1350 / 1080×1920 y la descarga coincide con la previsualización.
3. Deja las pruebas nuevas en la carpeta temporal de la auditoría, no en el proyecto.

ENTREGA
Responde en castellano con: archivos modificados y por qué, decisiones tomadas, resultado de build/typecheck/lint, tabla de los casos de prueba con resultado observado, y cualquier cosa que no hayas podido verificar.
