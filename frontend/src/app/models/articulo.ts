import { Producto } from './producto';
import { Pack } from './promocion';
export interface Articulo {
  clave: string;
  nombre: string;
  productos: Producto[];
  precio: number;
  original: number;
  ocasion?: string;
}

export function perfume(p: Producto): Articulo {
  return {
    clave: String(p.id),
    nombre: p.nombre,
    productos: [p],
    precio: p.precioFinal,
    original: p.precio,
  };
}

export function armarPacks(packs: Pack[], productos: Producto[]): Articulo[] {
  return packs.flatMap((pack) => {
    const grupo = pack.perfumes
      .map((nombre) => productos.find((p) => p.nombre === nombre))
      .filter((p): p is Producto => !!p);
    if (grupo.length !== pack.perfumes.length) return [];
    const centimos = grupo.reduce((s, p) => s + Math.round(p.precio * 100), 0);
    return [
      {
        clave: pack.nombre,
        nombre: pack.nombre,
        ocasion: pack.ocasion,
        productos: grupo,
        precio: Math.round((centimos * 9) / 10) / 100,
        original: centimos / 100,
      },
    ];
  });
}
