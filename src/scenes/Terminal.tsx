// Le pipeline CI/CD du site du HC Mouscron, figé une fois le déploiement terminé.
const STEPS = ['Installation des dépendances', 'Build React et TypeScript', 'Déploiement'];

export function Terminal() {
  return (
    <div className="term" role="img" aria-label="Terminal : un git push sur main déclenche le build puis le déploiement automatique du site du HC Mouscron.">
      <p className="term__bar">~/site-hc-mouscron</p>
      <div className="term__body" aria-hidden="true">
        <p>
          <span className="term__prompt">$</span> git push origin main
        </p>
        {STEPS.map((s) => (
          <p key={s} className="term__step">
            <span>{s}</span>
            <span className="term__ok">ok</span>
          </p>
        ))}
        <p className="term__done">Site du HC Mouscron en ligne.</p>
      </div>
    </div>
  );
}
