const express = require('express');
const { isValidToken } = require('../qrToken');

const router = express.Router();

const SCAN_DURATION = 10 * 60 * 1000; // 10 minutes pour se connecter et signer

// L'adresse contenue dans le QR code : c'est le téléphone de l'étudiant qui l'ouvre.
router.get('/:courseId/:token', (req, res) => {
  const courseId = Number(req.params.courseId);

  if (!isValidToken(courseId, req.params.token)) {
    return res.redirect('/sign.html?error=expired');
  }

  // Le scan est gardé dans le cookie signé : l'étudiant peut se connecter sans devoir rescanner.
  req.session.scan = { courseId, expiresAt: Date.now() + SCAN_DURATION };
  res.redirect(req.session.role === 'student' ? '/sign.html' : '/');
});

module.exports = router;
