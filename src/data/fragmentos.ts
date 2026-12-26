/**
 * Los tres fragmentos de código que enseña cada página de caso: con qué
 * semilla se sortea, cómo se generan los datos de esa demo y de dónde lee la
 * página lo que presume.
 *
 * Son recortes del propio repositorio. `// …` marca lo que se omite y los
 * saltos de línea se acomodan para que quepan, pero el código es el del
 * archivo: src/components/Fragmentos.astro lo comprueba al construir el sitio
 * y falla si un recorte ya no coincide (ver src/lib/fragmentos.ts).
 */
import type { Bilingue } from '../i18n/ui';
import type { IdProyecto } from './proyectos';
import { crearAzar } from '../lib/azar';
import { arranques } from '../lib/arranque';
import farmacia from './demo/farmacia.json';
import agenda from './demo/agenda.json';
import colposcopia from './demo/colposcopia.json';
import servicio from './demo/servicio.json';
import infra from './demo/infra.json';
import mirna from './demo/mirna.json';
import codigopostal from './demo/codigopostal.json';
import transcripcion from './demo/transcripcion.json';
import spc from './demo/spc.json';

export type Fragmento = {
  /** Ruta del archivo en el repositorio. */
  archivo: string;
  titulo: Bilingue;
  nota: Bilingue;
  codigo: string;
  /** Lo que ese código produce de verdad, ya calculado. `n` da formato a un entero. */
  salida: (lang: 'es' | 'en', n: (v: number) => string) => string;
};

const GENERADOR = 'scripts/generar-datos.mjs';
const ARRANQUE = 'src/lib/arranque.ts';

// ------------------------------------------------------ 1. la semilla

/** Los tres primeros números que da el generador con una semilla. */
function primeros(semilla: number) {
  const az = crearAzar(semilla);
  return [az.r(), az.r(), az.r()].map((v) => v.toFixed(4)).join(' · ');
}

const semillaFija = (id: Exclude<IdProyecto, 'transcriptor'>, suma: number): Fragmento => ({
  archivo: GENERADOR,
  titulo: { es: 'Una semilla fija', en: 'A fixed seed' },
  nota: {
    es: 'Todo se sortea con un generador pseudoaleatorio con semilla. La misma semilla da siempre los mismos números: por eso la demo se puede reproducir.',
    en: 'Everything is drawn from a seeded pseudorandom generator. The same seed always gives the same numbers, which is why the demo can be reproduced.',
  },
  codigo: `
const SEMILLA = 20260918;
// …
const SEMILLAS = {
  // …
  ${id}: SEMILLA + ${suma},
  // …
};
// …
function crearAzar(semilla) {
  let a = semilla >>> 0;
  // mulberry32: pequeño, rápido y suficiente
  // para datos de demostración.
  const r = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  // …
`,
  salida: (lang) => {
    const semilla = arranques[id].semilla ?? 0;
    return `${lang === 'es' ? 'semilla' : 'seed'} ${semilla} → r() = ${primeros(semilla)}`;
  },
});

// ------------------------------------------- 3. lo que dice la página

const paginaLoDice = (id: IdProyecto, codigo: string): Fragmento => ({
  archivo: ARRANQUE,
  titulo: { es: 'La página lo dice', en: 'The page says so' },
  nota: {
    es:
      id === 'transcriptor'
        ? 'Lo que se lee arriba de la demo no está escrito a mano: sale del mismo archivo que la demo reproduce.'
        : 'La semilla y la cuenta que se leen arriba de la demo no están escritas a mano: salen de los mismos archivos que usa la demo.',
    en:
      id === 'transcriptor'
        ? 'What is shown above the demo is not typed by hand: it comes from the same file the demo plays back.'
        : 'The seed and the count shown above the demo are not typed by hand: they come from the same files the demo uses.',
  },
  codigo,
  salida: (lang, n) => {
    const a = arranques[id];
    const origen = a.semilla === null ? (lang === 'es' ? 'guion fijo' : 'fixed script') : `${lang === 'es' ? 'semilla' : 'seed'} ${a.semilla}`;
    return `✓ ${origen} · ✓ ${n(a.cuenta)} ${a.registros[lang]}`;
  },
});

