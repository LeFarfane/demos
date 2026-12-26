/**
 * Fondo de la portada: el banco de pruebas, en el eje de un remolino de datos.
 *
 * Las rayitas de «datos» de farfanlab.uk aquí no corren en renglones: giran en
 * anillos alrededor del tablero, despacio, cada anillo a su paso. En el centro
 * está el tablero de prueba, sobre una lámina apenas opaca que deja ver los
 * anillos pasar por detrás. Dentro de sus tres paneles las rayitas sí corren
 * derechas y se encienden con la forma de cada gráfica: una venta diaria,
 * unas barras por categoría y un calendario de noches. Las tres figuras se
 * arman al cargar y la pieza a la medida (la última barra, en verde claro)
 * llega al final.
 *
 * La sonda: allá el cursor ordena las rayitas; aquí las mide. Dentro de su
 * círculo cada raya se vuelve el valor que lleva, y una lectura al lado dice
 * qué hay justo debajo: el día y su venta, la categoría, la noche.
 *
 * El clic sostenido: mientras se mantiene presionado, la medición se extiende
 * desde el cursor hasta que todo el remolino son datos, y los anillos giran
 * más aprisa. Al soltar, los datos vuelven a ser rayas. Un clic corto, o un
 * toque en celular, manda una sola onda.
 *
 * La semilla: todo sale de un generador con semilla (el mismo mulberry32 de
 * scripts/generar-datos.mjs). El botón pide otra: las figuras se desarman y
 * se vuelven a armar con otros números. Nada de esto son datos de clientes.
 *
 * Las figuras no tienen posición propia: se dibujan dentro de los
 * [data-panel] que acomoda el CSS, y los anillos toman como eje el centro del
 * tablero, así que el mismo código sirve en escritorio y en celular. En
 * celular no hay sonda. Con movimiento reducido se dibuja un solo cuadro,
 * armado y quieto. Sin dependencias externas.
 */
import { crearAzar, frenar, limitar, mezcla, tramo } from '../lib/azar';
import { sinMovimiento } from '../lib/pantalla';
import { COLUMNAS_NOCHES, FILAS_NOCHES, SEMILLA_INICIAL, generarTablero, resumenTablero, type Noche } from '../lib/tablero';

const PASO = 5; // separación entre renglones, dentro de los paneles
const GROSOR = 2; // grosor de cada raya
const RADIO = 64.5; // radio de la sonda
const BORDE = 15; // zona de paso en el borde de la sonda
const CADA = 3; // dentro de la sonda, uno de cada tres renglones enseña sus valores

const SEMILLA_ANILLOS = 90210; // los anillos son los mismos en cada visita
const SURTIDO = 96; // cuántos valores distintos llevan las rayas de los anillos
const LETRAS = [9, 10.5, 12]; // letra de los valores: crece hacia afuera, como en un túnel
const NIVELES = 32; // pasos de transparencia de las rayas de los anillos
const FONDO_TABLERO = 'rgba(18, 18, 17, 0.56)'; // la lámina del tablero: apenas opaca
const LETRA = '10px "Space Mono", ui-monospace, monospace'; // lecturas y valores de los paneles

// Los verdes van del de marca al más claro; el último es la pieza a la medida.
const VERDES = ['#1d9e75', '#34ad85', '#5dcaa5', '#86d9bd'];
const PIEZA = '#e1f5ee';
const TENUE = '241, 239, 232';
// Claves de categoría, como las llevaría el catálogo.
const CLAVES = ['GEN', 'PAT', 'ANT', 'CUR', 'VIT', 'BEB'];

type Raya = { x: number; largo: number; brillo: number; id: number };
type Renglon = { k: number; y: number; vel: number; vuelta: number; rayas: Raya[] };
/** Un tramo encendido de un renglón: de a hasta b, en verde (0) o en el color de la pieza (1). */
type Tramo = { a: number; b: number; pieza: boolean };
type Caja = { x: number; y: number; w: number; h: number };

/** Un lugar de un anillo: una raya que, medida, enseña su valor. */
type Lugar = { largo: number; brillo: number; valor: number };
/** Un anillo: su radio, cuántos lugares tiene, lo que mide cada uno y a qué paso gira. */
type Anillo = { r: number; n: number; arco: number; hueco: number; giro: number; fase: number; letra: number; lugares: (Lugar | null)[] };
/** Un valor ya dibujado aparte, listo para estamparse girado sobre su anillo. */
type Estampa = { lienzo: HTMLCanvasElement; w: number; h: number };
/** Un valor de un anillo que toca dibujar en este cuadro. */
type Suelto = { x: number; y: number; cos: number; sen: number; valor: number; letra: number; a: number };
type ValorDeRenglon = { x: number; y: number; texto: string; a: number; encendido: boolean };

type Textos = {
  categorias: string[];
  dia: string;
  noche: string;
  estados: Record<Noche, string>;
  zonas: { linea: string; barras: string; noches: string; flujo: string };
  registros: string;
  pulsa: string;
  suelta: string;
  idioma: string;
};

