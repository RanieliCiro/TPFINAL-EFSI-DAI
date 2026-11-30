import pool from "../../config/db.js";

export async function crear(usuarioId, tipo, referencia) {
  await pool.query("INSERT INTO actividad (usuario_id, tipo, referencia) VALUES ($1, $2, $3)", [
    usuarioId,
    tipo,
    referencia,
  ]);
}

export async function listarPorUsuario(usuarioId, limite) {
  const resultado = await pool.query(
    `SELECT id, tipo, referencia, created_at
     FROM actividad
     WHERE usuario_id = $1
     ORDER BY created_at DESC
     LIMIT $2`,
    [usuarioId, limite]
  );
  return resultado.rows;
}
