const { pool, resetDatabase, loginAs, createCurrentCourse } = require('./helpers');
 
let trainer;
 
beforeEach(async () => {
  await resetDatabase();
  trainer = await loginAs('formateur@demo.fr');
});
afterAll(() => pool.end());
 
test('un cours créé apparaît dans la liste du formateur', async () => {
  await createCurrentCourse(trainer);
 
  const res = await trainer.get('/api/courses').expect(200);
  expect(res.body).toHaveLength(1);
  expect(res.body[0].title).toBe('JavaScript');
});
 
test('un formateur ne voit pas les cours des autres', async () => {
  const courseId = await createCurrentCourse(trainer);
  const otherTrainer = await loginAs('karim@demo.fr');
 
  const list = await otherTrainer.get('/api/courses').expect(200);
  expect(list.body).toEqual([]);
  await otherTrainer.get(`/api/courses/${courseId}`).expect(404);
});
 
test('un cours sans titre est refusé', async () => {
  const res = await trainer.post('/api/courses').send({ title: '   ' });
 
  expect(res.status).toBe(400);
  expect(res.body.error).toBe('Saisissez un titre pour le cours.');
});
 
test('un cours qui finit avant de commencer est refusé', async () => {
  const res = await trainer.post('/api/courses').send({
    title: 'JavaScript',
    roomId: 1,
    groupId: 1,
    startsAt: '2026-01-05T12:00:00Z',
    endsAt: '2026-01-05T09:00:00Z',
  });
 
  expect(res.status).toBe(400);
  expect(res.body.error).toBe("L'heure de fin doit être après l'heure de début.");
});
 