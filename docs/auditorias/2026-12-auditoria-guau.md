# Auditoría «guau» · Sagrada Cena · diciembre de 2026

Fecha: 11 de diciembre de 2026. Horizonte: Cuaresma de 2027 y Domingo de Ramos, **21 de marzo de 2027**, fecha aportada en el encargo. Informe de producto; ninguna propuesta se ha implementado.

La oportunidad principal consiste en acercar lo que normalmente queda lejos: un medallón del paso, la voz de quien cuida el templo, una insignia cuyo significado desconocemos o una fotografía que recuerda nuestra familia. Recomiendo empezar con **G01, G02 y G09**: una experiencia patrimonial, una experiencia de escucha y una forma de descubrirlas desde redes. Comparten materiales, pero pueden funcionar por separado.

## Alcance, evidencia y novedad

Inspección local de los dos repositorios, sin consultas externas, servicios de IA, acceso al panel ni lectura de bases de datos o credenciales. La web se ha tratado exclusivamente en lectura. Se han leído sus `AGENTS.md`, `README.md`, documentación de estado, referencias editoriales, revisión de pasos y calidad de imágenes, además de los módulos de `src/` citados. En el Estudio se han consultado `AGENTS.md`, `DESIGN.md`, las skills locales de diseño y Estudio, las dos auditorías funcionales y de canales solicitadas y el código pertinente.

**No se acredita exclusividad frente a otras hermandades.** «Novedad» significa aquí una experiencia diferenciadora respecto al árbol inspeccionado y una hipótesis de singularidad cultural pendiente de comparación externa. No sería riguroso afirmar que ninguna cofradía la ofrece sin un estudio comparativo. Las líneas corresponden a la copia de trabajo del día de revisión, con cambios previos del usuario; no certifican el estado desplegado.

Convención de referencias, todas relativas a estas raíces:

- **WEB**: `C:/Users/balle/Documents/Proyectos/sagrada-cena`.
- **EST**: `C:/Users/balle/Documents/Proyectos/sagrada-cena-estudio-redes`.

### Qué existe y qué no se vuelve a proponer

| Capacidad comprobada | Evidencia | Consecuencia para esta auditoría |
|---|---|---|
| Fichas extensas de Titulares, fotografías, datos y apostolado | WEB `src/components/interior/TitularFeature.tsx:36`, `src/data/titulares.ts:189` | G01 añade exploración anotada de la fotografía; no otra ficha. |
| Historia con cronología y visita con plano y paradas | WEB `src/data/pages.ts:510`, `:550`; `src/components/interior/Chronology.tsx:15`, `Tour.tsx:149` | G02 añade escucha; G04 relaciona documentos; G08 incorpora testimonios. |
| Velario con representación visual y solicitudes moderadas | WEB `README.md`, apartado «Qué incluye»; `src/components/home/VelarioStage.tsx` | No se presenta una vela o intención virtual como novedad. G05 tampoco altera ese velario. |
| Noticias y boletín gestionados en Payload | WEB `src/payload/collections/Noticias.ts:82`, `Boletines.ts:12` | No se propone otro CMS, boletín o automatizador de envíos. El boletín de correo no equivale a una hemeroteca patrimonial. |
| Calendario litúrgico parcial y caché de navegación | WEB `src/app/(frontend)/angelus/calendario.ts:2`, `:24`; `public/sw.js:17`, `:124` | Hay base para fecha y continuidad, pero no un paquete de recorrido descargable garantizado. |
| Carrusel editorial, encuadres, dípticos, mosaicos, proyectos locales y exportación | EST `src/components/social-studio/carrusel-editorial.ts:14`, `:28`; `model.ts:40`, `:41`; `proyectos-locales.ts:28`; `descargas.ts:22` | Las propuestas sociales añaden una interacción o relación cultural concreta; no vuelven a vender carruseles, ZIP o guardado. |

Quedan fuera las propuestas N01–N16 de la auditoría funcional y C01–C11 de automatización: revisión editorial, alternativos, kits por red, ZIP, compartir asistido, programación, series, derivación de agendas, plazos, campañas y efemérides calculadas. G04/G10 no son otra efeméride N12: vinculan testimonios visuales y documentos de un mismo lugar u objeto.

## Criterios comunes de ejecución

**Esfuerzo:** S = 1–2 jornadas técnicas; M = 3–6; L = 7–15 para el piloto descrito, incluida su comprobación. No son jornadas consecutivas de voluntariado. Se indica aparte la preparación editorial y la atención recurrente. Un archivo completo o una nueva fotografía profesional pueden superar esas cifras.

