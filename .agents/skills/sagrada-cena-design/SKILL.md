---
name: sagrada-cena-design
description: >-
  Aplica el sistema visual de la Hermandad de la Sagrada Cena de Sevilla al crear o
  modificar páginas, componentes UI, correos y newsletters, plantillas HTML/SVG o
  prompts de redes sociales. Úsala también para revisar su coherencia visual.
---

# Diseño de la Sagrada Cena

## Flujo

1. **Leer siempre el `DESIGN.md` de la raíz del repositorio antes de generar o editar interfaz o material gráfico.**
   Desde esta carpeta está en [../../../DESIGN.md](../../../DESIGN.md). Leer también `AGENTS.md` en la raíz.
   `/DESIGN.md` significa la raíz de este proyecto, no la raíz del disco.
2. Identificar el soporte: web/panel, correo, pieza HTML/SVG o prompt social. En el estudio, leer los módulos CSS del
   componente vecino y [los tokens reales](../../../src/styles/variables.css). Los catálogos
   [claro](../../../design-system/preview.html) y [oscuro](../../../design-system/preview-dark.html) son ejemplos.
3. Reutilizar los tokens CSS del proyecto; no hardcodear colores ajenos a la paleta. En HTML/SVG independiente
   o correo se pueden resolver los tokens a sus HEX documentados cuando el soporte lo requiera. Conservar
   también los valores exactos de espaciado, estados y media queries del componente reutilizado.
4. Distinguir la web auditada del estudio independiente. Aquí se alojan Cinzel, Lato y Cormorant Garamond,
   incluidas las variantes sociales cursivas. La auditoría histórica describe la web original. No cambiar fuentes,
   enlaces sociales ni otras inconsistencias de producción por el mero hecho de crear una pieza o hacer una revisión.
   Los estados `data-active`, `aria-current` y `aria-expanded` no equivalen a un `:active` inexistente.
5. Usar nombres y datos aprobados, castellano y créditos verificables. Reservar la hornacina exacta de
   `DESIGN.md` a retratos de los Sagrados Titulares. Para redes usar `@sagradacenadesevilla`, el separador `|`
   y la firma institucional; no inventar actos, horarios, fotografías ni autorías.
6. Validar con los seis puntos siguientes. Si una regla nueva entra en conflicto con una interfaz existente,
   señalar archivo y selector y trabajar dentro del alcance solicitado. Revisar la interfaz y ejecutar las
   comprobaciones pertinentes de `AGENTS.md` cuando se modifique producción; para piezas independientes,
   comprobar sus enlaces, recursos, interacción y adaptación. No desplegar ni publicar por crear un diseño.

## Checklist de seis puntos

- [ ] **Contraste y estados:** texto normal 4,5:1; texto grande y controles esenciales 3:1; comprobar el fondo
  compuesto, foco visible y estados de interacción. El oro `#C5A059` nunca se usa como texto sobre claro.
- [ ] **Geometría:** `border-radius: 0`; única forma redondeada nueva, la hornacina de Titulares definida en
  `DESIGN.md`. Sin negro puro ni cajas pesadas en piezas sociales.
- [ ] **Fuentes:** Cinzel en titulares, Lato en lectura/etiquetas; Cormorant en la extensión editorial.
  Pesos y cursivas reales, y alternativas de correo cuando las fuentes web no estén disponibles.
- [ ] **Jerarquía:** titular, fecha/datos, lectura y firma claramente ordenados; tokens de espacio y filetes
  finos; créditos fotográficos presentes y escudo conservado sin deformación.
- [ ] **Tono editorial:** solemne, sobrio, cercano y comprensible; sin adornos comerciales ni datos inventados.
- [ ] **Adaptación y zonas seguras:** breakpoints reales y controles cómodos en web; si es para redes,
  1080×1350 o 1080×1920, márgenes y zonas seguras de `DESIGN.md`, con comprobación del recorte final.

Para revisar, devolver diferencias con evidencia y propuesta concreta. Para crear, usar los prompts de la
sección 9 de `DESIGN.md` como punto de partida y adaptar únicamente lo que pida el encargo.
