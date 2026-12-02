Actúa como consultor sénior de producto y software, especialista en herramientas de edición gráfica para equipos de comunicación, sistemas de diseño, accesibilidad y arquitectura frontend.

Realiza una auditoría completa de MEJORA del Estudio de Redes de la Sagrada Cena de Sevilla.

PROYECTO
C:\Users\balle\Documents\Proyectos\sagrada-cena-estudio-redes

Es una aplicación independiente. No modifiques ni utilices como dependencia el proyecto hermano de la web de la Hermandad.

ANTES DE EMPEZAR
1. Lee AGENTS.md, DESIGN.md, README.md y docs/estudio-redes.md.
2. Lee la skill local .agents/skills/sagrada-cena-design/SKILL.md.
3. Inspecciona package.json, la arquitectura y el código real.
4. Antes de proponer cambios que usen APIs de Next.js, consulta la documentación de la versión instalada en node_modules/next/dist/docs.
5. No delegues en subagentes. Organiza comprobaciones concretas y evita exploraciones repetitivas que consuman tokens sin aportar evidencia.

CONTEXTO PREVIO
Ya existe una auditoría de fallos del 2 de diciembre de 2026 en C:\Users\balle\AppData\Local\Temp\estudio-redes-audit\informe-auditoria-2026-12-02.txt, con evidencias, scripts de Playwright (audit.mjs, deep.mjs, stress.mjs, visual.mjs) y PNG en esa misma carpeta. Léela primero. No repitas sus fallos F01–F07 ni sus riesgos R01–R06 como hallazgos nuevos; cítalos solo cuando una mejora dependa de ellos o los resuelva de forma más amplia. Puedes reutilizar sus scripts y su Playwright para observar la aplicación.

Guarda el informe final completo en C:\Users\balle\AppData\Local\Temp\estudio-redes-audit\informe-mejora-2026-12-02.txt y, como respuesta final, devuelve solo un resumen breve con la ruta del informe.

OBJETIVO
Esta auditoría no busca fallos que impidan la entrega, sino oportunidades de mejora. Determina qué cambios harían que el equipo de comunicación produzca publicaciones mejores, más rápido y con menos errores, y que el código sea más fácil de mantener y ampliar.

Cada propuesta debe partir de algo observado en el código o en el uso real de la aplicación. No propongas funciones genéricas que podría tener cualquier editor; justifica por qué esta herramienta y este equipo las necesitan.

No implementes las mejoras durante esta auditoría. No publiques, despliegues, hagas commits ni envíes archivos a servicios externos. Si creas archivos temporales para probar algo, indícalo y elimínalos al terminar.

RESTRICCIONES QUE TODA PROPUESTA DEBE RESPETAR
- Colores exclusivamente de src/styles/variables.css; fuentes y licencias de public/fonts.
- Las fotografías permanecen en el navegador; nada de subidas a servidor.
- Firma institucional, zonas seguras y dimensiones exactas de los PNG (1080×1350 y 1080×1920).
- Hornacina reservada a los Sagrados Titulares, con la geometría documentada.
- Texto de interfaz, comentarios y documentación en castellano.
Si una mejora exigiera romper alguna de estas reglas, descártala o explica la alternativa que sí las respeta.

ÁREAS DE MEJORA

1. Flujo de trabajo del equipo de comunicación
- Recorre de principio a fin la creación de una publicación de cada plantilla (M01, M02, M02B, M03, M04, M05, M06) como lo haría una persona sin conocimientos técnicos.
- Cuenta pasos, clics y decisiones necesarias. Identifica fricciones, pasos redundantes y momentos de duda.
- Evalúa si hacen falta valores por defecto, ejemplos, textos de ayuda, plantillas precargadas o atajos.
- Valora la conservación de borradores entre sesiones (siempre en local), duplicar una pieza, series y carruseles, y la preparación de varias publicaciones seguidas.
- Propón mejoras en la relación entre controles y lienzo: resaltado de la zona editada, edición directa sobre la previsualización y orden de los campos.

2. Calidad gráfica y coherencia con DESIGN.md
- Identifica composiciones que cumplen las normas pero podrían ser más elegantes, legibles o jerárquicas.
- Propón ajustes tipográficos (interlineado, tracking, partición de líneas, viudas, huérfanas y ajuste automático del cuerpo) que se puedan implementar de forma determinista en canvas.
- Evalúa el tratamiento fotográfico: encuadre, punto focal, velo y contraste automático sobre fotos claras u oscuras.
- Señala dónde el sistema de diseño está incompleto, es ambiguo o tiene variantes sin documentar, y propón qué añadir a DESIGN.md.
- Valora si faltan plantillas o variantes que el equipo necesitará con frecuencia: cultos, cabildos, avisos, necrológicas, efemérides, Cuaresma, Semana Santa, etc.

