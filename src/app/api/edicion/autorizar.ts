import "server-only";

/** El puente de edición se autentica con `Authorization: Bearer <EDICION_TOKEN>`. */
export function autorizado(req: Request) {
  const token = process.env.EDICION_TOKEN;
  if (!token) return false;
  return req.headers.get("authorization") === `Bearer ${token}`;
}
