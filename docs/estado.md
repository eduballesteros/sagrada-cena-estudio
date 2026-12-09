# Estado del Estudio de Redes
Lo mantiene Claude (director). Protocolo en docs/orquestacion.md. Máximo 30 líneas.
- HEAD: ver `git log --oneline -1` (último modelo cerrado: Evento con inscripción, 2bf88f8 + 9586284).
- Referencia de regresión: regenerada sobre e083ce7 (identidad fase 2 + corrección; 38/38).

## Cola
1. ~~Culto con Titular~~ hecho (revisado por agy: 11/11).
2. ~~Evento con inscripción~~ hecho (revisado por agy: 14/14).
2b. ~~Corrección tras carteles reales~~ hecho: Culto con retrato sin velo y actos por día (6cad8f6); Evento con variante concierto/entrada (3c27a39). Regresión 38/38.
2c. ~~Identidad fase 1~~ hecho: tema claro/oscuro opcional, cabecera «SAGRADA CENA · SEVILLA», hornacina en Culto y concierto en tres módulos (da3ac88, 12e5874, 2e27942). 38/38; contraste mínimo 4,9:1.
2d. ~~Identidad fase 2 y corrección~~ hecho: claro/oscuro en todos los modelos, fondos y velos restaurados, hornacina al 42 % (c15578b..e083ce7). Referencia regenerada tras visto bueno.
3. ~~Crónica~~ hecho: portada + carrusel de hasta 5 fotos, claro/oscuro, 4:5 (325fe76) y 9:16 (5d2f50f). 38/38. Pendiente probar con fotos reales de un acto.
4. ~~Domingo y oración~~ hecho: cita + oración (reparto en 2 piezas si es larga), claro/oscuro, 4:5 (2212a83) y 9:16 (c08ccdd). 38/38. Pendiente: cita literal, oración y fecha aprobadas.
5. ~~Campaña~~ hecho: Lotería y Bolsa de Caridad, imagen con encuadre propio, pareja publicación + historia, claro/oscuro, 4:5 (a33674a) y 9:16 (251fa6a). 38/38. Pendiente: lema, fecha e imagen real del décimo.
6. ~~Evento externo~~ hecho: actos de otras entidades con logotipo local opcional, nota y foto, claro/oscuro, 4:5 (e44a12e) y 9:16 (96bddd4). 38/38. Pendiente: logotipos y fotos reales.
7. ~~P04 edición desde el lienzo~~ hecho: clic o toque en un bloque salta a su campo (y al revés), Editar/Revisar en móvil, todos los modelos (6552071..e89df70). 38/38. Pendiente: móvil, teclado virtual y lector de pantalla reales.
8. ~~P01 elección por necesidad y contenido contextual~~ hecho: casos de uso, miniaturas del motor, etiquetas y ayudas accesibles, agendas por filas y datos editoriales vacíos. ~~R01~~ hecho: cabeceras, cola única, bitmap reducido y liberación. ~~P22~~ hecho: guía breve enlazada, árbol y 11 capturas de prueba. Evidencias y hoja: %TEMP%/estudio-redes-audit/p22-r01/. 38/38 sin regenerar referencia.
9. ~~Culto con Titular · dirección A~~ hecho: foto a sangre, velo adaptativo, acto Cinzel protagonista, claro/oscuro y pareja 4:5 + 9:16; firma común intacta. Evidencias y hoja en %TEMP%/estudio-redes-audit/culto-a/.
10. ~~Cambio de plantilla con trabajo en curso~~ resuelto: diálogo común visible, conservar/descartar, Escape y foco, cambio directo sin ediciones y reinicio persistente; escritorio y 390 px (3 de diciembre de 2026).
11. ~~Encuadre manual~~ hecho: arrastre X/Y, rueda/pellizco, teclado y P04; actos de Culto sin viudas (24 casos). Hoja: %TEMP%/estudio-redes-audit/encuadre/hoja.html.
12. ~~Firma inferior 9:16~~ hecho: filete 1640, escudo 1664–1776, crédito 1788; riesgo de «Enviar mensaje» aceptado (3/12). 4:5 idénticas. Referencia revisada y regenerada (4/12); 38/38.
13. Encargo de convocatorias reales: ~~bloque A~~ hecho por Claude (Evento f229419, Campaña 96cb157; 38/38, revisado en navegador). ~~Bloque B~~ hecho por Claude; ~~bloque C~~ hecho por Codex (pie con «Iglesia Ntra Sra de Consolación (Los Terceros)», asistente de prompts IA; referencia regenerada, 38/38). Pendiente: archivos del anagrama mariano y del emblema eucarístico.
14. Auditorías del 8–9/12: F01–F17, M01–M09, M11–M13 hechos; 9 scripts M06 en verde (docs/verificacion-m06.md). Añadidos (9/12): Carrusel editorial, Emblema parroquial en todos los editores, Retiro/Jornada en Evento, Detalle ilustrado IA (Gemini 3 Nano Banana 2/Pro), IA de redacción (`/api/ia/texto`), M11 (Comunicado 2 láminas + Portada de Reel) y M12 (Itinerario y Necrológica). Regresión 38/38. Solo M10 depende de retratos de Comunicación.
## Reparto
- Codex: código, build, typecheck, lint y regresión (`npm run regresion`).
- agy: solo lectura y revisión (sin terminal): contrasta diff y ficha.
## Bloqueos externos (Comunicación)
- Horarios de Cuaresma y Semana Santa día a día.
- Foto del Cristo en alta resolución.
- Emblema parroquial original (opcional).
- Prueba real en móvil · nombre oficial de la sede canónica (punto 6) · anagrama mariano y emblema eucarístico (punto 4).
