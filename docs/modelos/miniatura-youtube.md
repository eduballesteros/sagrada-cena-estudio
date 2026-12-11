# Miniatura de YouTube

Modelo guiado `miniatura-youtube`, exclusivo de 1280 × 720 px (16:9).
Se abre desde la galería con el filtro «Todas». Empieza en oscuro, sin textos ni fotografía,
con «Foto a sangre con velo lateral» y distintivo «Ninguno».

- Composiciones: foto a sangre, banda izquierda de 520 px y heráldica sin foto.
- Título Cinzel 96→58 px; recomienda 3–6 palabras y aconseja acortar desde 9 palabras o 4 líneas.
  El exceso real al mínimo bloquea la exportación y omite el título, sin recortarlo.
- Antetítulo Lato 700 de 30→24 px y subtítulo Cormorant cursiva de 40→34 px, ambos de una línea.
- Firma compacta, dimensiones, guías, aviso de 2 MB, PNG y JPG 0,92 compartidos con Culto en `youtube.tsx`.
  El soporte horizontal sigue aislado de `Format`: no añade variantes a las plantillas de Instagram.
- Foto local con el control común `LienzoFoto`, encuadre horizontal propio y persistencia IndexedDB.
  Cambiar de composición conserva foto, encuadre y textos. La heráldica no necesita fotografía.
- Guías HTML y comprobación a 168 × 94 px independientes del PNG. Se reserva la duración abajo a la derecha.

Verificación reproducible, con el servidor de 3103 en marcha:
`node scripts/verificar-miniatura-youtube.mjs`. Produce 12 piezas (tres composiciones × dos temas ×
título corto/largo), capturas de interfaz, vista móvil, JPG y resultados en
`%TEMP%/estudio-redes-audit/miniatura-youtube/`. Comprueba geometría de tinta, contraste conservador,
descargas, guardado y reapertura de fotografía/encuadre, bloqueo de exceso y el umbral de 2 MB.
El umbral se simula añadiendo datos a un PNG válido; la alternativa se codifica como JPG real.

Los casos nuevos se verifican aparte: el script histórico no permite añadirlos sin cambiar su lista.
La referencia de las 70 piezas se conserva. En este entorno, antes y después del cambio, pasan 66/70:
fallan M15 y M16 en 9:16, claro y oscuro (3,314911 % y 0,102238 % fuera de tolerancia,
respectivamente). Los **70 PNG anteriores y posteriores son idénticos byte a byte**;
`regresion-antes-despues.json` registra esa comprobación en el directorio de capturas.
