const { createApp } = require('./app');
const db = require('./db');

const PORT = process.env.PORT || 3000;

const app = createApp({ db });

app.listen(PORT, () => {
  console.log(`API démarrée sur http://localhost:${PORT}`);
});
