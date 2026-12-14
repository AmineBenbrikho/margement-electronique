-- Schéma initial de la base d'émargement.
-- Ce fichier est exécuté automatiquement par PostgreSQL au premier démarrage du conteneur.

-- Les utilisateurs : formateurs et étudiants.
CREATE TABLE users (
  id            SERIAL PRIMARY KEY,
  first_name    VARCHAR(100) NOT NULL,
  last_name     VARCHAR(100) NOT NULL,
  email         VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role          VARCHAR(20)  NOT NULL CHECK (role IN ('trainer', 'student')),
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Les sessions de cours créées par un formateur.
CREATE TABLE sessions (
  id          SERIAL PRIMARY KEY,
  title       VARCHAR(200) NOT NULL,
  trainer_id  INTEGER      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  starts_at   TIMESTAMPTZ  NOT NULL,
  ends_at     TIMESTAMPTZ  NOT NULL,
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  CHECK (ends_at > starts_at)
);

-- Les signatures : un étudiant présent à une session.
CREATE TABLE attendances (
  id          SERIAL PRIMARY KEY,
  session_id  INTEGER     NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  student_id  INTEGER     NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  signed_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  -- Un étudiant ne peut signer qu'une seule fois par session :
  -- c'est la base de données elle-même qui le garantit.
  UNIQUE (session_id, student_id)
);

CREATE INDEX idx_sessions_trainer ON sessions(trainer_id);
CREATE INDEX idx_attendances_session ON attendances(session_id);
