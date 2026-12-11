# N01 · Revisión local de identidad y erratas

El panel «Revisión», junto a las opciones de descarga, inspecciona el texto editorial
de todas las láminas, el pie de publicación y cada texto alternativo. La miniatura de
YouTube revisa sus campos propios. Los avisos son orientativos y nunca bloquean la descarga.

Cada aviso identifica lámina, campo, fragmento y propuesta. El botón del campo abre
su lámina y reutiliza el salto accesible de P04. «Aplicar» modifica una aparición;
«Ignorar» oculta ese aviso durante la revisión, sin modificar ni guardar el texto.
Cambiar el contenido del campo vuelve a evaluar sus avisos. No hay reemplazo masivo.

`revision-identidad.ts` centraliza glosario, excepciones y reglas: nombre aislado de
la Hermandad, advocaciones, sede, mayúsculas y tildes conocidas, «Semana Santa»,
dobles espacios, espacio antes de puntuación y comillas españolas. Las advocaciones
proceden de `modelos.ts` y la sede de `model.ts`. Se respetan «Señor de la Sagrada
Cena», «Sagrado Decreto de la Sagrada Cena» y las denominaciones institucionales
ya presentes en el código. Los saltos de línea de los nombres correctos se conservan.
Es un glosario cerrado; no es un corrector ortográfico general.

`revision-campos.ts` enumera texto editorial por rutas, excluye ajustes, imágenes y
copias antiguas sustituidas por secciones y copia solo la rama aceptada. Los editores
de series conservan sus recursos locales y sincronizan sus datos derivados al aplicar.
El pie y los alternativos conservan su circuito de edición y guardado existente.
La revisión no llama a IA, no usa red y no toca el motor de dibujo, firma, dimensiones
ni zonas seguras. Abrir el panel o ignorar avisos no cambia ningún texto del PNG.

Verificación sin navegador: `node scripts/verificar-revision-identidad.mjs`.
También se ejecutan `npm run build`, `npm run typecheck` y `npm run lint`.
La regresión visual queda fuera de este encargo, a cargo de Claude.
