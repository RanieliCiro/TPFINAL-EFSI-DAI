import pool from "../../config/db.js";

const COLUMNAS_USUARIO = "id, username, email, avatar, bio, preferencias, created_at";

export async function buscarPorId(id) {
  const resultado = await pool.query(`SELECT ${COLUMNAS_USUARIO} FROM usuarios WHERE id = $1`, [id]);
  return resultado.rows[0] ?? null;
}

export async function buscarPorEmailConPassword(email) {
  const resultado = await pool.query(
    `SELECT ${COLUMNAS_USUARIO}, password_hash FROM usuarios WHERE email = $1`,
    [email]
  );
  return resultado.rows[0] ?? null;
}

export async function buscarPorUsernameOEmail(username, email) {
  const resultado = await pool.query(
    "SELECT username, email FROM usuarios WHERE username = $1 OR email = $2",
    [username, email]
  );
  return resultado.rows;
}

export async function existeUsernameDeOtro(username, id) {
  const resultado = await pool.query("SELECT id FROM usuarios WHERE username = $1 AND id <> $2", [username, id]);
  return resultado.rows.length > 0;
}

export async function crear(username, email, passwordHash) {
  const resultado = await pool.query(
    `INSERT INTO usuarios (username, email, password_hash)
     VALUES ($1, $2, $3)
     RETURNING ${COLUMNAS_USUARIO}`,
    [username, email, passwordHash]
  );
  return resultado.rows[0];
}

export async function actualizarPerfil(id, { username, bio, preferencias, cambiarAvatar, avatar }) {
  const resultado = await pool.query(
    `UPDATE usuarios
     SET username = $1,
         bio = $2,
         preferencias = $3,
         avatar = CASE WHEN $4::boolean THEN $5 ELSE avatar END
     WHERE id = $6
     RETURNING ${COLUMNAS_USUARIO}`,
    [username, bio, preferencias, cambiarAvatar, avatar, id]
  );
  return resultado.rows[0] ?? null;
}
