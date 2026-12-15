const app = require('./app');
const { createTables } = require('./db');
const { seedDemo } = require('./seed');

const port = process.env.PORT || 3000;

async function start() {
  await createTables();
  if (process.env.SEED_DEMO === 'true') {
    await seedDemo();
  }
  app.listen(port, () => console.log(`Application prête : http://localhost:${port}`));
}

start().catch((error) => {
  console.error('Démarrage impossible :', error);
  process.exit(1);
});
