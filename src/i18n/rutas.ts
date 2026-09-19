import type { Idioma } from './ui';

/** Antepone la ruta base del sitio (vacía en GitHub Pages de usuario). */
export function url(ruta: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${base}${ruta.startsWith('/') ? ruta : `/${ruta}`}`;
}

export const inicio = (lang: Idioma) => url(lang === 'es' ? '/' : '/en/');

export const rutaProyecto = (lang: Idioma, slug: string) =>
  url(lang === 'es' ? `/proyectos/${slug}/` : `/en/projects/${slug}/`);
