# Portafolio — Eduardo Farfán

Sitio estático bilingüe hecho con Astro, con cuatro casos de proyecto y una demo
interactiva en cada uno. El detalle completo está en [README.md](./README.md) y,
para quien llega sin contexto, en [HANDOVER.md](./HANDOVER.md).

## Regla no negociable: datos simulados

**Ningún dato de clientes entra a este repositorio.** Las demos corren sobre
datos generados por `scripts/generar-datos.mjs` con semilla fija. Los negocios
de los clientes se quedan anónimos y sus repositorios privados no se enlazan.
Si agregas algo nuevo: la estructura sale del proyecto real, los números del
generador.

## Agent skills

### Issue tracker

Los issues viven como archivos markdown bajo `.scratch/<feature>/` en este
repositorio; no hay rastreador remoto. Ver `docs/agents/issue-tracker.md`.

### Triage labels

Las cinco etiquetas canónicas, sin cambios de nombre. Ver
`docs/agents/triage-labels.md`.

### Domain docs

Contexto único: un `CONTEXT.md` y `docs/adr/` en la raíz. Ver
`docs/agents/domain.md`.
