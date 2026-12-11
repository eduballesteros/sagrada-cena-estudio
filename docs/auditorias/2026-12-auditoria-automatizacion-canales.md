# Auditoría de automatización de publicación por canales · diciembre de 2026

Fecha: 11 de diciembre de 2026.  
Entidad: Hermandad Sacramental de Sagrada Cena (Sevilla) · `@sagradacenadesevilla`.  
Proyecto analizado: Estudio de Redes (aplicación cliente independiente; las fotografías permanecen en el navegador y no se suben a servidor propio).

---

## 1. Resumen ejecutivo y criterios de partida

El equipo de Comunicación de la Hermandad es pequeño, voluntario, no técnico y trabaja con presupuesto mínimo. En este contexto, **automatizar no significa «publicar sin supervisión humana»**, sino **eliminar fricción repetitiva** (recopiar textos, renombrar archivos, adaptar formatos, recordar horarios de salida) sin introducir servidores propios, costes recurrentes innecesarios ni riesgos de bloqueo de cuentas o incumplimiento del RGPD.

### Principio de privacidad y flujo de datos

El Estudio de Redes genera PNG/JPG íntegramente en el navegador (`src/components/social-studio/descargas.ts`), sin subir fotografías a ningún servidor de la Hermandad. Toda propuesta de esta auditoría clasifica explícitamente qué ocurre con los datos:

- **Vía local / asistida (Fase 1):** cero envíos a servidores propios ni de terceros desde el Estudio. Las imágenes y textos salen del dispositivo únicamente cuando la persona voluntaria los adjunta o comparte en la aplicación oficial de cada red.
- **Vía programada con herramienta oficial o de terceros (Fase 2):** la imagen final exportada y el texto aprobado se suben manualmente a la plataforma elegida (por ejemplo, Meta Business Suite o YouTube Studio), bajo las condiciones y permisos de la cuenta institucional de la Hermandad.
- **Vía API (Fase 3, solo donde compense):** un conector o servicio intermedio envía la imagen y el texto a la API oficial de destino usando credenciales de la Hermandad. Exige servidor o plataforma de ejecución, alojamiento temporal accesible por URL en el caso de Meta, custodia de tokens y mantenimiento técnico. **No se recomienda para Instagram, Facebook ni WhatsApp en una hermandad con equipo voluntario sin área de sistemas.**

> **Nota sobre datos vigentes:** las tarifas de APIs y herramientas de terceros y las políticas de acceso de plataformas cambian con frecuencia. Todo importe, cuota o limitación que no pueda confirmarse sin consulta externa en vivo se señala explícitamente como **«a verificar»**.

---

## 2. Tabla resumen por canal

Niveles de automatización considerados:
- **Total:** publicación directa sin intervención manual tras aprobar el contenido (vía API o flujo automático).
- **Programada:** se deja preparada con fecha y hora en una herramienta oficial o autorizada y se publica sola en el momento fijado.
- **Asistida:** el Estudio prepara archivos, textos adaptados, enlaces de intención o hoja de compartir del móvil, y la persona voluntaria confirma el envío en un clic.
- **Manual:** requiere subir y publicar directamente en la app oficial sin programación ni API pública útil.

