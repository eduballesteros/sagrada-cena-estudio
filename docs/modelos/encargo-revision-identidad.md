# Encargo · N01 Revisión local de identidad y erratas

Origen: docs/auditorias/2026-12-auditoria-funcionalidades.md (N01, recomendada).

## Objetivo
Antes de descargar, un comprobador local revisa todo el texto de la publicación (campos del lienzo de todas las
láminas, pie de publicación y textos alternativos) y señala problemas de identidad y erratas conocidas. Funciona
sin IA y sin red.

## Reglas cerradas (primera versión)
1. «La Sagrada Cena» / «la Sagrada Cena» como nombre aislado de la Hermandad → proponer «Sagrada Cena»
   (con «de» delante: «de la Sagrada Cena» → «de Sagrada Cena» solo si no va precedido de un sustantivo
   de la lista de excepciones).
   Excepciones que NO se marcan: «Señor de la Sagrada Cena», «Sagrado Decreto de la Sagrada Cena», y la
   denominación institucional completa que figure en el código (buscarla en src/, no inventarla).
2. Advocaciones y sede: comparar con las que ya define el código (src/components/social-studio/modelos.ts y
   constantes de sede). Marcar variantes con mayúsculas o tildes incorrectas («nuestra señora», «Consolacion»…).
3. Erratas frecuentes: lista corta en un único módulo de datos (p. ej. «Hermandad» en minúscula al inicio de
   nombre propio, «Semana santa», dobles espacios, espacio antes de signo de puntuación, comillas rectas "…" →
   «…»). Glosario y reglas en un archivo propio, fácil de ampliar.

## Interfaz
- Un panel «Revisión» junto a la descarga: número de avisos; cada aviso muestra lámina, campo, fragmento y la
  corrección propuesta, con «Aplicar» e «Ignorar» individuales. Nunca reemplazo masivo.
- Recorrible con teclado; anuncio del recuento con región viva. La descarga no se bloquea.
- Pulsar un aviso lleva al campo (reutilizar el salto campo↔lienzo de P04).

## Restricciones
- No altera ningún PNG mientras no se acepte una corrección: la regresión (70 piezas) debe quedar idéntica.
- Colores de variables.css; castellano; sin llamadas a /api/ia.
- Pruebas unitarias o script de verificación de las reglas, incluidas las excepciones.

## Terminado cuando
build, typecheck y lint en verde; script de reglas en verde; regresión sin cambios (la ejecuta Claude).
