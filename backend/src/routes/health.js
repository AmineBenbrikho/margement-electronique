const express = require('express');

// GET /api/health : vérifie que l'API tourne et qu'elle joint la base de données.
function healthRouter({ db }) {
  const router = express.Router();

  router.get('/', async (req, res) => {
    try {
      await db.query('SELECT 1');
      res.json({ status: 'ok', database: 'ok' });
    } catch (err) {
      res.status(503).json({ status: 'error', database: 'unreachable' });
    }
  });

  return router;
}

module.exports = healthRouter;