| Canal / formato | Automatización posible | Vía recomendada hoy | Coste orientativo | Requisitos clave | Riesgo principal |
|---|---|---|---|---|---|
| **Instagram · Publicación (4:5)** | Programada / Total (API) | **Programada** en Meta Business Suite + kit local N05 | **0 €** | Cuenta Profesional (Creador/Empresa) vinculada a Página de Facebook y Meta Business Portfolio | Desvinculación de permisos o pérdida de acceso si depende de perfiles personales |
| **Instagram · Carrusel (4:5)** | Programada / Total (API) | **Programada** en Meta Business Suite (hasta 10 láminas; límite ampliado a 20 en app, *a verificar* en Suite/API) | **0 €** | Igual que publicación 4:5 | Orden de láminas o pérdida de texto alternativo si no se revisa en Suite |
| **Instagram · Historia (9:16)** | Programada (básica) / Asistida | **Programada** en Meta Business Suite para agendas diarias; **asistida** en móvil si lleva stickers/enlaces/música | **0 €** | Igual que publicación; app móvil para elementos interactivos | Las historias programadas/API no admiten todos los stickers (encuestas, enlaces complejos, música comercial) |
| **Instagram · Reel y portada (M06)** | Programada / Total (API) | **Programada** en Meta Business Suite (vídeo + portada PNG 9:16 de M06) | **0 €** | Igual que publicación; vídeo editado externamente | Recorte 3:4 en parrilla y restricciones de audio comercial en API/Suite |
| **Facebook · Página oficial** | Programada / Total (API) | **Programada** en Meta Business Suite (publicación cruzada con Instagram adaptando el texto) | **0 €** | Página institucional dentro del Meta Business Portfolio con al menos dos administradores | Publicar el texto de Instagram sin adaptar (hashtags o menciones que no existen en Facebook) |
| **Canal de WhatsApp** | Manual / Asistida | **Asistida** desde móvil (Web Share API / copiar aviso breve del Estudio y pegar en el Canal) | **0 €** | Canal oficial gestionado desde WhatsApp/WhatsApp Business con administradores nombrados | **Sin API pública general** de publicación (*a verificar* si Meta abre acceso oficial); riesgo alto de baneo si se usan bots no oficiales |
| **Listas de difusión de WhatsApp** | Manual (App) / Total con plantillas (Cloud API, de pago) | **Asistida / Manual** en WhatsApp Business App o **migración progresiva al Canal** | **0 €** (App) / **Pago por conversación** en Cloud API (*a verificar*) | En App: límite de 256 contactos por lista y el receptor debe guardar el número. En Cloud API: verificación de negocio y plantillas aprobadas | **Alto en RGPD** (teléfonos de hermanos en móviles personales) y bloqueo por spam si se usan scripts no oficiales |
| **X (antes Twitter)** | Asistida / Total (API con límites o de pago) | **Asistida** con enlace de intención (`x.com/intent/post`) + adjunto manual, o programación nativa en X si se dispone de plan (*a verificar*) | **0 €** (asistida) / API Free muy limitada o Basic ~100–200 $/mes (*a verificar*) | Cuenta institucional de X con correo oficial y 2FA | Coste desproporcionado de la API de pago; el nivel gratuito sufre cambios frecuentes de cuota (*a verificar*) |
| **YouTube · Portadas (16:9) y directos** | Programada / Total (YouTube Data API v3) | **Programada** en YouTube Studio (programar directo + subir miniatura 1280×720 generada en el Estudio) | **0 €** | Canal de marca (*Brand Account*) con roles de Gestor/Editor; cuenta verificada por teléfono para miniaturas personalizadas y directos | Dejar el canal ligado a una cuenta Gmail personal de un hermano en lugar de una Cuenta de Marca institucional |
| **Telegram (opcional)** | Total (Bot API oficial gratuita) | **Solo si Comunicación decide abrirlo:** canal público + publicación asistida o bot oficial gratuito | **0 €** | Canal institucional + bot creado con `@BotFather` si se automatiza | Abrir un canal más sin masa crítica de hermanos que duplique el trabajo editorial sin retorno |
| **Web y boletín de la Hermandad** | Programada (CMS/correo) / Asistida | **Asistida** desde el kit del Estudio (textos + imágenes optimizadas); programación nativa en WordPress y herramienta de boletín | **0 €** (WordPress actual; plan gratuito de Brevo/Mailchimp según suscriptores, *a verificar*) | Acceso editorial en web y base de datos de suscriptores con consentimiento RGPD acreditado | Mezclar el código del Estudio con la web (prohibido por `AGENTS.md`) o enviar boletines sin baja automática ni base legal RGPD |

---

## 3. Análisis detallado por canal

### 3.1. Instagram (publicación, carrusel, historia y Reel)