// ------------------------------------------------------- los nueve casos

export const fragmentos: Record<IdProyecto, [Fragmento, Fragmento, Fragmento]> = {
  farmacia: [
    semillaFija('farmacia', 1),
    {
      archivo: GENERADOR,
      titulo: { es: 'Tickets con temporada', en: 'Sales with seasons' },
      nota: {
        es: 'Cada día se sortea cuántos tickets hubo. La media cambia con el día de la semana, el mes, los festivos, la quincena y un crecimiento de 8 % al año.',
        en: 'Each day draws how many transactions it had. The mean shifts with the weekday, the month, holidays, payday and 8% growth per year.',
      },
      codigo: `
function generarFarmacia() {
  const az = crearAzar(SEMILLAS.farmacia);
  const productos = construirCatalogo(az);
  // …
  for (const fecha of rango(INICIO, CORTE)) {
    const dow = diaSemana(fecha);
    const mes = aFecha(fecha).getUTCMonth();
    const dia = aFecha(fecha).getUTCDate();
    const lambda =
      BASE_DIA[dow] *
      FACTOR_MES[mes] *
      (FESTIVOS[fecha.slice(5)] ?? 1) *
      (QUINCENA.has(dia) ? 1.12 : 1) *
      (1 + (0.08 * diasEntre(INICIO, fecha)) / 365);
    const tickets = az.poisson(lambda);
    // …
`,
      salida: (lang, n) => {
        const k = farmacia.periodos.anio.kpis;
        return lang === 'es'
          ? `${n(k.tickets)} tickets · ${n(k.piezas)} piezas en 12 meses · ${n(farmacia.meta.productos)} productos`
          : `${n(k.tickets)} transactions · ${n(k.piezas)} units in 12 months · ${n(farmacia.meta.productos)} products`;
      },
    },
    paginaLoDice(
      'farmacia',
      `
import semillas from '../data/demo/semillas.json';
import farmacia from '../data/demo/farmacia.json';
// …
export const arranques: Record<IdProyecto, Arranque> = {
  farmacia: {
    semilla: semillas.farmacia,
    cuenta: farmacia.periodos.anio.kpis.tickets,
    registros: { es: 'tickets generados',
      en: 'transactions generated' },
  },
  // …
};
`,
    ),
  ],

  agenda: [
    semillaFija('agenda', 2),
    {
      archivo: GENERADOR,
      titulo: { es: 'Un día de consulta', en: 'A day of appointments' },
      nota: {
        es: 'Cada doctor llena su turno cita por cita: a veces queda un hueco, tres de cada diez son de primera vez y unas pocas se cancelan.',
        en: 'Each doctor fills their shift one appointment at a time: now and then a gap is left, three in ten are first visits and a few get cancelled.',
      },
      codigo: `
function generarAgenda() {
  const az = crearAzar(SEMILLAS.agenda);
  // …
  DOCTORES.forEach((doc, indice) => {
    let libreDesde = 0; // cuándo se desocupa el doctor
    for (const [inicioTurno, finTurno] of doc.turnos) {
      let t = inicioTurno;
      for (;;) {
        // hueco libre en la agenda
        if (az.r() < 0.18) t += 5 * az.entero(2, 6);
        const primeraVez = az.r() < 0.3;
        const dur = primeraVez ? doc.dur[0] : doc.dur[1];
        if (t + dur > finTurno) break;
        const u = az.r();
        const est = u < 0.05 ? 'cancelada'
          : u < 0.7 ? 'confirmada' : 'programada';
        // …
`,
      salida: (lang, n) =>
        lang === 'es'
          ? `${n(agenda.citas.length)} citas · ${n(agenda.doctores.length)} doctores · ${n(agenda.consultorios.length)} consultorios`
          : `${n(agenda.citas.length)} appointments · ${n(agenda.doctores.length)} doctors · ${n(agenda.consultorios.length)} rooms`,
    },
    paginaLoDice(
      'agenda',
      `
import semillas from '../data/demo/semillas.json';
// …
import agenda from '../data/demo/agenda.json';
// …
export const arranques: Record<IdProyecto, Arranque> = {
  // …
  agenda: {
    semilla: semillas.agenda,
    cuenta: agenda.citas.length,
    registros: { es: 'citas generadas',
      en: 'appointments generated' },
  },
  // …
};
`,
    ),
  ],

  colposcopia: [
    semillaFija('colposcopia', 801),
    {
      archivo: GENERADOR,
      titulo: { es: 'Un esquema, no una imagen', en: 'A sketch, not an image' },
      nota: {
        es: 'Lo que enseña el visor es un dibujo: vasos y textura sorteados sobre un círculo, más el pequeño movimiento de mano entre una toma y otra.',
        en: 'What the viewer shows is a drawing: vessels and texture drawn at random over a circle, plus the small hand movement between captures.',
      },
      codigo: `
function generarColposcopia() {
  const az = crearAzar(SEMILLAS.colposcopia);
  const vasos = Array.from({ length: 22 }, () => {
    const a = az.entre(0, Math.PI * 2);
    const r0 = az.entre(62, 95);
    const largo = az.entre(40, 92);
    const giro = az.entre(-0.35, 0.35);
    // …
  });
  // …
  const tomas = Array.from({ length: 8 }, () => [
    az.entero(-16, 16), az.entero(-10, 10),
    r2(az.entre(-4, 4))]);
  return { vasos, textura, tomas };
}
`,
      salida: (lang, n) =>
        lang === 'es'
          ? `${n(colposcopia.vasos.length)} vasos · ${n(colposcopia.textura.length)} puntos de textura · ${n(colposcopia.tomas.length)} tomas`
          : `${n(colposcopia.vasos.length)} vessels · ${n(colposcopia.textura.length)} texture points · ${n(colposcopia.tomas.length)} captures`,
    },
    paginaLoDice(
      'colposcopia',
      `
import semillas from '../data/demo/semillas.json';
// …
import colposcopia from '../data/demo/colposcopia.json';
// …
export const arranques: Record<IdProyecto, Arranque> = {
  // …
  colposcopia: {
    semilla: semillas.colposcopia,
    cuenta: colposcopia.tomas.length,
    registros: { es: 'tomas dibujadas', en: 'captures drawn' },
  },
  // …
};
`,
    ),
  ],

  servicio: [
    semillaFija('servicio', 901),
    {
      archivo: GENERADOR,
      titulo: { es: 'Fallas que insisten', en: 'Faults that keep ringing' },
      nota: {
        es: 'Dos semanas de avisos: cada tipo de falla llega a su ritmo, algunas duran horas y unas pocas sucursales concentran la mayoría.',
        en: 'Two weeks of alerts: each fault type arrives at its own pace, some last for hours and a few branches account for most of them.',
      },
      codigo: `
function generarServicio() {
  const az = crearAzar(SEMILLAS.servicio);
  // …
  dias.forEach((_, d) => {
    SERVICIO_TIPOS.forEach((tipo, k) => {
      const cuantos = az.poisson(tipo.porDia);
      for (let i = 0; i < cuantos; i++) {
        const larga = az.r() < tipo.larga;
        const dura = Math.round(larga
          ? az.entre(400, 1500) : az.entre(...tipo.dur));
        // …
        // Unas pocas sucursales concentran las fallas,
        // como pasa siempre.
        const sucursal = az.r() < 0.5
          ? az.entero(1, 3) : az.entero(4, 12);
        // …
`,
      salida: (lang, n) => {
        const sucursales = new Set(servicio.episodios.map((e) => e[1])).size;
        return lang === 'es'
          ? `${n(servicio.episodios.length)} episodios · ${n(servicio.dias.length)} días · ${n(sucursales)} sucursales · ${n(servicio.tipos.length)} tipos de falla`
          : `${n(servicio.episodios.length)} episodes · ${n(servicio.dias.length)} days · ${n(sucursales)} branches · ${n(servicio.tipos.length)} fault types`;
      },
    },
    paginaLoDice(
      'servicio',
      `
import semillas from '../data/demo/semillas.json';
// …
import servicio from '../data/demo/servicio.json';
// …
export const arranques: Record<IdProyecto, Arranque> = {
  // …
  servicio: {
    semilla: semillas.servicio,
    cuenta: servicio.episodios.length,
    registros: { es: 'episodios de falla generados',
      en: 'fault episodes generated' },
  },
  // …
};
`,
    ),
  ],

  infra: [
    semillaFija('infra', 501),
    {
      archivo: GENERADOR,
      titulo: { es: 'Noches con historia', en: 'Nights with a story' },
      nota: {
        es: 'Las tres caídas y las siete noches lentas se marcan a mano para que la historia sea siempre la misma. Las duraciones sí se sortean.',
        en: 'The three failures and the seven slow nights are set by hand so the story is always the same. The durations are drawn.',
      },
      codigo: `
function generarInfra() {
  const az = crearAzar(SEMILLAS.infra);
  // …
  // Noches marcadas a mano: así la historia que cuenta
  // la demo es la misma en cada corrida, aunque las
  // duraciones sí se sorteen.
  const FALLOS = { 12: 'respaldo', 47: 'replica', 73: 'pruebas' };
  const LENTAS = new Set([8, 21, 33, 44, 58, 66, 81]);

  const noches = fechas.map((fecha, i) => {
    const lenta = LENTAS.has(i);
    const etapas = INFRA_ETAPAS.map((e) =>
      Math.max(1, Math.round(az.normal(
        e.base * (lenta ? az.entre(1.9, 3.3) : 1), e.desv))));
    // …
`,
      salida: (lang, n) => {
        const cuantas = (estado: string) => infra.noches.filter((q) => q[1] === estado).length;
        return lang === 'es'
          ? `${n(infra.noches.length)} noches · ${n(cuantas('ok'))} a tiempo · ${n(cuantas('tarde'))} tarde · ${n(cuantas('fallo'))} caídas`
          : `${n(infra.noches.length)} nights · ${n(cuantas('ok'))} on time · ${n(cuantas('tarde'))} late · ${n(cuantas('fallo'))} failed`;
      },
    },
    paginaLoDice(
      'infra',
      `
import semillas from '../data/demo/semillas.json';
// …
import infra from '../data/demo/infra.json';
// …
export const arranques: Record<IdProyecto, Arranque> = {
  // …
  infra: {
    semilla: semillas.infra,
    cuenta: infra.noches.length,
    registros: { es: 'noches generadas', en: 'nights generated' },
  },
  // …
};
`,
    ),
  ],

  mirna: [
    semillaFija('mirna', 3),
    {
      archivo: GENERADOR,
      titulo: { es: 'Señal sobre ruido', en: 'Signal over noise' },
      nota: {
        es: 'Unos cuantos miRNAs cambian de verdad y el resto es ruido. Cada medición lleva su error; de ahí salen el estadístico z y el valor p ajustado.',
        en: 'A handful of miRNAs truly change and the rest is noise. Each measurement carries its error, which yields the z statistic and the adjusted p-value.',
      },
      codigo: `
function generarMirna() {
  const az = crearAzar(SEMILLAS.mirna);
  // …
  const filas = detectados.map((id) => {
    // …
    const se = dir ? az.entre(0.35, 0.75) : az.entre(0.2, 0.6);
    const lfc = dir
      ? dir * az.entre(0.9, 3.2) + az.normal(0, 0.2)
      : az.normal(0, 0.35);
    return { id, lfc, z: lfc / se,
      baseMean: Math.round(Math.exp(az.normal(6, 1.6))) };
  });
  const padj = benjaminiHochberg(
    filas.map((f) => pDosColas(f.z)));
  // …
`,
      salida: (lang, n) => {
        const mediciones = mirna.conjuntos.reduce((a, c) => a + c.puntos.length, 0);
        return lang === 'es'
          ? `${n(mediciones)} mediciones · ${n(mirna.conjuntos.length)} conjuntos · ${n(mirna.concordancia.length)} miRNAs concordantes`
          : `${n(mediciones)} measurements · ${n(mirna.conjuntos.length)} datasets · ${n(mirna.concordancia.length)} concordant miRNAs`;
      },
    },
    paginaLoDice(
      'mirna',
      `
import semillas from '../data/demo/semillas.json';
// …
import mirna from '../data/demo/mirna.json';
// …
export const arranques: Record<IdProyecto, Arranque> = {
  // …
  mirna: {
    semilla: semillas.mirna,
    cuenta: mirna.conjuntos.reduce(
      (a, c) => a + c.puntos.length, 0),
    registros: { es: 'mediciones de miRNA generadas',
      en: 'miRNA measurements generated' },
  },
  // …
};
`,
    ),
  ],

  codigopostal: [
    semillaFija('codigopostal', 401),
    {
      archivo: GENERADOR,
      titulo: { es: 'Errores junto al borde', en: 'Errors near the border' },
      nota: {
        es: 'El servicio simulado se equivoca más cerca de la frontera entre dos zonas: justo el problema que resuelve la votación.',
        en: 'The simulated service gets it wrong more often near the border between two zones: the very problem the vote solves.',
      },
      codigo: `
function generarCodigoPostal() {
  const az = crearAzar(SEMILLAS.codigopostal);
  // …
  for (let n = 0; n < 540; n++) {
    const x = az.entre(3, 97);
    const y = az.entre(3, 97);
    const [primera, segunda] = orden(x, y);
    // distancia a la frontera
    const margen = (segunda.d - primera.d) / 2;
    // el servicio falla junto al borde
    const pError = 0.62 * Math.exp(-margen / 2.4);
    puntos.push([r1(x), r1(y), primera.i,
      az.r() < pError ? segunda.i : primera.i]);
  }
  // …
`,
      salida: (lang, n) => {
        const errados = codigopostal.puntos.filter((p) => p[2] !== p[3]).length;
        return lang === 'es'
          ? `${n(codigopostal.puntos.length)} coordenadas · ${n(errados)} con la zona equivocada · ${n(codigopostal.zonas.length)} zonas`
          : `${n(codigopostal.puntos.length)} coordinates · ${n(errados)} with the wrong zone · ${n(codigopostal.zonas.length)} zones`;
      },
    },
    paginaLoDice(
      'codigopostal',
      `
import semillas from '../data/demo/semillas.json';
// …
import codigopostal from '../data/demo/codigopostal.json';
// …
export const arranques: Record<IdProyecto, Arranque> = {
  // …
  codigopostal: {
    semilla: semillas.codigopostal,
    cuenta: codigopostal.puntos.length,
    registros: { es: 'coordenadas generadas',
      en: 'coordinates generated' },
  },
  // …
};
`,
    ),
  ],

  transcriptor: [
    {
      archivo: GENERADOR,
      titulo: { es: 'Un guion fijo', en: 'A fixed script' },
      nota: {
        es: 'Esta demo no sortea nada. Reproduce un diálogo inventado de una llamada de triaje, con el segundo en que empieza y termina cada turno.',
        en: 'This demo draws nothing at random. It plays back an invented triage call, with the second each turn starts and ends.',
      },
      codigo: `
// Diálogo inventado de una llamada de triaje
// telefónico en inglés, con tiempos en segundos.
// …
const TRANSCRIPCION = {
  dialogo: [
    // …
    { quien: 'nurse', ini: 9.4, fin: 11.6,
      texto: "Thank you. What's going on today?" },
    // …
    { quien: 'patient', ini: 51.6, fin: 53.8,
      texto: 'Yes, two fifteen is fine.' },
    // …
    { quien: 'patient', ini: 63.2, fin: 65.0,
      texto: 'Will do. Thank you.' },
  ],
};
`,
      salida: (lang, n) => {
        const fin = Math.round(transcripcion.dialogo[transcripcion.dialogo.length - 1].fin);
        return lang === 'es'
          ? `${n(transcripcion.dialogo.length)} turnos · ${n(fin)} s de llamada · nada se sortea`
          : `${n(transcripcion.dialogo.length)} turns · a ${n(fin)} s call · nothing is drawn`;
      },
    },
    {
      archivo: 'src/components/demos/DemoTranscriptor.astro',
      titulo: { es: 'El audio, en bloques', en: 'Audio, in blocks' },
      nota: {
        es: 'La demo corta el guion en bloques de B segundos. Cada bloque se imprime cuando termina, más lo que tarda el modelo: de ahí sale la latencia.',
        en: 'The demo cuts the script into blocks of B seconds. Each block prints once it ends, plus the time the model takes: that is where latency comes from.',
      },
      codigo: `
function lineasPara(B: number): Linea[] {
  const proceso = 0.25 + 0.3 * B;
  const grupos = new Map<number, Palabra[]>();
  for (const w of palabras) {
    const k = Math.floor(w.t / B);
    grupos.set(k, [...(grupos.get(k) ?? []), w]);
  }
  return [...grupos.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([k, ws]) => {
      const imprime = (k + 1) * B + proceso;
      // …
    });
}
`,
      salida: (lang) => {
        const proceso = (B: number) => (0.25 + 0.3 * B).toFixed(2);
        return lang === 'es'
          ? `B = 0.5 s → proceso ${proceso(0.5)} s · B = 4 s → proceso ${proceso(4)} s`
          : `B = 0.5 s → processing ${proceso(0.5)} s · B = 4 s → processing ${proceso(4)} s`;
      },
    },
    paginaLoDice(
      'transcriptor',
      `
import transcripcion from '../data/demo/transcripcion.json';
// …
export const arranques: Record<IdProyecto, Arranque> = {
  // …
  transcriptor: {
    semilla: null,
    cuenta: transcripcion.dialogo.length,
    registros: { es: 'turnos de diálogo cargados',
      en: 'dialogue turns loaded' },
  },
  // …
};
`,
    ),
  ],

  spc: [
    semillaFija('spc', 701),
    {
      archivo: GENERADOR,
      titulo: { es: 'Treinta subgrupos', en: 'Thirty subgroups' },
      nota: {
        es: 'Treinta subgrupos de cinco mediciones estandarizadas. La demo les aplica el corrimiento y la variación que se elijan, sin cambiar los datos de base.',
        en: 'Thirty subgroups of five standardized measurements. The demo applies whichever shift and spread are chosen, without changing the underlying data.',
      },
      codigo: `
function generarSpc() {
  const az = crearAzar(SEMILLAS.spc);
  const subgrupos = [];
  for (let i = 0; i < 30; i++)
    subgrupos.push(Array.from({ length: 5 },
      () => r2(az.normal(0, 1))));
  return {
    especificacion: { objetivo: 250, lie: 247.5,
      lse: 252.5, unidad: 'mL', sigma: 0.62 },
    subgrupos,
    // Constantes de la carta X̄-R para subgrupos de n = 5.
    constantes: { n: 5, a2: 0.577, d2: 2.326, d3: 0, d4: 2.114 },
  };
}
`,
      salida: (lang, n) => {
        const primero = spc.subgrupos[0].map((v) => v.toFixed(2).replace('-', '−')).join('  ');
        return lang === 'es'
          ? `${n(spc.subgrupos.length)} subgrupos × ${spc.constantes.n} = ${n(spc.subgrupos.length * spc.constantes.n)} mediciones · el primero: ${primero}`
          : `${n(spc.subgrupos.length)} subgroups × ${spc.constantes.n} = ${n(spc.subgrupos.length * spc.constantes.n)} measurements · the first: ${primero}`;
      },
    },
    paginaLoDice(
      'spc',
      `
import semillas from '../data/demo/semillas.json';
// …
import spc from '../data/demo/spc.json';
// …
export const arranques: Record<IdProyecto, Arranque> = {
  // …
  spc: {
    semilla: semillas.spc,
    cuenta: spc.subgrupos.length * spc.constantes.n,
    registros: { es: 'mediciones generadas',
      en: 'measurements generated' },
  },
};
`,
    ),
  ],
};
