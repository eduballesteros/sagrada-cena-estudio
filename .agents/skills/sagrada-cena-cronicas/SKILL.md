---
name: sagrada-cena-cronicas
description: >-
  Convierte una crónica, nota o convocatoria de la Hermandad de la Sagrada Cena de Sevilla
  (texto, .docx o PDF, con o sin fotos) en un carrusel de Instagram listo para abrir en el
  Estudio de Redes: escribe el ficha.json con las láminas, el pie y los textos alternativos.
---

# Crónicas y publicaciones de la Sagrada Cena

Resultado: un archivo `ficha.json` que se abre en el Estudio de Redes con **Abrir ficha**.
Las fotos no van dentro: el estudio pide cargarlas lámina a lámina (lista `recargar`).

Ejemplos aprobados, cópialos como molde:
- `public/proyectos-iniciales/cronica-besamanos-subterraneo/ficha.json` (crónica de cultos, 7 láminas)
- `public/proyectos-iniciales/cronica-humildad/ficha.json` (crónica de restauración, 5 láminas)

## 1. Estructura (modelo `carrusel-editorial`, de 5 a 7 láminas, máximo 8)

| Lámina | `tipo` | `tema` | Contenido |
|---|---|---|---|
| 1 | `portada` | `oscuro` | Titular del acto (≤ 3 líneas) y subtítulo «Fecha · motivo». Sin antetítulo. Foto a sangre. |
| 2 | `cronologia` | `claro` | Antetítulo «Contexto · mes», titular breve, 4–5 `hitos` (etiqueta corta: «Lunes 7»; descripción de 1–2 líneas con la hora). |
| 3–6 | `foto-relato` | `claro` | Antetítulo «Fecha · momento», titular de 2–5 palabras, cuerpo de 2–3 frases (180–240 caracteres) y foto. Un momento por lámina. |
| Última | `cierre` | `oscuro` | Titular = lema u oración entre « », cuerpo de broche o agradecimiento, `cta: "sagradacenadesevilla.org"`, `fondoLiso: false`, `fondoCatalogo: "capilla-sacramental"`. |

Las fotos se asocian por el `id` de la lámina (portada y foto-relato). Las apaisadas van mejor en foto-relato;
las verticales de la imagen titular, en portada.

## 2. Estilo

- «Sagrada Cena» o «Hermandad Sacramental de la Sagrada Cena»; **nunca «La Sagrada Cena»**.
- Sede: «Iglesia de Nuestra Señora de Consolación (Los Terceros)». Casa de Hermandad: «Plaza Ponce de León, 10».
- Castellano culto, solemne y cercano. Sin emojis, exclamaciones ni tono comercial.
- Horarios «10:30 h», «de 10:30 a 13:30 h». Separador «·». Comillas latinas « ».
- Mayúscula en Titulares y advocaciones: Nuestra Señora del Subterráneo, Santísima Virgen, Besamanos, Misa Solemne.
- Tratamientos y nombres solo si constan en la fuente (Rvdo. P. D., N. H. D.). **No inventar datos**: si falta
  una hora o un nombre, se omite.
- Agradecimientos concretos: a quién y por qué, en una frase.

## 3. Pie y textos alternativos (`publicacion`)

- `pie`: frase resumen, 3–4 párrafos fieles a la fuente, cita entre « », y al final
  «Sagrada Cena | Sevilla · Iglesia Ntra Sra de Consolación (Los Terceros)» y «@sagradacenadesevilla».
- `alt-0`…`alt-N`: «Sagrada Cena. Lámina X de Y. <qué se ve en la foto>. <titular>.»

## 4. Formato del archivo

Claves de primer nivel exactas: `aplicacion` («Sagrada Cena»), `version` (1), `modelo` («carrusel-editorial»),
`datos`, `publicacion`, `recargar`. Cada lámina lleva todos los campos del molde (`id`, `tipo`, `tema`,
`antetitulo`, `titulo`, `subtitulo`, `cuerpo`, `cta`, `hitos`, `nivelVelo`, `fondoLiso`, `fondoCatalogo`,
`credito`, `encuadres`). `recargar`: una línea por foto, «Fotografía lámina N (Tipo): qué foto poner».
`datos.fecha` en AAAA-MM-DD.

## 5. Antes de entregar

1. El JSON es válido y conserva todas las claves del molde.
2. Ningún dato procede de fuera de la fuente.
3. Indica al usuario qué foto va en cada lámina.
4. Al abrirla, si el estudio marca «no cabe», acorta ese texto y vuelve a guardar.
