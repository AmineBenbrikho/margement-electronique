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

function cleanEmail(email) {
  return email.trim().toLowerCase();
}

// Enregistré dans le cookie signé : c'est ce qui garde la personne connectée.
function openSession(req, user) {
  req.session.userId = user.id;
  req.session.role = user.role;
}

router.post('/login', async (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: "Saisissez l'email et le mot de passe." });
  }

  const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [cleanEmail(email)]);
  const user = rows[0];
  const passwordIsValid = user && (await bcrypt.compare(password, user.password_hash));

  // Même message dans les deux cas : on ne révèle pas quels emails existent.
  if (!passwordIsValid) {
    return res.status(401).json({ error: 'Email ou mot de passe incorrect.' });
  }

  openSession(req, user);
  res.json(toPublicUser(user));
});

// Renvoie le message d'erreur à afficher, ou null si tout est correct.
function findRegisterError({ firstName, lastName, email, password, groupId }) {
  const texts = [firstName, lastName, email, password];
  if (texts.some((text) => typeof text !== 'string' || text.trim() === '')) {
    return 'Remplissez tous les champs.';
  }
  if (firstName.trim().length > 100 || lastName.trim().length > 100) {
    return 'Le prénom et le nom sont limités à 100 caractères.';
  }
  if (email.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return "L'adresse email n'est pas valide.";
  }
  if (password.length < 8) {
    return 'Le mot de passe doit contenir au moins 8 caractères.';
  }
  if (!Number.isInteger(groupId)) {
    return 'Choisissez une classe.';
  }
  return null;
}

router.post('/register', async (req, res) => {
  const data = req.body ?? {};
  const errorMessage = findRegisterError(data);
  if (errorMessage) {
    return res.status(400).json({ error: errorMessage });
  }

  const passwordHash = await bcrypt.hash(data.password, 10);
  try {
    // Le rôle est écrit ici : personne ne peut s'inscrire comme formateur.
    const { rows } = await pool.query(
      `INSERT INTO users (first_name, last_name, email, password_hash, role, group_id)
       VALUES ($1, $2, $3, $4, 'student', $5) RETURNING *`,
      [data.firstName.trim(), data.lastName.trim(), cleanEmail(data.email), passwordHash, data.groupId]
    );
    openSession(req, rows[0]);
    res.status(201).json(toPublicUser(rows[0]));
  } catch (error) {
    // Codes d'erreur de PostgreSQL : la base vérifie elle-même ces deux règles.
    if (error.code === '23505') {
      return res.status(409).json({ error: 'Cet email est déjà utilisé. Connectez-vous.' });
    }
    if (error.code === '23503') {
      return res.status(400).json({ error: "Cette classe n'existe pas." });
    }
    throw error;
  }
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
