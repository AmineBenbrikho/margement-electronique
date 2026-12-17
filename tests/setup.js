// Les tests utilisent leur propre base, jamais celle de l'application.
if (!process.env.TEST_DATABASE_URL) {
  throw new Error('TEST_DATABASE_URL manquant. Lancer : docker compose run --rm app npm test');
}
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