**Coste:** estimaciones de planificación, no tarifas consultadas ni presupuestos de proveedores. Los euros son desembolso adicional previsto para materiales, grabación, fotografía o digitalización; el trabajo voluntario y el alojamiento existente no se valoran como gratuitos económicamente. Si se contrata desarrollo, presupuestar las jornadas por separado. No se exige una licencia o API de pago en ninguno de los pilotos.

**Condiciones para todas las fichas:** aprobación de Junta sobre imágenes, textos, derechos y responsable de mantenimiento; ninguna IA altera o reconstruye fotografías de los Sagrados Titulares. Nada de premios, clasificaciones de devoción, filtros faciales o efectos de entretenimiento sobre sus imágenes. Autoría visible y permiso acreditado, también para recortes y reutilización. La fotografía conserva su integridad y puede verse completa.

**Datos y seguridad:** los pilotos públicos no necesitan registro, localización del visitante, censo ni nombres de hermanos. Las voces y retratos identificables requieren autorización documentada y criterio de conservación; no recoger relatos de salud o intenciones íntimas. El encaje de protección de datos se revisará antes de cualquier recogida, sin dar aquí un dictamen jurídico. No se conectan ambos repositorios: cualquier reutilización editorial será manual y aprobada. En el Estudio, originales, recortes y exportaciones permanecen en el navegador; publicar después en una red sería una acción humana independiente, fuera de esta auditoría.

**Móvil:** contenido legible antes de cargar interacción, controles de 44 px, teclado, texto alternativo, transcripción y movimiento reducido. Fotografías y audio solo bajo demanda, sin reproducción automática. En calle, texto y lista de etapas antes que mapas; una copia guardada debe mostrar fecha y advertir que no contiene avisos actuales. Una descarga requiere confirmación efectiva de que se ha completado: la caché existente no basta para prometer funcionamiento sin conexión.

**Medición mínima:** prueba presencial con 6–8 personas, incluyendo una mayor y una visitante; contar tareas completadas y recoger una frase espontánea. Las cifras de éxito de las fichas son umbrales propuestos para decidir, no resultados. Para web, preferir recuentos agregados sin identificadores persistentes; para redes, lectura manual de estadísticas disponibles en la cuenta institucional, sin conectar APIs ni copiar perfiles. No inferir convicciones religiosas a partir del uso. Comparar publicaciones semejantes y reconocer que una muestra pequeña no prueba causalidad.

## A · Web

### G01 · A un palmo del paso: fotografía explorable con relato

- **Experiencia y emoción:** durante Cuaresma, tocar un detalle de talla u orfebrería que nunca se alcanza a ver desde la calle; aparece su fotografía cercana, autoría documentada y una explicación de 60–80 palabras. Piloto con **una vista del paso y cuatro detalles**, no un modelo 3D ni una visita de 360 grados. Se conserva acceso a la imagen completa y a una lista textual de detalles.
- **Base real:** WEB `src/data/titulares.ts:412` describe el paso y `:425` los medallones; `src/components/interior/TitularFeature.tsx:19` presenta figuras con dimensiones y crédito. WEB `src/types/content.ts:77` ya modela áreas porcentuales para el escudo: es un antecedente reutilizable de anotación, no un visor de alta resolución existente.
- **Falta y aprobación:** maestro con detalle real, cuatro macros si el plano general no basta, coordenadas, permiso de recorte/zoom y textos revisados por Patrimonio. Las discrepancias de atribución de `docs/revision-datos-pasos.md` no se rellenan por intuición. No ampliar con IA originales pequeños.
- **Esfuerzo/coste:** M; 1–2 jornadas editoriales; 0–300 € previstos para fotografía. Mantenimiento: revisión anual de créditos y cuatro fichas.
- **Riesgos y respuesta:** evitar puntos superpuestos sobre rostros y cortar advocaciones; ampliar patrimonio material sin convertir al Titular en objeto manipulable. Sin datos personales ni información operativa de la salida. En móvil, primera imagen optimizada y macros individuales; teselas solo en una ampliación posterior justificada.
- **Cómo saber si gusta:** 6 de 8 personas descubren y explican un detalle en menos de dos minutos; al menos 4 piden ver otro. Medir aperturas de detalles por visita de forma agregada.

### G02 · Los Terceros en voz baja: visita para escuchar y leer

