Corrige los fallos F04, F05, F06 y F07 del Estudio de Redes de la Sagrada Cena de Sevilla.

PROYECTO
C:\Users\balle\Documents\Proyectos\sagrada-cena-estudio-redes

ANTES DE EMPEZAR
1. Lee AGENTS.md, DESIGN.md y la skill .agents/skills/sagrada-cena-design/SKILL.md.
2. Lee la descripción completa de F04–F07 (evidencia, reproducción y corrección propuesta) en docs/auditorias/2026-12-02-fallos-codex.txt. Ten en cuenta que el código ha cambiado desde la auditoría (F01–F03 corregidos, galería de modelos, agenda semanal, crédito del fondo retirado): localiza cada fallo en el código actual antes de corregirlo.
3. Lee src/components/social-studio/model.ts, modelos.ts, render.ts y SocialStudio.tsx.

F04 · Controles de fotografía en variantes que no la usan
- Declara en un único sitio (junto al resto de propiedades de plantilla/variante en model.ts) qué recursos usa cada variante: fotografía principal, fondo patrimonial, velo. Que render.ts y SocialStudio.tsx consulten esa misma declaración en lugar de repetir condiciones.
- En variantes que no usan fotografía, no muestres los controles de fotografía, zoom, posición, velo ni crédito; muestra en su lugar una nota breve («Esta composición no usa fotografía»). Si había una foto cargada, consérvala para cuando se vuelva a una variante que la use y dilo en esa nota.
- Lo mismo para el fondo patrimonial: solo visible donde se dibuja.

F05 · Errores de lectura de archivo en castellano
- Ningún mensaje técnico del navegador (p. ej. «The source image cannot be decoded.») llega a la interfaz. Clasifica los errores de apertura (no se puede leer, formato dañado, demasiado grande, formato no admitido) con mensajes en castellano que digan qué hacer (volver a guardar la imagen como JPG o PNG, elegir otra, reducir tamaño).
- Si falla una imagen nueva, la anterior se conserva y el mensaje lo dice.

F06 · Errores de validación accesibles
- Cada campo con un problema lleva aria-invalid="true" y aria-describedby apuntando a su mensaje; el mensaje aparece junto al campo además de en el resumen.
- El resumen de problemas encima del botón de descarga se anuncia con una región aria-live="polite" sin interrumpir cada pulsación (anuncia cuando cambia el conjunto de problemas), y cada problema enlaza al control que lo resuelve (mueve el foco al campo).
- El botón de descarga desactivado referencia el resumen (aria-describedby).
- Aplica lo mismo a los campos del editor de siete días de la agenda.

F07 · Errores de cargas sustituidas
- Aplica la comprobación del identificador de petición vigente también en el catch y en cualquier actualización de estado posterior a trabajo asíncrono (fotografía y fondo), y al retirar o restaurar imágenes mientras otra carga sigue en curso.

RESTRICCIONES
- Colores solo de src/styles/variables.css; fuentes de public/fonts; texto de interfaz y comentarios en castellano; «Sagrada Cena», nunca «La Sagrada Cena».
- Todo en el navegador; sin dependencias nuevas; sin commit, push ni despliegue.
- No cambies la composición de ninguna pieza: los PNG de la matriz deben seguir siendo idénticos byte a byte a los actuales.
- Actualiza docs/estudio-redes.md y marca F04–F07 como resueltos en docs/pendientes.md.

VERIFICACIÓN
1. npm run build, npm run typecheck y npm run lint con código 0.
2. En Chrome sobre 127.0.0.1:3103 (reutiliza Playwright y los scripts deep.mjs/stress.mjs de C:\Users\balle\AppData\Local\Temp\estudio-redes-audit; deja allí las pruebas):
   - F04: M02B, M02 heráldica y las demás variantes sin foto no muestran controles de foto; al volver a una variante con foto, la foto cargada sigue ahí.
   - F05: PNG corrupto, SVG disfrazado, archivo > 20 MiB y > 48 MP → mensajes en castellano con instrucciones; la foto anterior se conserva.
   - F06: aria-invalid y aria-describedby presentes en los campos con problemas (incluido el editor de siete días); la región aria-live cambia solo cuando cambia el conjunto de problemas; el enlace de cada problema mueve el foco al campo.
   - F07: reproduce la inyección del caso staleError de deep.mjs → no aparece el error antiguo; repite con retirar foto durante una carga.
   - Regresión: las 29 combinaciones de «Empezar en blanco» y las dos láminas de la agenda producen PNG idénticos a los de antes de este cambio.

ENTREGA
Responde en castellano: archivos modificados, decisiones tomadas, resultado de build/typecheck/lint, tabla de casos con resultado observado y lo que no hayas podido verificar.
