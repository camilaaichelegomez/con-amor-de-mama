import { existsSync } from "node:fs";
import { join } from "node:path";
import { CATALOGO } from "./catalogo";

export function catalogoConFotos() {
  return CATALOGO.map((producto) => {
    const ruta = "/catalogo/" + producto.sku + "/";
    const fotos = ["principal.jpg", "detalle.jpg"]
      .filter((archivo) => existsSync(join(process.cwd(), "public", ruta.slice(1), archivo)))
      .map((archivo) => ruta + archivo);
    return { ...producto, fotos: producto.fotos.length ? producto.fotos : fotos };
  });
}
