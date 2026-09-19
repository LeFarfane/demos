export const IDIOMAS = ['es', 'en'] as const;
export type Idioma = (typeof IDIOMAS)[number];

/** Texto en los dos idiomas del sitio. */
export type Bilingue<T = string> = Record<Idioma, T>;

export const otroIdioma = (lang: Idioma): Idioma => (lang === 'es' ? 'en' : 'es');

export const LOCALE: Bilingue = { es: 'es-MX', en: 'en-US' };
