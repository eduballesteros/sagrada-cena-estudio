# Encargo · Destino «Directo · OBS» (rótulos, rodillo, mosca y banners)

Petición de Comunicación (11/12/2026). Objetivo: generar los grafismos de las emisiones en directo con la
NUEVA identidad visual de la Hermandad, no reproducir los antiguos. No hay archivos de referencia: el diseño
sale de DESIGN.md, variables.css, public/fonts y el escudo del proyecto.

## Montaje en la iglesia
OBS + ATEM. En OBS: una fuente de navegador de 1920×1080 con fondo transparente (overlay) y un dock de
navegador personalizado (panel, unos 380 px de ancho). Ambos cargan URLs de esta app (Vercel), comparten
origen y se comunican por `BroadcastChannel('lacena-overlay')`, sin servidor.

## Las capas
1. **Rótulo nombre/cargo** (tercio inferior): caja granate con degradado, barra dorada vertical, nombre en la
   tipografía de títulos, filete dorado y cargo en cursiva. Entrada escalonada (barra → caja con clip-path →
   nombre → filete → cargo) y salida en orden inverso. Sin cargo: una sola línea. Lanzar uno con otro en
   pantalla: sale el primero y después entra el nuevo.
2. **Rodillo de créditos**: texto de derecha a izquierda en la parte inferior, escudo fijo a la izquierda.
   Estilo **Banda** (principal): banda granate, borde superior dorado, «Cargo:» en versalitas doradas,
   separadores dorados. Estilo **Sencillo**: texto crema en negrita con sombra, sin fondo, con las fuentes
   del Estudio. Separador (`. `, `·`, `✦`, `|`), velocidad en px/s, bucle o una pasada (se oculta solo y el
   panel lo refleja). Animación con requestAnimationFrame y translate3d.
3. **Mosca** (actualización 11/12/2026): firma común HTML/CSS «Escudo | Sagrada / Cena / Sevilla», Sevilla opcional, placa granate translúcida, cursiva de 35 px/1,05, margen seguro mínimo del 5 % arriba/derecha y fundidos; panel sin texto libre y mensaje `bug` compatible (`text` ignorado, `showSevilla` opcional, visible por defecto).

4. **Banners**: mensajes largos con título opcional y cuerpo de una a cuatro líneas, fundido cruzado,
   progreso dorado, bucle o una vuelta; posiciones inferior, columna derecha y pantalla completa «En espera».

## Protocolo (tipado en TypeScript)

La capa **Banners** añade `bn:start {cfg}`, `bn:update {cfg}` en caliente, `bn:next`, `bn:prev`,
`bn:pause` (alterna pausa/reanudación) y `bn:stop`. `cfg` contiene `messages: [{title?, text, duration?}]`,
`loop` y `position` (`inferior`, `derecha`, `espera`). Duración en segundos, automática si se omite:
4 + 0,06 × caracteres de título y cuerpo. Hasta 100 mensajes, títulos de 120 caracteres y cuerpos de 1200;
duraciones manuales de 1 a 3600 s. Una lista vacía oculta; actualizar nunca inicia una capa parada.
`status.bn` incluye `active`, `paused`, `index` (desde cero) e `item`; sigue aceptándose el estado antiguo
sin `bn`. `hideAll` también detiene los banners. `?demo=banner` muestra tres mensajes en bucle sin panel.

### Banners · operación y composición

La pestaña **Banners** permite añadir, editar, subir, bajar y borrar mensajes, elegir duración, bucle y
posición e iniciar, pausar/reanudar, avanzar, retroceder u ocultar. «En antena» refleja el mensaje emitido
y su pausa. Los borradores con cuerpos vacíos permanecen en el panel hasta completarlos.

La caja comparte el nivel de velo de Crónica con rótulo y Banda; lleva filete y progreso dorados,
título Cinzel opcional y cuerpo Cormorant cursiva ajustado a un máximo de cuatro líneas. Los espacios
y saltos de línea se equilibran como un párrafo para garantizar el ajuste sin perder texto. El fundido
cruzado dura 450 ms (se reduce con la preferencia del sistema); la pausa conserva el tiempo restante.
Una vuelta se oculta al terminar el último mensaje; el bucle continúa hasta detenerlo.

