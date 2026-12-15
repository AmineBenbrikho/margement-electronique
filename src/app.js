const path = require('node:path');
const express = require('express');

// L'application est séparée de server.js : les tests l'utilisent sans ouvrir de port.
const app = express();

app.use(express.json());

// Les pages du dossier public/. L'adresse "/" affiche la page de connexion.
app.use(express.static(path.join(__dirname, '../public'), { index: 'login.html' }));

module.exports = app;
