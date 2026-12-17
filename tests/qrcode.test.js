// QR code : le jeton change toutes les 30 secondes et ne peut pas être inventé.
const request = require('supertest');
const { createToken, isValidToken } = require('../src/qrToken');
const { app, pool, resetDatabase, loginAs, createCurrentCourse } = require('./helpers');

// On choisit l'heure nous-mêmes : pas besoin d'attendre 30 secondes pendant le test.
const NOW = 1_800_000_000_000;
const SECOND = 1000;

beforeEach(resetDatabase);
afterAll(() => pool.end());

test('le jeton change toutes les 30 secondes', () => {
  expect(createToken(1, NOW + 30 * SECOND)).not.toBe(createToken(1, NOW));
});

test('un jeton est accepté pendant sa tranche et la suivante, puis refusé', () => {
  const token = createToken(1, NOW);

  expect(isValidToken(1, token, NOW)).toBe(true);
  expect(isValidToken(1, token, NOW + 30 * SECOND)).toBe(true);
  expect(isValidToken(1, token, NOW + 60 * SECOND)).toBe(false);
});

test('le jeton d\'un cours ne marche pas pour un autre cours', () => {
  expect(isValidToken(2, createToken(1, NOW), NOW)).toBe(false);
});

test('scanner un vrai QR code permet de voir le cours à signer', async () => {
  const courseId = await createCurrentCourse(await loginAs('formateur@demo.fr'));
  const student = await loginAs('lina@demo.fr');

  const scan = await student.get(`/scan/${courseId}/${createToken(courseId)}`);
  expect(scan.headers.location).toBe('/sign.html');

  const res = await student.get('/api/sign').expect(200);
  expect(res.body.title).toBe('JavaScript');
});

test('un QR code falsifié est refusé', async () => {
  const courseId = await createCurrentCourse(await loginAs('formateur@demo.fr'));

  const res = await request(app).get(`/scan/${courseId}/0000000000000000`);

  expect(res.headers.location).toBe('/sign.html?error=expired');
});

test('un formateur ne peut pas afficher le QR code d\'un autre formateur', async () => {
  const courseId = await createCurrentCourse(await loginAs('formateur@demo.fr'));
  const otherTrainer = await loginAs('karim@demo.fr');

  await otherTrainer.get(`/api/courses/${courseId}/qr`).expect(404);
});
