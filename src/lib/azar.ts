/**
 * Azar con semilla (mulberry32, el mismo de scripts/generar-datos.mjs).
 * Todo lo que se dibuja «al azar» en el sitio sale de aquí, para que el
 * dibujo sea igual en cada visita y solo cambie cuando cambia la semilla.
 */
export type Azar = {
  /** Número en [0, 1). */
  r: () => number;
  entre: (min: number, max: number) => number;
  entero: (min: number, max: number) => number;
};

export function crearAzar(semilla: number): Azar {
  let a = semilla >>> 0;
  const r = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    r,
    entre: (min, max) => min + (max - min) * r(),
    entero: (min, max) => Math.floor(min + (max - min + 1) * r()),
  };
}

/** Un número estable en [0, 1) a partir de dos enteros: sirve para darle a cada raya su valor. */
export function mezcla(a: number, b: number): number {
  let t = (Math.imul(a | 0, 0x9e3779b1) ^ Math.imul(b | 0, 0x85ebca6b)) >>> 0;
  t = Math.imul(t ^ (t >>> 15), 0x2c1b3c6d);
  t = Math.imul(t ^ (t >>> 12), 0x297a2d39);
  return ((t ^ (t >>> 15)) >>> 0) / 4294967296;
}

export const limitar = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));

/** Avance de 0 a 1 de `v` dentro del tramo [a, b]. */
export const tramo = (v: number, a: number, b: number) => limitar((v - a) / (b - a));

/** Frena al final (cúbica). */
export const frenar = (t: number) => 1 - Math.pow(1 - t, 3);
