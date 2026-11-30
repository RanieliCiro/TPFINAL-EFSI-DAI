import pool from "../../config/db.js";

export async function buscarPorCancion(bibliotecaId) {
  const resultado = await pool.query(
    "SELECT id, texto, created_at, updated_at FROM resenas WHERE biblioteca_id = $1",
    [bibliotecaId]
  );
  return resultado.rows[0] ?? null;
}

export async function crear(usuarioId, bibliotecaId, texto) {
  const resultado = await pool.query(
    `INSERT INTO resenas (usuario_id, biblioteca_id, texto)
     VALUES ($1, $2, $3)
     ON CONFLICT (biblioteca_id) DO NOTHING
     RETURNING id, biblioteca_id, texto, created_at, updated_at`,
    [usuarioId, bibliotecaId, texto]
  );
  return resultado.rows[0] ?? null;
}

export async function actualizar(id, usuarioId, texto) {
  const resultado = await pool.query(
    `UPDATE resenas r SET texto = $1, updated_at = NOW()
     FROM biblioteca b
     WHERE r.id = $2 AND r.usuario_id = $3 AND b.id = r.biblioteca_id
     RETURNING r.id, r.biblioteca_id, r.texto, r.created_at, r.updated_at, b.titulo`,
    [texto, id, usuarioId]
  );
  return resultado.rows[0] ?? null;
}

export async function borrar(id, usuarioId) {
  const resultado = await pool.query(
    `DELETE FROM resenas r
     USING biblioteca b
     WHERE r.id = $1 AND r.usuario_id = $2 AND b.id = r.biblioteca_id
     RETURNING b.titulo`,
    [id, usuarioId]
  );
  return resultado.rows[0] ?? null;
}
