// Connexion, inscription et protection par rôle.
const request = require('supertest');
const { app, pool, resetDatabase, loginAs } = require('./helpers');

const newStudent = {
  firstName: 'Emma',
  lastName: 'Durand',
  email: 'emma@test.fr',
  password: 'motdepasse',
  groupId: 1,
};

beforeEach(resetDatabase);
afterAll(() => pool.end());

test('un bon mot de passe connecte la personne', async () => {
  const trainer = await loginAs('formateur@demo.fr');
  const res = await trainer.get('/api/me');

  expect(res.status).toBe(200);
  expect(res.body.role).toBe('trainer');
  expect(res.body.password_hash).toBeUndefined(); // le mot de passe ne sort jamais du serveur
});

test('un mauvais mot de passe est refusé', async () => {
  const res = await request(app)
    .post('/api/login')
    .send({ email: 'formateur@demo.fr', password: 'mauvais' });

  expect(res.status).toBe(401);
  expect(res.body.error).toBe('Email ou mot de passe incorrect.');
});

test('après la déconnexion, la personne n\'est plus connectée', async () => {
  const student = await loginAs('lina@demo.fr');
  await student.post('/api/logout').expect(204);

  await student.get('/api/me').expect(401);
});

test('un nouvel étudiant peut s\'inscrire et est connecté', async () => {
  const visitor = request.agent(app);
  await visitor.post('/api/register').send(newStudent).expect(201);

  const res = await visitor.get('/api/me');
  expect(res.body.firstName).toBe('Emma');
});

test('un email déjà utilisé est refusé', async () => {
  const res = await request(app)
    .post('/api/register')
    .send({ ...newStudent, email: 'lina@demo.fr' });

  expect(res.status).toBe(409);
});

test('personne ne peut s\'inscrire comme formateur', async () => {
  const res = await request(app)
    .post('/api/register')
    .send({ ...newStudent, role: 'trainer' });

  expect(res.body.role).toBe('student');
});

test('un étudiant n\'a pas accès aux cours du formateur', async () => {
  const student = await loginAs('lina@demo.fr');

  await student.get('/api/courses').expect(403);
});

test('sans connexion, les cours sont inaccessibles', async () => {
  await request(app).get('/api/courses').expect(401);
});
