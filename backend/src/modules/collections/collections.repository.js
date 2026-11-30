import pool from "../../config/db.js";

export async function listarPorUsuario(usuarioId) {
  const resultado = await pool.query(
    `SELECT c.id, c.nombre, c.descripcion, c.created_at,
            COUNT(cc.biblioteca_id)::int AS cantidad
     FROM colecciones c
     LEFT JOIN coleccion_canciones cc ON cc.coleccion_id = c.id
     WHERE c.usuario_id = $1
     GROUP BY c.id
     ORDER BY c.created_at DESC`,
    [usuarioId]
  );
  return resultado.rows;
}

export async function buscarPorId(id, usuarioId) {
  const resultado = await pool.query(
    "SELECT id, nombre, descripcion, created_at FROM colecciones WHERE id = $1 AND usuario_id = $2",
    [id, usuarioId]
  );
  return resultado.rows[0] ?? null;
}

export async function listarCanciones(coleccionId) {
  const resultado = await pool.query(
    `SELECT b.id, b.track_id, b.titulo, b.artista, b.album, b.portada_url, b.genero, b.anio,
            b.estado, b.favorito, b.puntuacion
     FROM coleccion_canciones cc
     JOIN biblioteca b ON b.id = cc.biblioteca_id
     WHERE cc.coleccion_id = $1
     ORDER BY b.titulo`,
    [coleccionId]
  );
  return resultado.rows;
}

export async function listarIdsPorCancion(bibliotecaId) {
  const resultado = await pool.query("SELECT coleccion_id FROM coleccion_canciones WHERE biblioteca_id = $1", [
    bibliotecaId,
  ]);
  return resultado.rows.map((fila) => fila.coleccion_id);
}

export async function crear(usuarioId, nombre, descripcion) {
  const resultado = await pool.query(
    `INSERT INTO colecciones (usuario_id, nombre, descripcion)
     VALUES ($1, $2, $3)
     RETURNING id, nombre, descripcion, created_at`,
    [usuarioId, nombre, descripcion]
  );
  return resultado.rows[0];
}

export async function actualizar(id, usuarioId, nombre, descripcion) {
  const resultado = await pool.query(
    `UPDATE colecciones SET nombre = $1, descripcion = $2
     WHERE id = $3 AND usuario_id = $4
     RETURNING id, nombre, descripcion, created_at`,
    [nombre, descripcion, id, usuarioId]
  );
  return resultado.rows[0] ?? null;
}

export async function borrar(id, usuarioId) {
  const resultado = await pool.query(
    "DELETE FROM colecciones WHERE id = $1 AND usuario_id = $2 RETURNING nombre",
    [id, usuarioId]
  );
  return resultado.rows[0] ?? null;
}

export async function agregarCancion(coleccionId, bibliotecaId) {
  const resultado = await pool.query(
    `INSERT INTO coleccion_canciones (coleccion_id, biblioteca_id)
     VALUES ($1, $2)
     ON CONFLICT DO NOTHING`,
    [coleccionId, bibliotecaId]
  );
  return resultado.rowCount > 0;
}

export async function quitarCancion(coleccionId, bibliotecaId) {
  const resultado = await pool.query(
    `DELETE FROM coleccion_canciones cc
     USING biblioteca b
     WHERE cc.coleccion_id = $1 AND cc.biblioteca_id = $2 AND b.id = cc.biblioteca_id
     RETURNING b.titulo`,
    [coleccionId, bibliotecaId]
  );
  return resultado.rows[0] ?? null;
}
