/**
 * Miniaturas vivas: la geometría de las nueve.
 *
 * Cada tarjeta de proyecto lleva una miniatura de su demo. No son dibujos de
 * adorno: salen, al construir el sitio, de los mismos archivos de
 * src/data/demo/ que alimentan a las demos (datos simulados, con semilla). Aquí
 * solo se hacen las cuentas; Miniatura.astro las dibuja y piezas.css las mueve.
 *
 * Cada pieza que se anima lleva su retraso `d` en segundos: así el orden de la
 * animación también sale de los datos (la cita cambia cuando el reloj llega a
 * ella, el punto se corrige cuando le llega la votación).
 */
import farmacia from '../data/demo/farmacia.json';
import agenda from '../data/demo/agenda.json';
import colposcopia from '../data/demo/colposcopia.json';
import servicio from '../data/demo/servicio.json';
import infra from '../data/demo/infra.json';
import mirna from '../data/demo/mirna.json';
import codigopostal from '../data/demo/codigopostal.json';
import transcripcion from '../data/demo/transcripcion.json';
import spc from '../data/demo/spc.json';
import { mezcla } from './azar';

/** Tamaño del lienzo de todas las miniaturas. */
export const ANCHO = 240;
export const ALTO = 90;

const r1 = (n: number) => Math.round(n * 10) / 10;
const r2 = (n: number) => Math.round(n * 100) / 100;
const trazo = (puntos: [number, number][]) => puntos.map(([x, y], i) => `${i ? 'L' : 'M'}${r1(x)} ${r1(y)}`).join(' ');

/* ------------------------------------------------------------------ farmacia */

/** Un mes de venta y utilidad, día por día. Las dos líneas se trazan de izquierda a derecha. */
export function miniFarmacia() {
  const puntos = farmacia.periodos.mes.serie.puntos;
  const max = Math.max(...puntos.map((p) => p.v));
  const x = (i: number) => 10 + (i / (puntos.length - 1)) * 220;
  const y = (v: number) => 80 - (v / max) * 66;
  const venta = puntos.map((p, i): [number, number] => [x(i), y(p.v)]);
  const utilidad = puntos.map((p, i): [number, number] => [x(i), y(p.u)]);
  return {
    venta: trazo(venta),
    utilidad: trazo(utilidad),
    area: `${trazo(venta)} L230 80 L10 80 Z`,
    finVenta: venta[venta.length - 1],
    finUtilidad: utilidad[utilidad.length - 1],
  };
}

/* -------------------------------------------------------------------- agenda */

type EstadoCita = 'futura' | 'confirmada' | 'tarde' | 'sala' | 'consulta' | 'atendida' | 'noasistio' | 'cancelada';
type Guion = { llega?: number; entra?: number; sale?: number; noAsiste?: boolean } | null;

/** El estado de una cita a cierta hora, con las mismas reglas del guion de la demo. */
function estadoCita(c: { ini: number; est: string; g: Guion }, ahora: number): EstadoCita {
  if (c.est === 'cancelada') return 'cancelada';
  if (c.g?.noAsiste) return ahora > c.ini + 15 ? 'noasistio' : 'confirmada';
  if (c.g?.sale !== undefined && c.g.sale <= ahora) return 'atendida';
  if (c.g?.entra !== undefined && c.g.entra <= ahora) return 'consulta';
  if (c.g?.llega !== undefined && c.g.llega <= ahora) return 'sala';
  if (c.ini < ahora) return 'tarde';
  return c.est === 'confirmada' ? 'confirmada' : 'futura';
}

/**
 * La mañana de cuatro consultorios. El reloj baja desde la apertura hasta las
 * 11:30 y cada cita cambia de estado cuando la hora la alcanza.
 */
export function miniAgenda() {
  const DESDE = agenda.apertura;
  const HASTA = 840;
  const AHORA = 690;
  const DURA = 1.7; // segundos que tarda el reloj en llegar
  const y = (min: number) => 6 + ((min - DESDE) / (HASTA - DESDE)) * 78;
  const doctores = [0, 1, 2, 3];
  const columnas = doctores.map((_, i) => ({ x: 8 + i * 57, w: 53 }));
  const citas = (agenda.citas as { doc: number; ini: number; fin: number; est: string; g: Guion }[])
    .filter((c) => doctores.includes(c.doc) && c.ini < HASTA)
    .map((c) => {
      const col = columnas[doctores.indexOf(c.doc)];
      const estado = estadoCita(c, AHORA);
      const y0 = y(c.ini);
      return {
        x: col.x + 2.5,
        y: r1(y0 + 0.6),
        w: col.w - 5,
        h: r1(Math.max(2.4, y(Math.min(c.fin, HASTA)) - y0 - 1.2)),
        estado,
        // Solo cambian las que el reloj ya alcanzó.
        d: c.ini < AHORA && estado !== 'cancelada' ? r2(((c.ini - DESDE) / (AHORA - DESDE)) * DURA) : null,
      };
    });
  return { columnas, citas, ahoraY: r1(y(AHORA)), recorrido: r1(y(AHORA) - 6), dura: DURA };
}

