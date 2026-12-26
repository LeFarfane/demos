/**
 * Los fragmentos de código de las páginas de caso.
 *
 * Dos trabajos, los dos al construir el sitio (nada de esto viaja al
 * navegador): resaltar un fragmento renglón por renglón y comprobar que de
 * verdad salió del archivo que dice. Un fragmento puede saltarse partes con un
 * renglón `// …` y acomodar los saltos de línea a su gusto, pero no puede
 * inventar código ni comentarios: si no está en el archivo, el sitio no se
 * construye.
 */

/** El renglón que marca una parte omitida. */
export const OMISION = '// …';

export type ClasePieza = '' | 'com' | 'cad' | 'num' | 'clave' | 'fn';
export type Pieza = { clase: ClasePieza; texto: string };
export type Renglon = {
  /** Espacios de sangría: se pintan con padding, no con texto. */
  sangria: number;
  /** Letras del renglón sin la sangría; 0 es un renglón en blanco. */
  largo: number;
  piezas: Pieza[];
};

const CLAVES = new Set([
  'const',
  'let',
  'function',
  'return',
  'new',
  'import',
  'from',
  'export',
  'if',
  'else',
  'for',
  'of',
  'do',
  'while',
  'break',
  'continue',
  'true',
  'false',
  'null',
]);

// Comentario | cadena | número | identificador | cualquier otra cosa.
const PARTES = /(\/\/.*$)|('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`)|(\b0x[0-9a-f]+\b|\b\d+(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)|([\s\S])/g;

function piezasDe(texto: string): Pieza[] {
  const piezas: Pieza[] = [];
  const agregar = (clase: ClasePieza, t: string) => {
    const ultima = piezas[piezas.length - 1];
    if (ultima && ultima.clase === clase) ultima.texto += t;
    else piezas.push({ clase, texto: t });
  };
  for (const m of texto.matchAll(PARTES)) {
    const [todo, com, cad, num, id] = m;
    if (com) agregar('com', com);
    else if (cad) agregar('cad', cad);
    else if (num) agregar('num', num);
    else if (id) {
      const sigue = texto.slice((m.index ?? 0) + id.length);
      agregar(CLAVES.has(id) ? 'clave' : /^\s*\(/.test(sigue) ? 'fn' : '', id);
    } else agregar('', todo);
  }
  return piezas;
}

/** Un fragmento, renglón por renglón, con sus piezas ya clasificadas. */
export function resaltar(codigo: string): Renglon[] {
  return codigo
    .replace(/^\n+|\s+$/g, '')
    .split('\n')
    .map((linea) => {
      const texto = linea.trimStart();
      return { sangria: linea.length - texto.length, largo: [...texto].length, piezas: piezasDe(texto) };
    });
}

const sinEspacios = (s: string) => s.replace(/\s+/g, '');
const sinComentarios = (s: string) => s.replace(/\/\/.*$/gm, '');
/** Lo que dicen los comentarios de un texto, corridos y sin las dos diagonales. */
const loComentado = (s: string) => sinEspacios([...s.matchAll(/\/\/(.*)$/gm)].map((m) => m[1]).join(' '));

/**
 * Compara un fragmento con el archivo del que dice salir. Entre un `// …` y el
 * siguiente, el código debe aparecer en el archivo tal cual (sin contar
 * espacios ni saltos de línea) y en el mismo orden; los comentarios que se
 * muestran deben existir en el archivo. Devuelve lo que no cuadra: una lista
 * vacía es un fragmento honesto.
 */
export function comprobar(codigo: string, fuente: string): string[] {
  const faltas: string[] = [];
  const codigoFuente = sinEspacios(sinComentarios(fuente));
  const comentadoFuente = loComentado(fuente);
  let desde = 0;
  for (const tramo of codigo.split(/^[ \t]*\/\/ …[ \t]*$/m)) {
    const c = sinEspacios(sinComentarios(tramo));
    if (c) {
      const en = codigoFuente.indexOf(c, desde);
      if (en < 0) faltas.push(`código que no está en el archivo (o está fuera de orden): ${tramo.trim().split('\n')[0]}`);
      else desde = en + c.length;
    }
    // Los comentarios seguidos cuentan como uno: así se pueden acomodar en otros renglones.
    let grupo = '';
    for (const linea of [...tramo.split('\n'), '']) {
      const m = /\/\/(.*)$/.exec(linea);
      if (m) grupo += ` ${m[1]}`;
      if ((!m || !linea.trim().startsWith('//')) && grupo) {
        if (!comentadoFuente.includes(sinEspacios(grupo))) faltas.push(`comentario que no está en el archivo: ${grupo.trim()}`);
        grupo = '';
      }
    }
  }
  return faltas;
}
