/**
 * Los números del tablero de la portada.
 *
 * Salen de un generador con semilla, como todo lo que se muestra en el sitio:
 * la misma semilla da siempre el mismo tablero. La página lo usa dos veces:
 * al construirse, para dejar dibujado un tablero fijo (lo que ve quien entra
 * sin JavaScript), y en el navegador, para armarlo con rayitas y rehacerlo con
 * otra semilla. Ningún número es de un cliente.
 */
import { crearAzar } from './azar';

export const SEMILLA_INICIAL = 4127;
export const COLUMNAS_NOCHES = 12;
export const FILAS_NOCHES = 3;

export type Noche = 'ok' | 'tarde' | 'fallo';

export type DatosTablero = {
  semilla: number;
  /** Venta de cada día de un mes. */
  venta: number[];
  /** Venta del mes por categoría. */
  categorias: number[];
  /** Respaldos de cada noche: cómo terminó y cuántos minutos tardó. */
  noches: { estado: Noche; minutos: number }[];
};

export function generarTablero(semilla: number): DatosTablero {
  const az = crearAzar(semilla);
  // Venta diaria: sube en quincena y baja en fin de semana.
  const venta: number[] = [];
  let base = az.entre(9500, 12500);
  const tendencia = az.entre(-40, 110);
  for (let d = 0; d < 31; d++) {
    base += tendencia + az.entre(-650, 650);
    const quincena = d === 13 || d === 14 || d === 29 || d === 30 ? 1.28 : 1;
    const finde = d % 7 === 5 ? 0.86 : d % 7 === 6 ? 0.7 : 1;
    venta.push(Math.max(3200, Math.round(base * quincena * finde * az.entre(0.9, 1.12))));
  }
  const pesos = [69, 109, 50, 23, 45, 34];
  const categorias = pesos.map((p) => Math.round(p * az.entre(0.6, 1.35) * 1000));
  // Casi todas las noches salen bien, unas tardan de más y una se cae.
  const total = COLUMNAS_NOCHES * FILAS_NOCHES;
  const noches: DatosTablero['noches'] = [];
  const caida = az.entero(6, total - 4);
  for (let i = 0; i < total; i++) {
    const lenta = az.r() < 0.09;
    const estado: Noche = i === caida ? 'fallo' : lenta ? 'tarde' : 'ok';
    noches.push({ estado, minutos: estado === 'tarde' ? az.entre(16, 24) : az.entre(11, 14.5) });
  }
  return { semilla, venta, categorias, noches };
}

/** Las tres lecturas que acompañan al tablero. */
export function resumenTablero(d: DatosTablero) {
  return {
    total: d.venta.reduce((a, b) => a + b, 0),
    mayor: d.categorias.indexOf(Math.max(...d.categorias)),
    bien: d.noches.filter((n) => n.estado !== 'fallo').length,
  };
}
