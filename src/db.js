const fs = require('node:fs');
const path = require('node:path');
const { Pool } = require('pg');

// Un "pool" garde quelques connexions ouvertes et les réutilise.
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// Si la base coupe une connexion (redémarrage), on l'écrit dans les logs au lieu d'arrêter l'application.
pool.on('error', (error) => console.error('Connexion à la base perdue :', error.message));

// Crée les tables si elles n'existent pas encore.
async function createTables() {
  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  await pool.query(schema);
}

module.exports = { pool, createTables };
