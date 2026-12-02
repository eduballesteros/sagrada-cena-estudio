Actúa como auditor sénior de software, especialista en interfaces de edición, exportación gráfica, accesibilidad y seguridad en aplicaciones web.

Realiza una auditoría completa del Estudio de Redes de la Sagrada Cena de Sevilla.

PROYECTO
C:\Users\balle\Documents\Proyectos\sagrada-cena-estudio-redes

Es una aplicación independiente. No modifiques ni utilices como dependencia el proyecto hermano de la web de la Hermandad.

ANTES DE EMPEZAR
1. Lee AGENTS.md, DESIGN.md, README.md y docs/estudio-redes.md.
2. Lee la skill local .agents/skills/sagrada-cena-design/SKILL.md.
3. Inspecciona package.json, la arquitectura y el código real.
4. Antes de evaluar APIs de Next.js, consulta la documentación de la versión instalada en node_modules/next/dist/docs.
5. No uses la skill security-audit ni delegues en subagentes. Organiza comprobaciones concretas y evita exploraciones repetitivas que consuman tokens sin aportar evidencia.

OBJETIVO
Determinar si el editor está preparado para que el equipo de comunicación cree y descargue publicaciones fiables, legibles y coherentes con DESIGN.md.

Audita el programa; no te limites a revisar su apariencia ni a ejecutar el build. No corrijas código durante esta primera auditoría. No publiques, despliegues, hagas commits ni envíes archivos a servicios externos.

ÁREAS DE REVISIÓN

1. Arquitectura e independencia
- Comprueba que funciona sin la carpeta de la web, Payload, Postgres ni sus variables de entorno.
- Revisa dependencias, scripts, configuración y referencias entre archivos.
- Comprueba que la instalación y compilación son reproducibles y que las licencias acompañan a los recursos.
- Verifica las rutas del editor y los catálogos, las fuentes y las imágenes.

2. Funcionamiento del editor
- Comprueba todas las plantillas M01, M02, M02B, M03, M04, M05 y M06 y cada una de sus variantes.
- Prueba los formatos 4:5 y 9:16 donde correspondan.
- Revisa los campos dinámicos, la conservación de borradores al cambiar de plantilla y los campos ocultos.
- Detecta controles que no tengan efecto, valores que se apliquen a otra variante o estados incoherentes.
- Comprueba apertura y retirada de fotografías, drag & drop, zoom, posición vertical, velo burdeos, créditos y fondo patrimonial.
- Revisa cambios rápidos, cargas simultáneas y errores de lectura de archivos.

3. Exportación real
- Descarga PNG desde el navegador y comprueba sus dimensiones físicas: 1080×1350 o 1080×1920.
- Verifica que la imagen descargada coincide con la previsualización.
- Comprueba que las fuentes correctas están cargadas antes de exportar.
- Confirma que las guías nunca aparecen en el PNG.
- Revisa nombres de archivo, fecha local, descargas sucesivas y recuperación tras errores.
- Examina las imágenes exportadas: texto cortado, solapamientos, fotos ausentes, firmas desplazadas y diferencias entre navegadores.
- Distingue las pruebas del motor gráfico de las pruebas completas del botón de descarga.

4. Composición y sistema de diseño
- Contrasta el resultado con DESIGN.md: paleta, fuentes, pesos, cursivas, jerarquía, espaciado, filetes y geometría.
- Comprueba el contraste sobre el fondo compuesto, incluidas fotografías y transparencias.
- Verifica la firma institucional, el escudo sin deformación y los créditos.
- Comprueba que la hornacina corresponde a la geometría documentada y se reserva a los Sagrados Titulares.
- Revisa zonas seguras: laterales de 80 px; post de 72 px arriba/abajo; Stories de 250/340 px; recorte central de Reel de 1080×1440.
- Evalúa la legibilidad a tamaño de pantalla móvil, además de a resolución completa.

5. Contenido extremo y validación
- Prueba campos vacíos, espacios, saltos de línea, textos largos, palabras sin espacios, tildes, símbolos y caracteres especiales.
- Comprueba titulares y créditos extensos, agendas con siete días y múltiples actos, cronologías y numeración de carruseles.
- Verifica que ningún contenido se recorta silenciosamente.
- Comprueba que los avisos explican cómo resolver el problema y que la descarga se bloquea cuando corresponde.

6. Experiencia de uso y accesibilidad
- Evalúa si una persona sin conocimientos técnicos puede completar una publicación.
- Revisa teclado, foco visible, etiquetas, lectores de pantalla, mensajes de estado y controles desactivados.
- Comprueba tamaños táctiles, desplazamiento y distribución en escritorio, tableta y móvil.
- Detecta acciones confusas y situaciones en las que resulta difícil relacionar un control con su efecto en el lienzo.

7. Seguridad y privacidad
- Verifica mediante código y tráfico de red que fotos y textos no se envían al servidor ni a terceros.
- Revisa validación de archivos, formatos admitidos, límites, gestión de URLs de objeto y liberación de memoria.
- Examina almacenamiento local, cachés, registros y posibles filtraciones de contenido.
- Comprueba el tratamiento de texto introducido por el usuario y las superficies de inyección.
- Distingue claramente noindex/nofollow de un control de acceso real.
- Revisa vulnerabilidades de dependencias y confirma su aplicabilidad antes de clasificarlas como fallos.

8. Rendimiento y compatibilidad
- Prueba fotografías grandes dentro de los límites permitidos y sucesivos cambios de imagen.
- Revisa consumo de memoria, bloqueos del hilo principal, renderizados innecesarios y tiempos de exportación.
- Comprueba Chrome/Edge y, si están disponibles, Firefox y Safari.
- Documenta qué navegadores y dispositivos se han probado realmente.

VERIFICACIÓN
Ejecuta npm run build, npm run typecheck y npm run lint.
Añade pruebas cuando aporten evidencia relevante, especialmente para exportación, desbordamientos y manejo de archivos. Evita pruebas que solo repitan la implementación.

Si una herramienta impide una comprobación, explica el bloqueo y marca esa comprobación como pendiente. No presentes una prueba simulada o una inspección estática como una verificación completa en navegador.

ENTREGABLE
Entrega un informe en castellano con:
- Veredicto: preparado, preparado con condiciones o no preparado.
- Fallos ordenados por gravedad e impacto.
- Para cada fallo: evidencia con archivo y línea, pasos de reproducción, resultado esperado, resultado observado y propuesta concreta de corrección.
- Separación entre fallos reproducidos, riesgos pendientes de verificar y mejoras opcionales.
- Matriz de plantillas, variantes, formatos y navegadores comprobados.
- Resultado de build, tipos, lint y exportaciones reales.
- Lista priorizada de lo que debe resolverse antes de entregar el editor al equipo de comunicación.

Evita hallazgos genéricos, duplicados y afirmaciones sin evidencia. No des por válido un resultado únicamente porque el proyecto compile.
