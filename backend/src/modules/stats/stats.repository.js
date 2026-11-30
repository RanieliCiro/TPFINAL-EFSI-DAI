import pool from "../../config/db.js";

export async function obtenerResumen(usuarioId) {
  const resultado = await pool.query(
    `SELECT COUNT(*)::int AS total_guardadas,
            COUNT(*) FILTER (WHERE favorito)::int AS favoritas,
            COUNT(*) FILTER (WHERE estado = 'escuchado')::int AS escuchadas,
            ROUND(AVG(puntuacion), 1)::float AS promedio_puntuacion
     FROM biblioteca
     WHERE usuario_id = $1`,
    [usuarioId]
  );
  return resultado.rows[0];
}

export async function contarPlaylists(usuarioId) {
  const resultado = await pool.query("SELECT COUNT(*)::int AS cantidad FROM colecciones WHERE usuario_id = $1", [
    usuarioId,
  ]);
  return resultado.rows[0].cantidad;
}

export async function contarPorGenero(usuarioId) {
  const resultado = await pool.query(
    `SELECT genero, COUNT(*)::int AS cantidad
     FROM biblioteca
     WHERE usuario_id = $1 AND genero IS NOT NULL
     GROUP BY genero
     ORDER BY cantidad DESC`,
    [usuarioId]
  );
  return resultado.rows;
}

export async function obtenerTopArtistas(usuarioId, limite) {
  const resultado = await pool.query(
    `SELECT artista, COUNT(*)::int AS cantidad
     FROM biblioteca
     WHERE usuario_id = $1
     GROUP BY artista
     ORDER BY cantidad DESC
     LIMIT $2`,
    [usuarioId, limite]
  );
  return resultado.rows;
}

export async function obtenerMejorPuntuadas(usuarioId, limite) {
  const resultado = await pool.query(
    `SELECT id, titulo, artista, portada_url, puntuacion
     FROM biblioteca
     WHERE usuario_id = $1 AND puntuacion IS NOT NULL
     ORDER BY puntuacion DESC, created_at DESC
     LIMIT $2`,
    [usuarioId, limite]
  );
  return resultado.rows;
}

export async function contarActividadPorMes(usuarioId) {
  const resultado = await pool.query(
    `SELECT TO_CHAR(created_at, 'YYYY-MM') AS mes, COUNT(*)::int AS cantidad
     FROM actividad
     WHERE usuario_id = $1
     GROUP BY mes
     ORDER BY mes`,
    [usuarioId]
  );
  return resultado.rows;
}