- **Posibilidades oficiales reales:**
  - **Meta Business Suite (oficial, gratuita):** permite programar publicaciones 4:5, carruseles, Reels (con imagen de portada personalizada, como M06) e Historias (con soporte limitado de edición) de forma conjunta o separada con Facebook.
  - **Instagram Graph API (oficial):** permite publicar imágenes sueltas, carruseles, Reels e Historias en cuentas Profesionales (Empresa o Creador) vinculadas a una Página de Facebook, mediante el flujo de creación de contenedores multimedia.
  - **Qué NO permite la API:** no acepta subida directa de archivos desde el navegador (exige que la imagen esté alojada en una URL pública HTTPS accesible por los servidores de Meta); no soporta stickers interactivos avanzados en Historias (encuestas, cajas de preguntas, enlaces con etiqueta personalizada avanzada, música con derechos comerciales) ni etiquetas colaborativas complejas en todos los casos (*a verificar* límites vigentes en 2026). Tampoco permite programar desde cuentas personales.
- **Privacidad y flujo de datos:** con Meta Business Suite, los PNG/JPG solo salen del equipo de la persona voluntaria hacia Meta cuando esta los sube explícitamente para programar o publicar. Con API, haría falta un servidor intermedio que aloje temporalmente la foto en público, rompiendo la simplicidad y la arquitectura sin servidor del Estudio.
- **Recomendación:** usar **Meta Business Suite** para todo el calendario programable (agendas semanales, convocatorias, cultos, crónicas, agendas diarias sin stickers) y publicar en **app móvil** las historias que requieran enlace clicable, mención interactiva o música.

### 3.2. Facebook (Página oficial)

- **Posibilidades oficiales reales:**
  - **Meta Business Suite:** publicación y programación nativas, con opción de publicar a la vez en Instagram y Facebook **editando un texto distinto para cada red** (fundamental para no arrastrar «link en bio» ni bloques de hashtags pensados para Instagram).
  - **Facebook Graph API:** permite publicar fotos, álbumes y enlaces en Páginas, pero exige revisión de aplicación de Meta (*App Review*) para permisos de publicación en producción si sale del modo desarrollador, además de mantener tokens de Página.
- **Recomendación:** **Meta Business Suite** en el mismo flujo que Instagram. Cero coste y cero mantenimiento técnico.

### 3.3. Canal de WhatsApp

- **Posibilidades oficiales reales:**
  - Los **Canales de WhatsApp** son hoy el medio más eficaz para avisos unidireccionales en hermandades (alta tasa de lectura, sin exponer teléfonos de los hermanos ni obligar a gestionar agendas de contactos).
  - **Limitación clave:** **no existe una API pública oficial general** para programar o publicar automáticamente en Canales de WhatsApp (*a verificar* si Meta ha abierto acceso restringido a socios empresariales en 2026). Tampoco se gestionan desde Meta Business Suite de forma equivalente a Instagram/Facebook.
  - Existen librerías no oficiales que emulan WhatsApp Web, pero **vulneran las Condiciones de Servicio de Meta** y conllevan riesgo real de suspensión permanente del número de la Hermandad.
- **Recomendación:** publicación **asistida** desde el móvil oficial (o WhatsApp Web vinculado al teléfono de la Hermandad) usando el texto breve autosuficiente del kit editorial (N05) + la imagen exportada o compartida desde el móvil.

### 3.4. Listas de difusión de WhatsApp

- **Posibilidades oficiales reales:**
  - **WhatsApp Business App (gratuita):** admite listas de difusión de hasta **256 contactos** por lista; el destinatario solo recibe el mensaje si tiene guardado el número de la Hermandad en su agenda. No tiene programación nativa ni API.
  - **WhatsApp Cloud API (oficial de Meta):** permite envíos masivos sin el límite de 256 contactos y sin depender de que el hermano guarde el número, **pero**:
    1. Exige un número dedicado exclusivo para la API (en general no convive con la app móvil tradicional salvo programas específicos de coexistencia, *a verificar*).
    2. Todo mensaje iniciado por la Hermandad (fuera de una ventana de 24 horas iniciada por el usuario) debe usar una **plantilla previamente aprobada por Meta** y tiene **coste por mensaje/conversación** según categoría (utilidad/marketing, *a verificar* tarifas vigentes en España).
    3. Exige consentimiento expreso (*opt-in*) documentado y mecanismo de baja.
- **Riesgo principal:** el uso de listas de difusión en el teléfono personal de un voluntario con cientos de números de hermanos plantea un **riesgo alto en materia de RGPD** y de continuidad cuando cambia la Junta.
- **Recomendación:** **no implantar WhatsApp Cloud API** (coste recurrente, complejidad técnica y fricción con plantillas). Migrar progresivamente la difusión abierta de actos al **Canal de WhatsApp** (privacidad nativa y sin límite de seguidores) y reservar las listas de difusión únicamente para avisos internos acotados desde un **teléfono titularidad de la Hermandad**, nunca personal.

