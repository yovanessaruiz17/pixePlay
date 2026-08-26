import { useEffect } from 'react';

/**
 * Updates the document title dynamically for SEO and browser tab clarity.
 * @param title - The page-specific title (e.g. 'Snake', 'Todos los Juegos')
 * @param suffix - Optional suffix, defaults to 'PIXELPLAY'
 */
export function useDocumentTitle(title?: string, suffix = 'PIXELPLAY') {
  useEffect(() => {
    if (!title) {
      document.title = 'PIXELPLAY — Classic Games. Modern Experience.';
    } else {
      document.title = `${title} — ${suffix}`;
    }
  }, [title, suffix]);
}
