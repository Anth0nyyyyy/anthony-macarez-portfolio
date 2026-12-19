// Chemin d'un fichier de public/ ou d'une page, préfixé par le sous-dossier du site s'il y en a un
// (voir astro.config.mjs). url('photo.jpg') donne /photo.jpg en local, /anthony-macarez-portfolio/photo.jpg en ligne.
const base = import.meta.env.BASE_URL.replace(/\/$/, '');

export const url = (path = '') => `${base}/${path.replace(/^\//, '')}`;
