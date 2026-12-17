const request = require('supertest');
const app = require('../src/app');

test("la page d'accueil affiche le formulaire de connexion", async () => {
  const res = await request(app).get('/');

  expect(res.status).toBe(200);
  expect(res.text).toContain('id="login-form"');
});

test('une adresse inconnue répond 404', async () => {
  const res = await request(app).get('/page-inconnue');

  expect(res.status).toBe(404);
});