/* --------------------------------------------------------------- colposcopia */

/**
 * La imagen del estudio: los vasos y la zona que reacciona salen del mismo
 * dibujo de la demo (un lienzo de 720 × 480 con el cuello al centro). La
 * anotación va en otra capa: el contorno se traza y la marca numerada cae.
 */
export function miniColposcopia() {
  const vasos = (colposcopia.vasos as number[][][]).map(([a, b, c]) => `M${a[0]} ${a[1]} Q${b[0]} ${b[1]} ${c[0]} ${c[1]}`);
  return {
    vasos,
    zona: 'M400 118 C 452 104, 505 150, 494 204 C 484 250, 436 236, 418 206 C 402 180, 372 130, 400 118 Z',
    tomas: Math.min(4, colposcopia.tomas.length),
  };
}

/* ------------------------------------------------------------------ servicio */

/** Catorce días de avisos, y el camino de un aviso: seis pasos hasta la factura. */
export function miniServicio() {
  const MIN_DIA = 1440;
  const porDia = servicio.dias.map(() => 0);
  for (const [inicio, , , , avisos] of servicio.episodios as number[][]) {
    const dia = Math.floor(inicio / MIN_DIA);
    if (dia < porDia.length) porDia[dia] += avisos;
  }
  const max = Math.max(...porDia);
  const ancho = 220 / porDia.length;
  const barras = porDia.map((n, i) => {
    const h = Math.max(2, (n / max) * 26);
    return { x: r1(10 + i * ancho + 1.5), y: r1(84 - h), w: r1(ancho - 3), h: r1(h), d: r2(i * 0.05) };
  });
  const pasos = Array.from({ length: 6 }, (_, i) => ({ x: 22 + i * 39.2, y: 26, d: r2(0.25 + i * 0.3) }));
  return { barras, pasos, recorrido: r1(pasos[5].x - pasos[0].x) };
}

/* --------------------------------------------------------------------- infra */

/** Las últimas 36 noches del respaldo: se llenan una por una; unas tardan y una falla. */
export function miniInfra() {
  const ultimas = (infra.noches as [string, string, number, number, number[]][]).slice(-36);
  const noches = ultimas.map(([, estado], i) => ({
    x: r1(11 + (i % 12) * 18.4),
    y: 8 + Math.floor(i / 12) * 21,
    estado: estado as 'ok' | 'tarde' | 'fallo',
    d: r2(i * 0.045),
  }));
  // Las seis etapas de cada noche, a escala de lo que tarda cada una.
  const total = infra.etapas.reduce((a, e) => a + e.base, 0);
  let x = 11;
  const etapas = infra.etapas.map((e, i) => {
    const w = (e.base / total) * 218;
    const etapa = { x: r1(x), w: r1(Math.max(1.6, w - 2)), d: r2(1.5 + i * 0.12) };
    x += w;
    return etapa;
  });
  return { noches, etapas };
}

/* --------------------------------------------------------------------- mirna */

/** El volcán del primer conjunto: los puntos caen y los que pasan los umbrales toman color. */
export function miniMirna() {
  const CORTE = 0.05;
  const UMBRAL = 1;
  const filas = mirna.conjuntos[0].puntos as [string, number, number, number][];
  const menosLog = (p: number) => -Math.log10(Math.max(p, 1e-300));
  const maxY = Math.min(12, Math.max(...filas.map((f) => menosLog(f[2]))));
  const maxX = Math.max(...filas.map((f) => Math.abs(f[1])));
  const x = (lfc: number) => 120 + (lfc / maxX) * 106;
  // La altura va en raíz: casi todos los puntos viven pegados a la base y así se alcanza a ver la nube.
  const y = (p: number) => 84 - Math.sqrt(Math.min(maxY, menosLog(p)) / maxY) * 76;
  const puntos = filas
    .map(([, lfc, p], i) => {
      const clase = p <= CORTE && lfc >= UMBRAL ? 'sube' : p <= CORTE && lfc <= -UMBRAL ? 'baja' : 'ns';
      return { x: r1(x(lfc)), y: r1(y(p)), clase, d: r2(mezcla(i, 77) * 0.9) };
    })
    // De los que no pasan basta la mitad: la forma del volcán se conserva.
    .filter((p, i) => p.clase !== 'ns' || i % 2 === 0)
    .sort((a, b) => (a.clase === 'ns' ? 0 : 1) - (b.clase === 'ns' ? 0 : 1));
  return { puntos, umbralIzq: r1(x(-UMBRAL)), umbralDer: r1(x(UMBRAL)), corteY: r1(y(CORTE)) };
}

