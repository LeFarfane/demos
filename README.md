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
- Sobre esa base, este sitio tiene su propio concepto visual, el **banco de
  pruebas**: todo lo que se mueve está dibujado con los datos simulados y lo
  dice. Ver «Movimiento» más abajo.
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
| Portada: textos, tablero y franja de estado | `src/components/Portada.astro`, `src/components/FranjaEstado.astro` |
| Dibujo de la portada (anillos que giran, sonda, clic sostenido, semilla) | `src/scripts/portada.ts` y `src/lib/tablero.ts` |
| Miniatura de cada tarjeta | `src/lib/miniaturas.ts` (geometría) y `src/styles/piezas.css` (animación) |
| Figuras de cubos del flujo de trabajo (y el reparto de tiempos de su caída) | `src/components/FiguraCubos.astro`, `src/styles/enfoque.css` |
| Línea de «Banco de pruebas» de cada caso | `src/lib/arranque.ts` |
| Recortes de código de cada caso («De dónde salen estos datos») | `src/data/fragmentos.ts`; se comparan con su archivo al construir |
| Consola de la página de caso | `src/components/Consola.astro` y `src/scripts/consola.ts`; cada demo le escribe con `registrar` de `src/lib/consola.ts` |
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
  components/               encabezado, portada, tarjetas y sus miniaturas,
                            página de caso, fragmentos de código, consola,
                            flujo, figuras de cubos, cierre
  components/demos/         farmacia (+ pruebas), agenda, infraestructura,
                            miRNA, código postal, transcriptor, control de proceso,
                            colposcopía, servicio en campo
  data/                     perfil, proyectos y JSON generados
  i18n/                     idiomas y rutas
  lib/graficas.ts           primitivas de gráficas (líneas, barras, calor, dispersión)
  lib/                      además: tablero de la portada, miniaturas, azar con
                            semilla, utilidades de pantalla, y el resaltado y la
                            comprobación de los recortes de código
  pages/                    /  |  /proyectos/…  |  /en/  |  /en/projects/…
  scripts/                  movimiento de cada parte: base, portada, proyectos,
                            caso, fragmentos, consola, enfoque y trayectoria
  styles/                   tokens y estilos globales; un archivo por parte
                            del banco de pruebas
wrangler.jsonc              configuración del Worker (publica dist/)
```

Las gráficas usan la paleta validada para daltonismo (serie azul/naranja y
polos divergentes azul/rojo), un solo eje, leyenda cuando hay dos series o más
y una vista de tabla en cada una. El sitio respeta el tema claro/oscuro del
sistema y tiene su propio botón.

## Movimiento

El sitio se mueve bastante y sigue tres reglas, que conviene respetar al
agregar algo:

1. **El estado de reposo es el completo.** Sin JavaScript, o con «reducir
   movimiento» activado en el sistema, cada pieza se ve terminada y quieta. El
   script solo agrega la clase que la hace entrar.
2. **Lo que se mueve son datos simulados.** El tablero de la portada sale de
   `src/lib/tablero.ts` con la semilla que se ve en pantalla, y las miniaturas
   de `src/data/demo/*.json`. Nada es decorativo ni imita datos de un cliente.
3. **Sin dependencias.** Lienzo, SVG, CSS y las transiciones de vista del
   navegador; donde el navegador no las tiene, la página cambia sin animación.

Dos piezas tienen su propia lógica. En la portada, alrededor del tablero giran
anillos de rayas; la sonda (el cursor) convierte en valores las que toca, y
mantener presionado extiende la medición a todo el giro hasta soltar (en
pantalla táctil, un toque manda un solo pulso). En el flujo de trabajo, cada
cubo cae entero: la opacidad va en sus caras y nunca en el cubo, porque ahí lo
aplanaría y se vería caer como una hoja.

En cada caso, tres recortes del código de este repositorio se escriben solos
al entrar en pantalla y terminan con la salida real de ese código. No son
decorado: al construir el sitio se comparan con su archivo y, si ya no
coinciden, la construcción falla. Una consola acompaña a la página (a un lado
en pantallas anchas, como cajón inferior en las demás) y anota lo que pasa:
el arranque, cada cambio en la demo y la salida de cada recorte.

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
- [ ] Revisar con «reducir movimiento» activado: todo se ve completo y quieto.
