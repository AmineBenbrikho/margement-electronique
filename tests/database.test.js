const { pool, createTables } = require('../src/db');
const { seedDemo } = require('../src/seed');

let trainer;
let student;

beforeAll(createTables);

// Chaque test repart d'une base propre avec les données de démo.
beforeEach(async () => {
  await pool.query('TRUNCATE attendances, courses, users, groups RESTART IDENTITY');
  await seedDemo();
  trainer = (await pool.query("SELECT * FROM users WHERE email = 'formateur@demo.fr'")).rows[0];
  student = (await pool.query("SELECT * FROM users WHERE email = 'lina@demo.fr'")).rows[0];
});

afterAll(() => pool.end());

function addCourse(startsAt, endsAt) {
  return pool.query(
    `INSERT INTO courses (title, trainer_id, group_id, room_id, starts_at, ends_at)
     VALUES ('JavaScript', $1, $2, (SELECT id FROM rooms WHERE name = 'Salle 100'), $3, $4) RETURNING id`,
    [trainer.id, student.group_id, startsAt, endsAt]
  );
}

function sign(courseId) {
  return pool.query(
    "INSERT INTO attendances (course_id, student_id, signature) VALUES ($1, $2, 'image')",
    [courseId, student.id]
  );
}

test('relancer les données de démo ne crée pas de doublon', async () => {
  await seedDemo();

  const { rows } = await pool.query('SELECT COUNT(*)::int AS total FROM users');
  expect(rows[0].total).toBe(8);
});

test('le mot de passe n\'est pas enregistré en clair', () => {
  expect(student.password_hash).not.toContain('demo1234');
});

test('un étudiant ne peut pas signer deux fois le même cours', async () => {
  const { rows } = await addCourse('2026-01-05T09:00:00Z', '2026-01-05T12:00:00Z');
  await sign(rows[0].id);

  await expect(sign(rows[0].id)).rejects.toThrow(/unique/);
});

test('un cours ne peut pas finir avant de commencer', async () => {
  await expect(addCourse('2026-01-05T12:00:00Z', '2026-01-05T09:00:00Z')).rejects.toThrow(/check/);
});
