# Rastreador de issues: markdown local

Los issues y las especificaciones de este repositorio viven como archivos
markdown bajo `.scratch/`. No se usan los issues de GitHub.

El código sí está en GitHub, en [LeFarfane/demos](https://github.com/LeFarfane/demos),
y el repositorio es **público**. Eso significa que los archivos de `.scratch/`
también se publican al hacer push: no escribas ahí datos de clientes, nombres de
negocios ni cifras reales — la misma regla que aplica al código (ver
`CLAUDE.md`). Si algún día necesitas anotar algo sensible, va fuera del
repositorio.

Las cadenas literales (`Status:`, `Type:`, `Blocked by:`, `## Comments`,
`## Answer`) se quedan en inglés a propósito: son las anclas que las skills
buscan y escriben. La prosa alrededor va en español, como el resto del repo.

## Convenciones

- Una carpeta por iniciativa: `.scratch/<feature-slug>/`
- La especificación es `.scratch/<feature-slug>/spec.md`
- Los issues de implementación son un archivo por ticket en
  `.scratch/<feature-slug>/issues/<NN>-<slug>.md`, numerados desde `01`; nunca
  un solo archivo con todos los tickets juntos
- El estado de triage se anota en una línea `Status:` cerca del inicio de cada
  archivo (los valores están en `triage-labels.md`)
- Los comentarios y el historial de conversación se agregan al final del
  archivo, bajo un encabezado `## Comments`

## Cuando una skill dice «publish to the issue tracker»

Crea un archivo nuevo bajo `.scratch/<feature-slug>/`, creando la carpeta si no
existe.

## Cuando una skill dice «fetch the relevant ticket»

Lee el archivo en la ruta indicada. Normalmente el usuario pasa la ruta o el
número de issue directamente.

## Operaciones de wayfinding

Las usa `/wayfinder`. El **mapa** es un archivo con un archivo **hijo** por
ticket.

- **Mapa**: `.scratch/<effort>/map.md` (el cuerpo con Notes / Decisions-so-far /
  Fog).
- **Ticket hijo**: `.scratch/<effort>/issues/NN-<slug>.md`, numerados desde
  `01`, con la pregunta en el cuerpo. Una línea `Type:` registra el tipo de
  ticket (`research` / `prototype` / `grilling` / `task`); una línea `Status:`
  registra `claimed` / `resolved`.
- **Bloqueo**: una línea `Blocked by: NN, NN` cerca del inicio. Un ticket queda
  desbloqueado cuando todos los archivos que enlista están en `resolved`.
- **Frontera**: recorre `.scratch/<effort>/issues/` buscando archivos abiertos,
  desbloqueados y sin reclamar; gana el de número más bajo.
- **Reclamar**: pon `Status: claimed` y guarda antes de empezar a trabajar.
- **Resolver**: agrega la respuesta bajo un encabezado `## Answer`, pon
  `Status: resolved`, y luego agrega un apuntador de contexto (resumen y enlace)
  a Decisions-so-far en `map.md`.
