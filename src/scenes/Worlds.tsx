import { cv } from '../data/cv';
import { Court } from './Court';
import { Terminal } from './Terminal';
import { idx } from '../useMotion';

// Disposition en Y : code et terrain sur 2 colonnes, le jeu en dessous entre les 2 branches SVG.
// Sous 960px, le Y est masqué et .worlds__row devient une rangée qu'on fait défiler au doigt.
export function Worlds() {
  const fullName = `${cv.firstName} ${cv.lastName}`;

  return (
    <section id="univers" className="worlds container" aria-labelledby="worlds-title">
      <h2 id="worlds-title" className="worlds__title" data-reveal>
        Code, terrain, manette
      </h2>

      <div className="worlds__row">
        <div className="worlds__top">
          <figure className="world world--code" data-reveal>
            <div className="world__frame">
              <Terminal />
            </div>
            <figcaption>{cv.worlds.code}</figcaption>
            <h3 className="world__name">Code</h3>
          </figure>
  
          <span className="worlds__stem" aria-hidden="true" data-reveal />
  
          <figure className="world world--terrain" data-reveal>
            <div className="world__frame">
              <Court photo="./photo.jpg" name={fullName} />
            </div>
            <figcaption>{cv.worlds.terrain}</figcaption>
            <h3 className="world__name">Terrain</h3>
          </figure>
        </div>
  
        <div className="worlds__bottom" data-reveal>
          <svg className="worlds__arms" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path d="M 50 0 C 34 3, 12 40, 0 100" />
            <path d="M 50 0 C 66 3, 88 40, 100 100" />
          </svg>
          <span className="worlds__node" aria-hidden="true" />
  
          <figure className="world world--game">
            <h3 className="world__name">Manette</h3>
            <div className="world__frame road">
              <ol className="road__steps">
                {cv.gameRoad.map((s, i) => (
                  <li key={s.title} className={i === 0 ? 'road__step is-current' : 'road__step'} style={idx(i)}>
                    <span className="road__dot" aria-hidden="true" />
                    <p className="road__when">{s.when}</p>
                    <p className="road__title">{s.title}</p>
                    <p className="road__detail">{s.detail}</p>
                  </li>
                ))}
              </ol>
            </div>
            <figcaption>{cv.worlds.game}</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
