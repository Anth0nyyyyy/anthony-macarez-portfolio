import { HandBall } from '../components/HandBall';
import { cv } from '../data/cv';

// Une passion par colonne, chacune avec un petit dessin en code (passions.css, et HandBall pour le ballon).
export function Passions() {
  return (
    <section id="passions" className="block container">
      <header className="block__head" data-reveal>
        <h2>Hors boulot</h2>
        <p>Ce qui m’occupe quand je ne code pas pour un client. Les dessins sont faits à la main, en code : survole-les.</p>
      </header>
      <ul className="passions" data-reveal>
        {cv.passions.map((p) => (
          <li key={p.id}>
            <div className={`art art--${p.id}`} aria-hidden="true">
              <i />
              <i />
              {p.id === 'hand' && <HandBall />}
            </div>
            <h3>{p.name}</h3>
            <p>{p.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
