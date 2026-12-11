# Estudio de Redes · instrucciones para agentes

Este proyecto es independiente de la web y el panel de la Hermandad. No utiliza Payload,
Postgres, variables de la aplicación principal ni enlaces a su carpeta local.

- Leer DESIGN.md y utilizar la skill local .agents/skills/sagrada-cena-design/SKILL.md antes de diseñar.
- Todo el texto de interfaz, comentarios y documentación se escribe en castellano.
- Colores exclusivamente de src/styles/variables.css. Conservar fuentes y licencias de public/fonts.
- Las fotografías permanecen en el navegador; nunca crear una subida a servidor para exportar.
- Mantener la firma, las zonas seguras y las dimensiones exactas de los PNG.
- Las referencias de references/auditoria son evidencia histórica, no código de la aplicación.
- Antes de usar una API de Next, leer su guía instalada en node_modules/next/dist/docs.
- Verificar npm run build, npm run typecheck y npm run lint. No desplegar ni hacer commit/push sin petición.
- Regresión visual: con el servidor en marcha, `npm run regresion -- referencia` antes de un cambio y
  `npm run regresion` después (70 piezas con datos fijos, comparadas por píxel con tolerancia de 2/255 y
  0,1 %; imágenes fuera del repositorio). Si un cambio
  altera piezas a propósito, listarlas y regenerar la referencia tras revisarlas.

Arranque local: npm run dev. Puerto 3103. Catálogos: /design-system/preview.html y preview-dark.html.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