function iniciar(seccion: HTMLElement) {
  // Dos lienzos: el de las rayitas va detrás del texto; el de la mira, encima de todo.
  const lienzo = seccion.querySelector<HTMLCanvasElement>('.portada__lienzo');
  const capa = seccion.querySelector<HTMLCanvasElement>('.portada__sonda');
  const ctx = lienzo?.getContext('2d');
  const mira = capa?.getContext('2d');
  if (!lienzo || !capa || !ctx || !mira) return;

  const textos: Textos = JSON.parse(seccion.dataset.textos ?? '{}');
  const area = (nombre: string) => seccion.querySelector<HTMLElement>(`[data-panel="${nombre}"]`);
  const paneles = { linea: area('linea'), barras: area('barras'), noches: area('noches') };
  const tablero = seccion.querySelector<HTMLElement>('[data-banco]');
  const salidaSemilla = seccion.querySelector<HTMLElement>('[data-semilla]');
  const boton = seccion.querySelector<HTMLButtonElement>('[data-semilla-boton]');
  const valor = (nombre: string) => seccion.querySelector<HTMLElement>(`[data-valor="${nombre}"]`);
  const formato = new Intl.NumberFormat(textos.idioma);
  const quieto = sinMovimiento();

  let ancho = 0;
  let alto = 0;
  let escala = 1;
  let renglones: Renglon[] = [];
  let datos = generarTablero(SEMILLA_INICIAL);
  let cajas: Record<'linea' | 'barras' | 'noches', Caja> | null = null;
  let cajaTablero: Caja = { x: 0, y: 0, w: 0, h: 0 };
  let esquina = 14; // radio de las esquinas del tablero

  // Los anillos giran alrededor del centro del tablero.
  let anillos: Anillo[] = [];
  let centro = { x: -1, y: -1 };
  let lejos = 0; // del centro a la esquina más lejana de la portada
  let surtido: string[] = [];
  const estampas = new Map<number, Estampa>();
  const pistas = document.createElement('canvas'); // las órbitas punteadas, pintadas una sola vez

  // El armado va de 0 (nada) a 1 (todo en su lugar). Al pedir otra semilla baja y vuelve a subir.
  let armado = quieto ? 1 : 0;
  let metaArmado = 1;
  let velArmado = 1 / 2400; // por milisegundo
  let pendienteSemilla: number | null = null;
  // Los anillos aparecen una sola vez, del centro hacia afuera.
  let entrada = quieto ? 1 : 0;

  // La sonda sigue al cursor con un poco de retraso y se enciende y apaga con suavidad.
  const sonda = { x: 0, y: 0, mx: 0, my: 0, fuerza: 0, meta: 0 };
  // La onda del clic: crece mientras se mantiene presionado y se recoge al soltar.
  const onda = { x: 0, y: 0, radio: 0, tope: 0, sostenida: false, hasta: 0, sigue: false };
  let impulso = 0; // 0 a 1: cuánto más aprisa giran los anillos mientras dura la onda

  let visible = true;
  let cuadro = 0;
  let antes = 0;
  let reloj = 0;
  let giro = 0; // el reloj de los anillos: corre más aprisa con el impulso

  /* --------------------------------------------------------------- medidas */

  const cajaDe = (el: HTMLElement | null, base: DOMRect): Caja => {
    if (!el) return { x: 0, y: 0, w: 0, h: 0 };
    const r = el.getBoundingClientRect();
    return { x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height };
  };

  function medir(forzar = false) {
    const base = seccion.getBoundingClientRect();
    const w = Math.round(base.width);
    const h = Math.round(base.height);
    cajas = { linea: cajaDe(paneles.linea, base), barras: cajaDe(paneles.barras, base), noches: cajaDe(paneles.noches, base) };
    cajaTablero = cajaDe(tablero, base);
    if (tablero) esquina = parseFloat(getComputedStyle(tablero).borderTopLeftRadius) || 14;
    const hayTablero = cajaTablero.w > 10;
    const cx = hayTablero ? cajaTablero.x + cajaTablero.w / 2 : w * 0.72;
    const cy = hayTablero ? cajaTablero.y + cajaTablero.h / 2 : h * 0.45;
    // En celular la barra del navegador se esconde al deslizar y avisa de un cambio de tamaño
    // aunque la portada mida lo mismo: ahí no se vuelve a empezar.
    const cambio = forzar || w !== ancho || h !== alto;
    const movido = Math.abs(cx - centro.x) > 1 || Math.abs(cy - centro.y) > 1;
    if (!cambio && !movido) return;
    centro = { x: cx, y: cy };
    if (cambio) {
      ancho = w;
      alto = h;
      const nueva = Math.min(2, window.devicePixelRatio || 1);
      if (nueva !== escala) estampas.clear();
      escala = nueva;
      for (const c of [lienzo!, capa!]) {
        c.width = Math.round(w * escala);
        c.height = Math.round(h * escala);
      }
      sembrarRenglones();
    }
    sembrarAnillos();
  }

  /** Los renglones de rayitas de los paneles: cada uno a su paso y con rayas de largos distintos. */
  function sembrarRenglones() {
    const az = crearAzar(datos.semilla * 7 + 13);
    const angosto = ancho < 700;
    renglones = [];
    for (let k = 0, y = PASO / 2; y < alto; k++, y += PASO) {
      const rayas: Raya[] = [];
      let x = az.entre(0, 60);
      const meta = ancho + 220;
      let id = 0;
      while (x < meta) {
        const largo = az.entre(5, 24);
        rayas.push({ x, largo, brillo: az.r(), id: id++ });
        x += largo + az.entre(angosto ? 14 : 16, angosto ? 78 : 112);
      }
      // La vuelta completa mide lo que la fila: una raya que sale por un lado entra por el otro.
      renglones.push({ k, y, vel: az.entre(5, 15), vuelta: x, rayas });
    }
  }

  /**
   * Los anillos: del eje hacia afuera, cada vez más separados y con rayas y letra más grandes,
   * como se ve un túnel. Cada anillo se reparte en lugares del largo de un valor; unos quedan
   * vacíos. Salen de una semilla fija: al volver a medir la portada quedan igual.
   */
  function sembrarAnillos() {
    const az = crearAzar(SEMILLA_ANILLOS);
    const { x: cx, y: cy } = centro;
    lejos = Math.max(Math.hypot(cx, cy), Math.hypot(ancho - cx, cy), Math.hypot(cx, alto - cy), Math.hypot(ancho - cx, alto - cy));
    anillos = [];
    let r = 26;
    while (r < lejos + 12) {
      const letra = r < 150 ? 0 : r < 420 ? 1 : 2;
      const n = Math.max(5, Math.floor((2 * Math.PI * r) / (LETRAS[letra] * 5.4)));
      const lugares: (Lugar | null)[] = [];
      for (let i = 0; i < n; i++) {
        const vacio = az.r() < 0.1;
        const lugar = { largo: az.entre(0.3, 0.86), brillo: az.r(), valor: az.entero(0, SURTIDO - 1) };
        lugares.push(vacio ? null : lugar);
      }
      const hueco = 5.5 + LETRAS[letra] * 0.9;
      // Todos giran hacia el mismo lado; los de adentro dan la vuelta más pronto.
      anillos.push({ r, n, arco: (2 * Math.PI * r) / n, hueco, giro: 0.012 + az.entre(7, 15) / r, fase: az.entre(0, Math.PI * 2), letra, lugares });
      r += hueco;
    }
    pintarPistas();
  }

  /** Las órbitas: un círculo de puntos entre anillo y anillo, más leve del lado del texto. */
  function pintarPistas() {
    pistas.width = lienzo!.width;
    pistas.height = lienzo!.height;
    const g = pistas.getContext('2d');
    if (!g) return;
    g.setTransform(escala, 0, 0, escala, 0, 0);
    g.strokeStyle = `rgb(${TENUE})`;
    g.lineWidth = 1.3;
    g.lineCap = 'round';
    g.setLineDash([0.1, 7]);
    g.globalAlpha = 0.2;
    for (const an of anillos) {
      g.beginPath();
      g.arc(centro.x, centro.y, an.r + an.hueco / 2, 0, Math.PI * 2);
      g.stroke();
    }
    if (ancho >= 700) {
      const hasta = ancho * 0.62;
      const velo = g.createLinearGradient(0, 0, hasta, 0);
      velo.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
      velo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      g.globalCompositeOperation = 'destination-out';
      g.globalAlpha = 1;
      g.fillStyle = velo;
      g.fillRect(0, 0, hasta, alto);
      g.globalCompositeOperation = 'source-over';
    }
  }

  /** Los valores que llevan las rayas de los anillos: salen de la semilla del tablero. */
  function surtir() {
    const az = crearAzar(datos.semilla * 3 + 5);
    surtido = [];
    for (let i = 0; i < SURTIDO; i++) {
      const h = az.r();
      const tipo = i % 5;
      if (tipo === 0) surtido.push(`${String(8 + Math.floor(h * 12)).padStart(2, '0')}:${String(Math.floor(h * 977) % 60).padStart(2, '0')}`);
      else if (tipo === 1) surtido.push(`$${(18 + h * 640).toFixed(2)}`);
      else if (tipo === 2) surtido.push(`×${1 + Math.floor(h * 6)}`);
      else if (tipo === 3) surtido.push(`T-${1000 + Math.floor(h * 8999)}`);
      else surtido.push((h * 0.2).toFixed(3));
    }
    estampas.clear();
  }

  /** El valor ya dibujado en un lienzo chico: girarlo y estamparlo cuesta menos que escribirlo. */
  function estampa(indice: number, letra: number): Estampa {
    const clave = indice * LETRAS.length + letra;
    let e = estampas.get(clave);
    if (e) return e;
    const tipo = `${LETRAS[letra]}px "Space Mono", ui-monospace, monospace`;
    const texto = surtido[indice] ?? '';
    const c = document.createElement('canvas');
    const g = c.getContext('2d')!;
    g.font = tipo;
    const w = Math.ceil(g.measureText(texto).width) + 4;
    const h = Math.ceil(LETRAS[letra] * 1.5);
    c.width = Math.ceil(w * escala);
    c.height = Math.ceil(h * escala);
    g.setTransform(escala, 0, 0, escala, 0, 0);
    g.font = tipo;
    g.textBaseline = 'middle';
    g.textAlign = 'center';
    g.fillStyle = `rgb(${TENUE})`;
    g.fillText(texto, w / 2, h / 2 + 0.5);
    e = { lienzo: c, w, h };
    estampas.set(clave, e);
    return e;
  }

  /* --------------------------------------------------------------- figuras */

  const maxVenta = () => Math.max(...datos.venta);
  const maxCategoria = () => Math.max(...datos.categorias);

  /** Altura (y en pantalla) de la venta en la columna x del panel de la línea. */
  function alturaVenta(caja: Caja, x: number) {
    const n = datos.venta.length - 1;
    const pos = limitar((x - caja.x) / caja.w) * n;
    const i = Math.floor(pos);
    const f = pos - i;
    const v = datos.venta[i] * (1 - f) + datos.venta[Math.min(n, i + 1)] * f;
    return caja.y + caja.h - (v / maxVenta()) * caja.h * 0.92;
  }

  type Bloque = Caja & { r: number; pieza: boolean };

  /** Las barras: una por categoría. La última es la pieza a la medida y cae al final. */
  function barras(caja: Caja): Bloque[] {
    const n = datos.categorias.length;
    const hueco = Math.max(5, caja.w * 0.035);
    const w = (caja.w - hueco * (n - 1)) / n;
    const max = maxCategoria();
    return datos.categorias.map((v, i) => {
      const ultima = i === n - 1;
      const e = ultima ? frenar(tramo(armado, 0.82, 1)) : frenar(tramo(armado, 0.04 + i * 0.07, 0.4 + i * 0.07));
      const h = Math.max(6, (v / max) * caja.h * 0.94);
      const x = caja.x + i * (w + hueco);
      if (ultima) {
        // la pieza llega ya hecha, desde arriba
        return { x, y: caja.y + caja.h - h - (1 - e) * (caja.h + 30), w, h: e > 0 ? h : 0, r: Math.min(5, w / 3), pieza: true };
      }
      return { x, y: caja.y + caja.h - h * e, w, h: h * e, r: Math.min(5, w / 3), pieza: false };
    });
  }

  /** Dónde cae la noche i en el calendario (12 columnas por 3 renglones). */
  function celdaCompleta(caja: Caja, i: number): Caja {
    const hueco = Math.max(3, Math.min(6, caja.w * 0.018));
    const w = (caja.w - hueco * (COLUMNAS_NOCHES - 1)) / COLUMNAS_NOCHES;
    const h = (caja.h - hueco * (FILAS_NOCHES - 1)) / FILAS_NOCHES;
    return { x: caja.x + (i % COLUMNAS_NOCHES) * (w + hueco), y: caja.y + Math.floor(i / COLUMNAS_NOCHES) * (h + hueco), w, h };
  }

  /** Cuánto lleva de aparecer la noche i: se llenan una por una. */
  const entradaNoche = (i: number) => {
    const ini = 0.2 + (i / datos.noches.length) * 0.6;
    return tramo(armado, ini, ini + 0.08);
  };

  /** El calendario de noches. La que falló no se enciende; las lentas van en el color de la pieza. */
  function celdas(caja: Caja): Bloque[] {
    const lista: Bloque[] = [];
    datos.noches.forEach((noche, i) => {
      const e = frenar(entradaNoche(i));
      if (e <= 0 || noche.estado === 'fallo') return;
      const c = celdaCompleta(caja, i);
      lista.push({
        x: c.x + (c.w * (1 - e)) / 2,
        y: c.y + (c.h * (1 - e)) / 2,
        w: c.w * e,
        h: c.h * e,
        r: Math.min(3, c.w / 4),
        pieza: noche.estado === 'tarde',
      });
    });
    return lista;
  }

  /** En qué tramo de un renglón (a la altura y) hay bloque, ya con las esquinas redondeadas. */
  function tramoDeBloque(b: Bloque, y: number): Tramo | null {
    if (b.h <= 0 || y < b.y || y > b.y + b.h) return null;
    const r = Math.min(b.r, b.h / 2, b.w / 2);
    let mete = 0;
    const arriba = b.y + r - y;
    const abajo = y - (b.y + b.h - r);
    const falta = Math.max(arriba, abajo);
    if (falta > 0) mete = r - Math.sqrt(Math.max(0, r * r - falta * falta));
    return { a: b.x + mete, b: b.x + b.w - mete, pieza: b.pieza };
  }

  /** Los tramos encendidos de cada renglón, según el armado. */
  function encendidos(): Map<number, Tramo[]> {
    const mapa = new Map<number, Tramo[]>();
    if (!cajas || cajas.linea.w < 10) return mapa;
    const agregar = (k: number, t: Tramo) => {
      const lista = mapa.get(k);
      if (lista) lista.push(t);
      else mapa.set(k, [t]);
    };
    const bloques: Bloque[] = [...barras(cajas.barras), ...celdas(cajas.noches)];
    for (const b of bloques) {
      const k0 = Math.max(0, Math.floor(b.y / PASO));
      const k1 = Math.min(renglones.length - 1, Math.ceil((b.y + b.h) / PASO));
      for (let k = k0; k <= k1; k++) {
        const t = tramoDeBloque(b, renglones[k].y);
        if (t && t.b - t.a > 1) agregar(k, t);
      }
    }
    // El área bajo la venta diaria, hasta donde va el trazo.
    const c = cajas.linea;
    const hasta = c.x + c.w * frenar(tramo(armado, 0.06, 0.78));
    const k0 = Math.max(0, Math.floor(c.y / PASO));
    const k1 = Math.min(renglones.length - 1, Math.floor((c.y + c.h) / PASO));
    for (let k = k0; k <= k1; k++) {
      const y = renglones[k].y;
      if (y > c.y + c.h - 1) continue;
      let desde = -1;
      for (let x = c.x; x <= hasta; x += 2) {
        const dentro = alturaVenta(c, x) <= y;
        if (dentro && desde < 0) desde = x;
        if ((!dentro || x + 2 > hasta) && desde >= 0) {
          if (x - desde > 2) agregar(k, { a: desde, b: x, pieza: false });
          desde = -1;
        }
      }
    }
    return mapa;
  }

  /* ---------------------------------------------------------------- valores */

  type Zona = 'linea' | 'barras' | 'noches' | 'flujo';

  const dentroDe = (c: Caja, x: number, y: number) => x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h;

  function zonaEn(x: number, y: number): Zona {
    if (!cajas) return 'flujo';
    if (dentroDe(cajas.linea, x, y)) return 'linea';
    if (dentroDe(cajas.barras, x, y)) return 'barras';
    if (dentroDe(cajas.noches, x, y)) return 'noches';
    return 'flujo';
  }

  const minutos = (m: number) => `${Math.floor(m)}:${String(Math.round((m % 1) * 60) % 60).padStart(2, '0')}`;
  const miles = (v: number) => `$${(v / 1000).toFixed(1)}k`;

  const diaEn = (x: number) => Math.round(limitar((x - cajas!.linea.x) / cajas!.linea.w) * (datos.venta.length - 1));
  const categoriaEn = (x: number) =>
    Math.min(datos.categorias.length - 1, Math.floor(limitar((x - cajas!.barras.x) / cajas!.barras.w) * datos.categorias.length));
  function nocheEn(x: number, y: number) {
    const c = cajas!.noches;
    const col = Math.min(COLUMNAS_NOCHES - 1, Math.floor(limitar((x - c.x) / c.w) * COLUMNAS_NOCHES));
    const fila = Math.min(FILAS_NOCHES - 1, Math.floor(limitar((y - c.y) / c.h) * FILAS_NOCHES));
    return fila * COLUMNAS_NOCHES + col;
  }

  /**
   * El valor que lleva una rayita de un panel. Cada una es un registro, y qué registro es
   * depende de por dónde va pasando: un ticket del día, una venta de la categoría, un paso
   * del respaldo.
   */
  function valorDe(zona: Zona, x: number, y: number, k: number, id: number): string {
    const h = mezcla(k * 131 + datos.semilla, id);
    if (zona === 'linea') return `$${(18 + h * h * 940).toFixed(2)}`;
    if (zona === 'barras') return `${CLAVES[categoriaEn(x)]} ×${1 + Math.floor(h * 6)}`;
    if (zona === 'noches') {
      const n = datos.noches[nocheEn(x, y)];
      return n.estado === 'fallo' ? '--:--' : minutos(0.4 + h * (n.estado === 'tarde' ? 5.5 : 2.6));
    }
    return surtido[Math.floor(h * SURTIDO)] ?? '';
  }

  /** La lectura de la sonda: qué hay justo debajo del cursor. */
  function lectura(cuenta: number): [string, string] {
    const zona = zonaEn(sonda.x, sonda.y);
    if (zona === 'linea') {
      const d = diaEn(sonda.x);
      return [textos.zonas.linea, `${textos.dia} ${String(d + 1).padStart(2, '0')} | $${formato.format(datos.venta[d])}`];
    }
    if (zona === 'barras') {
      const c = categoriaEn(sonda.x);
      return [textos.zonas.barras, `${textos.categorias[c]} | ${miles(datos.categorias[c])}`];
    }
    if (zona === 'noches') {
      const i = nocheEn(sonda.x, sonda.y);
      const n = datos.noches[i];
      const detalle = n.estado === 'fallo' ? textos.estados.fallo : `${textos.estados[n.estado]} ${minutos(n.minutos)}`;
      return [textos.zonas.noches, `${textos.noche} ${String(i + 1).padStart(2, '0')} | ${detalle}`];
    }
    return [textos.zonas.flujo, `${formato.format(cuenta)} ${textos.registros}`];
  }

  function escribirLecturas() {
    if (salidaSemilla) salidaSemilla.textContent = String(datos.semilla);
    const { total, mayor, bien } = resumenTablero(datos);
    const vLinea = valor('linea');
    const vBarras = valor('barras');
    const vNoches = valor('noches');
    if (vLinea) vLinea.textContent = `$${formato.format(total)}`;
    if (vBarras) vBarras.textContent = textos.categorias[mayor];
    if (vNoches) vNoches.textContent = `${bien}/${datos.noches.length}`;
  }

  /* --------------------------------------------------------------- medición */

  /** Cuánto mide la sonda en (x, y): 1 en su centro, 0 fuera de su círculo. */
  function bajoSonda(x: number, y: number) {
    if (sonda.fuerza <= 0.02) return 0;
    const d = Math.hypot(x - sonda.x, y - sonda.y);
    return d < RADIO ? sonda.fuerza * limitar((RADIO - d) / BORDE) : 0;
  }

  /**
   * Cuánto ha llegado la onda a (x, y). El frente no es un círculo liso: cada raya lo siente
   * un poco antes o un poco después (según `h`, su propio azar), así que avanza deshilachado.
   */
  function bajoOnda(x: number, y: number, h: number) {
    if (onda.radio <= 0.5) return 0;
    const frente = onda.radio * (0.72 + 0.56 * h);
    const d = Math.hypot(x - onda.x, y - onda.y);
    return d < frente ? limitar((frente - d) / 36) : 0;
  }

  /* ----------------------------------------------------------------- dibujo */

  // Grupos de rayas del mismo color y transparencia: se trazan de un jalón.
  const grupos = new Map<string, number[]>();
  const juntar = (color: string, x1: number, x2: number, y: number) => {
    let g = grupos.get(color);
    if (!g) grupos.set(color, (g = []));
    g.push(x1, x2, y);
  };
  const nivel = (a: number) => Math.round(limitar(a) * 12) / 12;
  // Las rayas de los anillos, por nivel de transparencia: x1, y1, x2, y2 (rectas) o r, a0, a1 (arcos).
  const rectas = new Map<number, number[]>();
  const arcos = new Map<number, number[]>();
  const apilar = (mapa: Map<number, number[]>, a: number) => {
    const n = Math.round(limitar(a) * NIVELES);
    let g = mapa.get(n);
    if (!g) mapa.set(n, (g = []));
    return g;
  };

  function dibujar() {
    ctx!.setTransform(escala, 0, 0, escala, 0, 0);
    ctx!.clearRect(0, 0, ancho, alto);
    mira!.setTransform(escala, 0, 0, escala, 0, 0);
    mira!.clearRect(0, 0, ancho, alto);
    if (!cajas) return;

    const conSonda = sonda.fuerza > 0.02;
    let medidos = dibujarAnillos();
    fondoTablero();
    medidos += dibujarPaneles();
    trazarLinea();
    marcarCaida();
    if (conSonda) dibujarSonda(medidos);
  }

  /** Los anillos que giran y, donde alcanzan la sonda o la onda, sus valores. Regresa cuántos se midieron. */
  function dibujarAnillos() {
    rectas.clear();
    arcos.clear();
    const sueltos: Suelto[] = [];
    const { x: cx, y: cy } = centro;
    const angosto = ancho < 700;
    const alcance = Math.max(cajaTablero.w, cajaTablero.h) * 0.95 || 1;
    const abre = frenar(entrada) * (lejos + 220);
    let medidos = 0;

    for (const an of anillos) {
      // Al cargar, los anillos aparecen del eje hacia afuera.
      const entra = limitar((abre - an.r) / 220);
      if (entra <= 0) break;
      const paso = (Math.PI * 2) / an.n;
      const ang0 = an.fase + giro * an.giro;
      let cos = Math.cos(ang0);
      let sen = Math.sin(ang0);
      const cosPaso = Math.cos(paso);
      const senPaso = Math.sin(paso);

      for (let i = 0; i < an.n; i++) {
        if (i > 0) {
          const c = cos * cosPaso - sen * senPaso;
          sen = sen * cosPaso + cos * senPaso;
          cos = c;
        }
        const lugar = an.lugares[i];
        if (!lugar) continue;
        const x = cx + cos * an.r;
        const y = cy + sen * an.r;
        if (x < -40 || x > ancho + 40 || y < -40 || y > alto + 40) continue;

        // Detrás del tablero las rayas pasan sin medirse: ahí lo que se lee son las gráficas.
        const orden = dentroDe(cajaTablero, x, y) ? 0 : Math.max(bajoSonda(x, y), bajoOnda(x, y, lugar.brillo));
        if (orden > 0.02) medidos++;

        // Tenue, más leve hacia la izquierda (donde va el texto) y un poco más viva cerca del
        // tablero, como un halo.
        const cerca = 1 - limitar(Math.hypot(x - cx, (y - cy) * 1.15) / alcance);
        const lado = angosto ? 0.62 : 0.3 + 0.7 * limitar(x / (ancho * 0.62));
        const a = (0.09 + lugar.brillo * 0.13 + cerca * 0.12) * lado * entra;

        if (orden < 0.98) {
          const media = (lugar.largo * an.arco) / 2;
          if (an.r > 150) {
            // En un anillo grande una raya es casi recta: va por la tangente.
            apilar(rectas, a * (1 - orden * 0.95)).push(x + sen * media, y - cos * media, x - sen * media, y + cos * media);
          } else {
            const ang = ang0 + i * paso;
            const abertura = media / an.r;
            apilar(arcos, a * (1 - orden * 0.95)).push(an.r, ang - abertura, ang + abertura);
          }
        }
        // Los valores también se apagan del lado del texto: el título se tiene que seguir leyendo.
        const ve = orden * (0.12 + 0.8 * lado) * entra;
        if (ve > 0.06) sueltos.push({ x, y, cos, sen, valor: lugar.valor, letra: an.letra, a: ve });
      }
    }

    // Las órbitas punteadas, debajo de todo.
    if (pistas.width > 0) {
      ctx!.globalAlpha = frenar(entrada);
      ctx!.drawImage(pistas, 0, 0, ancho, alto);
    }

    ctx!.lineWidth = GROSOR;
    ctx!.lineCap = 'butt';
    ctx!.strokeStyle = `rgb(${TENUE})`;
    for (const [n, puntos] of rectas) {
      if (n <= 0) continue;
      ctx!.globalAlpha = n / NIVELES;
      ctx!.beginPath();
      for (let i = 0; i < puntos.length; i += 4) {
        ctx!.moveTo(puntos[i], puntos[i + 1]);
        ctx!.lineTo(puntos[i + 2], puntos[i + 3]);
      }
      ctx!.stroke();
    }
    for (const [n, puntos] of arcos) {
      if (n <= 0) continue;
      ctx!.globalAlpha = n / NIVELES;
      ctx!.beginPath();
      for (let i = 0; i < puntos.length; i += 3) {
        const r = puntos[i];
        ctx!.moveTo(cx + Math.cos(puntos[i + 1]) * r, cy + Math.sin(puntos[i + 1]) * r);
        ctx!.arc(cx, cy, r, puntos[i + 1], puntos[i + 2]);
      }
      ctx!.stroke();
    }

    // Los valores van sobre su anillo, girados con él: con el pie de la letra hacia afuera.
    for (const s of sueltos) {
      const e = estampa(s.valor, s.letra);
      ctx!.setTransform(s.sen * escala, -s.cos * escala, s.cos * escala, s.sen * escala, s.x * escala, s.y * escala);
      ctx!.globalAlpha = s.a;
      ctx!.drawImage(e.lienzo, -e.w / 2, -e.h / 2, e.w, e.h);
    }
    ctx!.setTransform(escala, 0, 0, escala, 0, 0);
    ctx!.globalAlpha = 1;
    return medidos;
  }

  /** La lámina del tablero: apenas opaca, para que las gráficas se lean y el giro se siga viendo detrás. */
  function fondoTablero() {
    const c = cajaTablero;
    if (c.w < 10) return;
    ctx!.fillStyle = FONDO_TABLERO;
    ctx!.beginPath();
    ctx!.roundRect(c.x, c.y, c.w, c.h, esquina);
    ctx!.fill();
  }

  /** Las tres gráficas: renglones de rayitas que se encienden con su forma. Regresa cuántas rayas se midieron. */
  function dibujarPaneles() {
    grupos.clear();
    const luces = encendidos();
    const conSonda = sonda.fuerza > 0.02;
    const valores: ValorDeRenglon[] = [];
    let medidos = 0;

    for (const fila of renglones) {
      const tramos = luces.get(fila.k);
      if (!tramos) continue;
      const dy = fila.y - sonda.y;
      const filaEnSonda = conSonda && Math.abs(dy) < RADIO;

      // La figura misma: cada renglón encendido lleva una línea de base, tenue y continua, y las
      // rayitas que pasan por encima la hacen brillar. Donde miden la sonda o la onda, la base se
      // apaga para que se lean los valores.
      const cuerda = filaEnSonda ? Math.sqrt(RADIO * RADIO - dy * dy) : 0;
      for (const t of tramos) {
        const color = t.pieza ? PIEZA : VERDES[0];
        const fondo = (t.pieza ? 0.34 : 0.42) * (1 - 0.82 * bajoOnda((t.a + t.b) / 2, fila.y, 0.5));
        if (cuerda > 0 && t.b > sonda.x - cuerda && t.a < sonda.x + cuerda) {
          const a = Math.max(t.a, sonda.x - cuerda);
          const b = Math.min(t.b, sonda.x + cuerda);
          if (a - t.a > 0.5) juntar(`${color}|${nivel(fondo)}`, t.a, a, fila.y);
          juntar(`${color}|${nivel(fondo * (1 - 0.85 * sonda.fuerza))}`, a, b, fila.y);
          if (t.b - b > 0.5) juntar(`${color}|${nivel(fondo)}`, b, t.b, fila.y);
        } else {
          juntar(`${color}|${nivel(fondo)}`, t.a, t.b, fila.y);
        }
      }
      const filaDeValores = fila.k % CADA === 0;
      const avance = (reloj * fila.vel) % fila.vuelta;

      for (const raya of fila.rayas) {
        let x1 = raya.x + avance;
        if (x1 > fila.vuelta - 110) x1 -= fila.vuelta;
        const x2 = x1 + raya.largo;
        if (x2 < 0 || x1 > ancho) continue;
        const cx = (x1 + x2) / 2;

        // Solo cuentan las rayas que pasan por una figura: las demás van en los anillos.
        let encendida = false;
        for (const t of tramos) {
          if (Math.min(x2, t.b) - Math.max(x1, t.a) >= 0.5) {
            encendida = true;
            break;
          }
        }
        if (!encendida) continue;

        // Donde se mide, la raya se desvanece y, en su lugar, se lee su valor.
        const orden = Math.max(filaEnSonda ? bajoSonda(cx, fila.y) : 0, bajoOnda(cx, fila.y, raya.brillo));
        if (orden > 0.02) medidos++;
        const queda = 1 - orden * 0.92;

        let resto = x1;
        for (const t of tramos) {
          const a = Math.max(x1, t.a);
          const b = Math.min(x2, t.b);
          if (b - a < 0.5) continue;
          const color = t.pieza ? '#ffffff' : VERDES[1 + Math.min(2, Math.floor(raya.brillo * 3))];
          juntar(`${color}|${nivel((0.7 + raya.brillo * 0.3) * queda)}`, a, b, fila.y);
          // Lo que queda de la raya a la izquierda del bloque sigue tenue.
          if (a - resto > 1) juntar(`t|${nivel(0.1 * queda)}`, resto, a, fila.y);
          resto = Math.max(resto, b);
        }
        if (x2 - resto > 1) juntar(`t|${nivel(0.1 * queda)}`, resto, x2, fila.y);

        if (orden > 0.05 && filaDeValores) {
          const zona = zonaEn(cx, fila.y);
          valores.push({ x: cx, y: fila.y, texto: valorDe(zona, cx, fila.y, fila.k, raya.id), a: orden, encendido: true });
        }
      }
    }

    ctx!.lineWidth = GROSOR;
    ctx!.lineCap = 'butt';
    for (const [clave, puntos] of grupos) {
      const [color, a] = clave.split('|');
      if (Number(a) <= 0) continue;
      ctx!.globalAlpha = Number(a);
      ctx!.strokeStyle = color === 't' ? `rgb(${TENUE})` : color;
      ctx!.beginPath();
      for (let i = 0; i < puntos.length; i += 3) {
        ctx!.moveTo(puntos[i], puntos[i + 2]);
        ctx!.lineTo(puntos[i + 1], puntos[i + 2]);
      }
      ctx!.stroke();
    }
    ctx!.globalAlpha = 1;

    // Los valores de los paneles van derechos, renglón por renglón y sin encimarse.
    ctx!.font = LETRA;
    ctx!.textBaseline = 'middle';
    ctx!.textAlign = 'center';
    let filaY = -1;
    let ocupado = -Infinity;
    for (const v of valores) {
      if (v.y !== filaY) {
        filaY = v.y;
        ocupado = -Infinity;
      }
      const mitad = ctx!.measureText(v.texto).width / 2;
      if (v.x - mitad < ocupado + 7) continue;
      ocupado = v.x + mitad;
      ctx!.globalAlpha = v.a * (v.encendido ? 1 : 0.82);
      ctx!.fillStyle = v.encendido ? PIEZA : `rgb(${TENUE})`;
      ctx!.fillText(v.texto, v.x, v.y + 0.5);
    }
    ctx!.globalAlpha = 1;
    return medidos;
  }

  /** El trazo de la venta diaria, nítido sobre las rayitas, con su punto al final. */
  function trazarLinea() {
    const c = cajas!.linea;
    const e = frenar(tramo(armado, 0.06, 0.78));
    if (e <= 0 || c.w < 10) return;
    const hasta = c.x + c.w * e;
    ctx!.strokeStyle = PIEZA;
    ctx!.lineWidth = 1.5;
    ctx!.lineJoin = 'round';
    ctx!.beginPath();
    for (let x = c.x; x <= hasta; x += 2) {
      const y = alturaVenta(c, x);
      if (x === c.x) ctx!.moveTo(x, y);
      else ctx!.lineTo(x, y);
    }
    ctx!.lineTo(hasta, alturaVenta(c, hasta));
    ctx!.stroke();
    ctx!.fillStyle = PIEZA;
    ctx!.beginPath();
    ctx!.arc(hasta, alturaVenta(c, hasta), 3, 0, Math.PI * 2);
    ctx!.fill();
  }

  /** La noche que falló no se enciende: queda su contorno punteado. */
  function marcarCaida() {
    const i = datos.noches.findIndex((n) => n.estado === 'fallo');
    if (i < 0) return;
    const e = entradaNoche(i);
    if (e <= 0) return;
    const c = celdaCompleta(cajas!.noches, i);
    ctx!.globalAlpha = e;
    ctx!.strokeStyle = '#e8866f';
    ctx!.lineWidth = 1;
    ctx!.setLineDash([3, 3]);
    ctx!.beginPath();
    ctx!.roundRect(c.x + 0.5, c.y + 0.5, c.w - 1, c.h - 1, Math.min(3, c.w / 4));
    ctx!.stroke();
    ctx!.setLineDash([]);
    ctx!.globalAlpha = 1;
  }

  function dibujarSonda(cuenta: number) {
    const f = sonda.fuerza;
    const presionado = onda.sostenida;

    // El aro, con cuatro marcas, como la mira de un instrumento.
    const m = mira!;
    m.globalAlpha = 0.6 * f;
    m.strokeStyle = presionado ? PIEZA : VERDES[2];
    m.lineWidth = 1;
    m.beginPath();
    m.arc(sonda.x, sonda.y, RADIO, 0, Math.PI * 2);
    m.stroke();
    m.globalAlpha = 0.9 * f;
    m.beginPath();
    for (let i = 0; i < 4; i++) {
      const ang = (i * Math.PI) / 2;
      m.moveTo(sonda.x + Math.cos(ang) * (RADIO - 5), sonda.y + Math.sin(ang) * (RADIO - 5));
      m.lineTo(sonda.x + Math.cos(ang) * (RADIO + 5), sonda.y + Math.sin(ang) * (RADIO + 5));
    }
    m.stroke();

    // La lectura: zona y dato, al lado del aro. Se cambia de lado si no cabe.
    const [zona, dato] = lectura(cuenta);
    m.font = LETRA;
    m.textBaseline = 'middle';
    m.textAlign = 'left';
    const anchoTexto = Math.max(m.measureText(zona).width, m.measureText(dato).width);
    const aLaDerecha = sonda.x + RADIO + 16 + anchoTexto + 20 < ancho;
    const bx = aLaDerecha ? sonda.x + RADIO + 14 : sonda.x - RADIO - 14 - anchoTexto - 18;
    const by = limitar(sonda.y - 20, 8, alto - 48);
    m.globalAlpha = 0.94 * f;
    m.fillStyle = '#1b1b1a';
    m.beginPath();
    m.roundRect(bx, by, anchoTexto + 18, 40, 6);
    m.fill();
    m.globalAlpha = 0.5 * f;
    m.stroke();
    m.globalAlpha = f;
    m.fillStyle = VERDES[2];
    m.fillText(zona, bx + 9, by + 13);
    m.fillStyle = `rgb(${TENUE})`;
    m.fillText(dato, bx + 9, by + 28);

    // Debajo del aro, qué hace el clic: mantener presionado y, ya presionado, soltar.
    const aviso = presionado ? textos.suelta : textos.pulsa;
    if (aviso) {
      m.font = '9px "Space Mono", ui-monospace, monospace';
      m.textAlign = 'center';
      const mitad = m.measureText(aviso).width / 2 + 7;
      const ax = limitar(sonda.x, mitad + 4, ancho - mitad - 4);
      const abajo = sonda.y + RADIO + 30 < alto;
      const ay = abajo ? sonda.y + RADIO + 16 : sonda.y - RADIO - 16;
      m.globalAlpha = (presionado ? 0.96 : 0.82) * f;
      m.fillStyle = presionado ? PIEZA : '#1b1b1a';
      m.beginPath();
      m.roundRect(ax - mitad, ay - 9, mitad * 2, 18, 4);
      m.fill();
      m.globalAlpha = f;
      m.fillStyle = presionado ? '#1b1b1a' : `rgb(${TENUE})`;
      m.fillText(aviso, ax, ay + 0.5);
    }
    m.globalAlpha = 1;
  }

  /* ------------------------------------------------------------------ ciclo */

  function paso(ahora: number) {
    cuadro = 0;
    const dt = Math.min(64, ahora - (antes || ahora));
    antes = ahora;
    reloj += dt / 1000;

    if (armado !== metaArmado) {
      const d = velArmado * dt;
      armado = armado < metaArmado ? Math.min(metaArmado, armado + d) : Math.max(metaArmado, armado - d);
    }
    // Ya desarmado, entra la semilla nueva y se vuelve a armar.
    if (armado === 0 && pendienteSemilla !== null) {
      datos = generarTablero(pendienteSemilla);
      pendienteSemilla = null;
      surtir();
      escribirLecturas();
      metaArmado = 1;
      velArmado = 1 / 1900;
    }
    if (entrada < 1) entrada = Math.min(1, entrada + dt / 2600);

    sonda.fuerza += (sonda.meta - sonda.fuerza) * 0.14;
    sonda.x += (sonda.mx - sonda.x) * 0.2;
    sonda.y += (sonda.my - sonda.y) * 0.2;

    // La onda crece mientras dura el clic (un clic corto alcanza para una onda) y luego se recoge.
    const empuja = onda.sostenida || reloj < onda.hasta;
    const s = dt / 1000;
    if (empuja) onda.radio = Math.min(onda.tope, onda.radio + (150 + onda.radio * 0.9) * s);
    else if (onda.radio > 0) onda.radio = Math.max(0, onda.radio - (300 + onda.radio * 2.2) * s);
    if (onda.sostenida && onda.sigue) {
      onda.x += (sonda.mx - onda.x) * 0.2;
      onda.y += (sonda.my - onda.y) * 0.2;
    }
    impulso += ((empuja ? 1 : 0) - impulso) * (1 - Math.exp(-dt / 320));
    giro += s * (1 + 2.6 * impulso);

    dibujar();
    pedir();
  }

  function pedir() {
    // No animar si la portada no está a la vista o la pestaña está oculta.
    if (quieto || !visible || document.hidden || cuadro) return;
    cuadro = requestAnimationFrame(paso);
  }

  function otraSemilla() {
    let nueva = datos.semilla;
    while (nueva === datos.semilla) nueva = 1000 + Math.floor(Math.random() * 9000);
    if (quieto) {
      datos = generarTablero(nueva);
      surtir();
      escribirLecturas();
      dibujar();
      return;
    }
    pendienteSemilla = nueva;
    metaArmado = 0;
    velArmado = 1 / 420;
    pedir();
  }

  /* ---------------------------------------------------------------- eventos */

  boton?.addEventListener('click', otraSemilla);

  const enControl = (e: Event) => e.target instanceof Element && e.target.closest('a, button') !== null;

  seccion.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' || quieto) return;
    // Sobre un botón o un enlace la sonda se retira: ahí lo que importa es el control.
    if (enControl(e)) {
      sonda.meta = 0;
      return;
    }
    const base = seccion.getBoundingClientRect();
    sonda.mx = e.clientX - base.left;
    sonda.my = e.clientY - base.top;
    if (sonda.fuerza < 0.02) {
      sonda.x = sonda.mx;
      sonda.y = sonda.my;
    }
    sonda.meta = 1;
  });
  seccion.addEventListener('pointerleave', () => {
    sonda.meta = 0;
  });

  // El clic manda la onda desde donde cae. Con el mouse dura lo que dure presionado y sigue al
  // cursor; un toque en pantalla táctil manda una sola onda y no estorba para deslizar la página.
  seccion.addEventListener('pointerdown', (e) => {
    if (quieto || e.button !== 0 || enControl(e)) return;
    const base = seccion.getBoundingClientRect();
    const x = e.clientX - base.left;
    const y = e.clientY - base.top;
    const tactil = e.pointerType === 'touch';
    onda.x = x;
    onda.y = y;
    onda.radio = Math.max(onda.radio, tactil ? 0 : RADIO * 0.85);
    onda.sostenida = !tactil;
    onda.sigue = !tactil;
    onda.hasta = reloj + (tactil ? 0.9 : 0.5);
    // Hasta dónde hace falta crecer para alcanzar la esquina más lejana, con todo y frente deshilachado.
    const lejosDeAqui = Math.max(Math.hypot(x, y), Math.hypot(ancho - x, y), Math.hypot(x, alto - y), Math.hypot(ancho - x, alto - y));
    onda.tope = lejosDeAqui / 0.72 + 60;
    pedir();
  });
  const soltar = () => {
    onda.sostenida = false;
  };
  window.addEventListener('pointerup', soltar);
  window.addEventListener('pointercancel', soltar);
  window.addEventListener('blur', soltar);

  // La portada cambia de alto cuando cargan las fuentes o gira la pantalla.
  new ResizeObserver(() => {
    medir();
    if (quieto) dibujar();
  }).observe(seccion);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    antes = 0;
    if (!visible) soltar();
    pedir();
  }).observe(seccion);
  document.addEventListener('visibilitychange', () => {
    antes = 0;
    pedir();
  });

  surtir();
  medir(true);
  escribirLecturas();
  seccion.classList.add('portada--viva');
  if (quieto) dibujar();
  else pedir();
  // La letra de la sonda llega después: con ella se vuelve a pintar.
  document.fonts?.ready.then(() => {
    estampas.clear();
    medir();
    if (quieto) dibujar();
  });
}

document.querySelectorAll<HTMLElement>('[data-portada]').forEach(iniciar);
