# Orquestación: Claude decide, Codex y agy ejecutan

## Jerarquía
- **Claude Code = director.** Decide qué se hace, en qué orden, si se acepta o se rechaza, y cuándo se hace
  commit y push. No pide permiso al usuario para decisiones de proyecto.
- **Codex = ejecutor de código.** Implementa exactamente la orden recibida. También compila, comprueba tipos,
  pasa el lint y ejecuta la regresión visual. No decide alcance.
- **agy = supervisión de solo lectura.** Lee, compara el diff con la ficha y devuelve datos. No edita, no decide
  y no ejecuta comandos (en modo no interactivo los deniega; decisión del 2 de diciembre de 2026).
- **Usuario** = aprueba cada orden que redacta Claude («sí, hazlo»); con su visto bueno, Claude la lanza. Recibe
  el estado de cada tarea. Por lo demás, solo para lo que ningún agente puede resolver: material de Comunicación, pruebas en un móvil real
  o cambiar el objetivo del proyecto.

## Ahorro de tokens de Claude
- Claude no lee código, diffs ni fichas completas: pasa rutas a los agentes y recibe resúmenes.
- Toda salida de agentes va a `.orq/<agente>-<NN>.log` (ignorado por git). Claude lee solo el bloque final
  `RESUMEN` (≤15 líneas).
- Comandos propios acotados: `git status -sb | head -15`, `git log --oneline -3`, `--stat`, `| tail -n 20`.
- No releer docs/estado.md ni este archivo si no han cambiado.
- Órdenes cortas, con rutas y formato de salida cerrado.

## Fuente de verdad
- `docs/estado.md` (≤30 líneas, lo mantiene Claude): HEAD, referencia de regresión, cola con ←, bloqueos.
- `docs/modelos/encargo-<modelo>.md`: fichas listas; las leen los agentes.

## Bucle autónomo
1. **Pre-vuelo.** `git status -sb | head -15 && git log --oneline -3`. Docs sin commit → commit de Claude.
   Configuración de herramientas sin seguimiento → .gitignore. Código sin commit → agy dice de qué tarea es y si
   está completo; Claude decide.
2. **Orden a Codex** (≤10 líneas): implementar la ficha, alcance acotado, 4:5 y 9:16, un commit por formato, sin
   alterar piezas existentes; verificar build, typecheck, lint y regresión. Termina con `RESUMEN`.
3. **Orden a agy**: contrastar `<hash_ini>..HEAD` con la ficha. Responde solo con ALCANCE, CRITERIOS y DATOS PARA
   CORREGIR. La regresión la aporta el RESUMEN de Codex.
4. **Dictamen** (Claude, sin preguntar): todo correcto → push, actualizar docs/estado.md, siguiente. Cambios en la
   regresión → Claude decide si son intencionados según la ficha. Fallos → nueva orden a Codex con los datos de
   agy; máximo 2 correcciones; a la tercera, dividir, reducir o aplazar y seguir con el siguiente modelo.
5. **Cortes por memoria**: leer `tail -n 10` del log y `git log --oneline -3`; relanzar solo lo no commiteado.

## Al usuario se le escribe para
- Estado de cada tarea: qué está en marcha, qué ha terminado, qué falló y la siguiente orden pendiente de aprobación.
- Informe al acabar cada modelo (≤5 líneas): modelo, commit, regresión, siguiente.
- Bloqueos externos: horarios de Cuaresma y Semana Santa, foto del Cristo, emblema parroquial, prueba en móvil.
- Cada orden a Codex o agy se presenta para su aprobación; lo demás (commits, push, dictamen) se hace y se informa.
