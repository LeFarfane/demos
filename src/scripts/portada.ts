/**
 * Fondo de la portada: el tablero que se arma.
 *
 * Son las mismas rayitas de «datos» de farfanlab.uk, que fluyen despacio de
 * izquierda a derecha. Allá, donde pasan por la F se encienden; aquí se
 * encienden donde pasan por un tablero: una venta diaria, unas barras por
 * categoría y un calendario de noches. Las tres figuras se arman al cargar y
 * la pieza a la medida (la última barra, en verde claro) llega al final.
 *
 * La sonda: allá el cursor ordena las rayitas; aquí las mide. Dentro de su
 * círculo cada rayita enseña el valor que lleva, y una lectura al lado dice
 * qué hay justo debajo: el día y su venta, la categoría, la noche.
 *
 * La semilla: todo sale de un generador con semilla (el mismo mulberry32 de
 * scripts/generar-datos.mjs). El botón pide otra: las figuras se desarman y
 * se vuelven a armar con otros números. Nada de esto son datos de clientes.
 *
 * Las figuras no tienen posición propia: se dibujan dentro de los
 * [data-panel] que acomoda el CSS, así que el mismo código sirve en
 * escritorio y en celular. En celular no hay sonda. Con movimiento reducido
 * se dibuja un solo cuadro, armado y quieto. Sin dependencias externas.
 */
import { crearAzar, frenar, limitar, mezcla, tramo } from '../lib/azar';
import { sinMovimiento } from '../lib/pantalla';
import { COLUMNAS_NOCHES, FILAS_NOCHES, SEMILLA_INICIAL, generarTablero, resumenTablero, type Noche } from '../lib/tablero';

const PASO = 5; // separación entre renglones
const GROSOR = 2; // grosor de cada raya
const RADIO = 86; // radio de la sonda
const BORDE = 20; // zona de paso en el borde de la sonda
const CADA = 3; // dentro de la sonda, uno de cada tres renglones enseña sus valores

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

