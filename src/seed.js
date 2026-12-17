const bcrypt = require('bcryptjs');
const { pool } = require('./db');

// En ligne, le mot de passe vient des réglages de l'hébergeur : celui-ci est public sur GitHub.
const DEMO_PASSWORD = process.env.DEMO_PASSWORD || 'demo1234';

const GROUPS = [
  'Prépa Informatique - 1re année',
  'Prépa Informatique - 2e année',
  'BTS SIO - Option SLAM',
  'BTS SIO - Option SISR',
  'BTS CIEL',
  'Bachelor Développeur Fullstack & DevOps',
  'Bachelor Administrateur Systèmes, Réseaux et Sécurité',
  'Bachelor Data & Intelligence Artificielle',
  'Mastère Cybersécurité et Cloud Computing',
  'Mastère Développement Web, Mobile et Logiciel',
  'Mastère Intelligence Artificielle et Big Data',
  'Mastère Systèmes, Réseaux et Cloud Computing',
  'Mastère Management de Projets Digitaux / IT',
];

const FULLSTACK = 'Bachelor Développeur Fullstack & DevOps';
const CYBER = 'Mastère Cybersécurité et Cloud Computing';

// Personnes inventées, pour la démo.
const USERS = [
  { firstName: 'Claire', lastName: 'Martin', email: 'formateur@demo.fr', role: 'trainer', group: null },
  { firstName: 'Karim', lastName: 'Benali', email: 'karim@demo.fr', role: 'trainer', group: null },
  { firstName: 'Sophie', lastName: 'Laurent', email: 'sophie@demo.fr', role: 'trainer', group: null },
  { firstName: 'Nicolas', lastName: 'Faure', email: 'nicolas@demo.fr', role: 'trainer', group: null },
  { firstName: 'Lina', lastName: 'Bernard', email: 'lina@demo.fr', role: 'student', group: FULLSTACK },
  { firstName: 'Hugo', lastName: 'Petit', email: 'hugo@demo.fr', role: 'student', group: FULLSTACK },
  { firstName: 'Sarah', lastName: 'Moreau', email: 'sarah@demo.fr', role: 'student', group: FULLSTACK },
  { firstName: 'Tom', lastName: 'Leroy', email: 'tom@demo.fr', role: 'student', group: CYBER },
];

// Ajoute les données de démo. Si elles existent déjà, ON CONFLICT les laisse telles quelles.
async function seedDemo() {
  for (const name of GROUPS) {
    await pool.query('INSERT INTO groups (name) VALUES ($1) ON CONFLICT (name) DO NOTHING', [name]);
  }

  // Les salles 100 à 200 : generate_series produit tous les numéros.
  await pool.query(
    `INSERT INTO rooms (name)
     SELECT 'Salle ' || number FROM generate_series(100, 200) AS number
     ON CONFLICT (name) DO NOTHING`
  );

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  for (const user of USERS) {
    await pool.query(
      `INSERT INTO users (first_name, last_name, email, password_hash, role, group_id)
       VALUES ($1, $2, $3, $4, $5, (SELECT id FROM groups WHERE name = $6))
       ON CONFLICT (email) DO NOTHING`,
      [user.firstName, user.lastName, user.email, passwordHash, user.role, user.group]
    );
  }
}

module.exports = { seedDemo };
