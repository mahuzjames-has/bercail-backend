const jwt = require("jsonwebtoken");

// Vérifie que la requête contient un jeton valide (header: Authorization: Bearer <token>)
// et attache l'identité du membre à req.membre pour les routes suivantes.
function exigerConnexion(req, res, next) {
  const enTete = req.headers.authorization || "";
  const jeton = enTete.startsWith("Bearer ") ? enTete.slice(7) : null;

  if (!jeton) {
    return res.status(401).json({ erreur: "Connexion requise." });
  }

  try {
    const payload = jwt.verify(jeton, process.env.JWT_SECRET);
    req.membre = payload; // { id, numero_membre }
    next();
  } catch (e) {
    return res.status(401).json({ erreur: "Session invalide ou expirée, reconnectez-vous." });
  }
}

module.exports = { exigerConnexion };
