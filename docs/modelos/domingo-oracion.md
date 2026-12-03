# Domingo y oración

Modelo tipográfico de Sagrada Cena, inicialmente oscuro (Burdeos patrimonial), con Claro
(Crema editorial), microcabecera, remates y divisor con rombo del sistema de identidad.
Publicación 1080 × 1350; firma común y zona segura x=80–1000, y=72–1278.
Cinzel para el domingo, Lato para tiempo, referencia y oración; cita Cormorant cursiva.
Los cinco tiempos conservan los tokens corporativos. Navidad y Pascua pueden elegir papel;
no se inventan morado o verde. Oro solo ornamental sobre claro.

Una lámina o carrusel de dos: cita y referencia en la primera, título recordatorio,
oración y cierre opcional en la segunda. Los textos se conservan al cambiar el reparto.
Se reduce primero el espacio y después el tamaño hasta mínimos 40/36/28 px para
título/cita/oración; palabras completas. El exceso bloquea todas las descargas.
La referencia, oración y cierre vacíos se omiten y se centra nuevamente el grupo.

Fondo liso inicial; catálogo de fondos y archivos propios locales en oscuro, con los
tres niveles de velos.ts. No hay cajas opacas, hornacinas ni subidas. Los archivos
se descodifican con el validador común. Restaurar cada texto devuelve el foco al campo.
La fecha se pide expresamente y solo interviene en el nombre del archivo.

La ficha no proporciona el texto literal de Jeremías 33, 14 ni una oración aprobada.
Ambos empiezan vacíos: la cita es necesaria para descargar y la oración es opcional
salvo en el reparto de dos láminas. No se inventan fechas ni textos religiosos.

Domingo y oración también ofrece Historia 1080 × 1920, x=80–1000, y=250–1580,
con cuerpos mayores, margen inicial de 130 px y más aire. El exceso con oración
activa dos historias seguidas, conservando textos y encuadres por formato.
Los nombres de las dos historias incluyen «historia» para distinguirlas del carrusel.

## Verificación del 3 de diciembre de 2026

Build, typecheck y lint: código 0. Regresión frente a la referencia regenerada
antes del cambio: 38/38 PNG idénticos byte a byte; ninguna pieza existente cambia.
Script reproducible: node scripts/verificar-domingo-oracion.mjs (servidor 3103).
25 casos correctos y 17 descargas reales en Chrome: ambos formatos y temas, fondo
liso y patrimonial con tres velos, cinco tiempos, campos vacíos, restauración con
teclado y foco, título excesivo, reparto largo y encuadres propios independientes.
Las descargas coinciden con el lienzo y su tinta queda dentro de las zonas seguras.
Sin errores de página ni peticiones POST/PUT/PATCH al abrir el fondo local.
Contraste conservador sRGB cuantizado: mínimo 4,767:1, sin combinaciones dudosas;
se excluyen ornamentos y escudo institucional. Solo tokens de variables.css.

Evidencias en %TEMP%/estudio-redes-audit/domingo-oracion/: contactos.html,
contactos.png, resultados.json, contrastes.json y PNG individuales.
Las muestras conservan los datos concretos de la ficha y añaden marcadores explícitos
para la cita y la oración ausentes; 2026-11-29 es una fecha de prueba, no aprobada.
No se han verificado Instagram, un móvil físico ni un lector de pantalla real.
Se reutilizó el servidor previo de 3103; navegador cerrado durante build.