- **Experiencia y emoción:** entrar al templo en Cuaresma, o acompañar desde casa a quien no puede desplazarse, y escuchar la voz de una persona de la Hermandad. Tres paradas de 60–90 segundos, con versión escrita equivalente y fotografía real. El visitante elige; no se dispara sonido por posición ni por acercarse a una imagen.
- **Base real:** WEB `src/components/interior/Tour.tsx:21` contiene el plano y `:149` enlaza las paradas con la lectura; `src/data/pages.ts:550` aporta el recorrido. Falta audio: el contrato de paradas de `src/types/content.ts:58` contiene texto e imágenes, no un reproductor.
- **Falta y aprobación:** guion, locución voluntaria autorizada, grabación limpia, transcripción, revisión pastoral y permiso para colocar un pequeño acceso QR fuera de zonas de culto. Confirmar qué espacios son visitables.
- **Esfuerzo/coste:** M; 2 jornadas de guion/grabación; 0–120 € para micrófono o apoyo de edición. Revisión anual; no obliga a grabar todas las capillas.
- **Riesgos y respuesta:** auriculares recomendados y reproducción siempre voluntaria; ninguna voz sintética imita a un hermano. No grabar conversaciones o fieles durante el culto. Sin geolocalización ni seguimiento en calle. Audio comprimido por parada y texto disponible con poca cobertura; descarga opcional posterior con tamaño informado.
- **Cómo saber si gusta:** 6 de 8 encuentran y completan una parada sin ayuda; al menos 4 continúan a otra o dicen que la compartirían con alguien que no puede visitar el templo.

### G03 · Domingo de Ramos acompañado: etapas, relato y estado oficial

- **Experiencia y emoción:** el 21 de marzo, entender en qué fase de su jornada está la Hermandad y qué significa ese tramo. Piloto con lista ligera de etapas, narración breve y **estado manual confirmado** con hora de actualización. La estimación por horario, si se autoriza más adelante, aparecerá separada como «tramo previsto», nunca como posición real.
- **Base real:** WEB `src/data/pages.ts:908` exige acuerdo anual y contempla suspensión; `:909` conserva un recorrido de **2023**. WEB `public/sw.js:124` ofrece navegación con recuperación de caché. Eso no aporta itinerario 2027, telemetría ni validación de pasos por puntos.
- **Falta y aprobación:** itinerario y horarios 2027, definición de si cada dato corresponde a cruz de guía o a cada paso, protocolo de incidencias y una persona designada para actualizar. La Junta y responsables de la salida deciden qué se comunica y cuándo.
- **Esfuerzo/coste:** L; 2–3 jornadas editoriales y un turno de atención el Domingo de Ramos; 0–100 € adicionales, sin GPS ni mapas de pago.
- **Riesgos y respuesta:** máxima sensibilidad operativa. Nada de «corre hasta aquí», predicción de huecos, posiciones de menores, accesos internos ni itinerarios para interceptar el cortejo. Un dato vencido pierde el aspecto de actualidad; sin conexión solo se muestra programa con fecha, jamás estado en directo. Texto estático como respaldo; no depender de push o mapa remoto.
- **Cómo saber si gusta:** 8 de 8 distinguen previsión, confirmación y contenido guardado. Si alguien interpreta una estimación como ubicación real, no lanzar esa función. Evaluar consultas resueltas y carga real para el responsable.

### G04 · El archivo que conecta: de una fotografía a su documento

- **Experiencia y emoción:** antes de una efeméride o al preparar la salida, abrir una fotografía antigua y seguir «este paso», «este lugar» o «este documento» hasta otras épocas. Piloto de diez registros vinculados, con facsímil y transcripción de tres documentos; la cronología es una entrada, no todo el producto.
- **Base real:** WEB `src/data/pages.ts:510` y `src/components/interior/Chronology.tsx:15` ya ofrecen hitos ilustrados; `src/data/titulares.ts:225` referencia una postal histórica. El modelo `src/types/content.ts:28` es una cronología, no un catálogo documental con signaturas y relaciones.
- **Falta y aprobación:** selección del archivero, signaturas, fechas con precisión real, permisos, escaneos y transcripciones. Confirmar si existen números patrimoniales digitalizados: la colección de boletines de correo no acredita una hemeroteca.
- **Esfuerzo/coste:** L; 3–5 jornadas de archivo; 0–400 € previstos para digitalización del piloto. Responsable de corregir atribuciones; no OCR masivo en esta fase.
- **Riesgos y respuesta:** no publicar domicilios, firmas, censos o datos íntimos presentes en documentos. No ofrecer detalle inexistente ni reconstrucciones. WEB `docs/auditoria-calidad-imagenes.md` documenta fuentes históricas pequeñas y referencias tecnológicas antiguas: usar sus límites como antecedente, no su configuración de entrega como vigente. Miniatura, lectura HTML y facsímil bajo demanda; sin riesgo operativo de calle.
- **Cómo saber si gusta:** 5 de 8 recorren dos relaciones y localizan la procedencia; el archivero puede corregir un registro sin asistencia técnica en la versión que se construya.

