-- Schéma de la base. Exécuté à chaque démarrage : IF NOT EXISTS évite de recréer les tables.

-- Les classes.
CREATE TABLE IF NOT EXISTS groups (
  id   SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE
);

-- Les salles.
CREATE TABLE IF NOT EXISTS rooms (
  id   SERIAL PRIMARY KEY,
  name VARCHAR(50) NOT NULL UNIQUE
);

-- Les formateurs et les étudiants. Un étudiant appartient forcément à une classe.
CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  first_name    VARCHAR(100) NOT NULL,
  last_name     VARCHAR(100) NOT NULL,
  email         VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role          VARCHAR(20)  NOT NULL CHECK (role IN ('trainer', 'student')),
  group_id      INTEGER      REFERENCES groups(id),
  CHECK (role = 'trainer' OR group_id IS NOT NULL)
);

-- Les cours créés par un formateur, pour une classe et dans une salle.
CREATE TABLE IF NOT EXISTS courses (
  id         SERIAL PRIMARY KEY,
  title      VARCHAR(200) NOT NULL,
  trainer_id INTEGER      NOT NULL REFERENCES users(id),
  group_id   INTEGER      NOT NULL REFERENCES groups(id),
  room_id    INTEGER      NOT NULL REFERENCES rooms(id),
  starts_at  TIMESTAMPTZ  NOT NULL,
  ends_at    TIMESTAMPTZ  NOT NULL,
  CHECK (ends_at > starts_at)
);

-- Les signatures. UNIQUE : un étudiant ne signe qu'une seule fois par cours.
CREATE TABLE IF NOT EXISTS attendances (
  id         SERIAL PRIMARY KEY,
  course_id  INTEGER     NOT NULL REFERENCES courses(id),
  student_id INTEGER     NOT NULL REFERENCES users(id),
  signature  TEXT        NOT NULL,
  signed_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (course_id, student_id)
);
