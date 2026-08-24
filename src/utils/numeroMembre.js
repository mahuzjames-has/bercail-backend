// Attribue le prochain numéro de membre disponible, ex: 1 -> "0001".
// Utilise une transaction pour éviter que deux inscriptions simultanées
// reçoivent le même numéro.
async function prochainNumeroMembre(client) {
  const { rows } = await client.query(
    `UPDATE compteur_membres
     SET dernier_numero = dernier_numero + 1
     WHERE id = 1
     RETURNING dernier_numero`
  );
  const n = rows[0].dernier_numero;
  return String(n).padStart(4, "0");
}

module.exports = { prochainNumeroMembre };