### 3.5. X (antes Twitter)

- **Posibilidades oficiales reales:**
  - **X API:** el nivel gratuito (*Free*) está severamente restringido en número de envíos mensuales y funciones (*a verificar* límites exactos de publicación con medios en 2026) y ha sufrido recortes sin previo aviso. El nivel *Basic* tiene un coste aproximado de **100–200 $/mes** (*a verificar*), totalmente desproporcionado para una hermandad.
  - **Programación nativa en la web de X:** disponible históricamente en el compositor web de X (algunas funciones avanzadas ligadas a suscripción X Premium, *a verificar*).
  - **Enlaces de intención (`https://x.com/intent/post?text=...`):** gratuitos, oficiales y sin API ni tokens; abren el compositor de X ya relleno con el texto breve (el usuario solo adjunta la imagen y confirma).
- **Recomendación:** **vía asistida** desde el Estudio (botón «Abrir en X con texto listo» + copiar alternativo + adjuntar PNG/JPG) o programación directa en el compositor web de X cuando proceda. Descartar la API de pago.

### 3.6. YouTube (portadas/miniaturas y directos)

- **Posibilidades oficiales reales:**
  - **YouTube Studio (oficial, gratuito):** permite programar emisiones en directo con antelación (obteniendo la URL definitiva del directo para compartirla en redes y WhatsApp) y subir la miniatura 1280×720 generada por el Estudio de Redes.
  - **YouTube Data API v3 (oficial, gratuita dentro de cuota diaria):** permite crear emisiones (`liveBroadcasts`), actualizar títulos/descripciones y subir miniaturas (`thumbnails.set`). Sin embargo, requiere proyecto en Google Cloud, pantalla de consentimiento OAuth, verificación de la app para uso estable fuera de pruebas y custodia segura de *refresh tokens*.
- **Recomendación:** **YouTube Studio** como vía principal (0 €, fiable, sin credenciales OAuth que mantener). Solo plantear YouTube Data API en Fase 3 si la Hermandad programa decenas de directos de cultos seguidos y dispone de soporte técnico estable.

### 3.7. Telegram (¿aporta valor?)

- **Posibilidades oficiales reales:**
  - **Canales de Telegram + Bot API (oficial y 100 % gratuita):** es la única plataforma que ofrece una API oficial gratuita, estable y sencilla para publicar fotos, álbumes y mensajes con formato en un canal institucional sin límites de suscriptores ni costes por mensaje. También permite programar mensajes de forma nativa en la propia app.
- **Valoración editorial para una hermandad de Sevilla:**
  - A nivel técnico es excelente, pero su utilidad depende de si los hermanos usan Telegram. En el entorno cofrade sevillano la adopción masiva está en **WhatsApp e Instagram**.
  - **Recomendación:** **no abrir Telegram por defecto** solo porque sea fácil de automatizar; abrirlo únicamente si Comunicación detecta demanda real o desea un archivo cronológico público de avisos con enlace web consultable sin cuenta.

### 3.8. Web y boletín de la Hermandad

- **Posibilidades oficiales reales:**
  - **Web (WordPress actual y futura web):** WordPress permite programar entradas con fecha y hora de forma nativa y ofrece REST API oficial; no obstante, `AGENTS.md` establece expresamente que el Estudio de Redes es independiente de la web y del panel de la Hermandad.
  - **Boletín / Newsletter (correo electrónico):** herramientas como Brevo, Mailchimp o MailerLite ofrecen planes gratuitos o con descuento para entidades sin ánimo de lucro (*a verificar* límites de contactos y envíos mensuales) con programación de envíos, plantillas y gestión automática de bajas RGPD.
- **Recomendación:** mantener el **acoplamiento desacoplado** (sin conectar la base de datos ni la API de la web al Estudio). El Estudio entrega el paquete editorial listo (imagen + texto + pie + alternativo) y el equipo programa la entrada en la web y el boletín en su herramienta correspondiente.

---

## 4. Comparativa de herramientas de terceros

