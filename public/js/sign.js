// Page minimale : la signature sera ajoutée par la fiche 5.
async function showStudent() {
  try {
    const user = await api('/api/me');
    document.querySelector('#welcome').textContent = `Bonjour ${user.firstName}`;
  } catch {
    window.location.href = '/'; // pas connecté : retour à la connexion
  }
}

showStudent();
