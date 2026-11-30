import * as statsRepository from "./stats.repository.js";

const LIMITE_RANKING = 5;

export async function obtenerEstadisticas(usuarioId) {
  const [resumen, playlists, generos, topArtistas, mejorPuntuadas, actividadPorMes] = await Promise.all([
    statsRepository.obtenerResumen(usuarioId),
    statsRepository.contarPlaylists(usuarioId),
    statsRepository.contarPorGenero(usuarioId),
    statsRepository.obtenerTopArtistas(usuarioId, LIMITE_RANKING),
    statsRepository.obtenerMejorPuntuadas(usuarioId, LIMITE_RANKING),
    statsRepository.contarActividadPorMes(usuarioId),
  ]);

  return {
    ...resumen,
    playlists,
    generos,
    top_artistas: topArtistas,
    mejor_puntuadas: mejorPuntuadas,
    actividad_por_mes: actividadPorMes,
  };
}
