# Portafolio — Eduardo Farfán

Sitio estático bilingüe (español / inglés) con siete casos de proyecto, cada
uno con una demo interactiva. Hecho con [Astro](https://astro.build), sin
librerías de gráficas: todo el SVG y el HTML de las demos está en `src/lib/`.

## Regla no negociable: datos simulados

**Ningún dato de clientes entra a este repositorio.** Las demos corren sobre
datos generados por `scripts/generar-datos.mjs` con semilla fija: catálogos,
marcas, nombres, teléfonos y cifras son inventados para imitar la *forma* de
los sistemas reales. Los nombres de los negocios tampoco aparecen, y los
repositorios de clientes (privados) no se enlazan.

Si agregas un proyecto nuevo, sigue la misma regla: la estructura sale del
proyecto real; los números, del generador.

## Arrancar

```bash
npm install
npm run dev        # http://localhost:4321
```

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor local con recarga en caliente |
| `npm run build` | Construye el sitio estático en `dist/` |
| `npm run preview` | Sirve `dist/` para revisarlo como en producción |
| `npm run datos` | Regenera los JSON de las demos en `src/data/demo/` |

`npm run datos` es determinista: correrlo dos veces produce los mismos
archivos. Cada demo tiene su propia semilla, así que cambiar una no mueve las
cifras de las demás.

## Dónde se edita cada cosa

| Qué | Dónde |
|---|---|
| Nombre, correo, GitHub, LinkedIn, CV | `src/data/perfil.ts` |
| Experiencia, formación, herramientas | `src/data/perfil.ts` |
| Tarjetas de proyecto, cifras, stack, diagrama de flujo | `src/data/proyectos.ts` |
| Texto largo de cada caso | `src/casos/es/*.md` y `src/casos/en/*.md` |
| Textos de la página de inicio | `src/components/Inicio.astro` |
| Colores, tipografía, espaciado | `src/styles/global.css` (tokens al inicio) |
| Demos | `src/components/demos/` |

Para mostrar LinkedIn o un botón de «Descargar CV», llena `linkedin` y `cv` en
`src/data/perfil.ts` (el PDF va en `public/`). Lo que queda en `null` no se
muestra.

## Estructura

```
scripts/generar-datos.mjs   datos simulados de todas las demos
src/
  casos/{es,en}/            caso largo de cada proyecto, en Markdown
  components/               encabezado, tarjetas, página de caso, flujo
  components/demos/         farmacia (+ pruebas), agenda, infraestructura,
                            miRNA, código postal, transcriptor, control de proceso
  data/                     perfil, proyectos y JSON generados
  i18n/                     idiomas y rutas
  lib/graficas.ts           primitivas de gráficas (líneas, barras, calor, dispersión)
  pages/                    /  ·  /proyectos/…  ·  /en/  ·  /en/projects/…
  styles/                   tokens y estilos globales
.github/workflows/          publicación en GitHub Pages
```

Las gráficas usan la paleta validada para daltonismo (serie azul/naranja y
polos divergentes azul/rojo), un solo eje, leyenda cuando hay dos series o más
y una vista de tabla en cada una. El sitio respeta el tema claro/oscuro del
sistema y tiene su propio botón.

## Publicar

El sitio vive en **Cloudflare Pages**, en `https://demos.farfanlab.uk`. Servir
archivos estáticos ahí es gratis e ilimitado; el único costo es la renovación
anual del dominio.

### Publicar una versión nueva

```bash
npm run datos      # solo si cambiaste el generador
npm run build
npx wrangler deploy
```

La configuración vive en `wrangler.jsonc`: publica la carpeta `dist` como
archivos estáticos y declara el dominio `demos.farfanlab.uk`. La primera vez hay
que iniciar sesión con `npx wrangler login`, que abre el navegador. Cada
despliegue crea una versión, y desde el panel de Cloudflare se puede volver a una
anterior.

El sitio también queda disponible en
`https://portafolio.portafolio-eduardo-farfan.workers.dev`, útil como respaldo.

> **Ojo con el DNS.** La sesión de `wrangler login` no incluye permisos de DNS,
> así que Cloudflare registra el dominio en el proyecto pero **no crea el
> registro DNS**. Ese paso se hace una sola vez desde el panel:
> Workers & Pages → el proyecto → Settings → Domains & Routes → Add → Custom
> domain. De ahí en adelante, `npx wrangler deploy` basta.

### Publicar desde GitHub (opcional)

Si algún día quieres que se publique solo con cada `git push`: en Cloudflare →
Workers & Pages → el proyecto → Settings → Builds, conecta el repositorio con
`npm run build` como comando de compilación y `npx wrangler deploy` como comando
de despliegue.

### Cambiar de dirección

`astro.config.mjs` toma `https://demos.farfanlab.uk` por omisión. Para otra
dirección, define `SITE_URL` al construir (y `BASE_PATH` si el sitio queda dentro
de una subcarpeta):

```bash
SITE_URL=https://otra.farfanlab.uk npm run build
```

## Antes de presentarlo

- [ ] Leer los ocho casos (`src/casos/`) y ajustar lo que no suene a ti.
- [ ] Agregar LinkedIn y, si quieres, el CV en PDF (`src/data/perfil.ts`).
- [ ] Confirmar que puedes nombrar la tecnología de los clientes (SICAR, WhatsApp
      Cloud API) aunque no se nombre a los negocios.
- [ ] Revisar en el celular: todas las demos funcionan a 400 px de ancho.