### G05 · La luz verdadera: dos momentos reales del mismo lugar

- **Experiencia y emoción:** en vísperas de Semana Santa, comparar dos fotografías reales del mismo encuadre del templo o del paso, con iluminación habitual y candelería. Un control alterna «ver una / ver otra», acompañado por una explicación del sentido de la luz. No se simulan llamas sobre el rostro de un Titular ni se oscurece artificialmente su imagen.
- **Base real:** WEB `src/components/interior/TitularFeature.tsx:19` ya muestra fotografía acreditada y `Tour.tsx:120` organiza imágenes por parada. No existe aquí un comparador de tomas alineadas. La representación del velario es otra experiencia y no se reutiliza para iluminar una fotografía.
- **Falta y aprobación:** dos tomas desde trípode, autorización del montaje y del fotógrafo, aprobación del encuadre y horario sin interferir en el culto. Nunca encender cera solo para una interacción si no está autorizado.
- **Esfuerzo/coste:** M; 1 jornada de fotografía/edición; 0–250 € previstos. Mantener una pareja cerrada evita producción recurrente.
- **Riesgos y respuesta:** puede parecer un efecto frívolo: encabezado explicativo, fotografías fechadas, sin destellos, bucles ni música. Sin datos personales ni operación de calle. Cargar la segunda imagen al pedirla y ofrecer ambas por separado para accesibilidad.
- **Cómo saber si gusta:** 6 de 8 entienden que son dos fotografías documentales; al menos 4 recuerdan la explicación de la luz, además del efecto visual.

### G06 · Una visita que puedo hacer: recorrido según tiempo y barreras

- **Experiencia y emoción:** una persona mayor o una familia prepara su visita de Cuaresma eligiendo «10 minutos» y «evitar escalones». Recibe una secuencia breve con fotografías de accesos, descansos y lugares que puede contemplar. No se piden diagnóstico ni edad; los controles solo adaptan la lectura localmente.
- **Base real:** WEB `src/components/interior/Tour.tsx:13` advierte que el plano es orientativo y no está a escala; `src/types/content.ts:61` contiene paradas. Falta información verificada de accesibilidad y una selección por duración/barreras.
- **Falta y aprobación:** recorrido presencial con personas usuarias, medidas reales, umbrales y fotografías de entradas, asientos y restricciones durante cultos; aprobación de los responsables del templo. Una estimación del plano nunca acredita accesibilidad.
- **Esfuerzo/coste:** M; 2 jornadas de comprobación presencial; 0–150 € previstos. Actualizar con obras o cambios de acceso.
- **Riesgos y respuesta:** no prometer acceso universal ni ruta segura sin validación; texto de limitaciones junto a cada parada. No almacenar preferencias ni inferir discapacidad. Se desactiva como orientación operativa durante la salida; no dirige multitudes. Lista guardable y ligera, sin geolocalización.
- **Cómo saber si gusta:** cuatro personas con necesidades distintas completan la visita prevista y no encuentran ninguna barrera omitida; recoger correcciones antes de publicar.

### G07 · Leer el cortejo: las insignias cuentan quiénes somos

- **Experiencia y emoción:** antes del primer Domingo de Ramos como visitante, explorar una banda esquemática de los tres cortejos y tocar una insignia para descubrir su fotografía, nombre y significado. Piloto con seis insignias; permite leer toda la explicación sin interactuar. No representa posiciones individuales ni un orden de salida personalizado.
- **Base real:** WEB `src/data/pages.ts:923` titula la sección de cortejos y `:926` explica el orden de insignias y antigüedad; `src/types/content.ts:77` ya contempla áreas anotadas en el escudo y `src/components/interior/Crest.tsx:28` las presenta. Se reutiliza el patrón de explicación, no se presupone que el escudo sea un mapa del cortejo.
- **Falta y aprobación:** seis fotografías limpias, descripción catequética y orden público aprobado para 2027 por los responsables correspondientes. Los nombres y datos de responsables de 2023 no se trasladan al piloto.
- **Esfuerzo/coste:** M; 1–2 jornadas editoriales; 0–150 € previstos. Revisión previa a cada salida.
- **Riesgos y respuesta:** sin nombres de nazarenos, tramos internos ni papeletas; claridad entre esquema didáctico y organización real. Nada de coleccionar insignias o acertar un concurso. Texto y miniaturas primero; sin mapa vivo ni necesidad de cobertura continua.
- **Cómo saber si gusta:** 6 de 8 identifican después dos insignias y explican su sentido; validar que nadie lo confunde con instrucciones de colocación.

