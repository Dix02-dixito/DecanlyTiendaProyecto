import { Promocion } from './promocion';
export interface Opcion {
  id: number;
  nombre: string;
}
export interface Producto extends Opcion {
  precioFinal: number;
  promocion: Promocion | null;
  precio: number;
  stock: number;
  categoria: Opcion;
  etiquetas: Opcion[];
  ficha: { marca: string; descripcion: string; imagen: string };
}
export interface Datos {
  nombre: string;
  precio: number;
  stock: number;
  categoriaId: number;
  etiquetaIds: number[];
  marca: string;
  descripcion: string;
  imagen: string;
}
