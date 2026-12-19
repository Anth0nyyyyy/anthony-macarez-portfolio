import { cv } from '../data/cv';
import { url } from './url';

export const fullName = `${cv.firstName} ${cv.lastName}`;

// ['a', 'b', 'c'] -> 'a, b et c'
export const list = (items: string[]) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} et ${items[items.length - 1]}`);

// Le CV téléchargeable est le PDF de public/ ; Ctrl+P imprime toujours la version de PrintCv.
export const cvPdf = url('cv-anthony-macarez.pdf');
