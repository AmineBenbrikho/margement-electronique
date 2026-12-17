const path = require('node:path');
const express = require('express');
const cookieSession = require('cookie-session');
const authRouter = require('./routes/auth');
const coursesRouter = require('./routes/courses');
const attendanceRouter = require('./routes/attendance');
const scanRouter = require('./routes/scan');
const { requireTrainer, requireStudent } = require('./middleware');

// L'application est séparée de server.js : les tests l'utilisent sans ouvrir de port.
const app = express();

// En ligne, l'hébergeur reçoit le https et nous le transmet en http. Cette ligne fait confiance
// à son en-tête : le cookie de connexion est alors envoyé uniquement en https.
app.set('trust proxy', 1);

app.use(express.json());

// Garde la personne connectée grâce à un cookie signé : s'il est modifié, il est refusé.
app.use(
  cookieSession({
    name: 'session',
    secret: process.env.SESSION_SECRET,
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 jours
    httpOnly: true, // le JavaScript de la page ne peut pas le lire
    sameSite: 'lax', // les autres sites ne peuvent pas s'en servir pour envoyer des données
  })
);

// Les adresses de données.
app.use('/api', authRouter);
app.use('/api/courses', requireTrainer, coursesRouter);
app.use('/api/sign', requireStudent, attendanceRouter);

// L'adresse ouverte par le téléphone quand un étudiant scanne le QR code.
app.use('/scan', scanRouter);

// Les pages du dossier public/. L'adresse "/" affiche la page de connexion.
app.use(express.static(path.join(__dirname, '../public'), { index: 'login.html' }));

module.exports = app;
