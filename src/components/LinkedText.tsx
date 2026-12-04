import { Fragment } from 'react';
import { cv } from '../data/cv';

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const names = Object.keys(cv.links);
const pattern = names.length ? new RegExp(`(${names.map(escape).join('|')})`) : null;

// Affiche un texte en transformant en liens les noms listés dans cv.links.
export function LinkedText({ text }: { text: string }) {
  if (!pattern) return <>{text}</>;
  return (
    <>
      {text.split(pattern).map((part, i) =>
        cv.links[part] ? (
          <a key={i} className="text-link" href={cv.links[part]} target="_blank" rel="noreferrer">
            {part}
          </a>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}
