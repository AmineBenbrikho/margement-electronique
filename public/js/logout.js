// À inclure, après api.js, sur toutes les pages qui ont un bouton id="logout-btn".
document.querySelector('#logout-btn').addEventListener('click', async () => {
  await api('/api/logout', { method: 'POST' });
  window.location.href = '/';
});
