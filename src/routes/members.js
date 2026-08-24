const express = require("express");
const QRCode = require("qrcode");
const pool = require("../db");
const { exigerConnexion } = require("../middleware/auth");

const router = express.Router();

// GET /membres/moi — profil du membre connecté
router.get("/moi", exigerConnexion, async (req, res) => {
  const { rows } = await pool.query(
    `SELECT id, numero_membre, nom_complet, email, telephone, statut, date_adhesion
     FROM membres WHERE id = $1`,
    [req.membre.id]
  );
  if (!rows[0]) return res.status(404).json({ erreur: "Membre introuvable." });
  res.json(rows[0]);
});

// GET /membres/moi/badge — badge avec QR code encodé en image (data URL)
// Le QR code contient uniquement l'identifiant vérifiable, pas de données
// personnelles, pour rester lisible par un simple scanner à l'accueil.
router.get("/moi/badge", exigerConnexion, async (req, res) => {
  const { rows } = await pool.query(
    `SELECT numero_membre, nom_complet, statut, date_adhesion
     FROM membres WHERE id = $1`,
    [req.membre.id]
  );
  const membre = rows[0];
  if (!membre) return res.status(404).json({ erreur: "Membre introuvable." });

  const contenuQr = JSON.stringify({
    type: "badge_bercail",
    numero_membre: membre.numero_membre,
  });

  const qrCodeDataUrl = await QRCode.toDataURL(contenuQr, { margin: 1, width: 300 });

  res.json({
    nom_complet: membre.nom_complet,
    numero_membre: membre.numero_membre,
    statut: membre.statut,
    date_adhesion: membre.date_adhesion,
    qr_code: qrCodeDataUrl, // à afficher directement dans une balise <img src="...">
  });
});

// POST /membres/verifier-badge — utilisé par l'équipe d'accueil pour valider
// un badge scanné. À protéger plus tard par un rôle "accueil" dédié.
router.post("/verifier-badge", exigerConnexion, async (req, res) => {
  const { numero_membre } = req.body;
  const { rows } = await pool.query(
    "SELECT nom_complet, statut FROM membres WHERE numero_membre = $1",
    [numero_membre]
  );
  const membre = rows[0];
  if (!membre) return res.status(404).json({ valide: false, erreur: "Badge inconnu." });

  res.json({
    valide: membre.statut === "actif",
    nom_complet: membre.nom_complet,
    statut: membre.statut,
  });
});

module.exports = router;
