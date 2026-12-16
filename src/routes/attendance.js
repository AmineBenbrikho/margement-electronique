const express = require('express');
const { pool } = require('../db');
const { notifyCourse } = require('../events');

const router = express.Router();
const PNG_PREFIX = 'data:image/png;base64,';

// Vérifie que req.session.scan existe, contient un id valide et n'est pas expiré.
function getScanState(scan) {
  if (!scan || typeof scan !== 'object') {
    return { valid: false, reason: 'missing' };
  }
  const courseId = Number(scan.courseId);
  const expiresAt = Number(scan.expiresAt);
  if (!Number.isInteger(courseId) || courseId <= 0 || !Number.isFinite(expiresAt)) {
    return { valid: false, reason: 'missing' };
  }
  if (Date.now() > expiresAt) {
    return { valid: false, reason: 'expired' };
  }
  return { valid: true, courseId };
}

// Renvoie les infos du cours scanné et si l'étudiant a déjà signé.
router.get('/', async (req, res) => {
  const scan = getScanState(req.session.scan);
  if (!scan.valid) {
    const message =
      scan.reason === 'expired'
        ? 'Ce QR code a expiré. Scannez-le à nouveau.'
        : 'Scannez le QR code affiché par votre formateur.';
    return res.status(404).json({ error: message });
  }

  const courseResult = await pool.query(
    `SELECT c.id, c.title, r.name AS room, c.starts_at, c.ends_at
     FROM courses c
     JOIN rooms r ON r.id = c.room_id
     WHERE c.id = $1`,
    [scan.courseId]
  );

  const course = courseResult.rows[0];
  if (!course) {
    return res.status(404).json({ error: 'Cours introuvable. Scannez à nouveau le QR code.' });
  }

  const attendanceResult = await pool.query(
    'SELECT 1 FROM attendances WHERE course_id = $1 AND student_id = $2',
    [course.id, req.session.userId]
  );

  res.json({
    title: course.title,
    room: course.room,
    startsAt: course.starts_at,
    endsAt: course.ends_at,
    alreadySigned: Boolean(attendanceResult.rows[0]),
  });
});

// Enregistre la signature de l'étudiant connecté après contrôles.
router.post('/', async (req, res) => {
  // 1. Scan absent ou expiré.
  const scan = getScanState(req.session.scan);
  if (!scan.valid) {
    const message =
      scan.reason === 'expired'
        ? 'Ce QR code a expiré. Scannez-le à nouveau.'
        : 'Scannez le QR code affiché par votre formateur.';
    return res.status(403).json({ error: message });
  }

  const courseResult = await pool.query(
    'SELECT id, group_id, starts_at, ends_at FROM courses WHERE id = $1',
    [scan.courseId]
  );
  const course = courseResult.rows[0];
  if (!course) {
    return res.status(403).json({ error: 'Cours introuvable. Scannez à nouveau le QR code.' });
  }

  // 2. Classe de l'étudiant différente de celle du cours.
  const studentResult = await pool.query('SELECT group_id FROM users WHERE id = $1', [req.session.userId]);
  const student = studentResult.rows[0];
  if (!student || student.group_id !== course.group_id) {
    return res.status(403).json({ error: "Ce cours n'est pas prévu pour votre classe." });
  }

  // 3. Cours pas encore commencé ou déjà terminé.
  const now = new Date();
  if (now < new Date(course.starts_at)) {
    return res.status(403).json({ error: "Ce cours n'a pas encore commencé." });
  }
  if (now > new Date(course.ends_at)) {
    return res.status(403).json({ error: 'Ce cours est terminé.' });
  }

  // 4. Signature absente ou format invalide.
  const { signature } = req.body ?? {};
  if (
    typeof signature !== 'string' ||
    !signature.startsWith(PNG_PREFIX) ||
    signature.slice(PNG_PREFIX.length).trim().length === 0
  ) {
    return res.status(400).json({ error: 'Signez dans la zone prévue avant de valider.' });
  }

  // 5. Enregistrement en base ; UNIQUE (course_id, student_id) empêche les doublons.
  try {
    await pool.query(
      'INSERT INTO attendances (course_id, student_id, signature) VALUES ($1, $2, $3)',
      [course.id, req.session.userId, signature]
    );
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({ error: 'Vous avez déjà signé votre présence.' });
    }
    throw error;
  }

  notifyCourse(course.id); // met à jour l'écran du formateur
  res.status(201).json({ message: 'Présence enregistrée' });
});

module.exports = router;
