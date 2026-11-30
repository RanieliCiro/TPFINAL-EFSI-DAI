import * as usersRepository from "../users/users.repository.js";
import * as libraryRepository from "../library/library.repository.js";
import * as activityRepository from "../activity/activity.repository.js";
import { registrarActividad } from "../activity/activity.service.js";
import { ErrorHttp } from "../../utils/errorHttp.js";

const GENEROS_DISPONIBLES = ["Pop", "Indie", "Rock alternativo", "Electrónica", "Hip hop", "Jazz"];

const LIMITE_FAVORITOS = 8;
const LIMITE_ACTIVIDAD = 5;
const LARGO_MAXIMO_BIO = 300;
const BYTES_MAXIMOS_AVATAR = 2 * 1024 * 1024;
const AVATAR_REGEX = /^data:image\/(png|jpeg);base64,([A-Za-z0-9+/]+={0,2})$/;

function tamanioBase64(base64) {
  const relleno = base64.endsWith("==") ? 2 : base64.endsWith("=") ? 1 : 0;
  return (base64.length * 3) / 4 - relleno;
}

export async function obtenerPerfil(usuarioId) {
  const [usuario, favoritos, actividad] = await Promise.all([
    usersRepository.buscarPorId(usuarioId),
    libraryRepository.listarFavoritos(usuarioId, LIMITE_FAVORITOS),
    activityRepository.listarPorUsuario(usuarioId, LIMITE_ACTIVIDAD),
  ]);

  if (!usuario) {
    throw new ErrorHttp(404, "Usuario no encontrado");
  }

  return { usuario, favoritos, actividad };
}

export async function actualizarPerfil(usuarioId, { username, bio, preferencias, avatar }) {
  if (typeof username !== "string") {
    throw new ErrorHttp(400, "El nombre es obligatorio");
  }

  const usernameLimpio = username.trim();
  if (usernameLimpio.length < 3 || usernameLimpio.length > 30) {
    throw new ErrorHttp(400, "El nombre debe tener entre 3 y 30 caracteres");
  }

  if (bio !== undefined && bio !== null && typeof bio !== "string") {
    throw new ErrorHttp(400, "La bio no es válida");
  }

  const bioLimpia = bio?.trim() || null;
  if (bioLimpia && bioLimpia.length > LARGO_MAXIMO_BIO) {
    throw new ErrorHttp(400, `La bio puede tener hasta ${LARGO_MAXIMO_BIO} caracteres`);
  }

  const generos = preferencias ?? [];
  if (!Array.isArray(generos) || generos.some((genero) => !GENEROS_DISPONIBLES.includes(genero))) {
    throw new ErrorHttp(400, "Los géneros elegidos no son válidos");
  }
  const generosUnicos = GENEROS_DISPONIBLES.filter((genero) => generos.includes(genero));

  if (avatar !== undefined && avatar !== null) {
    const coincidencia = typeof avatar === "string" ? avatar.match(AVATAR_REGEX) : null;

    if (!coincidencia) {
      throw new ErrorHttp(400, "La foto tiene que ser JPG o PNG");
    }

    if (tamanioBase64(coincidencia[2]) > BYTES_MAXIMOS_AVATAR) {
      throw new ErrorHttp(400, "La foto puede pesar hasta 2 MB");
    }
  }

  if (await usersRepository.existeUsernameDeOtro(usernameLimpio, usuarioId)) {
    throw new ErrorHttp(409, "El nombre ya está en uso");
  }

  const usuario = await usersRepository.actualizarPerfil(usuarioId, {
    username: usernameLimpio,
    bio: bioLimpia,
    preferencias: generosUnicos.length > 0 ? generosUnicos.join(",") : null,
    cambiarAvatar: avatar !== undefined,
    avatar: avatar ?? null,
  });

  if (!usuario) {
    throw new ErrorHttp(404, "Usuario no encontrado");
  }

  await registrarActividad(usuarioId, "editar_perfil", usernameLimpio);
  return usuario;
}
