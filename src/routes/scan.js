const express = require('express');
const { pool } = require('../db');
const { isValidToken } = require('../qrToken');

const router = express.Router();

const SCAN_DURATION = 10 * 60 * 1000; // 10 minutes pour se connecter et signer

// L'adresse contenue dans le QR code : c'est le téléphone de l'étudiant qui l'ouvre.
router.get('/:courseId/:token', async (req, res) => {
  const courseId = Number(req.params.courseId);

  // Si l'étudiant est déjà connecté et a déjà signé ce cours, alerte immédiate avant même le contrôle du jeton.
  if (req.session.userId && req.session.role === 'student' && Number.isInteger(courseId) && courseId > 0) {
    const { rows } = await pool.query(
      'SELECT 1 FROM attendances WHERE course_id = $1 AND student_id = $2',
      [courseId, req.session.userId]
    );
    if (rows[0]) {
      return res.redirect('/sign.html?error=already-signed');
    }
  }

  if (!isValidToken(courseId, req.params.token)) {
    return res.redirect('/sign.html?error=expired');
  }

  // Le scan est gardé dans le cookie signé : l'étudiant peut se connecter sans devoir rescanner.
  req.session.scan = { courseId, expiresAt: Date.now() + SCAN_DURATION };
  res.redirect(req.session.role === 'student' ? '/sign.html' : '/');
});

module.exports = router;
