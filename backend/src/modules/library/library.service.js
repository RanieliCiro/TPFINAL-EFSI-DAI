import * as libraryRepository from "./library.repository.js";
import { registrarActividad } from "../activity/activity.service.js";
import { ErrorHttp } from "../../utils/errorHttp.js";
import { parsearId } from "../../utils/parsearId.js";

const ESTADOS = ["quiero_escuchar", "escuchando", "escuchado"];
const PUNTUACION_MINIMA = 1;
const PUNTUACION_MAXIMA = 5;
const LARGO_MAXIMO_TEXTO = 255;
const LARGO_MAXIMO_GENERO = 100;

function validarCancion({ titulo, artista, album, portada_url, genero, anio }) {
  if (typeof titulo !== "string" || !titulo.trim() || typeof artista !== "string" || !artista.trim()) {
    return "La canción tiene que tener título y artista";
  }

  const opcionales = [album, portada_url, genero];
  if (opcionales.some((valor) => valor !== undefined && valor !== null && typeof valor !== "string")) {
    return "Los datos de la canción no son válidos";
  }

  const textosLargos = [titulo, artista, album].some((valor) => valor && valor.length > LARGO_MAXIMO_TEXTO);
  if (textosLargos || (genero && genero.length > LARGO_MAXIMO_GENERO)) {
    return "Los datos de la canción son demasiado largos";
  }

  if (anio !== undefined && anio !== null && !Number.isInteger(anio)) {
    return "El año no es válido";
  }

  return null;
}

function puntuacionValida(puntuacion) {
  return Number.isInteger(puntuacion) && puntuacion >= PUNTUACION_MINIMA && puntuacion <= PUNTUACION_MAXIMA;
}

export async function buscarCancionDelUsuario(id, usuarioId) {
  const cancion = await libraryRepository.buscarPorId(id, usuarioId);

  if (!cancion) {
    throw new ErrorHttp(404, "La canción no está en tu biblioteca");
  }

  return cancion;
}

export function obtenerBiblioteca(usuarioId) {
  return libraryRepository.listarPorUsuario(usuarioId);
}

export async function agregarCancion(usuarioId, datos) {
  const trackId = parsearId(datos.track_id);

  if (!trackId) {
    throw new ErrorHttp(400, "La canción no es válida");
  }

  const error = validarCancion(datos);

  if (error) {
    throw new ErrorHttp(400, error);
  }

  const titulo = datos.titulo.trim();
  const cancion = await libraryRepository.crear(usuarioId, {
    trackId,
    titulo,
    artista: datos.artista.trim(),
    album: datos.album || null,
    portadaUrl: datos.portada_url || null,
    genero: datos.genero || null,
    anio: datos.anio ?? null,
  });

  if (!cancion) {
    throw new ErrorHttp(409, "La canción ya está en tu biblioteca");
  }

  await registrarActividad(usuarioId, "agregar_cancion", titulo);
  return cancion;
}

export async function actualizarCancion(usuarioId, idParam, cambios) {
  const id = parsearId(idParam);

  if (!id) {
    throw new ErrorHttp(400, "La canción no es válida");
  }

  if (cambios.estado !== undefined && !ESTADOS.includes(cambios.estado)) {
    throw new ErrorHttp(400, "El estado no es válido");
  }

  if (cambios.favorito !== undefined && typeof cambios.favorito !== "boolean") {
    throw new ErrorHttp(400, "El favorito tiene que ser verdadero o falso");
  }

  if (cambios.puntuacion !== undefined && cambios.puntuacion !== null && !puntuacionValida(cambios.puntuacion)) {
    throw new ErrorHttp(400, "La puntuación tiene que ser de 1 a 5");
  }

  const anterior = await buscarCancionDelUsuario(id, usuarioId);
  const estado = cambios.estado ?? anterior.estado;
  const favorito = cambios.favorito ?? anterior.favorito;
  const puntuacion = cambios.puntuacion !== undefined ? cambios.puntuacion : anterior.puntuacion;

  const actualizada = await libraryRepository.actualizar(id, usuarioId, { estado, favorito, puntuacion });

  if (estado !== anterior.estado) {
    await registrarActividad(usuarioId, "cambiar_estado", anterior.titulo);
  }

  if (favorito && !anterior.favorito) {
    await registrarActividad(usuarioId, "favorito", anterior.titulo);
  }

  if (puntuacion && puntuacion !== anterior.puntuacion) {
    await registrarActividad(usuarioId, "puntuar", anterior.titulo);
  }

  return actualizada;
}

export async function quitarCancion(usuarioId, idParam) {
  const id = parsearId(idParam);

  if (!id) {
    throw new ErrorHttp(400, "La canción no es válida");
  }

  const borrada = await libraryRepository.borrar(id, usuarioId);

  if (!borrada) {
    throw new ErrorHttp(404, "La canción no está en tu biblioteca");
  }

  await registrarActividad(usuarioId, "quitar_cancion", borrada.titulo);
}
