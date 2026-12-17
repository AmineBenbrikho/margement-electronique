// Suivi des présences en direct.
const request = require('supertest');
const { createToken } = require('../src/qrToken');
const { app, pool, resetDatabase, loginAs, createCurrentCourse } = require('./helpers');

let trainer;
let courseId;

beforeEach(async () => {
  await resetDatabase();
  trainer = await loginAs('formateur@demo.fr');
  courseId = await createCurrentCourse(trainer);
});
afterAll(() => pool.end());

// Lina scanne le QR code et signe.
async function signAsLina() {
  const student = await loginAs('lina@demo.fr');
  await student.get(`/scan/${courseId}/${createToken(courseId)}`);
  await student.post('/api/sign').send({ signature: 'data:image/png;base64,AAAA' }).expect(201);
}

test('un étudiant est absent, puis présent après sa signature', async () => {
  const before = await trainer.get(`/api/courses/${courseId}/attendances`);
  expect(before.body).toHaveLength(3); // Lina, Hugo et Sarah sont dans cette classe
  expect(before.body.every((student) => student.signedAt === null)).toBe(true);

  await signAsLina();

  const after = await trainer.get(`/api/courses/${courseId}/attendances`);
  const present = after.body.filter((student) => student.signedAt);
  expect(present.map((student) => student.firstName)).toEqual(['Lina']);
});

test('une signature prévient la page du formateur', async () => {
  const login = await request(app).post('/api/login').send({ email: 'formateur@demo.fr', password: 'demo1234' });
  const cookie = login.headers['set-cookie'].map((text) => text.split(';')[0]).join('; ');
  const page = new AbortController();
  const timer = setTimeout(() => page.abort(), 3000); // sans message après 3 secondes, le test échoue

  // Le temps réel garde la connexion ouverte : il faut un vrai serveur, sur un port libre.
  const server = app.listen(0);

  try {
    const url = `http://localhost:${server.address().port}/api/courses/${courseId}/events`;
    const response = await fetch(url, { headers: { cookie }, signal: page.signal });
    const reader = response.body.getReader();

    await signAsLina();

    const { value } = await reader.read(); // attend le message du serveur
    expect(new TextDecoder().decode(value)).toBe('data: signed\n\n');
  } finally {
    clearTimeout(timer);
    page.abort(); // ferme la page
    await new Promise((resolve) => server.close(resolve));
  }
});

test('un autre formateur ne peut pas suivre ce cours', async () => {
  const otherTrainer = await loginAs('karim@demo.fr');

  await otherTrainer.get(`/api/courses/${courseId}/attendances`).expect(404);
  await otherTrainer.get(`/api/courses/${courseId}/events`).expect(404);
});