| Herramienta | Coste orientativo (*a verificar*) | Canales que cubre | Programación | Privacidad y salida de datos | Valoración para la Hermandad |
|---|---|---|---|---|---|
| **Meta Business Suite** (oficial Meta) | **0 €** | Instagram (post, carrusel, Reel, historia básica) + Facebook Página | Sí, completa | Los archivos van directamente a Meta (ya destinatario final), sin intermediario adicional | **Recomendada (opción base).** Cubre los dos canales principales sin coste ni terceros extra |
| **Metricool** | Plan gratuito muy limitado (1 marca, sin X en gratis; *a verificar*) / Pago ~18–25 €/mes (*a verificar*) | IG, FB, X (en pago), YouTube, LinkedIn, TikTok | Sí + calendario visual y métricas | Los archivos y textos pasan por los servidores de Metricool (UE) antes de enviarse a cada red | Útil solo si en el futuro se busca analítica unificada y calendario en un solo sitio y hay presupuesto |
| **Buffer** | Plan gratuito hasta 3 canales y ~10 publicaciones en cola por canal (*a verificar*) / Pago por canal (~5–6 $/canal/mes, *a verificar*) | IG, FB, X, YouTube Shorts, etc. | Sí, interfaz muy sencilla para no técnicos | Datos y tokens custodiados en servidores de Buffer (EE. UU.; revisar cláusulas RGPD) | Alternativa viable y sencilla si se quiere programar **X** junto a IG/FB en plan gratuito (hasta 3 canales) |
| **Later** | Sin plan gratuito amplio o muy limitado; pago desde ~18–25 $/mes (*a verificar*) | IG, FB, TikTok, Pinterest, X | Sí, orientada a parrilla visual de Instagram | Servidores externos de Later (fuera UE; revisar transferencia internacional) | No compensa frente a Meta Business Suite gratuita |
| **Zapier / Make** | Planes gratuitos limitados (p. ej. 100 tareas/mes en Zapier, 1.000 operaciones/mes en Make; *a verificar*) | Conectores a FB, IG (requiere URL pública de imagen), X (limitado), Telegram, WordPress, YouTube | Por disparadores (RSS, carpeta en nube, calendario) | Exige subir fotos a una nube intermedia (Google Drive/Dropbox) y ceder tokens OAuth a la plataforma | **No recomendada en Fase 1–2:** añade puntos de fallo, exige nube intermedia y mantenimiento técnico |

> **Conclusión sobre terceros:** con **Meta Business Suite (0 €)** + **YouTube Studio (0 €)** se cubre ya la programación oficial del ~80 % del flujo visual de la Hermandad sin pagar licencias ni ceder tokens a intermediarios. Solo si X tiene peso real y se desea programarlo junto a Meta puede valorarse el plan gratuito de **Buffer** (verificando límites vigentes).

---

## 5. Qué puede hacer el propio Estudio de Redes sin servidor

Todo lo siguiente se ejecuta **100 % en el navegador**, respetando estrictamente la regla de que las fotografías nunca se suben a un servidor propio:

1. **Ampliación del Kit editorial por red (evolución directa de N05):**
   - `TextoPublicacion.tsx` hoy genera únicamente `pie` y `alt-N` para Instagram.
   - Sin servidor, puede ofrecer pestañas o bloques por canal: **Instagram** (pie + alternativos + hashtags aprobados), **Facebook** (texto informativo sin «link en bio» ni exceso de hashtags), **WhatsApp** (aviso breve autosuficiente con fecha, hora, lugar y enlace oficial), **X** (versión ≤280 caracteres con contador en vivo), **YouTube** (título, descripción y créditos) y **Web/Boletín** (entradilla + pie de foto + alternativo).
2. **Botón «Copiar todo» por canal y botones de copia individual:**
   - Copia en un clic al portapapeles el texto exacto de cada red, evitando ediciones apresuradas desde el móvil.
3. **Web Share API en móvil mejorada:**
   - `src/components/social-studio/descargas.ts:16-24` ya implementa `puedeCompartir` y `compartirArchivos` en dispositivos táctiles (`navigator.share({ files })`).
   - Puede ampliarse para **copiar automáticamente el texto del canal elegido al portapapeles justo antes de abrir la hoja de compartir del móvil** (porque iOS y Android a menudo ignoran el parámetro `text` cuando se comparten `files` hacia Instagram o WhatsApp), mostrando un aviso claro: *«Texto copiado; elige WhatsApp o Instagram y pega el mensaje»*.
