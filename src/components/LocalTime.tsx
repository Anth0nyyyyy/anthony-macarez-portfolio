import { useEffect, useState } from 'react';

// Heure locale à Mouscron, mise à jour régulièrement.
const brusselsTime = () =>
  new Intl.DateTimeFormat('fr-BE', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Brussels' }).format(new Date()).replace(':', ' h ');

export function LocalTime() {
  const [time, setTime] = useState(brusselsTime);
  useEffect(() => {
    const t = window.setInterval(() => setTime(brusselsTime()), 15000);
    return () => window.clearInterval(t);
  }, []);
  return <span className="hero__time">, il est {time}</span>;
}
