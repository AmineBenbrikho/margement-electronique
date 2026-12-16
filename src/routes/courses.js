const express = require('express');
const QRCode = require('qrcode');
const { pool } = require('../db');
const { subscribe } = require('../events');
const { createToken, secondsBeforeNextToken } = require('../qrToken');

const router = express.Router();

// Un cours avec le nom de sa salle et de sa classe.
const SELECT_COURSE = `
  SELECT c.id, c.title, r.name AS room, g.name AS group_name, c.starts_at, c.ends_at
  FROM courses c
  JOIN rooms r ON r.id = c.room_id
  JOIN groups g ON g.id = c.group_id`;

// Convertit une ligne SQL en objet JSON camelCase pour la page.
function toPublicCourse(row) {
  return {
    id: row.id,
    title: row.title,
    room: row.room,
    groupName: row.group_name,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
  };
}

// Vérifie qu'une valeur représente un identifiant entier positif.
function parsePositiveInt(value) {
  const num = Number(value);
  return Number.isInteger(num) && num > 0 ? num : null;
}

// Liste uniquement les cours du formateur connecté, le plus récent en premier.
router.get('/', async (req, res) => {
  const { rows } = await pool.query(
    `${SELECT_COURSE}
     WHERE c.trainer_id = $1
     ORDER BY c.starts_at DESC, c.id DESC`,
    [req.session.userId]
  );

  res.json(rows.map(toPublicCourse));
});

// Crée un nouveau cours pour le formateur connecté.
router.post('/', async (req, res) => {
  const { title, roomId, groupId, startsAt, endsAt } = req.body ?? {};

  if (typeof title !== 'string' || title.trim().length === 0) {
    return res.status(400).json({ error: 'Saisissez un titre pour le cours.' });
  }
  const cleanTitle = title.trim();
  if (cleanTitle.length > 200) {
    return res.status(400).json({ error: 'Le titre ne doit pas dépasser 200 caractères.' });
  }

  const parsedRoomId = parsePositiveInt(roomId);
  if (!parsedRoomId) {
    return res.status(400).json({ error: 'Choisissez une salle valide.' });
  }

  const parsedGroupId = parsePositiveInt(groupId);
  if (!parsedGroupId) {
    return res.status(400).json({ error: 'Choisissez une classe valide.' });
  }

  if (typeof startsAt !== 'string' || typeof endsAt !== 'string') {
    return res.status(400).json({ error: 'Saisissez une date et des heures valides.' });
  }
  const startDate = new Date(startsAt);
  const endDate = new Date(endsAt);
  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
    return res.status(400).json({ error: 'Saisissez une date et des heures valides.' });
  }
  if (endDate <= startDate) {
    return res.status(400).json({ error: "L'heure de fin doit être après l'heure de début." });
  }

  const roomResult = await pool.query('SELECT id, name FROM rooms WHERE id = $1', [parsedRoomId]);
  if (!roomResult.rows[0]) {
    return res.status(400).json({ error: 'Salle introuvable. Choisissez une salle dans la liste.' });
  }

  const groupResult = await pool.query('SELECT id, name FROM groups WHERE id = $1', [parsedGroupId]);
  if (!groupResult.rows[0]) {
    return res.status(400).json({ error: 'Classe introuvable. Choisissez une classe dans la liste.' });
  }

  // trainer_id vient toujours de la session, jamais du corps de la requête.
  const { rows } = await pool.query(
    `INSERT INTO courses (title, trainer_id, group_id, room_id, starts_at, ends_at)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, title, starts_at, ends_at`,
    [cleanTitle, req.session.userId, parsedGroupId, parsedRoomId, startDate.toISOString(), endDate.toISOString()]
  );

  const created = rows[0];
  res.status(201).json({
    id: created.id,
    title: created.title,
    room: roomResult.rows[0].name,
    groupName: groupResult.rows[0].name,
    startsAt: created.starts_at,
    endsAt: created.ends_at,
  });
});

// Cherche un cours du formateur connecté. Le cours d'un autre formateur est « introuvable ».
async function findCourse(req) {
  const courseId = parsePositiveInt(req.params.id);
  const { rows } = await pool.query(`${SELECT_COURSE} WHERE c.id = $1 AND c.trainer_id = $2`, [
    courseId,
    req.session.userId,
  ]);
  return rows[0];
}

router.get('/:id', async (req, res) => {
  const course = await findCourse(req);
  if (!course) {
    return res.status(404).json({ error: 'Cours introuvable.' });
  }
  res.json(toPublicCourse(course));
});

// Le QR code du moment, sous forme d'image. Rien n'est enregistré : il est recalculé à chaque fois.
router.get('/:id/qr', async (req, res) => {
  const course = await findCourse(req);
  if (!course) {
    return res.status(404).json({ error: 'Cours introuvable.' });
  }

  const url = `${process.env.BASE_URL}/scan/${course.id}/${createToken(course.id)}`;
  const image = await QRCode.toDataURL(url, { width: 800, margin: 2 });
  res.json({ image, expiresIn: secondsBeforeNextToken() });
});

// Tous les étudiants de la classe du cours. LEFT JOIN garde aussi ceux qui n'ont pas signé :
// leur signedAt est vide, ce sont les absents.
async function findAttendances(courseId) {
  const { rows } = await pool.query(
    `SELECT u.id, u.first_name, u.last_name, a.signed_at
     FROM courses c
     JOIN users u ON u.group_id = c.group_id AND u.role = 'student'
     LEFT JOIN attendances a ON a.course_id = c.id AND a.student_id = u.id
     WHERE c.id = $1
     ORDER BY LOWER(u.last_name), LOWER(u.first_name)`,
    [courseId]
  );
  return rows.map((row) => ({
    studentId: row.id,
    firstName: row.first_name,
    lastName: row.last_name,
    signedAt: row.signed_at,
  }));
}

router.get('/:id/attendances', async (req, res) => {
  const course = await findCourse(req);
  if (!course) {
    return res.status(404).json({ error: 'Cours introuvable.' });
  }
  res.json(await findAttendances(course.id));
});

// Temps réel : la connexion reste ouverte, et le serveur prévient la page à chaque signature.
router.get('/:id/events', async (req, res) => {
  const course = await findCourse(req);
  if (!course) {
    return res.status(404).json({ error: 'Cours introuvable.' });
  }
  subscribe(course.id, res);
});

module.exports = router;
