# Demos de FarfanLab

Sitio de casos y demos de FarfanLab, publicado en `demos.farfanlab.uk` y
enlazado desde `farfanlab.uk`. Estático y bilingüe (español / inglés), con nueve
casos de proyecto, cada uno con una demo interactiva. Hecho con [Astro](https://astro.build), sin
librerías de gráficas: todo el SVG y el HTML de las demos está en `src/lib/`.

## Regla no negociable: datos simulados

**Ningún dato de clientes entra a este repositorio.** Las demos corren sobre
datos generados por `scripts/generar-datos.mjs` con semilla fija: catálogos,
marcas, nombres, teléfonos y cifras son inventados para imitar la *forma* de
los sistemas reales. Los nombres de los negocios tampoco aparecen, y los
repositorios de clientes (privados) no se enlazan.

Si agregas un proyecto nuevo, sigue la misma regla: la estructura sale del
proyecto real; los números, del generador.

## Marca

El sitio va a nombre de **FarfanLab**, no de una persona (nació como portafolio
personal de Eduardo Farfán, el fundador; cambió el 2026-12-14).

- Logotipo, símbolo, favicon e imagen para compartir están en `public/marca/` y
  `public/favicon.ico`. Son copia de los de farfanlab.uk; las reglas de uso
  están en `D:\AAA\5_proyectos\Company image\MARCA-FarfanLab.md`.
- Los textos hablan como empresa, en primera persona del plural. Lo que es
  personal del fundador (sus horas como intérprete, su formación, el proyecto
  terminal) se atribuye a «Eduardo Farfán, fundador de FarfanLab».
- El contacto es `eduardo@farfanlab.uk`. El sitio ya no busca empleo para
  nadie: ofrece proyectos a la medida.
- Paleta, tipografías (Space Grotesk en títulos, Space Mono en etiquetas) y
  componentes son los de farfanlab.uk. Un cambio de diseño en un sitio se
  refleja en el otro.
- Como separador se usa la barra vertical «|», nunca el punto medio.

## Arrancar

```bash
npm install
npm run dev        # http://localhost:4321
```

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor local con recarga en caliente |
| `npm run build` | Construye el sitio estático en `dist/` |
| `npm run preview` | Construye y sirve `dist/` con `wrangler dev`, como en producción |
| `npm run datos` | Regenera los JSON de las demos en `src/data/demo/` |
| `npm run deploy` | Construye y publica (`npm run build` + `wrangler deploy`) |

`npm run datos` es determinista: correrlo dos veces produce los mismos
archivos. Cada demo tiene su propia semilla, así que cambiar una no mueve las
cifras de las demás.

## Dónde se edita cada cosa

| Qué | Dónde |
|---|---|
| Marca, sitio principal, correo, GitHub | `src/data/perfil.ts` |
| Trayectoria, y formación y herramientas del fundador | `src/data/perfil.ts` |
| Logo del encabezado, enlace a farfanlab.uk | `src/components/Encabezado.astro` |
| Títulos de pestaña, favicon, imagen para compartir | `src/layouts/Base.astro` |
| Tarjetas de proyecto, cifras, stack, diagrama de flujo | `src/data/proyectos.ts` |
| Texto largo de cada caso | `src/casos/es/*.md` y `src/casos/en/*.md` |
| Textos de la página de inicio | `src/components/Inicio.astro` |
| Colores, tipografía, espaciado | `src/styles/global.css` (tokens al inicio) |
| Demos | `src/components/demos/` |

Los campos `linkedin` y `cv` de `src/data/perfil.ts` vienen del portafolio
personal y están en `null`: lo que queda en `null` no se muestra. Con la marca
FarfanLab no se usan.

## Estructura

```
scripts/generar-datos.mjs   datos simulados de todas las demos
src/
  casos/{es,en}/            caso largo de cada proyecto, en Markdown
  components/               encabezado, tarjetas, página de caso, flujo
  components/demos/         farmacia (+ pruebas), agenda, infraestructura,
                            miRNA, código postal, transcriptor, control de proceso,
                            colposcopía, servicio en campo
  data/                     perfil, proyectos y JSON generados
  i18n/                     idiomas y rutas
  lib/graficas.ts           primitivas de gráficas (líneas, barras, calor, dispersión)
  pages/                    /  |  /proyectos/…  |  /en/  |  /en/projects/…
  styles/                   tokens y estilos globales
wrangler.jsonc              configuración del Worker (publica dist/)
```

Las gráficas usan la paleta validada para daltonismo (serie azul/naranja y
polos divergentes azul/rojo), un solo eje, leyenda cuando hay dos series o más
y una vista de tabla en cada una. El sitio respeta el tema claro/oscuro del
sistema y tiene su propio botón.

## Publicar

El sitio es un **Cloudflare Worker con archivos estáticos** (nombre `portafolio`),
en `https://demos.farfanlab.uk`. Servir archivos estáticos ahí es gratis e ilimitado; el único costo es la renovación
anual del dominio.

### Publicar una versión nueva

```bash
npm run datos      # solo si cambiaste el generador
npm run build
npx wrangler deploy      # o, en un solo paso: npm run deploy
```

En esta máquina `npm` y `npx` se corren desde PowerShell, no desde Git Bash.

La configuración vive en `wrangler.jsonc`: publica la carpeta `dist` como
archivos estáticos (`not_found_handling: 404-page`) y declara el dominio
`demos.farfanlab.uk` como `custom_domain`. La primera vez hay
que iniciar sesión con `npx wrangler login`, que abre el navegador. Cada
despliegue crea una versión, y desde el panel de Cloudflare se puede volver a una
anterior.

El sitio también queda disponible en
`https://portafolio.portafolio-eduardo-farfan.workers.dev`, útil como respaldo.

> **DNS.** El dominio personalizado quedó funcionando el 2026-10-10: `demos.farfanlab.uk`
> responde 200 servido por Cloudflare. Si alguna vez hay que recrearlo, la sesión de
> `wrangler login` no incluye permisos de DNS, así que el registro se crea desde el
> panel: Workers & Pages → `portafolio` → Settings → Domains & Routes → Add → Custom
> domain.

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

- [ ] Leer los nueve casos (`src/casos/`) y ajustar lo que no suene a ti.
- [ ] Agregar LinkedIn y, si quieres, el CV en PDF (`src/data/perfil.ts`).
- [ ] Confirmar que puedes nombrar la tecnología de los clientes (SICAR, WhatsApp
      Cloud API) aunque no se nombre a los negocios.
- [ ] Revisar en el celular: todas las demos funcionan a 400 px de ancho.
