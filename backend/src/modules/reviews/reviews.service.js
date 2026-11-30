import * as reviewsRepository from "./reviews.repository.js";
import { buscarCancionDelUsuario } from "../library/library.service.js";
import { registrarActividad } from "../activity/activity.service.js";
import { ErrorHttp } from "../../utils/errorHttp.js";
import { parsearId } from "../../utils/parsearId.js";

const LARGO_MAXIMO_RESENA = 2000;

function validarTexto(texto) {
  if (typeof texto !== "string" || !texto.trim()) {
    throw new ErrorHttp(400, "La reseña no puede estar vacía");
  }

  if (texto.trim().length > LARGO_MAXIMO_RESENA) {
    throw new ErrorHttp(400, `La reseña puede tener hasta ${LARGO_MAXIMO_RESENA} caracteres`);
  }

  return texto.trim();
}

function parsearIdResena(idParam) {
  const id = parsearId(idParam);

  if (!id) {
    throw new ErrorHttp(400, "La reseña no es válida");
  }

  return id;
}

export async function crearResena(usuarioId, datos) {
  const bibliotecaId = parsearId(datos.biblioteca_id);

  if (!bibliotecaId) {
    throw new ErrorHttp(400, "La canción no es válida");
  }

  const texto = validarTexto(datos.texto);
  const cancion = await buscarCancionDelUsuario(bibliotecaId, usuarioId);
  const resena = await reviewsRepository.crear(usuarioId, bibliotecaId, texto);

  if (!resena) {
    throw new ErrorHttp(409, "Ya escribiste una reseña de esta canción");
  }

  await registrarActividad(usuarioId, "crear_resena", cancion.titulo);
  return resena;
}

export async function editarResena(usuarioId, idParam, datos) {
  const id = parsearIdResena(idParam);
  const texto = validarTexto(datos.texto);
  const editada = await reviewsRepository.actualizar(id, usuarioId, texto);

  if (!editada) {
    throw new ErrorHttp(404, "No encontramos esa reseña");
  }

  const { titulo, ...resena } = editada;
  await registrarActividad(usuarioId, "editar_resena", titulo);
  return resena;
}

export async function borrarResena(usuarioId, idParam) {
  const id = parsearIdResena(idParam);
  const borrada = await reviewsRepository.borrar(id, usuarioId);

  if (!borrada) {
    throw new ErrorHttp(404, "No encontramos esa reseña");
  }

  await registrarActividad(usuarioId, "borrar_resena", borrada.titulo);
}
