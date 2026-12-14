import { useEffect, useState } from 'react';

// Page d'accueil provisoire : elle affiche si l'API et la base répondent.
// Elle sert à vérifier que les 3 conteneurs communiquent bien.
export default function App() {
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    fetch('/api/health')
      .then((res) => (res.ok ? setStatus('ok') : setStatus('error')))
      .catch(() => setStatus('error'));
  }, []);

  return (
    <main>
      <h1>Émargement électronique</h1>
      {status === 'loading' && <p>Connexion au serveur…</p>}
      {status === 'ok' && <p>Serveur et base de données connectés.</p>}
      {status === 'error' && <p>Le serveur ne répond pas.</p>}
    </main>
  );
}