### G08 · Memoria en dos voces: un lugar, dos generaciones

- **Experiencia y emoción:** en la preparación de la estación, escuchar a una persona veterana y otra joven contar un recuerdo del mismo lugar u oficio. Dos voces de un minuto junto a una fotografía y una nota que distingue memoria personal de hecho documentado. Piloto con una pareja, sin muro abierto de aportaciones.
- **Base real:** WEB `src/data/pages.ts:510` aporta el hilo histórico y `src/components/interior/Tour.tsx:149` el patrón lugar/relato; `src/payload/collections/Noticias.ts:182` aporta edición de cuerpo de noticia. Ninguna de esas piezas constituye un archivo oral ni resuelve permisos de voz.
- **Falta y aprobación:** entrevista presencial, edición y transcripción aprobadas por las personas participantes, autorización de uso y retirada futura, revisión del archivero y Junta. Empezar con personas adultas, sin relatos sensibles de terceros.
- **Esfuerzo/coste:** M; 2–3 jornadas editoriales; 0–150 € previstos. Conservar originales y permisos en custodia institucional separada; no abrir participación continua.
- **Riesgos y respuesta:** nostalgia presentada como verdad histórica, exposición personal o conflicto entre versiones: atribuir cada testimonio y contrastar hechos. Sin información de seguridad de la salida. Audio bajo demanda, transcripción completa, sin servicios externos de voz.
- **Cómo saber si gusta:** 5 de 8 escuchan ambas voces o leen ambas transcripciones; las personas entrevistadas se reconocen en la edición y desean conservarla.

## B · Redes apoyadas en el Estudio

### G09 · Del conjunto al detalle: un carrusel que enseña a mirar

- **Experiencia y emoción:** en Cuaresma, deslizar desde una vista del paso hasta un medallón y comprender dónde se encuentra. Nueva herramienta local: seleccionar **una fotografía y un punto patrimonial** para proponer tres encuadres relacionados, con una miniatura de orientación en la lámina de detalle. La persona revisa cada recorte y escribe la explicación. No son tres fotos inconexas ni otro generador de series por fecha.
- **Base real:** EST `src/components/social-studio/carrusel-editorial.ts:22` y `:28` ya guardan encuadres y relatos; `remuestreo.ts:67` dibuja recortes y `:19` registra resolución. Falta la relación conjunto/punto/detalle y la propuesta coordinada de encuadres. WEB `src/data/titulares.ts:425` es un antecedente textual para seleccionar contenido, transferido manualmente.
- **Falta y aprobación:** una foto suficientemente grande, permiso de recortes y cuatro textos verificados. El punto se coloca sobre talla u orfebrería, sin convertir un rostro en reclamo. Puede enlazar G01 desde el pie publicado manualmente, pero no depende de que G01 esté disponible.
- **Esfuerzo/coste:** M; media jornada editorial por episodio; 0–100 € previstos si se reutiliza una foto autorizada. Piloto de una publicación, no calendario automático.
- **Riesgos y respuesta:** acercamiento que descontextualiza, baja nitidez o alteración: foto completa disponible, aviso de resolución y sin síntesis de píxeles. Sin datos personales ni información operativa. Todo local; tres PNG 1080 × 1350 con firma y zonas seguras intactas; no cargar el original en la red como parte del Estudio.
- **Cómo saber si gusta:** probar si 6 de 8 localizan el detalle en el conjunto. Comparar guardados y compartidos por alcance con tres publicaciones patrimoniales semejantes; registrar comentarios que mencionen un descubrimiento concreto.

### G10 · El mismo lugar, otra época: dípticos con puntos de referencia

- **Experiencia y emoción:** al acercarse Domingo de Ramos, reconocer en una fotografía antigua el lugar que se visita hoy. Dos tomas con marcas discretas sobre un elemento arquitectónico estable y una explicación de lo que permanece/cambia. Nueva ayuda local para asociar hasta tres puntos homólogos y producir una pareja legible, conservando ambas fotos completas como alternativa.
- **Base real:** EST `src/components/social-studio/model.ts:40` ofrece M15 Díptico y `plantillas-visuales.ts:15` dibuja sus fotografías; `laminas-libres.ts:19` conserva recursos. WEB `src/data/pages.ts:144` documenta una imagen histórica. No hay correspondencias entre puntos ni un comparador de épocas.
- **Falta y aprobación:** pareja documental realmente comparable, fechas, permisos y texto del archivero. No inferir cambios de restauración desde diferencias de luz. No completar partes perdidas ni colorear con IA.
- **Esfuerzo/coste:** M; 1–2 jornadas editoriales por pareja; 0–200 € previstos para escaneo o nueva toma. Empezar con arquitectura, no con comparaciones físicas de Titulares.
- **Riesgos y respuesta:** falsas equivalencias o fotos deformadas: los puntos orientan, no fuerzan perspectiva ni estiran imágenes. Revisar personas identificables y derechos de archivo; sin datos de calle. Imágenes finales ligeras para consumo móvil; fotos de trabajo siempre locales.
- **Cómo saber si gusta:** 6 de 8 identifican el elemento común y distinguen fechas; contar relatos espontáneos recibidos sin republicarlos automáticamente. Es una comparación documental, no N12 de aniversarios.

