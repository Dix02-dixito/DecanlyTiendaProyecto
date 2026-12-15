export interface Cliente {
  cliente: string;
  telefono: string;
  direccion: string;
}
export interface Linea {
  ids: number[];
  packId?: number;
  pack?: string;
  cantidad: number;
  precio: number;
}
export interface Pedido extends Cliente {
  id: number;
  fecha: string;
  estado: string;
  total: number;
  detalles: {
    productoId: number;
    nombre: string;
    pack?: string;
    cantidad: number;
    precio: number;
    subtotal: number;
  }[];
}