4. **Enlaces de intención oficiales (cero API, cero tokens):**
   - **WhatsApp:** `https://wa.me/?text=<mensaje-codificado>` (abre WhatsApp en móvil o escritorio con el aviso ya escrito para elegir el Canal o la lista; la imagen se adjunta localmente).
   - **X:** `https://x.com/intent/post?text=<mensaje-codificado>` (abre el compositor de X con el tuit listo; la persona voluntaria adjunta el PNG/JPG y publica).
   - **Telegram (si se adopta):** `https://t.me/share/url?url=<enlace>&text=<mensaje>`.
5. **ZIP organizado por canal (ampliando `prepararZIP` en `descargas.ts:43`):**
   - El Estudio ya genera ZIP STORE local sin dependencias.
   - Puede generar un único archivo `.zip` estructurado por carpetas o prefijos (`01-instagram/`, `02-facebook/`, `03-whatsapp/`, `04-x/`, `05-youtube/`), incluyendo en cada carpeta solo las imágenes de ese formato (4:5, 9:16, 16:9) más un `textos.txt` (o `README.txt`) con el pie, los alternativos por lámina y la lista de comprobación. Ideal para que una persona prepare la pieza y otra la publique.
6. **Exportación de calendario `.ics` de publicación:**
   - Generar un archivo `.ics` estándar en el navegador (texto plano descargable, sin librerías externas) con la fecha y hora previstas de publicación, los canales seleccionados, el nombre de los archivos exportados y el texto de aviso.
   - Al abrirlo en Google Calendar, Apple Calendar o Outlook del equipo de Comunicación, crea un recordatorio con alarma sin necesidad de notificaciones push ni servidor.

---

## 6. Riesgos, seguridad y cumplimiento

### 6.1. Bloqueo de cuentas por automatización no oficial
- **Nunca** usar bots no oficiales de WhatsApp (emuladores de WhatsApp Web), herramientas de publicación por automatización de navegador (Selenium/Playwright sobre sesiones iniciadas) ni apps de terceros sin aprobación oficial de Meta.
- Consecuencia real: suspensión temporal o definitiva de `@sagradacenadesevilla` o del número de teléfono institucional, con procesos de apelación lentos o irreversibles.

### 6.2. Normas de Meta y titularidad de activos
- El error más grave en entidades sin ánimo de lucro es crear la Página de Facebook, el Meta Business Portfolio, el canal de YouTube o el Canal de WhatsApp bajo la cuenta personal de un miembro de Junta. Al producirse relevos, se pierde el control o se bloquea la verificación en dos pasos (2FA).
- Toda cuenta debe residir en un **Meta Business Portfolio institucional** y una **Cuenta de Marca de YouTube**, vinculadas a un correo oficial de la Hermandad (p. ej. `comunicacion@...`) y con **al menos dos administradores activos** y códigos de recuperación custodiados por Secretaría/Comunicación.

### 6.3. RGPD y datos de hermanos
- **Listas de difusión de WhatsApp:** almacenar números de hermanos en teléfonos particulares de voluntarios sin control de acceso ni baja documentada supone un riesgo directo frente al RGPD. Solución: usar un **teléfono corporativo de la Hermandad** (o SIM institucional) para cualquier lista interna, mantener registro de consentimiento/baja y migrar los avisos generales al **Canal de WhatsApp** (donde los seguidores no ven sus números entre sí ni el administrador accede a sus agendas personales).
- **Boletines por correo:** usar siempre una herramienta con baja automática en un clic, base jurídica clara (interés legítimo como hermano o consentimiento expreso para suscriptores externos) y contrato de encargado del tratamiento (DPA).
- **Fotografías de menores o asistentes:** el Estudio recuerda comprobar la autorización (`docs/guia-comunicacion.md:8`), pero la automatización no puede verificar permisos de imagen; la revisión humana antes de programar sigue siendo obligatoria.