### G11 · Una fotografía que se escucha: postal sonora con transcripción

- **Experiencia y emoción:** antes de la salida, una fotografía quieta de Los Terceros acompañada por 15–25 segundos de sonido ambiente real y autorizado. La diferencia es escuchar un espacio, sin animar al Titular ni añadir música épica. La misma pieza debe entenderse con el sonido desactivado.
- **Base real:** EST `src/components/social-studio/modelos.ts` registra Portada de Reel; `model.ts:151` y `safeArea` en `:160` fijan las reservas verticales. EST `carrusel-editorial.ts:28` ofrece texto y crédito. **El Estudio exporta imágenes, no mezcla audio ni genera vídeo**: el piloto utiliza PNG y montaje manual en una herramienta local ya disponible; una futura exportación audiovisual sería otro alcance.
- **Falta y aprobación:** grabación propia, derechos de cualquier música captada, ausencia de conversaciones reconocibles, guion de subtítulos descriptivos y montaje humano. Sin procesadores de voz en la nube.
- **Esfuerzo/coste:** S para el piloto editorial, sin programar un motor de vídeo; 1 jornada de captura/edición; 0–100 € previstos. Una postal cerrada para medir interés.
- **Riesgos y respuesta:** sonido de culto convertido en ambiente decorativo: seleccionar fragmento y contexto con revisión pastoral; no grabar confesiones, plegarias privadas o menores. Sin utilidad operativa en calle. Vídeo corto y foto de respaldo; subtítulos visibles, sin autoplay en una eventual versión web.
- **Cómo saber si gusta:** 6 de 8 comprenden el lugar también sin audio y al menos 4 eligen escucharlo. Comparar retención del vídeo con piezas de duración semejante, sin identificar espectadores.

### G12 · Mi mirada de Los Terceros: marco editorial local para visitantes

- **Experiencia y emoción:** al terminar una visita de Cuaresma, elegir una fotografía propia de arquitectura o un detalle patrimonial autorizado y una frase factual entre tres aprobadas. Descargar una postal con crédito y marca institucional diferenciada como «Mirada de visitante». Es una invitación a contar qué se ha descubierto, sin medallas, retratos alterados o insignias de pertenencia.
- **Base real:** EST `src/components/social-studio/imagenes-locales.ts:122` carga el archivo local; `plantillas-visuales.ts:10` dibuja composiciones y `descargas.ts:22` comparte archivos. Faltan una entrada pública muy reducida y límites editoriales: el editor interno completo no debe exponerse para esta tarea.
- **Falta y aprobación:** decidir si la Junta permite este uso de marca por terceros, textos y fotografías elegibles, normas de autoría y comunicación clara de que no es publicación oficial ni carnet. Prototipo inicial solo con detalles arquitectónicos aprobados. No depende de filtros AR de Instagram ni de su catálogo de efectos.
- **Esfuerzo/coste:** M; 1 jornada editorial; 0–100 € previstos. No recoger ni alojar las aportaciones; publicación voluntaria desde el dispositivo de cada visitante, fuera del Estudio.
- **Riesgos y respuesta:** imagen impropia o falsa apariencia de aval institucional: mayor riesgo de marca del grupo; limitar motivos, distinguir la firma y detener el piloto si genera confusión. Una prohibición escrita no sustituye moderación: por eso no hay galería pública automática. Sin datos de hermanos, permisos de cámara, geolocalización ni datos de calle. Una imagen por sesión para móvil.
- **Cómo saber si gusta:** 6 de 8 completan la postal y todos distinguen visitante/publicación oficial. Contar menciones recibidas manualmente, sin rastrear fotos privadas ni exigir publicar como condición.

## Ranking por efecto «guau» frente a esfuerzo

