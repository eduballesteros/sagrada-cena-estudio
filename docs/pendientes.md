# Pendientes del Estudio de Redes

## Dónde lo dejamos (3 de diciembre de 2026)

Último commit subido a GitHub: `88ce7cc` (modelo «Convocatoria»). Rama `main` limpia.

Hecho y subido en esta tanda:
- Secciones añadibles por día en la agenda semanal y la diaria (`aaf57ef`).
- Pulido de diseño tras la revisión del 2 de diciembre (`1816023`): cambian a propósito 18 piezas.
- Destino (publicación / historia) por plantilla, filtro en la galería y nombres de descarga (`0b8eb22`).
- Modelo «Convocatoria» en 4:5 y 9:16 (`88ce7cc`).

Regresión visual: la referencia guardada corresponde a `0b8eb22` y sigue valiendo (38/38 idénticas tras la
Convocatoria). No hace falta regenerarla antes del siguiente encargo.

Siguiente, en este orden (encargos listos en docs/modelos/):
1. Culto con Titular (`encargo-culto-titular.md`).
2. Evento con inscripción (`encargo-evento-inscripcion.md`).
3. Crónica (`encargo-cronica.md`).
4. Domingo y oración (`encargo-domingo-oracion.md`).
5. Campaña (`encargo-campana.md`).
6. Evento externo (`encargo-evento-externo.md`).

Después: propuestas de auditoría P01, P22 y riesgo R01; edición desde el lienzo (P04, resuelta el 3 de diciembre); ajuste de luminancia de
fondos (aparcado).

Esperando a Comunicación: horarios de Cuaresma y Semana Santa día a día, foto del Cristo con más resolución,
emblema parroquial original (opcional) y una prueba real en móvil.

Aviso práctico: el equipo va justo de memoria y se han cortado tareas largas. Antes de lanzar un encargo, cerrar
WSL y pestañas que no se usen, y no compilar y abrir el navegador de pruebas a la vez.

## Decisiones aplazadas

Decisiones aplazadas a propósito. Cada una indica su origen.

- **Resuelto · Edición desde el lienzo (3 de diciembre de 2026).** Hacer clic en un bloque de texto de la vista previa (titular, fechas, un día de la
  agenda…) para resaltarlo y saltar al campo que lo controla; en móvil, alternar Editar/Revisar sin perder el
  punto de trabajo. No implica arrastrar ni mover elementos: la geometría y la firma siguen fijas.
  Implementado con cajas del motor, botones HTML accesibles y Editar/Revisar hasta 900 px.
  Véanse docs/estudio-redes.md y DESIGN.md. Pendiente la prueba en dispositivo físico.
  Origen: petición de Comunicación (2 de diciembre de 2026) y propuesta P04 de
  docs/auditorias/2026-12-02-mejora-codex.txt.
- **Horarios de apertura por temporada.** Se ajustan a mano (selector o edición directa), sin cambio automático
  por fecha. Comunicación pide añadir las temporadas **Cuaresma** y **Semana Santa** (2 de diciembre de 2026):
  falta que facilite sus horarios de apertura día a día para incorporarlas al selector.
  Origen: docs/modelos/agenda-semanal.md.
- **Resuelto · Destino de cada plantilla (2 de diciembre de 2026).** Registro de perfiles y
  recomendación por plantilla/variante y modelo; etiquetas, filtro por destino recordado en la
  pestaña, formatos válidos y aviso de ajuste. Medidas separadas sin alterar valores (P08) y
  nombres con destino/formato/fecha estructurada (P10). Véanse DESIGN.md y docs/estudio-redes.md.
- **Emblema parroquial definitivo (opcional).** La autorización de uso ya consta; queda sustituir la versión
  obtenida de la web por el original en PNG o vector. Origen: docs/creditos.md.
- **Fallos F04–F07 resueltos (2 de diciembre de 2026).** Recursos compartidos por variante, errores de
  apertura en castellano, validación accesible y descarte de cargas sustituidas. Véanse
  docs/estudio-redes.md y las evidencias temporales f04-f07. F01–F03 también resueltos.

- **Resuelto · Cambio de plantilla con trabajo en curso (3 de diciembre de 2026).** Diálogo común junto al disparador, cambio directo sin ediciones y «Empezar de nuevo» persistente. Incluye galería, plantillas, variantes y los cinco editores independientes; véase docs/estudio-redes.md. Pendiente solo la comprobación en dispositivo y lector de pantalla reales.