Inferior y lateral derecha respetan x=96–1824, y=54–1026, reservan 24 px sobre rótulo/rodillo y bajo la
firma visible y reducen su altura si hace falta. «Pantalla completa · En espera» ocupa toda la escena,
con textos seguros y firma común visible; oculta visualmente rótulo y rodillo mientras está activa.
Comprobaciones ampliadas en `scripts/verificar-directo.mjs` y `scripts/verificar-directo-navegador.mjs`;
este último arranca y cierra su servidor temporal y guarda las seis capturas (tres posiciones sobre
blanco y negro) y medidas en `.orq/directo-banner/`. Admite `--banners` para verificar únicamente esta
capa junto con el acceso, la transparencia y la conexión. No ejecuta la regresión visual.

`lt:show {item:{title,sub}, auto}`, `lt:hide`, `tk:start {cfg:{lines,sep,speed,loop}}`, `tk:stop`,
`tk:update {cfg}`, `bug {bug:{on,text}}`, `style {style}`, `hideAll`, `ping` → `pong`, `hello` (el overlay al
cargar, para que el panel le reenvíe estilo y mosca) y `status {lt|tk}` (el overlay al cambiar de estado).

## Rutas
- `/directo/overlay`: 1920×1080 transparente de verdad (sin fondo, cabecera ni estilos heredados del layout
  de la app; usar grupos de rutas con layouts raíz propios si hace falta, leyendo antes la guía de Next en
  node_modules/next/dist/docs). Hidratación mínima. Guarda en localStorage el último estilo recibido.
  `?demo=1` y `?demo=banda` muestran una demostración sin panel.
  **Fuera de la protección por contraseña de src/proxy.ts**: no contiene datos; todo le llega del panel.
- `/directo/panel?id=<trabajo>`: protegido como el resto. Pestañas:
  - Rótulos: lista editable, ▶ por fila, subir/bajar/borrar, «Ocultar solo a los X s» (0 = manual), botón
    grande OCULTAR, teclas 1–9 para lanzar y Esc para ocultar — **ignoradas mientras el foco está en un campo**.
  - Créditos: textarea (una línea por crédito), iniciar/parar, separador, velocidad y bucle en caliente.
  - Banners: mensajes ordenables con título opcional, duración automática o manual, controles de reproducción,
    posición y bucle; edición en caliente y mensaje actual en «En antena».
  - Mosca: interruptor y opción «Mostrar Sevilla».
  - Estilo: estilo del rodillo, posición del rótulo (izquierda/centro/derecha), margen, altura, escala,
    opacidad, escudo junto al rótulo y tamaño del rodillo. **Colores: solo a elegir entre tokens de
    variables.css** (sin selector libre).
  - Indicador «● overlay conectado» (ping/pong cada 2 s) y «En antena: …».

## Integración en el Estudio
Destino «Directo · OBS» con tres modelos y miniaturas según el patrón de tarjetas. Una configuración es un
trabajo más de Mis trabajos (guardar, duplicar, renombrar, eliminar; p. ej. «Quinario 2027 · Día 1»); el panel
autoguarda en el mismo almacenamiento sin pisar cambios de otra pestaña. Exportar/importar JSON coherente con
la copia de seguridad. En la ficha del modelo: botón «Abrir panel de directo» y las dos URLs para OBS con botón
de copiar. Fuentes autoalojadas de public/fonts (nada de Google en tiempo de ejecución).

