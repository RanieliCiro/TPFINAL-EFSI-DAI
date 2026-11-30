import * as profileService from "./profile.service.js";
import { responderError } from "../../utils/errorHttp.js";

export async function getProfile(req, res) {
  try {
    res.json(await profileService.obtenerPerfil(req.usuario.id));
  } catch (error) {
    responderError(res, error, "Error al obtener el perfil");
  }
}

export async function updateProfile(req, res) {
  try {
    res.json(await profileService.actualizarPerfil(req.usuario.id, req.body ?? {}));
  } catch (error) {
    responderError(res, error, "Error al actualizar el perfil");
  }
}
