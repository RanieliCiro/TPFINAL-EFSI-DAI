import pool from "../../config/db.js";

const COLUMNAS_CANCION =
  "id, track_id, titulo, artista, album, portada_url, genero, anio, estado, favorito, puntuacion, created_at";

export async function listarPorUsuario(usuarioId) {
  const resultado = await pool.query(
    `SELECT b.id, b.track_id, b.titulo, b.artista, b.album, b.portada_url, b.genero, b.anio,
            b.estado, b.favorito, b.puntuacion, b.created_at, r.texto AS resena
     FROM biblioteca b
     LEFT JOIN resenas r ON r.biblioteca_id = b.id
     WHERE b.usuario_id = $1
     ORDER BY b.created_at DESC`,
    [usuarioId]
  );
  return resultado.rows;
}

export async function listarFavoritos(usuarioId, limite) {
  const resultado = await pool.query(
    `SELECT id, track_id, titulo, artista, album, portada_url
     FROM biblioteca
     WHERE usuario_id = $1 AND favorito = TRUE
     ORDER BY created_at DESC
     LIMIT $2`,
    [usuarioId, limite]
  );
  return resultado.rows;
}

export async function buscarPorId(id, usuarioId) {
  const resultado = await pool.query(
    `SELECT ${COLUMNAS_CANCION} FROM biblioteca WHERE id = $1 AND usuario_id = $2`,
    [id, usuarioId]
  );
  return resultado.rows[0] ?? null;
}

export async function buscarPorTrackId(usuarioId, trackId) {
  const resultado = await pool.query(
    `SELECT ${COLUMNAS_CANCION} FROM biblioteca WHERE usuario_id = $1 AND track_id = $2`,
    [usuarioId, trackId]
  );
  return resultado.rows[0] ?? null;
}

export async function crear(usuarioId, { trackId, titulo, artista, album, portadaUrl, genero, anio }) {
  const resultado = await pool.query(
    `INSERT INTO biblioteca (usuario_id, track_id, titulo, artista, album, portada_url, genero, anio)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     ON CONFLICT (usuario_id, track_id) DO NOTHING
     RETURNING ${COLUMNAS_CANCION}`,
    [usuarioId, trackId, titulo, artista, album, portadaUrl, genero, anio]
  );
  return resultado.rows[0] ?? null;
}

export async function actualizar(id, usuarioId, { estado, favorito, puntuacion }) {
  const resultado = await pool.query(
    `UPDATE biblioteca SET estado = $1, favorito = $2, puntuacion = $3
     WHERE id = $4 AND usuario_id = $5
     RETURNING ${COLUMNAS_CANCION}`,
    [estado, favorito, puntuacion, id, usuarioId]
  );
  return resultado.rows[0] ?? null;
}

export async function borrar(id, usuarioId) {
  const resultado = await pool.query("DELETE FROM biblioteca WHERE id = $1 AND usuario_id = $2 RETURNING titulo", [
    id,
    usuarioId,
  ]);
  return resultado.rows[0] ?? null;
}
