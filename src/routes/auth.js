const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const pool = require("../db");
const { prochainNumeroMembre } = require("../utils/numeroMembre");

const router = express.Router();

// POST /auth/inscription
// Crée un nouveau membre.
router.post("/inscription", async (req, res) => {
  const { nom_complet, email, telephone, mot_de_passe } = req.body;

  if (!nom_complet || !telephone || !mot_de_passe) {
    return res.status(400).json({
      erreur: "Le nom complet, le téléphone et le mot de passe sont obligatoires.",
    });
  }
  if (mot_de_passe.length < 8) {
    return res.status(400).json({ erreur: "Le mot de passe doit contenir au moins 8 caractères." });
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const numero_membre = await prochainNumeroMembre(client);
    const hash = await bcrypt.hash(mot_de_passe, 10);

    const { rows } = await client.query(
      `INSERT INTO membres (numero_membre, nom_complet, email, telephone, mot_de_passe_hash)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, numero_membre, nom_complet, email, telephone, statut, date_adhesion`,
      [numero_membre, nom_complet, email || null, telephone, hash]
    );

    await client.query("COMMIT");

    const membre = rows[0];
    const jeton = jwt.sign(
      { id: membre.id, numero_membre: membre.numero_membre },
      process.env.JWT_SECRET,
      { expiresIn: "30d" }
    );

    res.status(201).json({ membre, jeton });
  } catch (e) {
    await client.query("ROLLBACK");
    if (e.code === "23505") {
      // violation de contrainte unique (email ou téléphone déjà utilisé)
      return res.status(409).json({ erreur: "Ce numéro ou cet email est déjà associé à un compte." });
    }
    console.error(e);
    res.status(500).json({ erreur: "Une erreur est survenue, réessayez." });
  } finally {
    client.release();
  }
});

// POST /auth/connexion
router.post("/connexion", async (req, res) => {
  const { telephone, mot_de_passe } = req.body;
  if (!telephone || !mot_de_passe) {
    return res.status(400).json({ erreur: "Téléphone et mot de passe requis." });
  }

  const { rows } = await pool.query("SELECT * FROM membres WHERE telephone = $1", [telephone]);
  const membre = rows[0];

  if (!membre) {
    return res.status(401).json({ erreur: "Identifiants incorrects." });
  }

  const motDePasseValide = await bcrypt.compare(mot_de_passe, membre.mot_de_passe_hash);
  if (!motDePasseValide) {
    return res.status(401).json({ erreur: "Identifiants incorrects." });
  }

  const jeton = jwt.sign(
    { id: membre.id, numero_membre: membre.numero_membre },
    process.env.JWT_SECRET,
    { expiresIn: "30d" }
  );

  res.json({
    membre: {
      id: membre.id,
      numero_membre: membre.numero_membre,
      nom_complet: membre.nom_complet,
      email: membre.email,
      telephone: membre.telephone,
      statut: membre.statut,
      date_adhesion: membre.date_adhesion,
    },
    jeton,
  });
});

module.exports = router;
