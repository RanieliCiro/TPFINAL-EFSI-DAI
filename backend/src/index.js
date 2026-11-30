import "dotenv/config";
import express from "express";
import cors from "cors";
import authRoutes from "./modules/auth/auth.routes.js";
import libraryRoutes from "./modules/library/library.routes.js";
import activityRoutes from "./modules/activity/activity.routes.js";
import statsRoutes from "./modules/stats/stats.routes.js";
import collectionsRoutes from "./modules/collections/collections.routes.js";
import musicRoutes from "./modules/music/music.routes.js";
import profileRoutes from "./modules/profile/profile.routes.js";
import reviewsRoutes from "./modules/reviews/reviews.routes.js";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({ origin: process.env.FRONTEND_URL }));
app.use(express.json({ limit: "3mb" }));

app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});

app.use("/api/auth", authRoutes);
app.use("/api/library", libraryRoutes);
app.use("/api/activity", activityRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/collections", collectionsRoutes);
app.use("/api/music", musicRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/reviews", reviewsRoutes);

app.use((error, req, res, next) => {
  if (error.type === "entity.too.large") {
    return res.status(413).json({ error: "Los datos enviados son demasiado grandes" });
  }
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ error: "El cuerpo del pedido no es un JSON válido" });
  }
  next(error);
});

app.listen(PORT, () => {
  console.log(`Servidor escuchando en el puerto ${PORT}`);
});
