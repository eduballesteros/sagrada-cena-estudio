Continuación de la corrección de F01/F02 (decisión del responsable de comunicación):

Retira la línea de crédito del fondo patrimonial («Fondo: Hermandad de la Sagrada Cena» o cualquier «Fondo: …») de TODOS los PNG exportados.

- En render.ts, la línea de créditos compone hoy «Foto: …» y «Fondo: …». Elimina solo la parte del fondo. El crédito fotográfico «Foto: …» de las fotografías que el usuario elige se mantiene exactamente igual.
- Retira también el campo «Autoría del fondo» del editor (SocialStudio.tsx y el estado/modelo asociado), porque ya no tendría efecto en el PNG. Conserva la elección y restauración del fondo patrimonial.
- Mantén la procedencia del fondo en docs/creditos.md (es documentación de autoría, no texto de la pieza). Actualiza DESIGN.md y docs/estudio-redes.md para indicar que el fondo patrimonial no lleva crédito impreso en la pieza.
- No cambies nada más de la firma ni de las zonas seguras.

Verificación:
- npm run build, npm run typecheck y npm run lint con código 0.
- Interceptando fillText durante el render: ninguna de las 29 combinaciones dibuja texto que empiece por «Fondo:»; las variantes con foto propia y crédito siguen dibujando «Foto: …».
- La firma y la paginación abajo a la derecha conservan la posición de la ejecución anterior.

No hagas commit. Responde en castellano con los archivos modificados y los resultados.
