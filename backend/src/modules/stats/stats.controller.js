import * as statsService from "./stats.service.js";
import { responderError } from "../../utils/errorHttp.js";

export async function getStats(req, res) {
  try {
    res.json(await statsService.obtenerEstadisticas(req.usuario.id));
  } catch (error) {
    responderError(res, error, "Error al obtener las estadísticas");
  }
}