### 6.4. Custodia de tokens y gobierno editorial
- Si en Fase 3 se llegara a usar alguna API (p. ej. Telegram Bot o YouTube API), los tokens nunca deben guardarse en el código fuente, en el navegador del Estudio ni en chats de WhatsApp. Deben custodiarse en variables de entorno de un servicio controlado por la Hermandad y rotarse al cambiar de equipo.
- **Gobierno editorial («quién publica»):** separar el rol de **preparación** (crea las piezas y el ZIP/kit en el Estudio) del rol de **publicación/programación** (verifica fechas, autorizaciones y programa en Meta Business Suite / YouTube Studio). En el caso de comunicados oficiales o cabildos, mantener visto bueno explícito previo a la programación.

---

## 7. Hoja de ruta en 3 fases

Escala de esfuerzo orientativo (coherente con `docs/auditorias/2026-12-auditoria-funcionalidades.md`):  
- **S:** hasta 2 jornadas (o tarea organizativa rápida).  
- **M:** de 3 a 6 jornadas.  
- **L:** más de 6 jornadas.

### Fase 1 · Inmediata, sin coste ni servidor (en el Estudio de Redes)

Objetivo: eliminar el trabajo manual de copiar, adaptar y ordenar entregas manteniendo 100 % privacidad local.

| ID | Propuesta | Qué aporta | Esfuerzo | Tipo |
|---|---|---|---|---|
| **C01** | **Kit editorial por red (implementar N05)** | Genera y permite editar y copiar textos adaptados para Instagram (pie + alternativos), Facebook, WhatsApp (aviso breve autosuficiente), X (con contador), YouTube y Web/Boletín, junto a un banco de hashtags aprobados. | **M** | Código (Estudio, cliente) |
| **C02** | **ZIP estructurado por canal** | Amplía `prepararZIP` (`descargas.ts`) para descargar un único ZIP con subcarpetas por red (solo los PNG/JPG que corresponden a cada una + `textos.txt` con pie y alternativos). Facilita el traspaso entre voluntarios. | **S** | Código (Estudio, cliente) |
| **C03** | **Compartir móvil asistido + enlaces de intención (`wa.me` y `x.com/intent`)** | Mejora `compartirArchivos` en móvil copiando antes el texto del canal al portapapeles con aviso guiado, y añade botones directos «Abrir en WhatsApp» y «Abrir en X» sin API ni tokens. | **S** | Código (Estudio, cliente) |
| **C04** | **Exportación de recordatorio `.ics` de publicación** | Permite fijar fecha y hora previstas de publicación y descargar un evento `.ics` local para el calendario compartido de Comunicación (con canales, archivos y aviso). Sin servidor ni notificaciones push. | **S** | Código (Estudio, cliente) |

### Fase 2 · Programación con herramientas oficiales (0 € de software)

Objetivo: dejar preparadas las publicaciones de la semana o de un ciclo de cultos en bloques de trabajo, reduciendo la presión diaria de los voluntarios.

| ID | Propuesta | Qué aporta | Esfuerzo | Tipo |
|---|---|---|---|---|
| **C05** | **Ordenación de titularidad y acceso en Meta Business Portfolio y YouTube Brand Account** | Vincula Instagram Profesional + Página de Facebook bajo un único Meta Business Portfolio institucional y el canal de YouTube en Cuenta de Marca, con correo oficial, 2FA y mínimo dos administradores. | **S** | Organización / Configuración |
| **C06** | **Flujo semanal de programación en Meta Business Suite y YouTube Studio** | Protocolo sencillo (1 hoja) para programar de una vez la Agenda semanal, las 7 agendas diarias (historias sin stickers), cultos y crónicas en Meta Business Suite, y programar los directos con miniatura 16:9 en YouTube Studio. | **S** | Protocolo / Formación |
| **C07** | **Migración de difusión abierta al Canal de WhatsApp y protocolo RGPD de listas** | Deriva los avisos públicos al Canal de WhatsApp (0 €, sin límite de 256, sin exponer teléfonos) y establece uso exclusivo en dispositivo institucional para cualquier lista de difusión interna. | **S** | Organización / Cumplimiento |
| **C08** | **Evaluación acotada de herramienta externa gratuita para X (opcional, p. ej. Buffer Free)** | Solo si X tiene actividad frecuente y el equipo necesita programar tuits junto a Meta sin usar enlaces de intención. Verificar límites vigentes del plan gratuito antes de conectar cuentas. | **S** | Evaluación / Configuración |

