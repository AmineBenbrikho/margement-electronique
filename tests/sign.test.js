// Signature de l'étudiant : tous les contrôles avant l'enregistrement.
const { createToken } = require('../src/qrToken');
const { pool, resetDatabase, loginAs, createCurrentCourse } = require('./helpers');
 
const SIGNATURE = 'data:image/png;base64,AAAA';
 
let courseId;
let student;
 
beforeEach(async () => {
  await resetDatabase();
  courseId = await createCurrentCourse(await loginAs('formateur@demo.fr'));
  student = await loginAs('lina@demo.fr');
});
afterAll(() => pool.end());
 
function scan(person) {
  return person.get(`/scan/${courseId}/${createToken(courseId)}`);
}
 
function sign(person, signature = SIGNATURE) {
  return person.post('/api/sign').send({ signature });
}
 
async function countSignatures() {
  const { rows } = await pool.query('SELECT COUNT(*)::int AS total FROM attendances');
  return rows[0].total;
}
 
test('après un scan, l\'étudiant peut signer', async () => {
  await scan(student);
  const res = await sign(student);
 
  expect(res.status).toBe(201);
  expect(await countSignatures()).toBe(1);
});
 
test('sans scan, la signature est refusée', async () => {
  const res = await sign(student);
 
  expect(res.status).toBe(403);
  expect(await countSignatures()).toBe(0);
});
 
test('signer deux fois est refusé', async () => {
  await scan(student);
  await sign(student);
  const res = await sign(student);
 
  expect(res.status).toBe(409);
  expect(res.body.error).toBe('Vous avez déjà signé votre présence.');
  expect(await countSignatures()).toBe(1);
});
 
test('scanner à nouveau après avoir signé affiche l\'alerte « déjà signé »', async () => {
  await scan(student);
  await sign(student);
  const res = await scan(student);
 
  expect(res.headers.location).toBe('/sign.html?error=already-signed');
});
 
test('un étudiant d\'une autre classe ne peut pas signer', async () => {
  const tom = await loginAs('tom@demo.fr');
  await scan(tom);
  const res = await sign(tom);
 
  expect(res.status).toBe(403);
  expect(res.body.error).toBe("Ce cours n'est pas prévu pour votre classe.");
});
 
test('un cours terminé ne peut plus être signé', async () => {
  await scan(student);
  await pool.query("UPDATE courses SET ends_at = NOW() - INTERVAL '1 minute' WHERE id = $1", [courseId]);
  const res = await sign(student);
 
  expect(res.status).toBe(403);
  expect(res.body.error).toBe('Ce cours est terminé.');
});
 
test('une signature vide est refusée', async () => {
  await scan(student);
  const res = await sign(student, '');
 
  expect(res.status).toBe(400);
  expect(await countSignatures()).toBe(0);
});