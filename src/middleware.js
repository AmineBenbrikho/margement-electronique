// Vérifie que la personne est connectée et qu'elle a le bon rôle.
function requireRole(role) {
  return (req, res, next) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: 'Connectez-vous pour continuer.' });
    }
    if (req.session.role !== role) {
      return res.status(403).json({ error: "Vous n'avez pas accès à cette page." });
    }
    next();
  };
}

const requireTrainer = requireRole('trainer');
const requireStudent = requireRole('student');

module.exports = { requireTrainer, requireStudent };
