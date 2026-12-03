# Estudio de Redes · @sagradacenadesevilla

Creador de publicaciones y sistema de diseño independientes de la aplicación de la Hermandad.
Incluye las plantillas M01–M08 y M02B, los modelos guiados, la skill de Codex y los catálogos claro/oscuro.

## Arrancar

Requiere Node.js 24.

```powershell
npm ci
npm run dev
```

Abrir http://127.0.0.1:3103 (también funciona /estudio-redes).
Catálogos: http://127.0.0.1:3103/design-system/preview.html y preview-dark.html.
No necesita la carpeta de la web, Postgres, Payload ni archivos de entorno.

## Comprobar y compilar

```powershell
npm run build
npm run typecheck
npm run lint
npm start
```

La skill está en .agents/skills/sagrada-cena-design/SKILL.md y lee DESIGN.md de esta raíz.
Los catálogos fuente están en design-system; predev/prebuild preparan automáticamente su copia pública.
El editor funciona íntegramente en cliente. Las fotografías y los borradores no se envían ni se conservan
al cerrar la pestaña. Exporta PNG a 1080×1350 o 1080×1920 sin las guías.

Consulta docs/estudio-redes.md para el uso y docs/creditos.md para la procedencia de los recursos.
Para Comunicación: [Guía rápida](docs/guia-comunicacion.md), también accesible desde todos los editores. Su copia web se genera desde ese mismo documento al arrancar o compilar.
La aplicación tiene noindex/nofollow y no incorpora autenticación. No se ha publicado ni desplegado.
