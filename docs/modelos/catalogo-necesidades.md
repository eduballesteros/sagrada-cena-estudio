# Catálogo de necesidades de modelos

Análisis de unas 45 publicaciones de `@sagradacenadesevilla` (septiembre a diciembre de 2026) y de sus
historias destacadas («Liturgia», «Apertura del templo», «Agenda»), realizado el 2 de diciembre de 2026.
Sirve para decidir qué modelos añadir a la galería del Estudio de Redes. Las publicaciones se citan como
referencia de estructura; manda DESIGN.md.

## Tipos de publicación observados

| # | Tipo | Ejemplos | Frecuencia | Cubierto hoy |
|---|---|---|---|---|
| 1 | Agenda semanal | Agenda 30 nov–6 dic, 31 ago–6 sep | Semanal | **Sí**: modelo «Agenda semanal» |
| 2 | Horario de apertura | Portada «Horario de apertura» fijada | Por temporada | Parcial: M02 «Horario de apertura», sin modelo |
| 3 | Culto o acto con Titular (foto) | «Reposición al culto · Stmo. Cristo de la Humildad y Paciencia · Jueves 3 de diciembre · 18:00 h» | Varias al mes | Parcial: M01 «Foto a sangre», sin modelo |
| 4 | Convocatoria tipográfica | «Coro de Campanilleros · Viernes 4 de diciembre · 21:00 h · Casa Hermandad», Iniciación al Santo Rosario, Misa de réquiem | Varias al mes | Parcial: M02B en crema; falta versión burdeos con fecha y hora destacadas |
| 5 | Formación y catequesis («Aprendamos Liturgia», «Desde la fe») | Corona de Adviento, Colores litúrgicos, Ciclos de lecturas, 44 dogmas, 10 mandamientos, San Andrés, Cristo Rey | **La más frecuente** (varias por semana) | **No**. Hoy se hacen fuera de la marca: muchos colores, iconos y fuentes ajenas |
| 6 | Tiempo litúrgico y oración | Primer Domingo de Adviento: cita de Jeremías y oración | Semanal en tiempos fuertes | Parcial: M05 «Frase / Evangelio» |
| 7 | Difuntos | Misa de réquiem; Titular de luto con «Dales, Señor, el descanso eterno…» | Mensual (noviembre) | Parcial: M05 o M02B; falta un tono sobrio definido |
| 8 | Evento con inscripción | Convivencia en El Rocío: precios, autobús, pago, fecha límite; sello «CANCELADA» | Mensual | Parcial: M04; faltan tabla de precios y estado (aplazado, cancelado, completo) |
| 9 | Crónica de un acto | Convivencia con banda «Domingo 15 de noviembre», fotos de grupo, visitas | Semanal | Parcial: M01 o M04; falta foto con banda inferior de título y fecha |
| 10 | Campaña o venta | Lotería de Navidad: escudo, décimos y lema; bolsa de caridad | Estacional | No |
| 11 | Evento externo o diocesano | Vigilia Diocesana de Adoración, visita guiada con entidad colaboradora, donación de sangre | Mensual | Parcial; falta espacio para el logotipo de la entidad colaboradora |
| 12 | Personas | Hermano Mayor y otros retratos (presentaciones, nombramientos) | Ocasional | No |
| 13 | Efeméride o imagen de Titular | Fotos históricas de la Virgen, retratos de Titulares | Semanal | Sí: M05 «Detalle fotográfico» y M01 «Hornacina» |
| 14 | Portada de reel | La Saeta, ensayos, actos | Semanal | Sí: M06 |
| 15 | Historias (9:16) | Agenda del día, apertura del templo, liturgia | Diaria | Parcial: las plantillas admiten 9:16, pero no hay modelos de historia |

## Propuesta de modelos para la galería, por prioridad

Orden aprobado por Comunicación el 2 de diciembre de 2026.

