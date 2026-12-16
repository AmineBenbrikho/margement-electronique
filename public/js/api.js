// Appelle le serveur et renvoie sa réponse.
// En cas de refus, lance une erreur avec le message du serveur et le code (401, 403...).
// Exemple : const user = await api('/api/login', { method: 'POST', body: { email, password } });
async function api(path, { method = 'GET', body } = {}) {
  let response;
  try {
    response = await fetch(path, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Connexion au serveur impossible. Vérifiez votre réseau et réessayez.');
  }

  // Certaines réponses n'ont pas de contenu, par exemple la déconnexion.
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(data?.error ?? 'Une erreur est survenue. Réessayez.');
    error.status = response.status;
    throw error;
  }
  return data;
}
