import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import * as usersRepository from "../users/users.repository.js";
import { ErrorHttp } from "../../utils/errorHttp.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RONDAS_HASH = 10;

function crearToken(id) {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

function esTextoConValor(valor) {
  return typeof valor === "string" && valor.length > 0;
}

export async function registrar({ username, email, password, confirmPassword }) {
  if (
    !esTextoConValor(username) ||
    !esTextoConValor(email) ||
    !esTextoConValor(password) ||
    !esTextoConValor(confirmPassword)
  ) {
    throw new ErrorHttp(400, "Todos los campos son obligatorios");
  }

  const usernameLimpio = username.trim();
  const emailLimpio = email.trim().toLowerCase();

  if (usernameLimpio.length < 3 || usernameLimpio.length > 30) {
    throw new ErrorHttp(400, "El usuario debe tener entre 3 y 30 caracteres");
  }

  if (!EMAIL_REGEX.test(emailLimpio)) {
    throw new ErrorHttp(400, "El email no es válido");
  }

  if (password.length < 6) {
    throw new ErrorHttp(400, "La contraseña debe tener al menos 6 caracteres");
  }

  if (password !== confirmPassword) {
    throw new ErrorHttp(400, "Las contraseñas no coinciden");
  }

  const existentes = await usersRepository.buscarPorUsernameOEmail(usernameLimpio, emailLimpio);

  if (existentes.length > 0) {
    const emailEnUso = existentes.some((fila) => fila.email === emailLimpio);
    throw new ErrorHttp(409, emailEnUso ? "El email ya está registrado" : "El usuario ya está en uso");
  }

  const passwordHash = await bcrypt.hash(password, RONDAS_HASH);
  const usuario = await usersRepository.crear(usernameLimpio, emailLimpio, passwordHash);

  return { token: crearToken(usuario.id), usuario };
}

export async function iniciarSesion({ email, password }) {
  if (!esTextoConValor(email) || !esTextoConValor(password)) {
    throw new ErrorHttp(400, "Email y contraseña son obligatorios");
  }

  const encontrado = await usersRepository.buscarPorEmailConPassword(email.trim().toLowerCase());
  const passwordOk = encontrado && (await bcrypt.compare(password, encontrado.password_hash));

  if (!passwordOk) {
    throw new ErrorHttp(401, "Email o contraseña incorrectos");
  }

  const { password_hash, ...usuario } = encontrado;
  return { token: crearToken(usuario.id), usuario };
}

export async function obtenerUsuario(id) {
  const usuario = await usersRepository.buscarPorId(id);

  if (!usuario) {
    throw new ErrorHttp(404, "Usuario no encontrado");
  }

  return usuario;
}