1. **Agenda diaria** (historia 9:16, se publica cada día). Referencia: historia del 1 de diciembre de 2026
   (Downloads\Hermandad\Historia de agenda diaria.png). Estructura:
   - Cabecera «AGENDA DIARIA» entre dos escudos pequeños.
   - Fecha en oro y versalitas («MARTES 1 DE DICIEMBRE»).
   - Bloques título (oro) + texto (blanco): «Templo abierto» con el horario del día, «Atención al hermano»
     (Hermano Mayor, Mayordomía y Secretaría con su horario) y cultos («Santa Misa · 20:30 h»).
   - Escudo grande abajo y «SAGRADA CENA | SEVILLA».
   - Fondo patrimonial con velo burdeos (encaja con la galería de fondos y el velo de tres niveles).
   Debería rellenarse sola a partir del día elegido de la agenda semanal y del horario de la temporada,
   dejando todo editable.
2. **Convocatoria** (burdeos, tipográfica). Escudo, título del acto, fecha y hora grandes, lugar y texto breve.
   Sirve para ensayos, cabildos, charlas, rosarios y misas. Variante «sobria» para difuntos.
3. **Culto con Titular**. Foto del Titular, título en cursiva, Titular, fecha y hora, lugar e iglesia. Es lo
   que ya hace M01, pero con campos guiados y fecha generada.
4. **Evento con inscripción**. Fecha, lugar, tabla de precios por grupo, horarios, forma de pago y fecha límite,
   con un sello de estado opcional (Aplazado, Cancelado, Completo) aplicado sin rehacer la pieza.
5. **Crónica**. Foto a sangre con banda inferior burdeos: título y fecha.
6. **Domingo y oración**. Tiempo litúrgico, cita bíblica con referencia y oración.
7. **Campaña** (lotería, caridad) y **evento externo con logotipo colaborador**: menor frecuencia.

## Destino de cada modelo: historia o publicación

Cada modelo declara para qué se hace, porque cambian la composición, la densidad de texto y las zonas seguras:

| Modelo | Destino | Formato |
|---|---|---|
| Agenda semanal | Publicación (carrusel) | 4:5 |
| Agenda diaria | Historia | 9:16 |
| Convocatoria | Publicación e historia | 4:5 y 9:16 |
| Culto con Titular | Publicación e historia | 4:5 y 9:16 |
| Evento con inscripción | Publicación (y carrusel si hay mucha información) | 4:5 |
| Crónica | Publicación | 4:5 |
| Domingo y oración | Publicación e historia | 4:5 y 9:16 |
| Campaña / evento externo | Publicación e historia | 4:5 y 9:16 |

Reglas:
- La galería muestra el destino de cada modelo (etiqueta «Historia», «Publicación» o ambas) y permite filtrar
  por él.
- Un modelo solo de historia no ofrece 4:5, y uno solo de publicación no ofrece 9:16. Si sirve para ambos, cada
  formato tiene su propia composición, no un estiramiento de la otra: en historia, menos texto, letra mayor y
  respeto de las zonas que tapan la cabecera y la barra de respuesta de Instagram.
- Cuando un modelo sirve para ambos, la descarga ofrece la pareja publicación + historia con nombres claros
  (enlaza con P08 y P10 de docs/auditorias/2026-12-02-mejora-codex.txt).
- Las plantillas M01–M06 que ya existen también deben indicar su destino recomendado.

Fuera por ahora (selección de Comunicación del 2 de diciembre de 2026): **Formación «Aprendamos Liturgia»**,
carrusel en crema con portada y de 3 a 6 puntos con título y texto breve.

## Observaciones de marca

- En los textos de pie conviven «La Sagrada Cena | Sevilla» y «Sagrada Cena | Sevilla»: la norma es
  «Sagrada Cena» sin artículo.
- Las infografías de formación usan paletas, iconos y tipografías ajenos a DESIGN.md; un modelo propio
  daría coherencia a la serie.
- Hay piezas con logotipos de terceros (visita guiada, donación). Conviene definir dónde y a qué tamaño van.
