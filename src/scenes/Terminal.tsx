import { idx } from '../useMotion';

// Faux terminal qui résume le pipeline CI/CD du site du HC Mouscron.
// À l'apparition, la commande se tape puis chaque étape passe à « ok » l'une après l'autre (CSS, .term__*).
const STEPS = ['Installation des dépendances', 'Build React et TypeScript', 'Déploiement'];

export function Terminal() {
  return (
    <div className="term" role="img" aria-label="Terminal : un git push sur main déclenche le build puis le déploiement automatique du site du HC Mouscron.">
      <p className="term__bar">~/site-hc-mouscron</p>
      <div className="term__body" aria-hidden="true">
        <p>
          <span className="term__prompt">$</span> <span className="term__cmd">git push origin main</span>
        </p>
        {STEPS.map((s, i) => (
          <p key={s} className="term__step" style={idx(i)}>
            <span>{s}</span>
            <span className="term__ok">ok</span>
          </p>
        ))}
        <p className="term__done">
          Site du HC Mouscron en ligne.<span className="term__cursor" />
        </p>
      </div>
    </div>
  );
}
