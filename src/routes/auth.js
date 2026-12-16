const express = require('express');
const bcrypt = require('bcryptjs');
const { pool } = require('../db');
const { requireTrainer } = require('../middleware');

const router = express.Router();

// Ce qu'on envoie à la page : jamais le mot de passe, même haché.
function toPublicUser(user) {
  return {
    id: user.id,
    firstName: user.first_name,
    lastName: user.last_name,
    role: user.role,
  };
}

router.post('/login', async (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: "Saisissez l'email et le mot de passe." });
  }

  const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [email.trim().toLowerCase()]);
  const user = rows[0];
  const passwordIsValid = user && (await bcrypt.compare(password, user.password_hash));

  // Même message dans les deux cas : on ne révèle pas quels emails existent.
  if (!passwordIsValid) {
    return res.status(401).json({ error: 'Email ou mot de passe incorrect.' });
  }

  // Enregistré dans le cookie signé : c'est ce qui garde la personne connectée.
  req.session.userId = user.id;
  req.session.role = user.role;
  res.json(toPublicUser(user));
});

router.post('/logout', (req, res) => {
  req.session = null; // efface le cookie
  res.status(204).end();
});

// Qui est connecté ?
router.get('/me', async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM users WHERE id = $1', [req.session.userId]);
  if (!rows[0]) {
    return res.status(401).json({ error: 'Connectez-vous pour continuer.' });
  }
  res.json(toPublicUser(rows[0]));
});

// La liste des classes, accessible sans connexion : la page d'inscription en a besoin.
router.get('/groups', async (req, res) => {
  const { rows } = await pool.query('SELECT id, name FROM groups ORDER BY id');
  res.json(rows);
});

// La liste des salles, pour créer un cours.
router.get('/rooms', requireTrainer, async (req, res) => {
  const { rows } = await pool.query('SELECT id, name FROM rooms ORDER BY id');
  res.json(rows);
});

module.exports = router;
