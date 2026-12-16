// Les pages formateur ouvertes en ce moment : id du cours -> ensemble de connexions.
// Gardé en mémoire : rien à enregistrer en base.
const openPages = new Map();

// Garde la connexion ouverte pour pouvoir prévenir la page plus tard (Server-Sent Events).
function subscribe(courseId, res) {
  res.set({ 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' });
  res.flushHeaders(); // envoie le début de la réponse, sans la terminer

  if (!openPages.has(courseId)) {
    openPages.set(courseId, new Set());
  }
  const pages = openPages.get(courseId);
  pages.add(res);

  // Quand le formateur ferme la page, on l'oublie.
  res.on('close', () => {
    pages.delete(res);
    if (pages.size === 0) {
      openPages.delete(courseId);
    }
  });
}

// Prévient les pages de ce cours qu'une signature vient d'arriver.
function notifyCourse(courseId) {
  for (const res of openPages.get(courseId) ?? []) {
    res.write('data: signed\n\n');
  }
}

module.exports = { subscribe, notifyCourse };
