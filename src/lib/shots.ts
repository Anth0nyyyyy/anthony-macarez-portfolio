// Captures des projets : src/assets/projets/<shot>.(webp|png|jpg). Une capture déposée là avec le bon nom
// active l'aperçu du projet au survol, sans autre changement. Lu au build.
const files = import.meta.glob<{ default: ImageMetadata }>('../assets/projets/*.{webp,png,jpg,jpeg}', { eager: true });

export const shots: Record<string, string> = {};
for (const [path, mod] of Object.entries(files)) shots[path.replace(/^.*\/|\.\w+$/g, '')] = mod.default.src;

export const shotUrl = (name?: string) => (name ? shots[name] : undefined);
