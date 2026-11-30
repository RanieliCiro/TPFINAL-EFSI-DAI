import * as collectionsService from "./collections.service.js";
import { responderError } from "../../utils/errorHttp.js";

export async function getCollections(req, res) {
  try {
    res.json(await collectionsService.obtenerPlaylists(req.usuario.id));
  } catch (error) {
    responderError(res, error, "Error al obtener las playlists");
  }
}

export async function getCollection(req, res) {
  try {
    res.json(await collectionsService.obtenerPlaylist(req.usuario.id, req.params.id));
  } catch (error) {
    responderError(res, error, "Error al obtener la playlist");
  }
}

export async function createCollection(req, res) {
  try {
    res.status(201).json(await collectionsService.crearPlaylist(req.usuario.id, req.body ?? {}));
  } catch (error) {
    responderError(res, error, "Error al crear la playlist");
  }
}

export async function updateCollection(req, res) {
  try {
    res.json(await collectionsService.actualizarPlaylist(req.usuario.id, req.params.id, req.body ?? {}));
  } catch (error) {
    responderError(res, error, "Error al editar la playlist");
  }
}

export async function deleteCollection(req, res) {
  try {
    await collectionsService.borrarPlaylist(req.usuario.id, req.params.id);
    res.status(204).end();
  } catch (error) {
    responderError(res, error, "Error al borrar la playlist");
  }
}

export async function addItem(req, res) {
  try {
    const item = await collectionsService.agregarCancion(req.usuario.id, req.params.id, req.body?.biblioteca_id);
    res.status(201).json(item);
  } catch (error) {
    responderError(res, error, "Error al agregar la canción a la playlist");
  }
}

export async function removeItem(req, res) {
  try {
    await collectionsService.quitarCancion(req.usuario.id, req.params.id, req.params.itemId);
    res.status(204).end();
  } catch (error) {
    responderError(res, error, "Error al quitar la canción de la playlist");
  }
}
