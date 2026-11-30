import * as libraryService from "./library.service.js";
import { responderError } from "../../utils/errorHttp.js";

export async function getLibrary(req, res) {
  try {
    res.json(await libraryService.obtenerBiblioteca(req.usuario.id));
  } catch (error) {
    responderError(res, error, "Error al obtener la biblioteca");
  }
}

export async function addToLibrary(req, res) {
  try {
    res.status(201).json(await libraryService.agregarCancion(req.usuario.id, req.body ?? {}));
  } catch (error) {
    responderError(res, error, "Error al guardar la canción");
  }
}

export async function updateLibraryItem(req, res) {
  try {
    res.json(await libraryService.actualizarCancion(req.usuario.id, req.params.id, req.body ?? {}));
  } catch (error) {
    responderError(res, error, "Error al actualizar la canción");
  }
}

export async function removeFromLibrary(req, res) {
  try {
    await libraryService.quitarCancion(req.usuario.id, req.params.id);
    res.status(204).end();
  } catch (error) {
    responderError(res, error, "Error al quitar la canción");
  }
}
