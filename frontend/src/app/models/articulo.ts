import { Producto } from './producto';
import { Pack } from './promocion';
export interface Articulo {
  clave: string;
  nombre: string;
  productos: Producto[];
  precio: number;
  original: number;
  ocasion?: string;
  packId?: number;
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

export function armarPacks(packs: Omit<Pack, 'perfumes'>[], productos: Producto[]): Articulo[] {
  return packs.flatMap((pack) => {
    const grupo = pack.productoIds
      .map((id) => productos.find((p) => p.id === id))
      .filter((p): p is Producto => !!p);
    if (grupo.length !== 3) return [];
    const centimos = grupo.reduce((s, p) => s + Math.round(p.precio * 100), 0);
    return [
      {
        clave: 'pack-' + pack.id + '-' + pack.productoIds.join('-'),
        packId: pack.id,
        nombre: pack.nombre,
        ocasion: pack.ocasion,
        productos: grupo,
        precio: Math.round((centimos * 9) / 10) / 100,
        original: centimos / 100,
      },
    ];
  });
}
