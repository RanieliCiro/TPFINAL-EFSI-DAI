import * as authService from "./auth.service.js";
import { responderError } from "../../utils/errorHttp.js";

export async function register(req, res) {
  try {
    res.status(201).json(await authService.registrar(req.body ?? {}));
  } catch (error) {
    responderError(res, error, "Error al registrar el usuario");
  }
}

export async function login(req, res) {
  try {
    res.json(await authService.iniciarSesion(req.body ?? {}));
  } catch (error) {
    responderError(res, error, "Error al iniciar sesión");
  }
}

export async function me(req, res) {
  try {
    res.json(await authService.obtenerUsuario(req.usuario.id));
  } catch (error) {
    responderError(res, error, "Error al obtener el usuario");
  }
}