3. Exportación y entrega
- Propón mejoras al proceso de descarga: nombres de archivo, lotes para carruseles, exportación de Story y post a la vez, ZIP en el navegador, metadatos y vista previa del recorte del Reel.
- Valora textos alternativos para accesibilidad en redes y una sugerencia de pie de publicación, generados localmente sin servicios externos.
- Comprueba si convendría exportar también JPG o WebP con un tamaño adecuado para cada red, sin perder la fidelidad del PNG.

4. Accesibilidad e inclusión
- Mejoras de teclado, foco, lectores de pantalla, mensajes de estado y contraste de la propia interfaz.
- Uso en tableta y móvil: ¿puede el equipo preparar una publicación desde el teléfono?
- Avisos preventivos sobre legibilidad: texto demasiado pequeño a tamaño móvil o contraste insuficiente sobre la foto.

5. Arquitectura y mantenibilidad
- Evalúa la separación entre modelo, renderizado y UI (model.ts, render.ts, SocialStudio.tsx). Identifica componentes o funciones demasiado grandes y acoplamientos que dificulten añadir una plantilla nueva.
- Propón cómo definir las plantillas de forma declarativa o con un registro único, si reduce duplicación real.
- Revisa tipos, nombres, constantes mágicas de geometría y su correspondencia con DESIGN.md y variables.css.
- Valora la sincronización de catálogos (scripts/sync-catalogues.mjs) y si el sistema de diseño tiene una única fuente de verdad.
- Propón una estrategia de pruebas proporcionada: pruebas del motor de render con comparación de imágenes, desbordamientos, carga de fuentes y validación de archivos. Indica qué herramientas encajan con la versión instalada.

6. Rendimiento
- Mide o estima el coste de renderizado al teclear, al cambiar de foto y al exportar. Identifica renders innecesarios, decodificación repetida de imágenes y trabajo que podría ir a un worker o a OffscreenCanvas.
- Valora la precarga de fuentes y recursos, el tamaño del bundle y el tiempo hasta que el editor es usable.

7. Privacidad, robustez y operación
- Propón mejoras que refuercen la privacidad local: limpieza de memoria, aviso claro de que las fotos no salen del dispositivo y borrado de borradores.
- Valora la gestión de errores para el usuario: mensajes que expliquen cómo resolver el problema y recuperación sin perder el trabajo.
- Si el editor se va a publicar en internet, valora un control de acceso real frente a noindex y su coste de mantenimiento.
- Revisa scripts, documentación de instalación y arranque, y lo que necesitaría otra persona para mantener el proyecto.

8. Documentación para el equipo
- Evalúa si README.md y docs/ bastan para que el equipo de comunicación use el editor sin ayuda.
- Propón una guía breve de uso, ejemplos de buenas y malas publicaciones, y criterios de cuándo usar cada plantilla.

MÉTODO
- Usa la aplicación en el navegador (npm run dev, puerto 3103) cuando la herramienta lo permita y distingue lo observado en uso real de lo deducido leyendo el código.
- Ejecuta npm run build, npm run typecheck y npm run lint para conocer el punto de partida.
- Si una herramienta impide una comprobación, explica el bloqueo y marca la propuesta como pendiente de validar.

ENTREGABLE
Entrega un informe en castellano con:
- Resumen ejecutivo: las 5 mejoras de mayor valor y por qué.
- Propuestas agrupadas por área. Para cada una:
  - Situación actual, con evidencia (archivo y línea, o pasos observados en la aplicación).
  - Mejora propuesta, concreta y aplicable a este proyecto.
  - Beneficio para el equipo de comunicación o para el mantenimiento.
  - Esfuerzo estimado (bajo, medio o alto) y riesgo de romper algo existente.
  - Archivos que habría que tocar.
- Matriz de priorización impacto/esfuerzo: victorias rápidas, proyectos de mayor calado y mejoras que no compensan.
- Hoja de ruta en tres fases (inmediata, corto plazo y largo plazo), con dependencias entre propuestas.
- Cambios recomendados en DESIGN.md y en la documentación.
- Lista de propuestas descartadas por chocar con las restricciones del proyecto, con el motivo.

Evita propuestas genéricas, duplicadas o sin evidencia. No recomiendes añadir dependencias, servicios externos o complejidad si una solución más simple con lo ya instalado resuelve lo mismo.
