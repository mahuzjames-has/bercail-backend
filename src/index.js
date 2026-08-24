require("dotenv").config();
const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/auth");
const memberRoutes = require("./routes/members");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ statut: "ok", service: "bercail-backend" });
});

app.use("/auth", authRoutes);
app.use("/membres", memberRoutes);

// Gestionnaire d'erreurs générique en dernier recours
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ erreur: "Erreur interne du serveur." });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`bercail-backend démarré sur http://localhost:${PORT}`);
});
