const bcrypt = require('bcryptjs');
const { pool } = require('./db');

const DEMO_PASSWORD = 'demo1234';

const GROUPS = ['Développement web', 'Design graphique'];

const USERS = [
  { firstName: 'Claire', lastName: 'Martin', email: 'formateur@demo.fr', role: 'trainer', group: null },
  { firstName: 'Lina', lastName: 'Bernard', email: 'lina@demo.fr', role: 'student', group: 'Développement web' },
  { firstName: 'Hugo', lastName: 'Petit', email: 'hugo@demo.fr', role: 'student', group: 'Développement web' },
  { firstName: 'Sarah', lastName: 'Moreau', email: 'sarah@demo.fr', role: 'student', group: 'Développement web' },
  { firstName: 'Tom', lastName: 'Leroy', email: 'tom@demo.fr', role: 'student', group: 'Design graphique' },
];

// Ajoute les données de démo. Si elles existent déjà, ON CONFLICT les laisse telles quelles.
async function seedDemo() {
  for (const name of GROUPS) {
    await pool.query('INSERT INTO groups (name) VALUES ($1) ON CONFLICT (name) DO NOTHING', [name]);
  }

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
