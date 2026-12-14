const { Pool } = require('pg');

// Un "pool" garde plusieurs connexions ouvertes et les réutilise :
// plus rapide que d'ouvrir une connexion à chaque requête.
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

module.exports = pool;