### Fase 3 · Integración por API (solo si compensa y existe soporte técnico)

Objetivo: valorar automatización directa únicamente donde el ahorro real supere el coste de mantenimiento y custodia de credenciales.

| ID | Propuesta | Qué aporta | Esfuerzo | Tipo |
|---|---|---|---|---|
| **C09** | **Publicación asistida/automática en Telegram mediante Bot API (solo si se abre canal)** | Si la Hermandad decide abrir Telegram, un pequeño servicio o flujo conectado a la Bot API oficial (0 €) puede replicar avisos aprobados desde el RSS de la web oficial. | **M** | Integración externa (fuera del Estudio) |
| **C10** | **Integración con YouTube Data API v3 para ciclos largos de cultos (solo si se justifica)** | Creación en lote de directos programados con título, descripción y miniatura 16:9. Requiere proyecto Google Cloud, OAuth verificado y custodia de tokens; solo compensa si el volumen de directos anuales crece mucho. | **L** | Integración externa (fuera del Estudio) |
| **C11** | **Descarte documentado de publicación directa por API a Meta, WhatsApp Cloud API y X API** | Mantener fuera de alcance la integración API propia con Instagram/Facebook (exige alojar fotos en servidor público y mantener App Review), WhatsApp Cloud API (coste por envío y plantillas) y X API (coste desproporcionado). Revisar anualmente si cambian las condiciones. | **S** | Gobierno técnico |

---

## 8. Decisiones que debe tomar la Junta de Gobierno o Comunicación

Antes de ejecutar las fases 2 y 3 conviene cerrar seis decisiones de gobierno:

1. **Titularidad institucional de cuentas y correos:** confirmar qué correo oficial de la Hermandad será el propietario raíz de Meta Business Portfolio, YouTube (Cuenta de Marca), X y el dominio web, y designar al menos **dos personas administradoras** con procedimiento de relevo al cambiar la Junta.
2. **Teléfono institucional para WhatsApp:** decidir si la Hermandad dispone de una línea/dispositivo propio para gestionar el Canal de WhatsApp y (si se mantienen) las listas de difusión, retirando el uso de teléfonos particulares para datos de hermanos.
3. **Estrategia de WhatsApp (Canal vs. listas):** aprobar la migración de avisos generales al Canal de WhatsApp y definir qué avisos internos (si alguno) siguen en listas de difusión y bajo qué registro de consentimiento RGPD.
4. **Presupuesto anual de comunicación digital:** confirmar si el presupuesto se mantiene en **0 €** (Meta Business Suite + YouTube Studio + Fase 1 local en el Estudio) o si se autoriza una pequeña partida mensual para una herramienta unificada (p. ej. Metricool/Buffer de pago) o boletín de correo.
5. **Canales activos (X y Telegram):** decidir si X sigue siendo prioritario (y si basta la vía asistida C03) y si **aporta o no** abrir un canal de Telegram teniendo en cuenta la capacidad real del equipo voluntario.
6. **Circuito de aprobación editorial:** fijar qué piezas pueden programarse directamente por Comunicación (agendas, recordatorios, crónicas) y cuáles requieren visto bueno previo de Secretaría/Hermano Mayor antes de programarse (comunicados oficiales, cabildos, cambios de cultos o itinerarios).

---

## 9. Alcance y verificación

- Revisión documental y estática sobre `AGENTS.md`, `README.md`, `docs/estudio-redes.md`, `docs/guia-comunicacion.md`, `docs/seguridad-produccion.md`, `docs/auditorias/2026-12-auditoria-funcionalidades.md`, `src/components/social-studio/descargas.ts` y `src/components/social-studio/TextoPublicacion.tsx`.
- No se ha modificado código de la aplicación ni se han ejecutado comandos de terminal (`build`, `typecheck`, `lint`, `regresion` ni `git`): **no verificado** en terminal por restricción de este encargo.
- Los precios, cuotas de API y límites cambiantes de plataformas de terceros se han señalado como **«a verificar»** antes de tomar decisiones de contratación o configuración.
