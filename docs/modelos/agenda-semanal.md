# Modelo «Agenda semanal»

Especificación del modelo recurrente de agenda, deducida de dos carruseles publicados en
`@sagradacenadesevilla` (semana del 31 de agosto al 6 de septiembre y semana del 30 de noviembre
al 6 de diciembre de 2026). Pendiente de implementar; sirve de base para el encargo.

## Estructura: carrusel de 2 láminas, Post 4:5

1. **Portada** (M02 · Portada heráldica)
   - Titular: «Agenda».
   - Subtítulo generado desde la fecha: «Del 30 de noviembre al 6 de diciembre».
   - Escudo central y «Sagrada Cena | Sevilla» (nunca «La Sagrada Cena»).
2. **Agenda semanal** (variante nueva «día con varios actos»)
   - Titular: «Agenda semanal».
   - Escudo arriba a la izquierda y **emblema parroquial obligatorio arriba a la derecha**:
     `public/images/institucional/emblema-parroquia-san-roman.webp` (versión provisional; ver
     docs/creditos.md). Mismo alto visual que el escudo, sin deformar.
   - Siete bloques, de lunes a domingo, con cabecera generada desde la fecha («Lunes 30», «Martes 1»…)
     y de una a cinco líneas por día.
   - Una línea marcada como destacada se dibuja en negrita (p. ej. «Reposición al Culto del Stmo. Cristo
     de la Humildad y Paciencia 18:00 h»).
   - Bloque fijo «Horario de apertura» abajo a la derecha, junto a la firma, con el horario de la
     temporada elegida.

## Horarios de apertura por temporada

Se elige la temporada en el modelo; cada horario es un texto aprobado que solo se cambia cuando cambie
de verdad. Nombres de temporada provisionales: confirmar con Comunicación.

| Temporada | Horario |
|---|---|
| Verano (publicado 31 ago 2026) | L: cerrado \| M: 11:30-13:30 y 18:00-21:00 \| X-S: 10:30-13:30 y 18:00-21:00 \| D: 11:30-13:30 |
| Invierno (publicado 30 nov 2026) | L: cerrado \| M: 11:30-13:30 y 18:00-21:00 \| X-V: 10:30-13:30 y 18:00-21:00 \| S: 10:30-13:30 y 19:00-21:00 \| D: 11:00-14:00 |
| Cuaresma u otras | Pendiente de recibir |

## Líneas habituales (vienen precargadas y editables)

Observadas en ambas semanas o en una de ellas. Se cargan como punto de partida al crear la semana;
la persona borra o cambia lo que no proceda. No son texto de ejemplo: son actos habituales aprobados,
y la vista previa debe dejar claro que conviene revisarlos.

| Día | Líneas |
|---|---|
| Lunes | Templo cerrado |
| Martes | Templo abierto · Atención al Hermano (Hno. Mayor, Mayordomía y Secretaría) 19:30-21:30 h |
| Miércoles | Templo abierto |
| Jueves | Templo abierto · Secretaría y Mayordomía 19:30-21:30 h · Jueves Eucarístico 19:30 h · Santa Misa 20:30 h |
| Viernes | Templo abierto |
| Sábado | Templo abierto · Santa Misa 20:30 h |
| Domingo | Templo abierto · Misa de Hermandad 12:30 h |

Variaciones observadas: «Priostía 19:00 h» (lunes), «Santa Misa 20:30 h» también en martes,
«Templo cerrado por la mañana · Templo abierto 18:00-21:00 h», veneraciones y cultos extraordinarios.
Las horas del Jueves Eucarístico varían (19:30 h; 19:15-20:00 h): siempre revisables.

## Reglas

- Ningún acto precargado se exporta sin que la persona haya abierto y revisado la semana
  (por ejemplo, una casilla «He revisado los actos de esta semana» que habilita la descarga).
- Si la semana no cabe con el tamaño mínimo de lectura, avisar y proponer dividirla en dos láminas;
  no reducir la letra por debajo del mínimo ni recortar.
- Nombres de descarga ordenados: `AAAA-MM-DD_Agenda_01-portada.png`, `AAAA-MM-DD_Agenda_02-semana.png`,
  con la fecha del lunes de la semana.
- Formato uniforme de horas: «20:30 h», guion para intervalos.
