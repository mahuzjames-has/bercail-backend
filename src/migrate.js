// Exécute tous les fichiers .sql du dossier migrations/, dans l'ordre.
// Usage : npm run migrate

const fs = require("fs");
const path = require("path");
const pool = require("./db");

async function main() {
  const dir = path.join(__dirname, "..", "migrations");
  const fichiers = fs.readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();

  for (const fichier of fichiers) {
    const sql = fs.readFileSync(path.join(dir, fichier), "utf8");
    console.log(`Application de ${fichier}...`);
    await pool.query(sql);
  }

  console.log("Migrations terminées.");
  await pool.end();
}

main().catch((err) => {
  console.error("Échec des migrations :", err);
  process.exit(1);
});
