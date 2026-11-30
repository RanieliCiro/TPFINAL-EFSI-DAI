import * as activityService from "./activity.service.js";
import { responderError } from "../../utils/errorHttp.js";

export async function getActivity(req, res) {
  try {
    res.json(await activityService.obtenerActividad(req.usuario.id));
  } catch (error) {
    responderError(res, error, "Error al obtener la actividad");
  }
}
