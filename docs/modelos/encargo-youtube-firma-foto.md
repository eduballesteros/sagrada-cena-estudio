# Encargo · Miniaturas 16:9: firma común, sin zona de duración y «Foto completa»

Decisión del usuario (11-12-2026) tras probar las miniaturas: quitar la zona de duración, poner la misma firma
que en todas las publicaciones y poder ver una foto horizontal entera.

Afecta solo a las piezas 16:9: Culto con Titular en 16:9 (culto-titular.ts) y Miniatura de YouTube
(miniatura-youtube.ts, MiniaturaYoutubeEditor.tsx), con lo común en youtube.tsx. Las piezas 4:5 y 9:16 no cambian.

## 1. Quitar la zona de duración
- Eliminar la guía «DURACIÓN» (youtube.tsx) y toda reserva de la esquina x 1020–1280, y 610–720: comprobaciones,
  avisos, textos de ayuda («Reserva de duración…», nota de SocialStudio.tsx) y asertos de los scripts de
  verificación. Se mantiene la guía de zona segura (left 56, right 1224, top 44, bottom 676), pero su etiqueta
  «ZONA SEGURA» no debe tapar contenido (hoy tapa la firma): moverla fuera del área de texto o hacerla más discreta.

## 2. Firma común de las publicaciones
- Sustituir la firma compacta de arriba a la izquierda (firmaYoutube) por la firma institucional común, la misma
  que en carrusel-editorial.ts (líneas ~503–535) y render.ts: filete oro horizontal, escudo, filete oro vertical,
  «Sagrada / Cena / Sevilla» en tres líneas (Cormorant cursiva) y la sede debajo con sedeParaFirma
  (SEDE_CANONICA; abreviatura autorizada solo si hay crédito y no cabe). Crédito fotográfico «Foto: …» a la
  derecha de la sede si existe, como en las publicaciones.
- Abajo a la izquierda, dentro del panel de texto (o del área de texto en «a sangre» y heráldica), sobre la zona
  segura inferior (676). Se permite escalarla en proporción (p. ej. 0,7–0,8) para 720 px de alto, sin cambiar
  su composición ni sus colores. El filete horizontal va del margen izquierdo (56) al final del área de texto.
- Recolocar antetítulo, título, fecha y lugar por encima de la firma con la misma jerarquía y tamaños mínimos
  actuales; si no caben, que encoja el título dentro de sus límites o avise, nunca solapes.
- En la composición heráldica, el escudo grande se mantiene y la firma común no repite el escudo si queda
  redundante: decide y justifícalo en el RESUMEN.

## 3. Opción «Foto completa»
- En las composiciones con la foto a un lado (Culto 16:9 partida y «Foto con banda izquierda»), un control
  «Foto completa» (desactivado por defecto) que dibuja la foto entera sin recortes, centrada en su panel, con el
  color del fondo del tema arriba y abajo (o a los lados). Desactivado = comportamiento actual (rellenar).
- Se guarda en la ficha del proyecto con el resto del encuadre (opcional para fichas antiguas).
- Con «Foto completa» el zoom y la posición siguen funcionando o se desactivan con una explicación breve.

## Terminado
- PNG 1280×720 en Culto 16:9 y en las 3 composiciones, claro y oscuro, título corto y largo, con foto vertical y
  horizontal (public/proyectos-iniciales/cronica-besamanos-subterraneo/03-altar-cultos.jpg), con y sin
  «Foto completa» y con y sin crédito. Sin solapes y con contraste ≥ 4,5:1.
- Actualizar scripts/verificar-youtube-culto.mjs y scripts/verificar-miniatura-youtube.mjs a las nuevas reglas.
- Regenerar la miniatura del ejemplo public/proyectos-iniciales/miniatura-youtube-besamanos/miniatura.png
  (640×360) si cambia su aspecto.
- npm run build, npm run typecheck, npm run lint y `npm run regresion` (70 piezas; ninguna 4:5 ni 9:16 cambia).
- Capturas en %TEMP%/estudio-redes-audit/youtube-firma/.