Valoración profesional del **piloto**, no una medición de demanda. Efecto: 1–5 por sorpresa, emoción y especificidad cultural; jornadas centrales estimadas para ordenar dentro de S/M/L. Índice = efecto / jornadas técnicas. La puerta editorial y el riesgo pueden rebajar una idea con buen índice. Los costes y tiempos editoriales de las fichas cuentan para decidir, aunque no figuren en el cociente.

| Orden | Idea | Efecto / 5 | Esfuerzo | Jornadas centrales | Índice | Decisión |
|---|---|---:|---|---:|---:|---|
| 1 | G11 · Postal sonora | 3 | S | 2 | 1,50 | Experimento editorial, dependiente de captura autorizada; no crea capacidad interactiva propia. |
| 2 | G09 · Del conjunto al detalle | 4 | M | 3 | 1,33 | **Hacer ya**: conecta descubrimiento social y patrimonio. |
| 3 | G01 · A un palmo del paso | 5 | M | 4 | 1,25 | **Hacer ya**: experiencia propia que permanece en la web. |
| 4 | G02 · Visita para escuchar | 5 | M | 4 | 1,25 | **Hacer ya**: voz humana y acceso desde casa. |
| 5 | G10 · El mismo lugar, otra época | 4 | M | 4 | 1,00 | Segunda tanda si aparece una pareja documental buena. |
| 6 | G05 · La luz verdadera | 4 | M | 4 | 1,00 | Condicionada a fotografía y aprobación del tratamiento. |
| 7 | G07 · Leer el cortejo | 4 | M | 4 | 1,00 | Mejor siguiente ampliación educativa. |
| 8 | G08 · Memoria en dos voces | 4 | M | 4 | 1,00 | Valiosa; la entrevista y sus permisos dominan el coste. |
| 9 | G12 · Mirada de visitante | 3 | M | 4 | 0,75 | Validar primero el riesgo de marca; no priorizar para marzo. |
| 10 | G06 · Visita según barreras | 3 | M | 5 | 0,60 | Alto valor de acogida; exige comprobación presencial. |
| 11 | G03 · Domingo acompañado | 5 | L | 10 | 0,50 | Posponer estado/estimación hasta tener equipo operativo. |
| 12 | G04 · Archivo conectado | 5 | L | 12 | 0,42 | Inversión de largo recorrido; preparar selección, no prometer archivo completo en marzo. |

El índice favorece G11 porque usa montaje manual. La cartera recomendada prioriza además la duración del valor y compartir materiales entre web y redes: por eso G01/G02/G09 preceden a una producción continua de vídeo.

## Las tres que haría para Cuaresma de 2027

**Alcance cerrado:** G01 con una vista y cuatro detalles; G02 con tres audios; G09 con una publicación de tres láminas. Aproximadamente 9–18 jornadas técnicas entre las tres y 4–6 editoriales compartidas. Reserva de desembolso conjunta: **0–450 €**, si fotografía y grabación se resuelven con medios voluntarios; no es la suma obligatoria de máximos de cada ficha. Responsable de Comunicación para la entrega, Patrimonio para contenido y Junta para aprobación; una misma persona puede asumir tareas, pero debe haber una segunda revisión.

Propuesta de calendario, sin darla por aprobada: diciembre–enero para seleccionar fotografía, permisos y guiones; primera quincena de febrero para construir los pilotos; segunda quincena para probar con 8 personas y corregir; disponibilidad durante la primera semana de marzo, dejando margen antes del 21. Si falta un maestro apto, reducir G01 a macros autorizadas independientes y mantener G09 con la relación visual verificada. Si faltan voces o permisos, G02 sale como recorrido de lectura y se comunica expresamente que la escucha está pendiente. No ampliar alcance a 3D, Wallet o seguimiento durante ese margen.

### G01 en móvil · tocar un detalle y entenderlo

```text
┌─────────────────────────────┐
│ Sagrada Cena                │
│ A un palmo del paso         │
│                             │
│ [Foto completa del paso]    │
│ [1]  [2]  [3]  [4]         │
│                             │
│ Detalle 1 · Medallón        │
│ [Macro real, bajo demanda]  │
│ Explicación breve revisada  │
│ Autoría y crédito           │
│ [Ver conjunto] [Siguiente]  │
│ [Leer todos los detalles]   │
└─────────────────────────────┘
```

Los números señalan elementos patrimoniales documentados; el boceto no atribuye una localización real. Sin interacción, la lista textual sigue siendo útil. El gesto de zoom es opcional; botones y lectura funcionan con teclado.

### G02 en móvil · una parada, una voz, el texto completo

