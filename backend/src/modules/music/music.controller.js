import * as musicService from "./music.service.js";
import { responderError } from "../../utils/errorHttp.js";

export async function searchMusic(req, res) {
  try {
    res.json(await musicService.buscarCanciones(req.query.term));
  } catch (error) {
    responderError(res, error, "Error al buscar canciones");
  }
}

export async function getSong(req, res) {
  try {
    res.json(await musicService.obtenerCancion(req.usuario.id, req.params.id));
  } catch (error) {
    responderError(res, error, "Error al obtener la canción");
  }
}
