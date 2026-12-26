/**
 * El canal entre las piezas de una página de caso y su consola.
 *
 * Una demo o un fragmento de código no conoce a la consola: solo avisa lo que
 * acaba de pasar con `registrar`. Si la página tiene consola
 * (src/components/Consola.astro), la línea aparece ahí con su hora; si no la
 * tiene, el aviso se pierde sin hacer ruido.
 */

/** Cómo se pinta una línea: neutra, buena, de aviso, mala o salida de código. */
export type TonoConsola = '' | 'ok' | 'aviso' | 'mal' | 'salida';

export type LineaConsola = {
  /** La etiqueta corta de la izquierda: qué pieza habla. */
  etq: string;
  texto: string;
  tono: TonoConsola;
};

export const EVENTO_CONSOLA = 'banco:linea';

export function registrar(etq: string, texto: string, tono: TonoConsola = '') {
  document.dispatchEvent(new CustomEvent<LineaConsola>(EVENTO_CONSOLA, { detail: { etq, texto, tono } }));
}
