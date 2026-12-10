/** Se muestra al instante al cambiar de pantalla, mientras el servidor trae los datos. */
export default function Cargando() {
  const bloque = "animate-pulse rounded-3xl border border-borde bg-panel/50";
  return (
    <div className="mx-auto max-w-screen-2xl" aria-busy="true" aria-label="Cargando">
      <div className="mb-6 h-4 w-40 animate-pulse rounded-full bg-panel-2" />
      <div className="mb-3 h-3 w-24 animate-pulse rounded-full bg-panel-2" />
      <div className="mb-8 h-9 w-80 max-w-full animate-pulse rounded-xl bg-panel-2" />
      <div className="mb-8 flex flex-wrap gap-3">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="h-16 w-48 animate-pulse rounded-2xl border border-borde bg-panel/50" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className={`${bloque} h-64`} />
        <div className={`${bloque} h-64`} />
        <div className={`${bloque} h-48`} />
        <div className={`${bloque} h-48`} />
      </div>
    </div>
  );
}