## Plan B sin internet
«Descargar paquete offline»: ZIP en el cliente con overlay.html y control.html autocontenidos con la
configuración actual, escudo.png, las fuentes con sus licencias y LEEME.md (fuente Navegador → archivo local
1920×1080; Docks → Paneles de navegador personalizados → file:///…/control.html).

## Fases
- **D1**: rutas overlay y panel, protocolo tipado, rótulos y mosca, demo, overlay fuera de la contraseña.
- **D2**: rodillo (Banda y Sencillo), una pasada/bucle, cambios en caliente.
- **D3**: destino y modelos en el Estudio, Mis trabajos, JSON, botón y URLs.
- **D4**: paquete offline.

## Criterios de aceptación
Overlay y panel en dos pestañas del mismo navegador: «overlay conectado» y respuesta inmediata. Fondo
transparente real. Sin errores de consola. build, typecheck y lint en verde; regresión de 70 piezas idéntica
(la pasa Claude). Prueba final en el OBS de la iglesia (Comunicación).

## Implementación D1

- `src/app/(estudio)` conserva el layout y las páginas actuales e incorpora `/directo/panel`; `src/app/(emision)` aporta un layout raíz propio para `/directo/overlay`, con html/body transparentes y escena de 1920×1080.
- `src/components/directo` contiene panel, overlay, estilos aislados y protocolo completo validado; BroadcastChannel enlaza rótulos, mosca, hello, ping/pong y estados reales de antena. Créditos queda disponible en D2, sin rodillo operativo.
- Las fuentes locales se comparten desde `src/styles/fuentes.ts`; el overlay conserva solo el último estilo en localStorage y admite `?demo=1` / `?demo=banda`.
- `src/proxy.ts` deja públicos únicamente el overlay y su escudo, además de los recursos ya públicos; el panel mantiene la contraseña. `scripts/verificar-directo.mjs` prueba el protocolo sin regresión visual. D3/D4 y los modelos existentes quedan fuera del alcance.
- Verificación D1: `npm run build`, `npm run typecheck`, `npm run lint` y `node scripts/verificar-directo.mjs`. `node scripts/verificar-directo-navegador.mjs` comprueba dos pestañas, alfa real, contraseña, demo, atajos, autoocultado y reconexión sobre un servidor temporal con contraseña de prueba (requiere Playwright/Chrome en `ESTUDIO_AUDITORIA` o su ruta temporal habitual). Sin regresión visual; pendiente la prueba física en OBS.

## Implementación D2

- Composición segura (11/12/2026): las tres capas quedan en el 90 % central (x=96–1824, y=54–1026); rodillo con margen inferior fijo de 54 px y rótulo con elevación automática suave para dejar al menos 24 px sobre él, con retorno al ocultarlo y respeto al movimiento reducido.

- Rodillo inferior Banda (principal) y Sencillo, con escudo fijo a la izquierda, fuentes locales y colores de `variables.css`. Banda destaca el texto anterior a «:» en versalitas doradas; Sencillo lleva texto crema en negrita con sombra y fondo transparente. `?demo=banda` inicia el rodillo Banda.
- `MotorRodillo` calcula el desplazamiento en px/s; el overlay aplica `requestAnimationFrame` y `translate3d`. Admite bucle o una pasada, con autoocultado y `status.tk` real; `tk:stop` y `hideAll` lo detienen.
- La pestaña Créditos admite una línea por crédito, iniciar/parar, los cuatro separadores, velocidad y bucle. `tk:update` aplica la configuración sin reiniciar la posición ni arrancar un rodillo parado; vaciar el contenido lo oculta. Estilo permite cambiar Banda/Sencillo y tamaño en caliente.
- Comprobaciones ampliadas en `scripts/verificar-directo*.mjs`: motor determinista y dos pestañas, movimiento, escudo fijo, estilos, controles en caliente, bucle y fin de pasada reflejado en el panel. Verificación con build, typecheck y lint; sin regresión visual ni cambios en los modelos existentes. D3/D4 quedan pendientes, así como la prueba física en OBS.

- Velos de directo (11/12/2026): rótulo direccional, Banda con fundido superior y mosca suave en burdeos profundo; Nivel de velo Suave/Medio/Marcado comparte los valores de Crónica (Medio por defecto), con sombra de lectura y pruebas sobre blanco en `.orq/directo-velo/`; Sencillo conserva su aspecto.
- Corrección de mosca (11/12/2026, prevalece sobre la placa y el velo anteriores): firma con fondo totalmente transparente, texto crema Lato 700 cursiva de 38 px, doble sombra oscura y doble drop-shadow en escudo/filete; el velo solo afecta a rótulo y Banda. Capturas sobre blanco y negro en `.orq/directo-mosca2/`.
- Refinado del velo (11/12/2026): rótulo exclusivamente horizontal, meseta hasta el 40 % y fundido suave simétrico en centro; Banda con transición superior y laterales de 120 px, filete corto conservado y texto fuera de los fundidos laterales; solo gradientes, sin desenfoque, con 18 capturas sobre blanco/negro y contraste mínimo ≥ 4,5:1 verificado en `.orq/directo-velo/`.

- Mosca refinada (11/12/2026, firma corregida por decisión del usuario): selector Crema/Burdeos de la Hermandad mediante `bug.color` opcional (Crema por defecto), firma Lato 700 cursiva de 38 px/1,05 sin síntesis (`public/fonts/lato-latin-700-italic.woff2`), sombras cortas y halo crema en burdeos, escudo original y filete entero; seis capturas a 1920 × 1080 en `.orq/directo-mosca3/`.
