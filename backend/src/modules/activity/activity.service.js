import * as activityRepository from "./activity.repository.js";

const LIMITE_ACTIVIDAD = 20;
const LARGO_MAXIMO_REFERENCIA = 255;

export async function registrarActividad(usuarioId, tipo, referencia) {
  try {
    await activityRepository.crear(usuarioId, tipo, referencia.slice(0, LARGO_MAXIMO_REFERENCIA));
  } catch (error) {
    console.error("No se pudo registrar la actividad:", error.message);
  }
}

export function obtenerActividad(usuarioId) {
  return activityRepository.listarPorUsuario(usuarioId, LIMITE_ACTIVIDAD);
}
