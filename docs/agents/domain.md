# Documentación de dominio

Cómo deben consumir las skills de ingeniería la documentación de dominio de este
repositorio cuando exploran el código.

Este repositorio es de **contexto único**: un solo `CONTEXT.md` en la raíz y las
ADRs en `docs/adr/`. No hay monorepo ni contextos separados.

## Antes de explorar, lee esto

- **`CONTEXT.md`** en la raíz: el glosario de los términos del dominio.
- **`docs/adr/`**: las ADRs que toquen el área donde vas a trabajar.

Hoy ninguno de los dos existe todavía. Si no existen, **sigue en silencio**: no
señales su ausencia ni propongas crearlos por adelantado. La skill
`/domain-modeling` (a la que se llega desde `/grill-with-docs` y
`/improve-codebase-architecture`) los crea cuando de verdad se resuelve un
término o una decisión.

Mientras tanto, el contexto escrito del proyecto vive en `README.md` (cómo se
edita y se publica) y en `HANDOVER.md` (qué es, qué decisiones se tomaron y por
qué). Vale leerlos antes de tocar código.

## Estructura de archivos

```
/
├── CONTEXT.md
├── docs/
│   ├── adr/
│   │   ├── 0001-<decision>.md
│   │   └── 0002-<decision>.md
│   └── agents/          ← esta carpeta
└── src/
```

Si el proyecto llegara a partirse en varios contextos, la convención sería un
`CONTEXT-MAP.md` en la raíz apuntando a un `CONTEXT.md` por contexto, con ADRs
específicas en `src/<contexto>/docs/adr/`. No es el caso hoy.

## Usa el vocabulario del glosario

Cuando tu salida nombre un concepto del dominio (el título de un issue, una
propuesta de refactor, una hipótesis, el nombre de una prueba), usa el término
como lo define `CONTEXT.md`. No te vayas a sinónimos que el glosario
explícitamente evita.

Si el concepto que necesitas todavía no está en el glosario, eso es una señal: o
estás inventando lenguaje que el proyecto no usa (reconsidera), o hay un hueco
real (anótalo para `/domain-modeling`).

## Señala los conflictos con las ADRs

Si tu salida contradice una ADR existente, dilo en vez de pasarle por encima en
silencio:

> _Contradice la ADR-0007 (…), pero vale la pena reabrirla porque…_
