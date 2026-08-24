-- Schéma initial : membres de l'association

CREATE TABLE IF NOT EXISTS membres (
  id                SERIAL PRIMARY KEY,
  numero_membre     VARCHAR(10) UNIQUE NOT NULL,   -- ex: '0142'
  nom_complet       VARCHAR(120) NOT NULL,
  email             VARCHAR(160) UNIQUE,
  telephone         VARCHAR(20) UNIQUE NOT NULL,   -- utilisé pour WhatsApp
  mot_de_passe_hash VARCHAR(255) NOT NULL,
  statut            VARCHAR(20) NOT NULL DEFAULT 'actif', -- actif / suspendu
  date_adhesion     DATE NOT NULL DEFAULT CURRENT_DATE,
  cree_le           TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Le numéro de membre est généré séquentiellement à l'inscription.
-- On garde une table à part pour ce compteur afin d'éviter les collisions.
CREATE TABLE IF NOT EXISTS compteur_membres (
  id INTEGER PRIMARY KEY DEFAULT 1,
  dernier_numero INTEGER NOT NULL DEFAULT 0
);
INSERT INTO compteur_membres (id, dernier_numero)
VALUES (1, 0) ON CONFLICT (id) DO NOTHING;
