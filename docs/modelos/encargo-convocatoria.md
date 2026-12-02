Añade el modelo «Convocatoria» a la galería del Estudio de Redes de la Sagrada Cena de Sevilla.

PROYECTO
C:\Users\balle\Documents\Proyectos\sagrada-cena-estudio-redes

ANTES DE EMPEZAR
1. Lee AGENTS.md, DESIGN.md y la skill .agents/skills/sagrada-cena-design/SKILL.md.
2. Lee docs/modelos/catalogo-necesidades.md (punto «Convocatoria»), docs/modelos/agenda-semanal.md (cómo se
   registran los modelos, los textos fijos, generados y precargados, y «Restaurar texto del modelo») y el código
   de src/components/social-studio (model.ts, modelos.ts, render.ts, SocialStudio.tsx, ModelThumbnail.tsx y,
   si existen, fondos.ts y el modelo «Agenda diaria»). Reutiliza lo que haya; no dupliques motores.

QUÉ ES
Una pieza tipográfica para convocar a un acto concreto: ensayos (coro de campanilleros, costaleros),
cabildos, charlas, rezo del rosario, misas y cultos sin fotografía. Hoy se publica así (referencia de
estructura, no de estilo; manda DESIGN.md):
- Fondo burdeos liso o con fondo patrimonial muy velado.
- Escudo pequeño arriba y, debajo, «Hermandad de la Sagrada Cena» en cursiva pequeña.
- Título del acto grande, en una o dos líneas («Coro de Campanilleros»).
- Fecha («Viernes 4 de diciembre») y hora muy destacada («21:00 h»): es lo que más se tiene que leer.
- Lugar en cursiva («Casa Hermandad · Plaza Ponce de León»).
- Texto breve opcional de dos o tres líneas («Se convoca a los componentes del coro y a cuantos deseen
  sumarse al ensayo.»).
- Firma de la casa abajo.

VARIANTES
1. «Convocatoria» (burdeos): la descrita.
2. «Difuntos» (sobria): para misas de réquiem, funerales y aniversarios. Sin oro brillante ni adornos; tono
   contenido (crema o burdeos muy oscuro, según lo que DESIGN.md permita), cruz o escudo discreto, título
   «Misa de réquiem» o el que se escriba, nombre del difunto o intención opcional, fecha, hora, lugar y una
   frase litúrgica opcional precargada y editable («Dales, Señor, el descanso eterno y brille para ellos la
   luz perpetua.»).

FORMATOS
4:5 (1080×1350) y 9:16 (1080×1920) para cada variante, con las zonas seguras de cada formato.

DATOS Y EDICIÓN
- Campos: título, fecha (selector; el texto se genera en castellano: «Viernes 4 de diciembre»), hora, lugar y
  texto breve; en «Difuntos», además, nombre o intención y frase.
- Lugares frecuentes como sugerencias editables (Casa Hermandad · Plaza Ponce de León; Iglesia de Nuestra
  Señora de Consolación; Capilla Sacramental de Los Terceros), sin impedir escribir otro.
- Todo editable a mano, con «Restaurar texto del modelo». Los campos vacíos no se pintan y la composición se
  reequilibra verticalmente.
- Título largo: reducir el tamaño dentro de un mínimo legible y avisar si aun así no cabe; nunca salirse de la
  zona segura ni partir palabras.
- Miniaturas de las dos variantes en la galería «Empieza con un modelo», con el mismo motor.
- Si ya existen la galería de fondos y el velo de tres niveles, úsalos en la variante burdeos (fondo liso por
  defecto).

RESTRICCIONES
- Colores solo de src/styles/variables.css; fuentes de public/fonts; interfaz, comentarios y documentación en
  castellano; «Sagrada Cena», nunca «La Sagrada Cena».
- Todo en el navegador; sin dependencias nuevas; sin commit, push ni despliegue.
- No cambies el resultado de las plantillas y modelos existentes (PNG idénticos byte a byte).
- Documenta el modelo en docs/modelos/convocatoria.md y actualiza DESIGN.md y docs/estudio-redes.md.

VERIFICACIÓN
1. npm run build, npm run typecheck y npm run lint con código 0.
2. En Chrome sobre 127.0.0.1:3103 con el botón real «Descargar PNG» (pruebas en
   C:\Users\balle\AppData\Local\Temp\estudio-redes-audit):
   - Las dos variantes en 4:5 y 9:16 con el caso «Coro de Campanilleros · viernes 4 de diciembre de 2026 ·
     21:00 h · Casa Hermandad» y con un caso de difuntos.
   - Título de 60 caracteres, texto breve vacío, lugar vacío y frase vacía.
   - Fecha generada correcta para varios días, incluido un cambio de mes y de año.
   - Contraste ≥ 4,5:1 de todos los textos con el método de la auditoría.
   - Regresión: las 29 combinaciones y los modelos existentes idénticos byte a byte.
   - Hoja de contactos con todos los casos.

ENTREGA
Responde en castellano: archivos creados y modificados, decisiones de diseño (sobre todo de la variante
«Difuntos»), resultado de build/typecheck/lint, tabla de casos con resultado observado, ruta de la hoja de
contactos y lo que no hayas podido verificar.
