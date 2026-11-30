import * as collectionsRepository from "./collections.repository.js";
import { buscarCancionDelUsuario } from "../library/library.service.js";
import { registrarActividad } from "../activity/activity.service.js";
import { ErrorHttp } from "../../utils/errorHttp.js";
import { parsearId } from "../../utils/parsearId.js";

const LARGO_MAXIMO_NOMBRE = 100;
const LARGO_MAXIMO_DESCRIPCION = 300;

function validarPlaylist(nombre, descripcion) {
  if (typeof nombre !== "string" || !nombre) {
    return "La playlist tiene que tener un nombre";
  }

  if (nombre.length > LARGO_MAXIMO_NOMBRE) {
    return `El nombre puede tener hasta ${LARGO_MAXIMO_NOMBRE} caracteres`;
  }

  if (descripcion !== null && typeof descripcion !== "string") {
    return "La descripción no es válida";
  }

  if (descripcion && descripcion.length > LARGO_MAXIMO_DESCRIPCION) {
    return `La descripción puede tener hasta ${LARGO_MAXIMO_DESCRIPCION} caracteres`;
  }

  return null;
}

function limpiarNombre(nombre) {
  return typeof nombre === "string" ? nombre.trim() : nombre;
}

function limpiarDescripcion(descripcion) {
  return typeof descripcion === "string" ? descripcion.trim() || null : descripcion ?? null;
}

function parsearIdPlaylist(idParam) {
  const id = parsearId(idParam);

  if (!id) {
    throw new ErrorHttp(400, "La playlist no es válida");
  }

  return id;
}

async function buscarPlaylistDelUsuario(id, usuarioId) {
  const playlist = await collectionsRepository.buscarPorId(id, usuarioId);

  if (!playlist) {
    throw new ErrorHttp(404, "No encontramos esa playlist");
  }

  return playlist;
}

function parsearIdsItem(idParam, itemIdParam) {
  const id = parsearId(idParam);
  const bibliotecaId = parsearId(itemIdParam);

  if (!id || !bibliotecaId) {
    throw new ErrorHttp(400, "La playlist o la canción no son válidas");
  }

  return { id, bibliotecaId };
}

export function obtenerPlaylists(usuarioId) {
  return collectionsRepository.listarPorUsuario(usuarioId);
}

export async function obtenerPlaylist(usuarioId, idParam) {
  const id = parsearIdPlaylist(idParam);
  const playlist = await buscarPlaylistDelUsuario(id, usuarioId);
  const canciones = await collectionsRepository.listarCanciones(id);
  return { ...playlist, canciones };
}

export async function crearPlaylist(usuarioId, datos) {
  const nombre = limpiarNombre(datos.nombre);
  const descripcion = limpiarDescripcion(datos.descripcion);
  const error = validarPlaylist(nombre, descripcion);

  if (error) {
    throw new ErrorHttp(400, error);
  }

  const playlist = await collectionsRepository.crear(usuarioId, nombre, descripcion);
  await registrarActividad(usuarioId, "crear_playlist", nombre);
  return { ...playlist, cantidad: 0 };
}

export async function actualizarPlaylist(usuarioId, idParam, cambios) {
  const id = parsearIdPlaylist(idParam);
  const actual = await buscarPlaylistDelUsuario(id, usuarioId);

  const nombre = cambios.nombre !== undefined ? limpiarNombre(cambios.nombre) : actual.nombre;
  const descripcion = cambios.descripcion !== undefined ? limpiarDescripcion(cambios.descripcion) : actual.descripcion;
  const error = validarPlaylist(nombre, descripcion);

  if (error) {
    throw new ErrorHttp(400, error);
  }

  const playlist = await collectionsRepository.actualizar(id, usuarioId, nombre, descripcion);
  await registrarActividad(usuarioId, "editar_playlist", nombre);
  return playlist;
}

export async function borrarPlaylist(usuarioId, idParam) {
  const id = parsearIdPlaylist(idParam);
  const borrada = await collectionsRepository.borrar(id, usuarioId);

  if (!borrada) {
    throw new ErrorHttp(404, "No encontramos esa playlist");
  }

  await registrarActividad(usuarioId, "borrar_playlist", borrada.nombre);
}

export async function agregarCancion(usuarioId, idParam, bibliotecaIdParam) {
  const { id, bibliotecaId } = parsearIdsItem(idParam, bibliotecaIdParam);
  const playlist = await buscarPlaylistDelUsuario(id, usuarioId);
  const cancion = await buscarCancionDelUsuario(bibliotecaId, usuarioId);
  const agregada = await collectionsRepository.agregarCancion(id, bibliotecaId);

  if (!agregada) {
    throw new ErrorHttp(409, "La canción ya está en esta playlist");
  }

  await registrarActividad(usuarioId, "agregar_a_playlist", `${cancion.titulo} → ${playlist.nombre}`);
  return { coleccion_id: id, biblioteca_id: bibliotecaId };
}

export async function quitarCancion(usuarioId, idParam, itemIdParam) {
  const { id, bibliotecaId } = parsearIdsItem(idParam, itemIdParam);
  const playlist = await buscarPlaylistDelUsuario(id, usuarioId);
  const quitada = await collectionsRepository.quitarCancion(id, bibliotecaId);

  if (!quitada) {
    throw new ErrorHttp(404, "La canción no está en esta playlist");
  }

  await registrarActividad(usuarioId, "quitar_de_playlist", `${quitada.titulo} → ${playlist.nombre}`);
}
