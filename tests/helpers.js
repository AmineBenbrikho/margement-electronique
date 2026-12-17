// Petites fonctions partagées par les tests.
const request = require('supertest');
const app = require('../src/app');
const { pool, createTables } = require('../src/db');
const { seedDemo } = require('../src/seed');

const HOUR = 60 * 60 * 1000;

// Repart d'une base propre, avec seulement les données de démo.
async function resetDatabase() {
  await createTables();
  await pool.query('TRUNCATE attendances, courses, users, groups RESTART IDENTITY');
  await seedDemo();
}

// Connecte une personne. L'agent garde son cookie, comme un navigateur.
async function loginAs(email) {
  const agent = request.agent(app);
  await agent.post('/api/login').send({ email, password: 'demo1234' }).expect(200);
  return agent;
}

// Le formateur crée un cours qui a lieu maintenant, pour la classe de Lina. Renvoie son id.
async function createCurrentCourse(trainer) {
  const { rows } = await pool.query("SELECT group_id FROM users WHERE email = 'lina@demo.fr'");
  const rooms = await trainer.get('/api/rooms');
  const res = await trainer
    .post('/api/courses')
    .send({
      title: 'JavaScript',
      roomId: rooms.body[0].id,
      groupId: rows[0].group_id,
      startsAt: new Date(Date.now() - HOUR).toISOString(),
      endsAt: new Date(Date.now() + HOUR).toISOString(),
    })
    .expect(201);
  return res.body.id;
}

module.exports = { app, pool, resetDatabase, loginAs, createCurrentCourse };
