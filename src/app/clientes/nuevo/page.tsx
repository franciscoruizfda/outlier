import { crearCliente } from "@/app/acciones";
import { Boton, campo, Tarjeta, Titulo } from "@/app/ui";

export default function NuevoCliente() {
  return (
    <div className="max-w-2xl">
      <Titulo sub="Lo básico para que Inteligencia arranque. Después vas a poder cargar estadísticas, comentarios y competencia.">
        Nuevo cliente
      </Titulo>
      <Tarjeta>
        <form action={crearCliente} className="space-y-4">
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Nombre</span>
            <input name="nombre" required className={campo} />
          </label>
          <div className="grid grid-cols-2 gap-4">
            <label className="block text-sm">
              <span className="mb-1 block font-medium">Modo</span>
              <select name="modo" className={campo}>
                <option value="agencia">Agencia (cliente nuestro)</option>
                <option value="usuario">Usuario de la app</option>
              </select>
            </label>
            <label className="block text-sm">
              <span className="mb-1 block font-medium">Foco</span>
              <select name="foco" className={campo}>
                <option value="ventas">Aumentar ventas</option>
                <option value="comunidad">Aumentar comunidad</option>
              </select>
            </label>
          </div>
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Nicho</span>
            <input name="nicho" placeholder="Ej: fitness para mujeres +40, finanzas personales" className={campo} />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Qué hace y qué quiere lograr</span>
            <textarea name="descripcion" rows={4} className={campo} />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Canales (uno por línea, plataforma: cuenta)</span>
            <textarea name="canales" rows={3} placeholder={"YouTube: @cuenta\nInstagram: @cuenta"} className={campo} />
          </label>
          <Boton type="submit">Crear cliente</Boton>
        </form>
      </Tarjeta>
    </div>
  );
}
