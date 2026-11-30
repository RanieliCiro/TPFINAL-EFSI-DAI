export class ErrorHttp extends Error {
  constructor(status, mensaje) {
    super(mensaje);
    this.status = status;
  }
}

export function responderError(res, error, mensajeGenerico) {
  if (error instanceof ErrorHttp) {
    return res.status(error.status).json({ error: error.message });
  }

  res.status(500).json({ error: mensajeGenerico });
}