type Textos = {
  categorias: string[];
  dia: string;
  noche: string;
  estados: Record<Noche, string>;
  zonas: { linea: string; barras: string; noches: string; flujo: string };
  registros: string;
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

  // El armado va de 0 (nada) a 1 (todo en su lugar). Al pedir otra semilla baja y vuelve a subir.
  let armado = quieto ? 1 : 0;
  let metaArmado = 1;
  let velArmado = 1 / 2400; // por milisegundo
  let pendienteSemilla: number | null = null;

  // La sonda sigue al cursor con un poco de retraso y se enciende y apaga con suavidad.
  const sonda = { x: 0, y: 0, mx: 0, my: 0, fuerza: 0, meta: 0 };

  let visible = true;
  let cuadro = 0;
  let antes = 0;
  let reloj = 0;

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
    // En celular la barra del navegador se esconde al deslizar y avisa de un cambio de tamaño
    // aunque la portada mida lo mismo: ahí no se vuelve a empezar.
    if (!forzar && w === ancho && h === alto) return;
    ancho = w;
    alto = h;
    escala = Math.min(2, window.devicePixelRatio || 1);
    for (const c of [lienzo!, capa!]) {
      c.width = Math.round(w * escala);
      c.height = Math.round(h * escala);
    }
    sembrarRenglones();
  }

  /** Los renglones de rayitas: cada uno a su paso y con rayas de largos distintos. */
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
   * El valor que lleva una rayita. Cada una es un registro, y qué registro es depende de por
   * dónde va pasando: un ticket del día, una venta de la categoría, un paso del respaldo.
   */
  function valorDe(zona: Zona, x: number, y: number, k: number, id: number): string {
    const h = mezcla(k * 131 + datos.semilla, id);
    if (zona === 'linea') return `$${(18 + h * h * 940).toFixed(2)}`;
    if (zona === 'barras') return `${CLAVES[categoriaEn(x)]} ×${1 + Math.floor(h * 6)}`;
    if (zona === 'noches') {
      const n = datos.noches[nocheEn(x, y)];
      return n.estado === 'fallo' ? '--:--' : minutos(0.4 + h * (n.estado === 'tarde' ? 5.5 : 2.6));
    }
    const tipo = Math.floor(mezcla(id + 7, k) * 5);
    if (tipo === 0) return `${String(8 + Math.floor(h * 12)).padStart(2, '0')}:${String(Math.floor(h * 977) % 60).padStart(2, '0')}`;
    if (tipo === 1) return `$${(18 + h * 640).toFixed(2)}`;
    if (tipo === 2) return `×${1 + Math.floor(h * 6)}`;
    if (tipo === 3) return `T-${1000 + Math.floor(h * 8999)}`;
    return (h * 0.2).toFixed(3);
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
    return [textos.zonas.flujo, `${cuenta} ${textos.registros}`];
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

  /* ----------------------------------------------------------------- dibujo */

  // Grupos de rayas del mismo color y transparencia: se trazan de un jalón.
  const grupos = new Map<string, number[]>();
  const juntar = (color: string, x1: number, x2: number, y: number) => {
    let g = grupos.get(color);
    if (!g) grupos.set(color, (g = []));
    g.push(x1, x2, y);
  };
  const nivel = (a: number) => Math.round(limitar(a) * 12) / 12;

  function dibujar() {
    ctx!.setTransform(escala, 0, 0, escala, 0, 0);
    ctx!.clearRect(0, 0, ancho, alto);
    mira!.setTransform(escala, 0, 0, escala, 0, 0);
    mira!.clearRect(0, 0, ancho, alto);
    if (!cajas) return;
    grupos.clear();

    const luces = encendidos();
    const angosto = ancho < 700;
    const conSonda = sonda.fuerza > 0.02;
    const centroX = cajaTablero.x + cajaTablero.w / 2;
    const centroY = cajaTablero.y + cajaTablero.h / 2;
    const alcance = Math.max(cajaTablero.w, cajaTablero.h) * 0.95;
    const valores: { x: number; y: number; texto: string; a: number; encendido: boolean }[] = [];
    let enSonda = 0;

    for (const fila of renglones) {
      const tramos = luces.get(fila.k);
      const dy = fila.y - sonda.y;
      const filaEnSonda = conSonda && Math.abs(dy) < RADIO;

      // La figura misma: cada renglón encendido lleva una línea de base, tenue y continua, y las
      // rayitas que pasan por encima la hacen brillar. Dentro de la sonda la base se apaga para
      // que se lean los valores.
      if (tramos) {
        const cuerda = filaEnSonda ? Math.sqrt(RADIO * RADIO - dy * dy) : 0;
        for (const t of tramos) {
          const color = t.pieza ? PIEZA : VERDES[0];
          const fondo = t.pieza ? 0.34 : 0.42;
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
      }
      const filaDeValores = fila.k % CADA === 0;
      const avance = (reloj * fila.vel) % fila.vuelta;

      for (const raya of fila.rayas) {
        let x1 = raya.x + avance;
        if (x1 > fila.vuelta - 110) x1 -= fila.vuelta;
        const x2 = x1 + raya.largo;
        if (x2 < 0 || x1 > ancho) continue;
        const cx = (x1 + x2) / 2;

        // Dentro de la sonda la raya se desvanece y, en su lugar, se lee su valor.
        let orden = 0;
        if (filaEnSonda) {
          const d = Math.hypot(cx - sonda.x, dy);
          if (d < RADIO) {
            orden = sonda.fuerza * limitar((RADIO - d) / BORDE);
            enSonda++;
          }
        }
        const queda = 1 - orden * 0.92;

        let encendida = false;
        if (tramos) {
          let resto = x1;
          for (const t of tramos) {
            const a = Math.max(x1, t.a);
            const b = Math.min(x2, t.b);
            if (b - a < 0.5) continue;
            encendida = true;
            const color = t.pieza ? '#ffffff' : VERDES[1 + Math.min(2, Math.floor(raya.brillo * 3))];
            juntar(`${color}|${nivel((0.7 + raya.brillo * 0.3) * queda)}`, a, b, fila.y);
            // Lo que queda de la raya a la izquierda del bloque sigue tenue.
            if (a - resto > 1) juntar(`t|${nivel(0.1 * queda)}`, resto, a, fila.y);
            resto = Math.max(resto, b);
          }
          if (encendida && x2 - resto > 1) juntar(`t|${nivel(0.1 * queda)}`, resto, x2, fila.y);
        }
        if (!encendida) {
          // Raya fuera del tablero: tenue, más leve hacia la izquierda (donde va el texto) y un
          // poco más viva cerca del tablero, como un halo.
          const cerca = 1 - limitar(Math.hypot(cx - centroX, (fila.y - centroY) * 1.15) / alcance);
          const lado = angosto ? 0.75 : 0.34 + 0.66 * limitar(cx / (ancho * 0.62));
          const a = (0.055 + raya.brillo * 0.075 + cerca * 0.1) * lado;
          juntar(`t|${nivel(a * queda)}`, x1, x2, fila.y);
        }

        if (orden > 0.05 && filaDeValores) {
          const zona = zonaEn(cx, fila.y);
          valores.push({ x: cx, y: fila.y, texto: valorDe(zona, cx, fila.y, fila.k, raya.id), a: orden, encendido: encendida });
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

    trazarLinea();
    marcarCaida();
    if (conSonda) dibujarSonda(valores, enSonda);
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

  function dibujarSonda(valores: { x: number; y: number; texto: string; a: number; encendido: boolean }[], cuenta: number) {
    const f = sonda.fuerza;
    const letra = '10px "Space Mono", ui-monospace, monospace';
    // Los valores van en el lienzo de las rayitas, renglón por renglón y sin encimarse.
    ctx!.font = letra;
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

    // El aro, con cuatro marcas, como la mira de un instrumento.
    const m = mira!;
    m.globalAlpha = 0.6 * f;
    m.strokeStyle = VERDES[2];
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
    m.font = letra;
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
      escribirLecturas();
      metaArmado = 1;
      velArmado = 1 / 1900;
    }

    sonda.fuerza += (sonda.meta - sonda.fuerza) * 0.14;
    sonda.x += (sonda.mx - sonda.x) * 0.2;
    sonda.y += (sonda.my - sonda.y) * 0.2;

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

  seccion.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' || quieto) return;
    // Sobre un botón o un enlace la sonda se retira: ahí lo que importa es el control.
    if (e.target instanceof Element && e.target.closest('a, button')) {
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

  // La portada cambia de alto cuando cargan las fuentes o gira la pantalla.
  new ResizeObserver(() => {
    medir();
    if (quieto) dibujar();
  }).observe(seccion);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    antes = 0;
    pedir();
  }).observe(seccion);
  document.addEventListener('visibilitychange', () => {
    antes = 0;
    pedir();
  });

  medir(true);
  escribirLecturas();
  seccion.classList.add('portada--viva');
  if (quieto) dibujar();
  else pedir();
  // La letra de la sonda llega después: con ella se vuelve a pintar.
  document.fonts?.ready.then(() => {
    medir();
    if (quieto) dibujar();
  });
}

document.querySelectorAll<HTMLElement>('[data-portada]').forEach(iniciar);