/* -------------------------------------------------------------- codigopostal */

/**
 * Coordenadas y sus zonas. Las que el servicio público ubicó en otra zona
 * nacen marcadas como error; la votación entre vecinas avanza como una onda
 * desde el centro y las corrige al pasar.
 */
export function miniCodigoPostal() {
  const DURA = 1.5;
  const x = (v: number) => 12 + (v / 100) * 216;
  const y = (v: number) => 6 + (v / 100) * 78;
  const todos = codigopostal.puntos as number[][];
  const lejos = Math.hypot(50, 50);
  const puntos = todos
    .map(([px, py, real, dicho], i) => ({ px, py, mal: real !== dicho, i }))
    // Una de cada tres, sin escoger: la proporción de errores que se ve es la de los datos.
    .filter((p) => p.i % 3 === 0)
    .map((p) => ({
      x: r1(x(p.px)),
      y: r1(y(p.py)),
      mal: p.mal,
      d: r2((Math.hypot(p.px - 50, p.py - 50) / lejos) * DURA),
    }))
    .sort((a, b) => Number(a.mal) - Number(b.mal));
  const zonas = codigopostal.zonas.map((z) => ({ x: r1(x(z.x)), y: r1(y(z.y)), cp: z.cp }));
  return { puntos, zonas, dura: DURA };
}

/* -------------------------------------------------------------- transcriptor */

/** El audio y su texto: las barras siguen a quien habla y los renglones se escriben por bloques. */
export function miniTranscriptor() {
  const dialogo = transcripcion.dialogo.slice(0, 3);
  const fin = dialogo[dialogo.length - 1].fin;
  const N = 44;
  const barras = Array.from({ length: N }, (_, i) => {
    const t = ((i + 0.5) / N) * fin;
    const habla = dialogo.some((d) => t >= d.ini && t <= d.fin);
    const h = habla ? 7 + mezcla(i, 31) * 19 : 2 + mezcla(i, 31) * 2.5;
    return { x: r1(10 + i * 5), y: r1(21 - h / 2), h: r1(h), d: r2((i / N) * 1.6) };
  });
  const largo = Math.max(...dialogo.map((d) => d.texto.length));
  const renglones = dialogo.map((d, i) => ({
    y: 43 + i * 14,
    ancho: r1(40 + (d.texto.length / largo) * 146),
    bloques: Math.max(3, Math.round(d.texto.length / 9)),
    hora: `0:${String(Math.floor(d.ini)).padStart(2, '0')}`,
    d: r2(0.2 + i * 0.6),
  }));
  return { barras, renglones };
}

/* ----------------------------------------------------------------------- spc */

/**
 * La carta de medias de los 30 subgrupos. Los límites salen del proceso
 * estable; a los últimos se les aplica un corrimiento, como el control de la
 * demo, y uno de ellos se sale del límite superior.
 */
export function miniSpc() {
  const CORRIMIENTO = 0.6; // en desviaciones del proceso
  const DESDE = 22;
  const grupos = spc.subgrupos as number[][];
  const promedio = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
  const rango = (xs: number[]) => Math.max(...xs) - Math.min(...xs);
  const centro = promedio(grupos.map(promedio));
  const amplitud = spc.constantes.a2 * promedio(grupos.map(rango));
  const lcs = centro + amplitud;
  const lci = centro - amplitud;
  const medias = grupos.map((g, i) => promedio(g) + (i >= DESDE ? CORRIMIENTO : 0));
  const y = (v: number) => 45 - ((v - centro) / amplitud) * 27;
  const x = (i: number) => 12 + (i / (grupos.length - 1)) * 216;
  const puntos = medias.map((m, i) => ({ x: r1(x(i)), y: r1(y(m)), fuera: m > lcs || m < lci, d: r2(0.1 + (i / grupos.length) * 1.4) }));
  return {
    puntos,
    linea: trazo(puntos.map((p): [number, number] => [p.x, p.y])),
    lcs: r1(y(lcs)),
    lci: r1(y(lci)),
    centro: r1(y(centro)),
    corrimientoX: r1(x(DESDE) - 3.7),
  };
}
