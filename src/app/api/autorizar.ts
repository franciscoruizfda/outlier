import "server-only";

/**
 * Las integraciones externas (skill de Outlier, puente de edición) se autentican con
 * `Authorization: Bearer <token>`. Sin token configurado solo se aceptan pedidos desde la
 * misma máquina (desarrollo local).
 */
export function autorizado(req: Request, variable: "OUTLIER_TOKEN" | "EDICION_TOKEN") {
  const token = process.env[variable];
  if (token) return req.headers.get("authorization") === `Bearer ${token}`;
  const host = new URL(req.url).hostname;
  return host === "localhost" || host === "127.0.0.1" || host === "::1";
}
