import * as reviewsService from "./reviews.service.js";
import { responderError } from "../../utils/errorHttp.js";

export async function createReview(req, res) {
  try {
    res.status(201).json(await reviewsService.crearResena(req.usuario.id, req.body ?? {}));
  } catch (error) {
    responderError(res, error, "Error al guardar la reseña");
  }
}

export async function updateReview(req, res) {
  try {
    res.json(await reviewsService.editarResena(req.usuario.id, req.params.id, req.body ?? {}));
  } catch (error) {
    responderError(res, error, "Error al editar la reseña");
  }
}

export async function deleteReview(req, res) {
  try {
    await reviewsService.borrarResena(req.usuario.id, req.params.id);
    res.status(204).end();
  } catch (error) {
    responderError(res, error, "Error al borrar la reseña");
  }
}