```text
┌─────────────────────────────┐
│ Sagrada Cena · Los Terceros  │
│ Escuchar y descubrir        │
│ Parada 1 de 3               │
│ [Foto real de la parada]    │
│ [▶ Escuchar]  01:15         │
│ Usa auriculares en el templo│
│ [Leer transcripción]        │
│ Texto completo desplegable  │
│ [Elegir parada] [Siguiente] │
└─────────────────────────────┘
```

La duración es ilustrativa. El audio no comienza al abrir. Texto y fotografía preceden a la descarga sonora; la primera versión no promete escucha sin conexión.

### G09 en móvil · deslizar con orientación, sin perder el conjunto

```text
┌─────────────────────────────┐
│ Lámina 1 / 3                │
│ [Vista del paso]            │
│ Un detalle para contemplar  │
│           →                │
│ Lámina 2 / 3                │
│ [Acercamiento patrimonial]  │
│ [Conjunto pequeño + punto]  │
│ Aquí se encuentra          │
│           →                │
│ Lámina 3 / 3                │
│ [Detalle con nitidez real]  │
│ Relato breve · crédito      │
│ Firma institucional        │
└─────────────────────────────┘
```

Son tres PNG distintos, no una pantalla de desplazamiento continuo ni una promesa de animación nativa. El Estudio propondría los recortes, la persona revisaría nitidez, textos y alternativos y publicaría después manualmente. Formato 1080 × 1350, contenido dentro de x=80–1000 e y=72–1278; firma y reservas del motor conservadas. Para una adaptación 9:16 se revisaría cada encuadre y la reserva propia de historias, sin estirar la pieza.

Los tres bocetos son esquemas, no diseños implementados. Aplicar los tokens de `src/styles/variables.css`, Cinzel/Lato según cada soporte, Cormorant solo donde esté prevista, papel/burdeos, oro ornamental sobre claro, esquinas rectas y controles accesibles. No introducir colores o fuentes adicionales.

## Direcciones descartadas o aplazadas

- **Wallet, carnet o papeleta digital:** no hay base de censo/portal acreditada en esta revisión; WEB `AGENTS.md` los sitúa como desarrollo futuro. Identificación, firma, revocación y control de acceso exceden un efecto visual. No sustituir documentación de Secretaría ni publicar QR con datos personales. Reconsiderar como proyecto de servicio independiente cuando exista ese backend.
- **Contador hasta la salida:** poco valor sostenido y peligro de sugerir salida confirmada ante suspensión; una fecha informativa puede acompañar una página, pero no merece una propuesta «guau» propia.
- **Aspecto automático por fecha litúrgica:** WEB ya cambia Ángelus/Regina Coeli según Pascua. Evitar otra capa decorativa sin contenido propio; las temporadas del Estudio siguen requiriendo decisión editorial y no se infieren del calendario litúrgico.
- **Vela virtual e intenciones:** ya existen; no añadir compras simbólicas, rankings o visibilidad de peticiones privadas.
- **Filtro facial/AR de Titulares, imágenes generativas, chatbot espiritual y reconstrucciones históricas sin evidencia:** no cumplen el criterio de decoro o de rigor. G12 ofrece una alternativa local acotada para arquitectura y patrimonio material.

## Verificación y límites

Auditoría estática, sin afirmar funcionamiento observado en navegador ni disponibilidad en producción. Las referencias demuestran bases reutilizables; las funcionalidades descritas siguen siendo propuestas. No se ha modificado la web, no se han enviado datos fuera, publicado contenido, desplegado ni hecho commits. Los cambios previos de ambos árboles no forman parte del encargo.

La única entrega es este documento. En el Estudio se han ejecutado `npm run typecheck`, `npm run lint` y `npm run build`: los tres han terminado correctamente sobre la copia de trabajo actual. Esto no valida pilotos todavía inexistentes ni certifica los cambios ajenos presentes en el árbol. No se ha ejecutado regresión visual: este encargo no cambia interfaz o píxeles. En la web no se han ejecutado comandos de construcción ni tareas que escriban archivos. Antes de implementar cualquier piloto deberán cumplirse los controles del repositorio correspondiente y validar los permisos y materiales de su ficha.

## RESUMEN

Informe: `docs/auditorias/2026-12-auditoria-guau.md`.
G01 · A un palmo del paso: una fotografía, cuatro detalles comentados y acceso respetuoso al patrimonio.
G02 · Los Terceros en voz baja: tres paradas con voz humana, fotografía y transcripción.
G09 · Del conjunto al detalle: recortes relacionados y orientación visual, generados localmente para redes.
G11 · Postal sonora: imagen quieta y sonido real autorizado; experimento editorial de esfuerzo pequeño.
G10 · El mismo lugar, otra época: pareja documental con referencias visuales y fechas verificadas.
