const express = require('express');
const cors = require('cors');
const healthRouter = require('./routes/health');

// L'application reçoit la base de données en paramètre (injection de dépendance).
// En production on lui passe la vraie connexion PostgreSQL,
// dans les tests on lui passe une fausse base : les tests restent rapides et isolés.
function createApp({ db }) {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.use('/api/health', healthRouter({ db }));

  app.use((req, res) => {
    res.status(404).json({ error: 'Route introuvable' });
  });

  return app;
}

module.exports = { createApp };
